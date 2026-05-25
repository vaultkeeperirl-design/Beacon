const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Likes (Forge Implementation)", () => {
  let port;
  let broadcasterSocket, viewerSocket;

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  beforeEach((done) => {
    broadcasterSocket = new Client(`http://localhost:${port}`);
    viewerSocket = new Client(`http://localhost:${port}`);

    let connectedCount = 0;
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) done();
    };

    broadcasterSocket.on("connect", onConnect);
    viewerSocket.on("connect", onConnect);
  });

  afterEach(() => {
    if (broadcasterSocket.connected) broadcasterSocket.disconnect();
    if (viewerSocket.connected) viewerSocket.disconnect();
  });

  test("should allow toggling likes and broadcast sanitized info", (done) => {
    const streamId = "test-stream-likes";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    broadcasterSocket.emit("register-auth", { token });

    setTimeout(() => {
      broadcasterSocket.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        viewerSocket.emit("join-stream", streamId);

        viewerSocket.once("stream-info-updated", (info) => {
          expect(info.likeCount).toBe(0);
          expect(info.likedBy).toBeUndefined();

          viewerSocket.emit("like-stream", streamId);

          viewerSocket.once("stream-info-updated", (info2) => {
            expect(info2.likeCount).toBe(1);
            expect(info2.likedBy).toBeUndefined();

            viewerSocket.emit("like-stream", streamId);

            viewerSocket.once("stream-info-updated", (info3) => {
              expect(info3.likeCount).toBe(0);
              expect(info3.likedBy).toBeUndefined();
              done();
            });
          });
        });
      }, 500);
    }, 500);
  }, 10000);

  test("should track multiple unique likes correctly", (done) => {
    const streamId = "multi-likes";
    const viewer2 = new Client(`http://localhost:${port}`);
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    viewer2.on("connect", () => {
      broadcasterSocket.emit("register-auth", { token });

      setTimeout(() => {
        broadcasterSocket.emit("join-stream", { streamId, username: streamId });

        setTimeout(() => {
          viewerSocket.emit("join-stream", streamId);
          viewer2.emit("join-stream", streamId);

          setTimeout(() => {
            viewerSocket.emit("like-stream", streamId);
            viewer2.emit("like-stream", streamId);

            setTimeout(() => {
              viewerSocket.emit("like-stream", streamId); // Toggle off one

              viewerSocket.once("stream-info-updated", (info) => {
                expect(info.likeCount).toBe(1);
                viewer2.disconnect();
                done();
              });
            }, 500);
          }, 500);
        }, 500);
      }, 500);
    });
  }, 10000);
});
