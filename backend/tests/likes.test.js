const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, activeStreams } = require("../server");

describe("Stream Likes", () => {
  let clientSocket, port;
  const waitFor = (s, e) => new Promise(r => s.once(e, r));

  beforeAll(() => new Promise(resolve => {
    server.listen(0, () => {
      port = server.address().port;
      resolve();
    });
  }));
  afterAll(() => new Promise(resolve => {
    io.close();
    server.close(resolve);
  }));
  beforeEach(() => new Promise(resolve => {
    clientSocket = new Client(`http://localhost:${port}`);
    clientSocket.on("connect", resolve);
  }));
  afterEach(() => {
    if (clientSocket && clientSocket.connected) clientSocket.disconnect();
    activeStreams.clear();
  });

  test("should like and toggle stream likes", async () => {
    const streamId = "test-like";
    activeStreams.set(streamId, { streamer: "test", likedBy: new Set() });
    clientSocket.emit("join-stream", streamId);
    await waitFor(clientSocket, "room-users-update");

    const update1 = waitFor(clientSocket, "like-update");
    clientSocket.emit("like-stream", { streamId });
    expect((await update1).likes).toBe(1);

    const update2 = waitFor(clientSocket, "like-update");
    clientSocket.emit("like-stream", { streamId });
    expect((await update2).likes).toBe(0);
  });
});
