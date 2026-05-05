const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require("../server");

describe("Forge Stream Lifecycle Performance & Integrity", () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream adds to all collections and maintains O(1) properties", () => {
    const streamId = "test-stream-1";
    const info = { title: "Test Stream", streamer: "tester" };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds[0]).toBe(streamId);
  });

  test("terminateStream performs O(1) removal via swap-with-last", () => {
    registerStream("stream1", { title: "S1" });
    registerStream("stream2", { title: "S2" });
    registerStream("stream3", { title: "S3" });

    // Initial state: [stream1, stream2, stream3]
    expect(activeStreamIds.length).toBe(3);
    expect(activeStreamIdToIndex.get("stream2")).toBe(1);

    // Terminate stream2 (the middle one)
    terminateStream("stream2");

    // After terminateStream("stream2"):
    // 1. last item ("stream3") should move to index 1
    // 2. index of "stream3" in Map should be updated to 1
    // 3. "stream2" should be removed from Map and Array
    expect(activeStreamIds.length).toBe(2);
    expect(activeStreams.has("stream2")).toBe(false);
    expect(activeStreamIdToIndex.has("stream2")).toBe(false);

    expect(activeStreamIds[1]).toBe("stream3");
    expect(activeStreamIdToIndex.get("stream3")).toBe(1);
  });

  test("getRandomStreamId provides O(1) random selection", () => {
    registerStream("stream1", { title: "S1" });
    registerStream("stream2", { title: "S2" });

    const randomId = getRandomStreamId();
    expect(["stream1", "stream2"]).toContain(randomId);
  });

  test("terminateStream cleans up empty collections correctly", () => {
    registerStream("stream1", { title: "S1" });
    terminateStream("stream1");

    expect(activeStreams.size).toBe(0);
    expect(activeStreamIds.length).toBe(0);
    expect(activeStreamIdToIndex.size).toBe(0);
  });

  test("registerStream handles updates to existing streams without duplicating IDs", () => {
    registerStream("stream1", { title: "Original" });
    registerStream("stream1", { title: "Updated" });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get("stream1").title).toBe("Updated");
    expect(activeStreamIdToIndex.get("stream1")).toBe(0);
  });
});
