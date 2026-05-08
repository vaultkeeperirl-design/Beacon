const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require("../server");

describe("Bolt: O(1) Stream Performance and Logic", () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream should synchronize mirrored collections", () => {
    const streamId = "test-stream";
    const metadata = { title: "Test Title" };

    registerStream(streamId, metadata);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreams.get(streamId)).toEqual(metadata);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test("registerStream should update existing metadata without adding duplicates to array", () => {
    const streamId = "test-stream";
    registerStream(streamId, { title: "Title 1" });
    registerStream(streamId, { title: "Title 2" });

    expect(activeStreams.get(streamId).title).toBe("Title 2");
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIds[0]).toBe(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
  });

  test("terminateStream should handle swap-with-last correctly", () => {
    const streams = ["s1", "s2", "s3", "s4"];
    streams.forEach(id => registerStream(id, { title: id }));

    expect(activeStreamIds.length).toBe(4);

    // Terminate "s2" (middle element)
    // s4 should swap to s2's position
    terminateStream("s2");

    expect(activeStreams.has("s2")).toBe(false);
    expect(activeStreamIds.length).toBe(3);
    expect(activeStreamIds).not.toContain("s2");

    // Check swap-with-last integrity
    const s4Index = activeStreamIdToIndex.get("s4");
    expect(activeStreamIds[s4Index]).toBe("s4");
    expect(s4Index).toBe(1); // s2 was at index 1
  });

  test("terminateStream should work for the last element", () => {
    registerStream("s1", {});
    registerStream("s2", {});

    terminateStream("s2");

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIds[0]).toBe("s1");
    expect(activeStreamIdToIndex.has("s2")).toBe(false);
  });

  test("terminateStream should work for the only element", () => {
    registerStream("s1", {});
    terminateStream("s1");

    expect(activeStreamIds.length).toBe(0);
    expect(activeStreamIdToIndex.size).toBe(0);
    expect(activeStreams.size).toBe(0);
  });

  test("getRandomStreamId should return null if no streams", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("getRandomStreamId should return the only stream", () => {
    registerStream("s1", {});
    expect(getRandomStreamId()).toBe("s1");
  });

  test("getRandomStreamId should return a valid stream from multiple", () => {
    const streams = ["s1", "s2", "s3"];
    streams.forEach(id => registerStream(id, {}));

    const randomId = getRandomStreamId();
    expect(streams).toContain(randomId);
  });
});
