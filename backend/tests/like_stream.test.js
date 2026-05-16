const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, JWT_SECRET, activeStreams } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Likes Functionality", () => {
  let ioServer, clientSocket, port;

  beforeAll((done) => {
    ioServer = server;
    if (ioServer.listening) {
        port = ioServer.address().port;
        done();
    } else {
        ioServer.listen(0, () => {
          port = ioServer.address().port;
          done();
        });
    }
  });

  afterAll((done) => {
    ioServer.close();
    done();
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`, {
      transports: ['websocket'],
      forceNew: true
    });
    clientSocket.on("connect", done);
  });

  afterEach(() => {
    if (clientSocket.connected) {
      clientSocket.disconnect();
    }
    activeStreams.clear();
  });

  test("should toggle like and broadcast update", (done) => {
    const streamId = "testHost";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    clientSocket.emit("register-auth", { token });

    // Small delay to ensure auth is processed
    setTimeout(() => {
      clientSocket.emit("join-stream", { streamId, username: streamId });

      let likeCountUpdates = 0;
      clientSocket.on("like-update", ({ likes }) => {
        likeCountUpdates++;
        if (likeCountUpdates === 1) {
          // Initial join, likes should be 0
          expect(likes).toBe(0);
          clientSocket.emit("like-stream", { streamId });
        } else if (likeCountUpdates === 2) {
          // After like, likes should be 1
          expect(likes).toBe(1);
          clientSocket.emit("like-stream", { streamId });
        } else if (likeCountUpdates === 3) {
          // After unlike, likes should be 0
          expect(likes).toBe(0);
          done();
        }
      });
    }, 500);
  });
});
