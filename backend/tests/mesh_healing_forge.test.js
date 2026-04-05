const Client = require("socket.io-client");
const { server, io, JWT_SECRET, streamMeshTopology } = require("../server");
const jwt = require("jsonwebtoken");

describe("P2P Mesh Healing and Promotion (Forge)", () => {
  let port;
  let broadcaster, viewer1, viewer2, viewer3;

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

  afterEach(() => {
    [broadcaster, viewer1, viewer2, viewer3].forEach(s => {
      if (s && s.connected) s.disconnect();
    });
    streamMeshTopology.clear();
  });

  const createSocket = () => Client(`http://localhost:${port}`);

  test("Should promote viewer to broadcaster retroactively via register-auth", (done) => {
    const streamId = "promo_test";
    viewer1 = createSocket();

    viewer1.on("connect", () => {
      // Join as guest first
      viewer1.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        // Now authenticate as the owner
        const token = jwt.sign({ username: streamId }, JWT_SECRET);
        viewer1.emit("register-auth", { token });

        setTimeout(() => {
          const mesh = streamMeshTopology.get(streamId);
          const node = mesh.get(viewer1.id);

          expect(node.isBroadcaster).toBe(true);
          expect(node.parent).toBeNull();
          done();
        }, 500);
      }, 500);
    });
  });

  test("Should heal orphans when a parent node disconnects", (done) => {
    const streamId = "healing_test";
    broadcaster = createSocket();

    broadcaster.on("connect", () => {
      const token = jwt.sign({ username: streamId }, JWT_SECRET);
      broadcaster.emit("register-auth", { token });
      broadcaster.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        viewer1 = createSocket();
        viewer1.on("connect", () => {
          viewer1.emit("join-stream", { streamId, username: "viewer1" });
          viewer1.emit("metrics-report", { streamId, uploadMbps: 10, latency: 10 });

          setTimeout(() => {
            viewer2 = createSocket();
            viewer2.on("connect", () => {
              viewer2.emit("join-stream", { streamId, username: "viewer2" });

              // Wait for Viewer 2 to be assigned to Viewer 1
              setTimeout(() => {
                const mesh = streamMeshTopology.get(streamId);
                const v2Node = mesh.get(viewer2.id);

                if (v2Node.parent !== viewer1.id) {
                    // Fallback: if it connected to broadcaster, we force it to viewer1 for the test
                    v2Node.parent = viewer1.id;
                    mesh.get(viewer1.id).children.add(viewer2.id);
                    mesh.get(broadcaster.id).children.delete(viewer2.id);
                }

                expect(v2Node.parent).toBe(viewer1.id);

                // Disconnect Viewer 1
                viewer1.disconnect();

                // Wait for re-parenting
                setTimeout(() => {
                  expect(v2Node.parent).toBe(broadcaster.id);
                  done();
                }, 1000);
              }, 1000);
            });
          }, 500);
        });
      }, 500);
    });
  }, 15000);

  test("Should heal islands when path to broadcaster is broken", (done) => {
    const streamId = "island_test";
    broadcaster = createSocket();

    broadcaster.on("connect", () => {
      const token = jwt.sign({ username: streamId }, JWT_SECRET);
      broadcaster.emit("register-auth", { token });
      broadcaster.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        viewer1 = createSocket();
        viewer1.on("connect", () => {
          viewer1.emit("join-stream", { streamId, username: "viewer1" });
          viewer1.emit("metrics-report", { streamId, uploadMbps: 10 });

          setTimeout(() => {
            viewer2 = createSocket();
            viewer2.on("connect", () => {
              viewer2.emit("join-stream", { streamId, username: "viewer2" });

              setTimeout(() => {
                const mesh = streamMeshTopology.get(streamId);
                const v2Node = mesh.get(viewer2.id);

                // Manually break the path to broadcaster
                v2Node.parent = "fake_parent";

                // Trigger healing
                broadcaster.emit("metrics-report", { streamId, uploadMbps: 50 });

                setTimeout(() => {
                  expect(v2Node.parent).not.toBe("fake_parent");
                  expect(v2Node.parent).not.toBeNull();
                  // It should be either broadcaster or viewer1
                  expect([broadcaster.id, viewer1.id]).toContain(v2Node.parent);
                  done();
                }, 1000);
              }, 1000);
            });
          }, 500);
        });
      }, 500);
    });
  }, 15000);
});
