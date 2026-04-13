const {
  activeStreams,
  activeStreamIds,
  streamIdToIndex,
  addActiveStream,
  removeActiveStream,
  getRandomStreamId,
  server,
  io
} = require("../server");

describe("Bolt: getRandomStreamId O(1) Optimization", () => {
  let port;

  beforeAll((done) => {
    server.listen(() => {
      port = server.address().port;
      done();
    });
  });

  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    streamIdToIndex.clear();
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  test("addActiveStream should maintain O(1) tracking structures", () => {
    const streamId = "test-stream-1";
    const info = { title: "Test", streamer: "tester" };

    addActiveStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(streamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test("removeActiveStream should maintain O(1) tracking structures with swap-with-last", () => {
    addActiveStream("s1", { title: "Stream 1" });
    addActiveStream("s2", { title: "Stream 2" });
    addActiveStream("s3", { title: "Stream 3" });

    // Initial state: ["s1", "s2", "s3"]
    expect(activeStreamIds).toEqual(["s1", "s2", "s3"]);
    expect(streamIdToIndex.get("s1")).toBe(0);
    expect(streamIdToIndex.get("s2")).toBe(1);
    expect(streamIdToIndex.get("s3")).toBe(2);

    // Remove "s1" (the first element). Should swap with "s3"
    removeActiveStream("s1");

    // After remove "s1": ["s3", "s2"]
    expect(activeStreams.has("s1")).toBe(false);
    expect(activeStreamIds).not.toContain("s1");
    expect(activeStreamIds).toEqual(["s3", "s2"]);
    expect(streamIdToIndex.get("s3")).toBe(0);
    expect(streamIdToIndex.get("s2")).toBe(1);
    expect(activeStreamIds.length).toBe(2);

    // Remove "s3" (now at index 0). Should swap with "s2"
    removeActiveStream("s3");

    // After remove "s3": ["s2"]
    expect(activeStreamIds).toEqual(["s2"]);
    expect(streamIdToIndex.get("s2")).toBe(0);
  });

  test("getRandomStreamId should return a valid stream or null", () => {
    expect(getRandomStreamId()).toBeNull();

    addActiveStream("s1", { title: "S1" });
    expect(getRandomStreamId()).toBe("s1");

    addActiveStream("s2", { title: "S2" });
    const random = getRandomStreamId();
    expect(["s1", "s2"]).toContain(random);
  });

  test("performance simulation for random selection", () => {
    const count = 1000;
    for (let i = 0; i < count; i++) {
      addActiveStream(`stream-${i}`, { title: `Stream ${i}` });
    }

    expect(activeStreamIds.length).toBe(count);

    // Selecting 10000 times should be very fast
    const start = Date.now();
    for (let i = 0; i < 10000; i++) {
      getRandomStreamId();
    }
    const end = Date.now();
    console.log(`10000 random selections from 1000 streams took ${end - start}ms`);
    expect(end - start).toBeLessThan(100); // Should be very fast
  });
});
