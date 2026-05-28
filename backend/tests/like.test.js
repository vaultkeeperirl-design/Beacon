const Client = require("socket.io-client");
const { server, io } = require("../server");
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../server');

describe("Stream Liking Feature", () => {
  let hostSocket;
  let viewerSocket;
  let port;

  beforeAll((done) => {
    // Listen on port 0 to get a random available port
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
    hostSocket = new Client(`http://localhost:${port}`);
    viewerSocket = new Client(`http://localhost:${port}`);

    let connectedCount = 0;
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) done();
    };

    hostSocket.on("connect", onConnect);
    viewerSocket.on("connect", onConnect);
  });

  afterEach(() => {
    if (hostSocket.connected) hostSocket.disconnect();
    if (viewerSocket.connected) viewerSocket.disconnect();
  });

  test("should allow users to like a stream and broadcast the update", (done) => {
    const streamId = "like-test-stream";
    const visitorId = "guest-123";

    // Authenticate host to activate stream
    const token = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token });

    hostSocket.emit("join-stream", { streamId, username: streamId });
    viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

    viewerSocket.once("stream-info-updated", (info) => {
      // First update might be from joining, we want to wait for the like update
      if (info.likeCount === 0) {
        viewerSocket.on("stream-info-updated", (updatedInfo) => {
          try {
            if (updatedInfo.likeCount === 1) {
              expect(updatedInfo.id).toBe(streamId);
              done();
            }
          } catch (error) {
            done(error);
          }
        });

        viewerSocket.emit("like-stream", { streamId, visitorId });
      } else if (info.likeCount === 1) {
          // Already liked (race condition or early broadcast)
          done();
      }
    });
  });

  test("should toggle like state on multiple emissions", (done) => {
    const streamId = "toggle-test-stream";
    const visitorId = "guest-456";

    const token = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token });

    hostSocket.emit("join-stream", { streamId, username: streamId });
    viewerSocket.emit("join-stream", { streamId, username: "viewer2" });

    let updateCount = 0;
    viewerSocket.on("stream-info-updated", (info) => {
      // Ignore initial joins
      if (info.likeCount === 0 && updateCount === 0) return;

      updateCount++;

      if (updateCount === 1) {
        expect(info.likeCount).toBe(1);
        // Toggle off
        viewerSocket.emit("like-stream", { streamId, visitorId });
      } else if (updateCount === 2) {
        expect(info.likeCount).toBe(0);
        done();
      }
    });

    // Start by liking
    viewerSocket.emit("like-stream", { streamId, visitorId });
  });

  test("should handle authenticated users liking a stream", (done) => {
    const streamId = "auth-like-stream";
    const authViewerUsername = "authViewer";

    const hostToken = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket.emit("register-auth", { token: hostToken });
    hostSocket.emit("join-stream", { streamId, username: streamId });

    const viewerToken = jwt.sign({ username: authViewerUsername }, JWT_SECRET);
    viewerSocket.emit("register-auth", { token: viewerToken });
    viewerSocket.emit("join-stream", { streamId, username: authViewerUsername });

    viewerSocket.once("stream-info-updated", (info) => {
      viewerSocket.on("stream-info-updated", (updatedInfo) => {
        if (updatedInfo.likeCount === 1) {
          done();
        }
      });
      // Authenticated users don't need visitorId
      viewerSocket.emit("like-stream", { streamId });
    });
  });
});
