const Client = require("socket.io-client");
const { server, io } = require("../server");
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../server');

describe("Like Feature", () => {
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

  test("should allow viewer to like a stream and broadcast the update", (done) => {
    const streamId = "like-stream-test";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    // Authenticate host
    hostSocket.emit("register-auth", { token });

    // Small delay to ensure auth is processed
    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId, username: streamId });

      hostSocket.once("room-users-update", () => {
        viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

        viewerSocket.once("room-users-update", () => {
          viewerSocket.on("like-update", (data) => {
            try {
              expect(data.streamId).toBe(streamId);
              expect(data.likes).toBe(1);
              done();
            } catch (error) {
              done(error);
            }
          });

          viewerSocket.emit("like-stream", { streamId });
        });
      });
    }, 100);
  });

  test("should increment likes multiple times from different/same viewers", (done) => {
    const streamId = "multi-like-test";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    hostSocket.emit("register-auth", { token });

    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId, username: streamId });

      hostSocket.once("room-users-update", () => {
        viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

        viewerSocket.once("room-users-update", () => {
          let likeCount = 0;
          viewerSocket.on("like-update", (data) => {
            likeCount++;
            if (likeCount === 2) {
              try {
                expect(data.likes).toBe(2);
                done();
              } catch (error) {
                done(error);
              }
            }
          });

          viewerSocket.emit("like-stream", { streamId });
          viewerSocket.emit("like-stream", { streamId });
        });
      });
    }, 100);
  });
});
