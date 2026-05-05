const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require("../server");

describe("Stream Lifecycle Management (O(1))", () => {
  beforeEach(() => {
    // Clear all streams before each test
    const ids = Array.from(activeStreams.keys());
    ids.forEach(id => terminateStream(id));
  });

  test("registerStream correctly adds a stream to mirrored collections", () => {
    const streamId = "test-stream";
    const info = { title: "Test Title", streamer: "tester" };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreams.get(streamId)).toEqual(info);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(activeStreamIds.indexOf(streamId));
    expect(activeStreamIds.length).toBe(1);
  });

  test("registerStream updates existing stream info without duplicating in array", () => {
    const streamId = "test-stream";
    registerStream(streamId, { title: "Old Title" });
    registerStream(streamId, { title: "New Title" });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get(streamId).title).toBe("New Title");
  });

  test("terminateStream correctly removes a stream using swap-with-last", () => {
    registerStream("stream1", { title: "S1" });
    registerStream("stream2", { title: "S2" });
    registerStream("stream3", { title: "S3" });

    // We want to remove "stream1" (index 0)
    // "stream3" is the last one (index 2)
    terminateStream("stream1");

    expect(activeStreams.has("stream1")).toBe(false);
    expect(activeStreamIds).not.toContain("stream1");
    expect(activeStreamIds.length).toBe(2);

    // Verify swap-with-last logic: stream3 should now be at index 0
    expect(activeStreamIds[0]).toBe("stream3");
    expect(activeStreamIdToIndex.get("stream3")).toBe(0);
    expect(activeStreamIdToIndex.has("stream1")).toBe(false);
  });

  test("getRandomStreamId returns a random active stream", () => {
    registerStream("stream1", { title: "S1" });
    registerStream("stream2", { title: "S2" });

    const randomId = getRandomStreamId();
    expect(["stream1", "stream2"]).toContain(randomId);
  });

  test("getRandomStreamId returns null when no streams are active", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("Mirrored state integrity with multiple additions and removals", () => {
    const streams = ["a", "b", "c", "d", "e"];
    streams.forEach(s => registerStream(s, { title: s }));

    terminateStream("c"); // middle
    terminateStream("e"); // last
    terminateStream("a"); // first

    expect(activeStreamIds.length).toBe(2);
    activeStreamIds.forEach((id, index) => {
      expect(activeStreamIdToIndex.get(id)).toBe(index);
      expect(activeStreams.has(id)).toBe(true);
    });
  });
});
