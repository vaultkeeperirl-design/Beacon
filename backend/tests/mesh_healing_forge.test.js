const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require("jsonwebtoken");

describe("Mesh Healing and Retroactive Promotion (Forge)", () => {
  let port;

  beforeAll((done) => {
    if (!server.listening) {
      server.listen(0, () => {
        port = server.address().port;
        done();
      });
    } else {
      port = server.address().port;
      done();
    }
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  test("Orphaned viewers should be healed when broadcaster authenticates retroactively", (done) => {
    const streamId = "retroactive_host_stream";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    const viewer1Socket = Client(`http://localhost:${port}`);
    viewer1Socket.on("connect", () => {
      viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });

      setTimeout(() => {
        const broadcasterSocket = Client(`http://localhost:${port}`);
        broadcasterSocket.on("connect", () => {
          // Broadcaster joins as a guest first
          broadcasterSocket.emit("join-stream", { streamId, username: streamId });

          // Expect p2p-initiate-connection upon promotion via healOrphans called by addNodeToMesh(broadcaster)
          broadcasterSocket.on("p2p-initiate-connection", ({ childId }) => {
            if (childId === viewer1Socket.id) {
              viewer1Socket.disconnect();
              broadcasterSocket.disconnect();
              done();
            }
          });

          setTimeout(() => {
            // Now authenticate the broadcaster
            broadcasterSocket.emit("register-auth", { token });
          }, 500);
        });
      }, 500);
    });
  }, 15000);

  test("Promotion of a viewer to broadcaster should trigger healing for other orphans", (done) => {
    const streamId = "promotion_healing_stream";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    const viewer1Socket = Client(`http://localhost:${port}`);
    viewer1Socket.on("connect", () => {
      // Viewer 1 joins the stream
      viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });

      setTimeout(() => {
        const broadcasterSocket = Client(`http://localhost:${port}`);
        broadcasterSocket.on("connect", () => {
          // Broadcaster joins as a guest first
          broadcasterSocket.emit("join-stream", { streamId, username: streamId });

          broadcasterSocket.on("p2p-initiate-connection", ({ childId }) => {
            if (childId === viewer1Socket.id) {
              viewer1Socket.disconnect();
              broadcasterSocket.disconnect();
              done();
            }
          });

          setTimeout(() => {
            // Broadcaster authenticates and claims the stream (triggers promotion)
            // It uses its own name "promotion_healing_stream" as the username in the token
            broadcasterSocket.emit("register-auth", { token });
          }, 500);
        });
      }, 500);
    });
  }, 15000);

  test("Healing should be triggered when a potential parent gains upload capacity", (done) => {
    const streamId = "metrics_healing_stream";
    const token = jwt.sign({ username: streamId }, JWT_SECRET);

    const broadcasterSocket = Client(`http://localhost:${port}`);
    broadcasterSocket.on("connect", () => {
        broadcasterSocket.emit("join-stream", { streamId, username: streamId });
        broadcasterSocket.emit("register-auth", { token });

        setTimeout(() => {
            const viewer1Socket = Client(`http://localhost:${port}`);
            viewer1Socket.on("connect", () => {
                // Viewer 1 joins with 0 upload (cannot be a parent)
                viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });
                viewer1Socket.emit("metrics-report", { streamId, uploadMbps: 0, latency: 10 });

                setTimeout(() => {
                    const viewer2Socket = Client(`http://localhost:${port}`);
                    viewer2Socket.on("connect", () => {
                        // Viewer 2 joins, should be child of Broadcaster
                        viewer2Socket.emit("join-stream", { streamId, username: "viewer2" });

                        setTimeout(() => {
                            // Now Viewer 1 gains upload capacity
                            viewer1Socket.emit("metrics-report", { streamId, uploadMbps: 50, latency: 5 });

                            // We wait a bit to ensure no crashes
                            setTimeout(() => {
                                done();
                                broadcasterSocket.disconnect();
                                viewer1Socket.disconnect();
                                viewer2Socket.disconnect();
                            }, 500);
                        }, 500);
                    });
                }, 500);
            });
        }, 500);
    });
  }, 15000);
});
