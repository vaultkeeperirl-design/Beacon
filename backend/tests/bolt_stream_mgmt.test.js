
// backend/tests/bolt_stream_mgmt.test.js

// Mock the db module before requiring server
jest.mock("../db", () => ({
  prepare: () => ({ run: () => {}, get: () => ({ credits: 0 }), all: () => [] }),
  transaction: (fn) => fn,
  exec: () => {},
  pragma: () => {}
}));

const { activateStream, deactivateStream, getRandomStreamId, activeStreamIds, activeStreams, streamIdToIndex } = require("../server");

describe("Bolt: Stream Management Optimization", () => {
  beforeEach(() => {
    // Clear state
    activeStreamIds.length = 0;
    activeStreams.clear();
    streamIdToIndex.clear();
  });

  test("activateStream should add to all data structures", () => {
    activateStream("stream1", { streamer: "user1" });
    expect(activeStreams.has("stream1")).toBe(true);
    expect(activeStreamIds).toContain("stream1");
    expect(streamIdToIndex.get("stream1")).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test("activateStream should update existing stream without adding new ID", () => {
    activateStream("stream1", { streamer: "user1", title: "old" });
    activateStream("stream1", { streamer: "user1", title: "new" });

    expect(activeStreams.get("stream1").title).toBe("new");
    expect(activeStreamIds.length).toBe(1);
    expect(streamIdToIndex.get("stream1")).toBe(0);
  });

  test("deactivateStream should remove from all data structures using swap-with-last", () => {
    activateStream("s1", { v: 1 });
    activateStream("s2", { v: 2 });
    activateStream("s3", { v: 3 });

    // s1 at index 0, s2 at 1, s3 at 2
    deactivateStream("s2");

    expect(activeStreams.has("s2")).toBe(false);
    expect(streamIdToIndex.has("s2")).toBe(false);
    expect(activeStreamIds.length).toBe(2);

    // s3 should have been moved to index 1
    expect(activeStreamIds[1]).toBe("s3");
    expect(streamIdToIndex.get("s3")).toBe(1);
  });

  test("getRandomStreamId should return null when no streams", () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test("getRandomStreamId should return a valid stream ID", () => {
    activateStream("s1", {});
    activateStream("s2", {});
    const id = getRandomStreamId();
    expect(["s1", "s2"]).toContain(id);
  });
});
