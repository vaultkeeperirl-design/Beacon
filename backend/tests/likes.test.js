const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Like Functionality", () => {
  let clientSocket, hostSocket;
  let port;
  const username = "testuser";
  const hostName = "hostuser";
  let token;

  beforeAll((done) => {
    server.listen(() => {
      port = server.address().port;
      token = jwt.sign({ username }, JWT_SECRET);
      done();
    });
  });

  afterAll(() => {
    server.close();
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`);
    hostSocket = new Client(`http://localhost:${port}`);

    let count = 0;
    const checkDone = () => {
        count++;
        if (count === 2) done();
    };

    clientSocket.on("connect", () => {
        clientSocket.emit("register-auth", { token });
        checkDone();
    });
    hostSocket.on("connect", checkDone);
  });

  afterEach(() => {
    clientSocket.close();
    hostSocket.close();
  });

  test("should toggle like and broadcast update", (done) => {
    const hostToken = jwt.sign({ username: hostName }, JWT_SECRET);

    hostSocket.emit("register-auth", { token: hostToken });

    // Wait a bit for auth to process
    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId: hostName, username: hostName });

      setTimeout(() => {
        clientSocket.emit("join-stream", { streamId: hostName, username: username });

        clientSocket.on("like-update", (data) => {
          expect(data.streamId).toBe(hostName);
          expect(data.likes).toBe(1);

          // Toggle off
          clientSocket.off("like-update");
          clientSocket.on("like-update", (dataOff) => {
             expect(dataOff.likes).toBe(0);
             done();
          });
          clientSocket.emit("like-stream", { streamId: hostName });
        });

        setTimeout(() => {
          clientSocket.emit("like-stream", { streamId: hostName });
        }, 100);
      }, 100);
    }, 100);
  });

  test("REST API should return like count", (done) => {
    const hostToken = jwt.sign({ username: "resthost" }, JWT_SECRET);
    hostSocket.emit("register-auth", { token: hostToken });

    setTimeout(() => {
      hostSocket.emit("join-stream", { streamId: "resthost", username: "resthost" });

      setTimeout(() => {
        // Make sure client is in room
        clientSocket.emit("join-stream", { streamId: "resthost", username: username });

        setTimeout(() => {
          // Like the stream
          clientSocket.emit("like-stream", { streamId: "resthost" });

          setTimeout(async () => {
            const res = await request(server).get("/api/streams/resthost");
            expect(res.status).toBe(200);
            expect(res.body.likes).toBe(1);
            expect(res.body.likedBy).toBeUndefined();
            done();
          }, 100);
        }, 100);
      }, 100);
    }, 100);
  });
});
