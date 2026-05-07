const { registerStream, terminateStream, getRandomStreamId, activeStreams, activeStreamIds, activeStreamIdToIndex } = require("../server");

describe("Stream Lifecycle & O(1) Random Selection", () => {
  beforeEach(() => {
    // Manually clear mirrored collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream should correctly add streams to mirrored collections", () => {
    registerStream("user1", { title: "Stream 1" });
    registerStream("user2", { title: "Stream 2" });

    expect(activeStreams.size).toBe(2);
    expect(activeStreamIds).toHaveLength(2);
    expect(activeStreamIds).toContain("user1");
    expect(activeStreamIds).toContain("user2");
    expect(activeStreamIdToIndex.get("user1")).toBe(0);
    expect(activeStreamIdToIndex.get("user2")).toBe(1);
  });

  test("terminateStream should correctly remove streams using swap-with-last", () => {
    registerStream("user1", { title: "Stream 1" });
    registerStream("user2", { title: "Stream 2" });
    registerStream("user3", { title: "Stream 3" });

    // Current state: ["user1", "user2", "user3"]
    terminateStream("user1");

    // After terminating user1 (swap with user3):
    // activeStreamIds should be ["user3", "user2"]
    expect(activeStreams.has("user1")).toBe(false);
    expect(activeStreamIds).toHaveLength(2);
    expect(activeStreamIds[0]).toBe("user3");
    expect(activeStreamIds[1]).toBe("user2");
    expect(activeStreamIdToIndex.get("user3")).toBe(0);
    expect(activeStreamIdToIndex.get("user2")).toBe(1);
    expect(activeStreamIdToIndex.has("user1")).toBe(false);
  });

  test("getRandomStreamId should return a valid stream ID in O(1)", () => {
    registerStream("user1", { title: "Stream 1" });
    registerStream("user2", { title: "Stream 2" });

    const randomId = getRandomStreamId();
    expect(["user1", "user2"]).toContain(randomId);
  });

  test("getRandomStreamId should return null when no streams are active", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("Lifecycle: Sequential additions and removals", () => {
    for (let i = 0; i < 10; i++) {
      registerStream(`user${i}`, { title: `Stream ${i}` });
    }
    expect(activeStreamIds).toHaveLength(10);

    terminateStream("user5"); // Swap with user9
    expect(activeStreamIds).toHaveLength(9);
    expect(activeStreamIds[activeStreamIdToIndex.get("user9")]).toBe("user9");
    expect(activeStreamIdToIndex.get("user5")).toBeUndefined();

    terminateStream("user9"); // Swap with user8
    expect(activeStreamIds).toHaveLength(8);
    expect(activeStreamIds[activeStreamIdToIndex.get("user8")]).toBe("user8");
  });

  test("Performance: getRandomStreamId for large numbers of streams", () => {
      const count = 10000;
      for (let i = 0; i < count; i++) {
        registerStream(`user${i}`, { title: `Stream ${i}` });
      }

      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        getRandomStreamId();
      }
      const end = performance.now();
      const duration = end - start;

      // O(1) should be extremely fast, typically < 1ms for 1000 calls
      // even with overhead, O(N) would be noticeably slower.
      console.log(`1000 calls to getRandomStreamId with ${count} streams took ${duration.toFixed(4)}ms`);
      expect(duration).toBeLessThan(10); // Very loose bound just to ensure no massive O(N) penalty
  });
});
