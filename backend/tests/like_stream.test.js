const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require("jsonwebtoken");

describe("Like Stream Functionality", () => {
  let clientSocket;
  let port;

  beforeAll((done) => {
    server.listen(() => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close();
    done();
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`);
    clientSocket.on("connect", done);
  });

  afterEach((done) => {
    if (clientSocket.connected) {
      clientSocket.disconnect();
    }
    done();
  });

  test("should toggle like and broadcast update for authenticated user", (done) => {
    const streamId = "testuser"; // username must match streamId to be broadcaster
    const token = jwt.sign({ username: "testuser" }, JWT_SECRET);

    clientSocket.emit("register-auth", { token });

    clientSocket.emit("join-stream", { streamId, username: "testuser" });

    // Wait for stream to be active
    setTimeout(() => {
      clientSocket.on("stream-info-updated", (info) => {
        if (info.likeCount === 1) {
          expect(info.likeCount).toBe(1);
          done();
        }
      });

      clientSocket.emit("like-stream", { streamId });
    }, 100);
  });

  test("should toggle like and broadcast update for guest user with visitorId", (done) => {
    const streamId = "hoststream";
    const hostToken = jwt.sign({ username: "hoststream" }, JWT_SECRET);

    const hostSocket = new Client(`http://localhost:${port}`);
    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token: hostToken });
      hostSocket.emit("join-stream", {
        streamId: "hoststream",
        username: "hoststream",
      });

      setTimeout(() => {
        clientSocket.emit("join-stream", {
          streamId: "hoststream",
          username: "Guest",
        });

        clientSocket.on("stream-info-updated", (info) => {
          if (info.likeCount === 1) {
            expect(info.likeCount).toBe(1);
            hostSocket.disconnect();
            done();
          }
        });

        clientSocket.emit("like-stream", {
          streamId: "hoststream",
          visitorId: "guest123",
        });
      }, 100);
    });
  });
});
