const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Like Functionality", () => {
  let hostSocket;
  let viewerSocket;
  let port;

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

  test("should initialize with 0 likes and allow toggling", (done) => {
    const streamId = "like-stream-1";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    hostSocket.emit("register-auth", { token });

    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId, username: streamId });
      viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

      viewerSocket.once("room-users-update", async () => {
        // Check REST API initial state
        const res = await request(server).get(`/api/streams/${streamId}`);
        expect(res.body.likes).toBe(0);

        viewerSocket.once("like-update", (data) => {
          try {
            expect(data.likes).toBe(1);

            viewerSocket.once("like-update", (data2) => {
              try {
                expect(data2.likes).toBe(0);
                done();
              } catch (e) { done(e); }
            });

            // Toggle off
            viewerSocket.emit("like-stream", { streamId });
          } catch (e) { done(e); }
        });

        viewerSocket.once("like-status", (data) => {
          try {
            expect(data.isLiked).toBe(true);
          } catch (e) { done(e); }
        });

        // Toggle on
        viewerSocket.emit("like-stream", { streamId });
      });
    }, 100);
  });

  test("should handle multiple unique likers", (done) => {
    const streamId = "like-stream-2";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    hostSocket.emit("register-auth", { token });

    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId, username: streamId });
      viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

      viewerSocket.once("room-users-update", () => {
        hostSocket.on("like-update", (data) => {
          if (data.likes === 2) {
            done();
          }
        });

        viewerSocket.emit("like-stream", { streamId });
        hostSocket.emit("like-stream", { streamId });
      });
    }, 100);
  });

  test("should sanitize stream info in updates", (done) => {
    const streamId = "like-stream-3";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    hostSocket.emit("register-auth", { token });

    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId, username: streamId });
      viewerSocket.emit("join-stream", { streamId, username: "viewer1" });

      viewerSocket.once("room-users-update", () => {
        viewerSocket.emit("like-stream", { streamId });

        viewerSocket.once("like-update", () => {
          viewerSocket.once("stream-info-updated", (info) => {
            try {
              expect(info.likes).toBe(1);
              expect(info.likedBy).toBeUndefined();
              done();
            } catch (e) { done(e); }
          });

          hostSocket.emit("update-stream-info", { streamId, title: "New Title" });
        });
      });
    }, 100);
  });
});
