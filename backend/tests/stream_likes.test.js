const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require("jsonwebtoken");

describe("Stream Likes Logic", () => {
  let clientSocket;
  let hostSocket;
  let port;
  let token;

  beforeAll((done) => {
    token = jwt.sign({ id: 1, username: "hostUser" }, JWT_SECRET);
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    if (clientSocket) clientSocket.disconnect();
    if (hostSocket) hostSocket.disconnect();
    io.close();
    server.close();
    done();
  });

  test("should toggle like status and broadcast count", (done) => {
    const streamId = "hostUser";

    hostSocket = new Client(`http://localhost:${port}`);
    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token });

      // Give it a moment to authenticate
      setTimeout(() => {
        hostSocket.emit("join-stream", { streamId, username: streamId });

        setTimeout(() => {
          clientSocket = new Client(`http://localhost:${port}`);
          clientSocket.on("connect", () => {
              clientSocket.emit("join-stream", { streamId, username: "viewerUser" });

              // When we join, we should get initial like-update
              clientSocket.once("like-update", (initialData) => {
                expect(initialData.likes).toBe(0);

                clientSocket.once("like-status", (status) => {
                  expect(status.isLiked).toBe(true);

                  clientSocket.once("like-update", (data) => {
                    expect(data.likes).toBe(1);

                    clientSocket.once("like-status", (status2) => {
                      expect(status2.isLiked).toBe(false);

                      clientSocket.once("like-update", (data2) => {
                        expect(data2.likes).toBe(0);
                        done();
                      });
                    });

                    // Toggle off
                    clientSocket.emit("like-stream", { streamId });
                  });
                });

                // Toggle on
                clientSocket.emit("like-stream", { streamId });
              });
          });
        }, 100);
      }, 100);
    });
  }, 10000);
});
