const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, activeStreams } = require("../server");

describe("Stream Likes Logic", () => {
  let clientSocket;
  let port;

  const waitFor = (socket, event) => {
    return new Promise((resolve) => {
      socket.once(event, resolve);
    });
  };

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(() => {
      done();
    });
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`);
    clientSocket.on("connect", done);
  });

  afterEach(() => {
    if (clientSocket.connected) clientSocket.disconnect();
    activeStreams.clear();
  });

  test("should toggle like on a stream and broadcast updated count", async () => {
    const streamId = "test-stream";

    // Manually set an active stream
    activeStreams.set(streamId, {
      title: "Test",
      tags: "test",
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket.emit("join-stream", streamId);
    await waitFor(clientSocket, "room-users-update");

    const updatePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });

    const info = await updatePromise;
    expect(info.likeCount).toBe(1);

    const updatePromise2 = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });

    const info2 = await updatePromise2;
    expect(info2.likeCount).toBe(0);
  });

  test("should identify unique likes by socket.id for guests", async () => {
    const streamId = "test-stream-2";
    activeStreams.set(streamId, {
      title: "Test",
      tags: "test",
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket.emit("join-stream", streamId);
    await waitFor(clientSocket, "room-users-update");

    const clientSocket2 = new Client(`http://localhost:${port}`);
    await new Promise(r => clientSocket2.on("connect", r));
    clientSocket2.emit("join-stream", streamId);
    await waitFor(clientSocket2, "room-users-update");

    // First like
    const p1 = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });
    const i1 = await p1;
    expect(i1.likeCount).toBe(1);

    // Second like from different guest
    const p2 = waitFor(clientSocket, "stream-info-updated");
    clientSocket2.emit("like-stream", { streamId });
    const i2 = await p2;
    expect(i2.likeCount).toBe(2);

    clientSocket2.disconnect();
  });
});
