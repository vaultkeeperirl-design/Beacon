const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require("../server");

describe("Bolt: Stream Performance Optimizations", () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream should maintain mirrored collections", () => {
    registerStream("stream1", { title: "Test 1" });
    registerStream("stream2", { title: "Test 2" });

    expect(activeStreams.size).toBe(2);
    expect(activeStreamIds).toEqual(["stream1", "stream2"]);
    expect(activeStreamIdToIndex.get("stream1")).toBe(0);
    expect(activeStreamIdToIndex.get("stream2")).toBe(1);
  });

  test("terminateStream should maintain mirrored collections using swap-with-last", () => {
    registerStream("stream1", { title: "Test 1" });
    registerStream("stream2", { title: "Test 2" });
    registerStream("stream3", { title: "Test 3" });

    // Remove middle element
    terminateStream("stream2");

    expect(activeStreams.size).toBe(2);
    expect(activeStreams.has("stream2")).toBe(false);

    // stream3 should have swapped into index 1
    expect(activeStreamIds).toEqual(["stream1", "stream3"]);
    expect(activeStreamIdToIndex.get("stream1")).toBe(0);
    expect(activeStreamIdToIndex.get("stream3")).toBe(1);
    expect(activeStreamIdToIndex.has("stream2")).toBe(false);
  });

  test("getRandomStreamId should be O(1) and return correct values", () => {
    const ids = ["s1", "s2", "s3", "s4", "s5"];
    ids.forEach(id => registerStream(id, { title: id }));

    const results = new Set();
    // Run many times to ensure we hit all IDs
    for (let i = 0; i < 100; i++) {
      results.add(getRandomStreamId());
    }

    expect(results.size).toBe(5);
    ids.forEach(id => expect(results.has(id)).toBe(true));
  });

  test("terminateStream should handle non-existent streams gracefully", () => {
    expect(() => terminateStream("non-existent")).not.toThrow();
  });

  test("registerStream should handle updates to existing streams", () => {
    registerStream("s1", { title: "old" });
    const initialIndex = activeStreamIdToIndex.get("s1");

    registerStream("s1", { title: "new" });

    expect(activeStreams.get("s1").title).toBe("new");
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIdToIndex.get("s1")).toBe(initialIndex);
  });
});
