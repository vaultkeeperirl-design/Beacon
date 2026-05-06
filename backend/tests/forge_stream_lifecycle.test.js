const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId,
  broadcasterSessions,
  streamSquads
} = require("../server");

describe("Forge: Stream Lifecycle Mirrored Collections", () => {

  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
    broadcasterSessions.clear();
    streamSquads.clear();
  });

  test("registerStream should synchronize all mirrored collections", () => {
    const id = "stream1";
    const info = { title: "Test Stream", streamer: "tester" };

    registerStream(id, info);

    expect(activeStreams.has(id)).toBe(true);
    expect(activeStreams.get(id)).toEqual(info);
    expect(activeStreamIds).toContain(id);
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIdToIndex.get(id)).toBe(0);
  });

  test("terminateStream should use swap-with-last for O(1) removal", () => {
    // Register 3 streams
    registerStream("s1", { title: "S1" });
    registerStream("s2", { title: "S2" });
    registerStream("s3", { title: "S3" });

    expect(activeStreamIds).toEqual(["s1", "s2", "s3"]);

    // Terminate the middle one ("s2")
    // swap-with-last logic: s2 (index 1) is replaced by s3 (index 2)
    terminateStream("s2");

    expect(activeStreams.has("s2")).toBe(false);
    expect(activeStreamIds).toEqual(["s1", "s3"]);
    expect(activeStreamIdToIndex.get("s1")).toBe(0);
    expect(activeStreamIdToIndex.get("s3")).toBe(1);
    expect(activeStreamIdToIndex.has("s2")).toBe(false);

    // Terminate s1
    terminateStream("s1");
    expect(activeStreamIds).toEqual(["s3"]);
    expect(activeStreamIdToIndex.get("s3")).toBe(0);
  });

  test("getRandomStreamId should return a valid stream from activeStreamIds", () => {
    registerStream("s1", { title: "S1" });
    registerStream("s2", { title: "S2" });

    const randomId = getRandomStreamId();
    expect(["s1", "s2"]).toContain(randomId);

    activeStreamIds.length = 0; // Simulate no active streams
    expect(getRandomStreamId()).toBe(null);
  });

  test("terminateStream should cleanup metadata Maps", () => {
    const id = "s1";
    registerStream(id, { title: "S1" });

    // Mock some metadata
    broadcasterSessions.set(id, new Set(["socket1"]));
    streamSquads.set(id, [{ username: "tester", split: 100 }]);

    terminateStream(id);

    expect(activeStreams.has(id)).toBe(false);
    expect(streamSquads.has(id)).toBe(false);
    // Note: broadcasterSessions is handled separately in socket logic but terminateStream
    // shouldn't break or leave activeStreams data.
    // Actually, terminateStream in my implementation does NOT clear broadcasterSessions
    // because that's managed by updateBroadcasterSession in socket handlers.
    // However, I should check that it clears activeStreams and mirrored state.
    expect(activeStreamIds.length).toBe(0);
  });
});
