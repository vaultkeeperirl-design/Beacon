const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require("jsonwebtoken");

describe("Stream Like Functionality", () => {
  let clientSocket;
  let clientSocket2;
  let port;

  const waitFor = (socket, event) => {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Timeout waiting for event: ${event}`)), 5000);
      socket.once(event, (data) => {
        clearTimeout(timeout);
        resolve(data);
      });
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
    clientSocket2 = new Client(`http://localhost:${port}`);

    let connectedCount = 0;
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) done();
    };

    clientSocket.on("connect", onConnect);
    clientSocket2.on("connect", onConnect);
  });

  afterEach(() => {
    if (clientSocket.connected) clientSocket.disconnect();
    if (clientSocket2.connected) clientSocket2.disconnect();
  });

  test("should toggle like and receive personalized metadata", async () => {
    const streamId = "teststreamlike";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    // Client 1 joins as host
    clientSocket.emit('register-auth', { token });

    // Wait for auth to process
    await new Promise(r => setTimeout(r, 500));

    const joinPromise = waitFor(clientSocket, "room-users-update");
    clientSocket.emit("join-stream", streamId);
    await joinPromise;

    // Client 2 joins as viewer
    const joinPromise2 = waitFor(clientSocket2, "stream-info-updated");
    clientSocket2.emit("join-stream", streamId);
    const initialInfo = await joinPromise2;

    expect(initialInfo.likesCount).toBe(0);
    expect(initialInfo.hasLiked).toBe(false);

    // Client 2 likes the stream
    const likeUpdatePromise = waitFor(clientSocket2, "stream-info-updated");

    // We also want to check that Client 1 gets the update with hasLiked: false
    const hostUpdatePromise = new Promise((resolve) => {
      const handler = (info) => {
          if (info.likesCount === 1) {
              clientSocket.off("stream-info-updated", handler);
              resolve(info);
          }
      };
      clientSocket.on("stream-info-updated", handler);
    });

    clientSocket2.emit("like-stream", { streamId });

    const [updatedInfo, hostInfo] = await Promise.all([likeUpdatePromise, hostUpdatePromise]);

    expect(updatedInfo.likesCount).toBe(1);
    expect(updatedInfo.hasLiked).toBe(true);

    expect(hostInfo.likesCount).toBe(1);
    expect(hostInfo.hasLiked).toBe(false);

    // Client 2 unlikes the stream
    const unlikeUpdatePromise = waitFor(clientSocket2, "stream-info-updated");
    clientSocket2.emit("like-stream", { streamId });

    const finalInfo = await unlikeUpdatePromise;
    expect(finalInfo.likesCount).toBe(0);
    expect(finalInfo.hasLiked).toBe(false);
  }, 15000);
});
