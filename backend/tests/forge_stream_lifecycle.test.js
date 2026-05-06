const { registerStream, terminateStream, getRandomStreamId, activeStreams, activeStreamIds, activeStreamIdToIndex } = require("../server");

describe("Stream Lifecycle & O(1) Selection", () => {
  beforeEach(() => {
    // Clear collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream correctly mirrors collections", () => {
    registerStream("stream1", { title: "Test 1" });
    registerStream("stream2", { title: "Test 2" });

    expect(activeStreams.size).toBe(2);
    expect(activeStreamIds).toHaveLength(2);
    expect(activeStreamIds).toContain("stream1");
    expect(activeStreamIds).toContain("stream2");
    expect(activeStreamIdToIndex.get("stream1")).toBe(0);
    expect(activeStreamIdToIndex.get("stream2")).toBe(1);
    expect(activeStreams.get("stream1").title).toBe("Test 1");
  });

  test("terminateStream handles O(1) removal using swap-with-last", () => {
    registerStream("s1", { title: "T1" });
    registerStream("s2", { title: "T2" });
    registerStream("s3", { title: "T3" });

    // State: [s1, s2, s3], indices: {s1:0, s2:1, s3:2}
    terminateStream("s1");

    // After termination of s1:
    // s1 is replaced by s3 (last)
    // State: [s3, s2], indices: {s3:0, s2:1}
    expect(activeStreams.has("s1")).toBe(false);
    expect(activeStreamIds).toHaveLength(2);
    expect(activeStreamIds[0]).toBe("s3");
    expect(activeStreamIdToIndex.get("s3")).toBe(0);
    expect(activeStreamIdToIndex.has("s1")).toBe(false);
  });

  test("getRandomStreamId returns a valid stream from activeStreamIds", () => {
    registerStream("s1", { title: "T1" });
    registerStream("s2", { title: "T2" });

    const randomId = getRandomStreamId();
    expect(["s1", "s2"]).toContain(randomId);
  });

  test("getRandomStreamId returns null when no streams are active", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("registerStream updates existing stream info without adding duplicates to array", () => {
    registerStream("s1", { title: "T1" });
    registerStream("s1", { title: "T1 Updated" });

    expect(activeStreamIds).toHaveLength(1);
    expect(activeStreamIds[0]).toBe("s1");
    expect(activeStreams.get("s1").title).toBe("T1 Updated");
  });
});
