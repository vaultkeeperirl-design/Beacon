const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, activeStreams, JWT_SECRET } = require("../server");
const request = require("supertest");
const jwt = require("jsonwebtoken");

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

  test("should toggle likes and broadcast updated count", async () => {
    const streamId = "test-stream-" + Date.now();

    // Simulate active stream
    activeStreams.set(streamId, {
      title: "Test Stream",
      tags: "test",
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket.emit("join-stream", streamId);
    await waitFor(clientSocket, "room-users-update");

    // Client likes the stream
    let updatePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });
    let info = await updatePromise;
    expect(info.likeCount).toBe(1);

    // Client unlikes the stream
    updatePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });
    info = await updatePromise;
    expect(info.likeCount).toBe(0);
  });

  test("REST API should return likeCount", async () => {
    const streamId = "api-stream-" + Date.now();
    const likedBy = new Set(["user1", "user2"]);

    activeStreams.set(streamId, {
      title: "API Stream",
      tags: "api",
      streamer: streamId,
      likedBy: likedBy
    });

    const response = await request(server).get(`/api/streams/${streamId}`);
    expect(response.status).toBe(200);
    expect(response.body.likeCount).toBe(2);
    expect(response.body.likedBy).toBeUndefined();
  });

  test("update-stream-info should preserve likes", async () => {
    const streamId = "meta-stream-" + Date.now();
    const likedBy = new Set(["user1"]);

    activeStreams.set(streamId, {
      title: "Initial Title",
      tags: "initial",
      streamer: streamId,
      likedBy: likedBy
    });

    const token = jwt.sign({ username: streamId }, JWT_SECRET);
    clientSocket.emit("register-auth", { token });

    // Give a moment for auth to process
    await new Promise(resolve => setTimeout(resolve, 100));

    clientSocket.emit("join-stream", streamId);
    await waitFor(clientSocket, "room-users-update");

    const updatePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("update-stream-info", {
      streamId,
      title: "New Title",
      tags: "new"
    });

    const info = await updatePromise;
    expect(info.title).toBe("New Title");
    expect(info.likeCount).toBe(1);

    const streamInMap = activeStreams.get(streamId);
    expect(streamInMap.likedBy.size).toBe(1);
  });
});
