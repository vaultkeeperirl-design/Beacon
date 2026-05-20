const Client = require("socket.io-client");
const { server, io, JWT_SECRET, activeStreams } = require("../server");
const jwt = require('jsonwebtoken');

describe("Like Functionality", () => {
  let port;
  let clientSocket1;
  let clientSocket2;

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
    if (clientSocket1) clientSocket1.close();
    if (clientSocket2) clientSocket2.close();
    activeStreams.clear();
  });

  test("Should allow a guest to like and unlike a stream", (done) => {
    const streamId = "host1";

    // Setup active stream
    activeStreams.set(streamId, {
      title: "Test Stream",
      tags: "test",
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket1 = Client(`http://localhost:${port}`);

    clientSocket1.on("connect", () => {
      clientSocket1.emit("join-stream", { streamId });

      clientSocket1.on("stream-info-updated", (info) => {
        if (info.likesCount === 1) {
          expect(info.hasLiked).toBe(true);
          expect(info.likesCount).toBe(1);

          // Unlike
          clientSocket1.emit("like-stream", { streamId });
        } else if (info.likesCount === 0 && info.hasLiked === false) {
           // Success
           done();
        }
      });

      // Give a small delay to ensure join-stream is processed
      setTimeout(() => {
        clientSocket1.emit("like-stream", { streamId });
      }, 100);
    });
  });

  test("Should show personalized hasLiked status for different users", (done) => {
    const streamId = "host1";
    const user2 = "user2";
    const token2 = jwt.sign({ username: user2 }, JWT_SECRET);

    activeStreams.set(streamId, {
      title: "Test Stream",
      tags: "test",
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket1 = Client(`http://localhost:${port}`);
    clientSocket2 = Client(`http://localhost:${port}`);

    let socket1Connected = false;
    let socket2Connected = false;

    const startTest = () => {
      if (socket1Connected && socket2Connected) {
        clientSocket1.emit("join-stream", { streamId });
        clientSocket2.emit("join-stream", { streamId, username: user2 });
        clientSocket2.emit("register-auth", { token: token2 });

        setTimeout(() => {
          // Client 1 likes the stream
          clientSocket1.emit("like-stream", { streamId });
        }, 200);
      }
    };

    clientSocket1.on("connect", () => {
      socket1Connected = true;
      startTest();
    });

    clientSocket2.on("connect", () => {
      socket2Connected = true;
      startTest();
    });

    clientSocket1.on("stream-info-updated", (info) => {
      if (info.likesCount === 1) {
        expect(info.hasLiked).toBe(true);
      }
    });

    clientSocket2.on("stream-info-updated", (info) => {
      if (info.likesCount === 1) {
        expect(info.hasLiked).toBe(false); // Socket 2 hasn't liked it yet
        done();
      }
    });
  });
});
