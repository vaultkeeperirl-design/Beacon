const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require("jsonwebtoken");

describe("Stream Like Functionality", () => {
  let port;
  let hostSocket, viewer1Socket, viewer2Socket;
  const hostUser = "hostUser";
  const tokenHost = jwt.sign({ username: hostUser }, JWT_SECRET);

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
    if (hostSocket && hostSocket.connected) hostSocket.disconnect();
    if (viewer1Socket && viewer1Socket.connected) viewer1Socket.disconnect();
    if (viewer2Socket && viewer2Socket.connected) viewer2Socket.disconnect();
  });

  test("Should toggle likes and broadcast updates to all viewers", (done) => {
    const streamId = hostUser;
    hostSocket = Client(`http://localhost:${port}`);

    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token: tokenHost });

      setTimeout(() => {
        hostSocket.emit("join-stream", { streamId, username: hostUser });

        setTimeout(() => {
          viewer1Socket = Client(`http://localhost:${port}`);
          viewer1Socket.on("connect", () => {
            viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });

            setTimeout(() => {
              viewer2Socket = Client(`http://localhost:${port}`);
              viewer2Socket.on("connect", () => {
                viewer2Socket.emit("join-stream", { streamId, username: "viewer2" });

                let viewer1UpdateReceived = false;
                let viewer2UpdateReceived = false;
                let hostUpdateReceived = false;

                const checkDone = () => {
                  if (viewer1UpdateReceived && viewer2UpdateReceived && hostUpdateReceived) {
                    done();
                  }
                };

                viewer1Socket.on("like-update", (data) => {
                  if (data.likes === 1 && data.isLiked === true) {
                    viewer1UpdateReceived = true;
                    checkDone();
                  }
                });

                viewer2Socket.on("like-update", (data) => {
                  if (data.likes === 1) {
                    viewer2UpdateReceived = true;
                    checkDone();
                  }
                });

                hostSocket.on("like-update", (data) => {
                  if (data.likes === 1) {
                    hostUpdateReceived = true;
                    checkDone();
                  }
                });

                // When viewer1 likes the stream
                viewer1Socket.emit("like-stream", { streamId });
              });
            }, 200);
          });
        }, 200);
      }, 200);
    });
  }, 10000);

  test("Should send initial like status on join", (done) => {
    const streamId = "hostUserJoin";
    const tokenHostJoin = jwt.sign({ username: streamId }, JWT_SECRET);
    hostSocket = Client(`http://localhost:${port}`);

    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token: tokenHostJoin });

      setTimeout(() => {
        hostSocket.emit("join-stream", { streamId, username: streamId });

        setTimeout(() => {
          viewer1Socket = Client(`http://localhost:${port}`);
          viewer1Socket.on("connect", () => {
            viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });

            // Viewer 1 likes it
            setTimeout(() => {
              viewer1Socket.emit("like-stream", { streamId });

              setTimeout(() => {
                viewer2Socket = Client(`http://localhost:${port}`);
                viewer2Socket.on("connect", () => {
                  viewer2Socket.on("like-update", (data) => {
                    if (data.likes === 1 && data.isLiked === false) {
                      done();
                    }
                  });
                  viewer2Socket.emit("join-stream", { streamId, username: "viewer2" });
                });
              }, 200);
            }, 200);
          });
        }, 200);
      }, 200);
    });
  }, 10000);
});
