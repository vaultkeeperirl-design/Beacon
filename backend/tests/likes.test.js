const { server, io, activeStreams } = require("../server");
const Client = require("socket.io-client");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../server");

describe("Stream Likes Logic", () => {
  let clientSocket, hostSocket, port;
  const streamId = "test-stream-likes";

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
    hostSocket = new Client(`http://localhost:${port}`);

    let connected = 0;
    const onConnect = () => {
      connected++;
      if (connected === 2) done();
    };
    clientSocket.on("connect", onConnect);
    hostSocket.on("connect", onConnect);
  });

  afterEach(() => {
    clientSocket.disconnect();
    hostSocket.disconnect();
    activeStreams.delete(streamId);
  });

  test("should receive initial likeCount on join", async () => {
    // Setup active stream by host
    const token = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token });
    hostSocket.emit("join-stream", streamId);

    await new Promise(r => setTimeout(r, 100)); // wait for host join

    const infoPromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("join-stream", streamId);

    const info = await infoPromise;
    expect(info.likeCount).toBe(0);
  });

  test("should toggle like for authenticated user", async () => {
    // Setup host
    const hostToken = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { hostToken });
    hostSocket.emit("join-stream", streamId);

    // Setup authenticated viewer
    const viewerUsername = "viewer1";
    const viewerToken = jwt.sign({ username: viewerUsername }, JWT_SECRET);
    clientSocket.emit("register-auth", { token: viewerToken });
    clientSocket.emit("join-stream", streamId);

    await new Promise(r => setTimeout(r, 100));

    // Like
    const likePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });
    let info = await likePromise;
    expect(info.likeCount).toBe(1);

    // Unlike
    const unlikePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId });
    info = await unlikePromise;
    expect(info.likeCount).toBe(0);
  });

  test("should toggle like for guest user using visitorId", async () => {
    const hostToken = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token: hostToken });
    hostSocket.emit("join-stream", streamId);

    clientSocket.emit("join-stream", streamId);
    await new Promise(r => setTimeout(r, 100));

    const visitorId = "guest-123";

    // Like
    const likePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId, visitorId });
    let info = await likePromise;
    expect(info.likeCount).toBe(1);

    // Unlike
    const unlikePromise = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId, visitorId });
    info = await unlikePromise;
    expect(info.likeCount).toBe(0);
  });

  test("should maintain unique likes across different users", async () => {
    const hostToken = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token: hostToken });
    hostSocket.emit("join-stream", streamId);

    const visitor1 = "guest-1";
    const visitor2 = "guest-2";

    // Visitor 1 likes
    const p1 = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId, visitorId: visitor1 });
    await p1;

    // Visitor 2 likes
    const p2 = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId, visitorId: visitor2 });
    let info = await p2;
    expect(info.likeCount).toBe(2);

    // Visitor 1 unlikes
    const p3 = waitFor(clientSocket, "stream-info-updated");
    clientSocket.emit("like-stream", { streamId, visitorId: visitor1 });
    info = await p3;
    expect(info.likeCount).toBe(1);
  });
});
