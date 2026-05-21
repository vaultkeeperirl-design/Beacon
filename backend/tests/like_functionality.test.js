const Client = require("socket.io-client");
const { server, io } = require("../server");

describe("Like Functionality", () => {
  let client1, client2, port;

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  beforeEach((done) => {
    client1 = Client(`http://localhost:${port}`);
    client2 = Client(`http://localhost:${port}`);
    let connected = 0;
    const checkConnected = () => {
      connected++;
      if (connected === 2) done();
    };
    client1.on("connect", checkConnected);
    client2.on("connect", checkConnected);
  });

  afterEach(() => {
    client1.disconnect();
    client2.disconnect();
  });

  test("should allow users to like a stream and broadcast updates", (done) => {
    const streamId = "hostUser";

    // Manually setup host auth on the server side
    for (const [id, socket] of io.sockets.sockets) {
      if (id === client1.id) {
        socket.isAuthenticated = true;
        socket.username = streamId;
      }
    }

    client1.emit("join-stream", { streamId, username: streamId });

    client1.on("stream-info-updated", (info) => {
      if (info.streamer === streamId && info.likesCount === 0) {
        // Host has joined and stream is active
        client2.emit("join-stream", { streamId, username: "viewerUser" });

        client2.on("stream-info-updated", (info2) => {
          if (info2.likesCount === 0 && info2.hasLiked === false) {
            // Client 2 joined and received initial state
            client2.emit("like-stream");
          } else if (info2.likesCount === 1 && info2.hasLiked === true) {
            // Success!
            done();
          }
        });
      }
    });
  });
});
