const { activeStreams, activeStreamIds, activeStreamIdToIndex, registerStream, terminateStream, getRandomStreamId } = require("../server");

describe("Bolt: Stream Lifecycle Performance & Correctness", () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test("registerStream should synchronize mirrored collections", () => {
    const streamId = "test-stream";
    const info = { title: "Test", streamer: "test-stream" };

    registerStream(streamId, info);

    expect(activeStreams.get(streamId)).toEqual(info);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
  });

  test("registerStream should update existing stream without adding new ID", () => {
    const streamId = "test-stream";
    registerStream(streamId, { title: "V1" });
    registerStream(streamId, { title: "V2" });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get(streamId).title).toBe("V2");
  });

  test("terminateStream should synchronize mirrored collections using swap-with-last", () => {
    registerStream("s1", { title: "Stream 1" });
    registerStream("s2", { title: "Stream 2" });
    registerStream("s3", { title: "Stream 3" });

    // Initial state: ["s1", "s2", "s3"]
    expect(activeStreamIds).toEqual(["s1", "s2", "s3"]);

    // Terminate "s1" (index 0). Should swap with "s3" (last).
    terminateStream("s1");

    expect(activeStreams.has("s1")).toBe(false);
    expect(activeStreamIds).toEqual(["s3", "s2"]);
    expect(activeStreamIdToIndex.get("s3")).toBe(0);
    expect(activeStreamIdToIndex.get("s2")).toBe(1);
    expect(activeStreamIdToIndex.has("s1")).toBe(false);
  });

  test("getRandomStreamId should return a valid stream ID in O(1)", () => {
    registerStream("s1", { title: "S1" });
    registerStream("s2", { title: "S2" });

    const randomId = getRandomStreamId();
    expect(["s1", "s2"]).toContain(randomId);
  });

  test("getRandomStreamId should return null when no streams are active", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("mirrored collections should handle rapid churn", () => {
    for (let i = 0; i < 100; i++) {
      registerStream(`stream-${i}`, { title: `Stream ${i}` });
    }
    expect(activeStreamIds.length).toBe(100);

    for (let i = 0; i < 50; i++) {
      terminateStream(`stream-${i}`);
    }
    expect(activeStreamIds.length).toBe(50);
    expect(activeStreams.size).toBe(50);
    expect(activeStreamIdToIndex.size).toBe(50);

    // Verify index integrity
    activeStreamIds.forEach((id, index) => {
      expect(activeStreamIdToIndex.get(id)).toBe(index);
    });
  });
});
