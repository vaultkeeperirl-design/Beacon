const Client = require("socket.io-client");
const { server, io, JWT_SECRET, activeStreams } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Likes (like-stream)", () => {
  let port;
  let clientSocket;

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

  afterEach(() => {
    if (clientSocket) clientSocket.close();
  });

  test("Should toggle likes and broadcast update", (done) => {
    const streamer = "streamer1", viewer = "viewer1";
    const token = jwt.sign({ username: viewer }, JWT_SECRET);
    clientSocket = Client(`http://localhost:${port}`);
    clientSocket.on("connect", () => {
      activeStreams.set(streamer, { streamer, likedBy: new Set() });
      clientSocket.emit("join-stream", { streamId: streamer, username: viewer });
      setTimeout(() => {
        clientSocket.emit("register-auth", { token });
        setTimeout(() => {
          let updates = 0;
          clientSocket.on("like-update", ({ likes }) => {
            updates++;
            if (updates === 1) {
              expect(likes).toBe(1);
              clientSocket.emit("like-stream", { streamId: streamer });
            } else if (updates === 2) {
              expect(likes).toBe(0);
              done();
            }
          });
          clientSocket.emit("like-stream", { streamId: streamer });
        }, 50);
      }, 50);
    });
  });
});
