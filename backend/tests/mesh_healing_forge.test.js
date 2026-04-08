const Client = require("socket.io-client");
const { server, io, streamMeshTopology } = require("../server");

describe("Mesh Healing and Broadcaster Promotion (Forge)", () => {
  let port;
  let hostSocket, viewer1Socket, viewer2Socket;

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
    if (hostSocket && hostSocket.connected) hostSocket.disconnect();
    if (viewer1Socket && viewer1Socket.connected) viewer1Socket.disconnect();
    if (viewer2Socket && viewer2Socket.connected) viewer2Socket.disconnect();
  });

  test("Should promote viewer to broadcaster and detach from parent", (done) => {
    const streamId = "promo_stream";
    const viewerId = "viewer1";

    // 1. Host joins
    hostSocket = Client(`http://localhost:${port}`);
    hostSocket.on("connect", () => {
      hostSocket.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        // 2. Viewer joins
        viewer1Socket = Client(`http://localhost:${port}`);
        viewer1Socket.on("connect", () => {
          viewer1Socket.emit("join-stream", { streamId, username: viewerId });

          // Wait for mesh assignment
          setTimeout(() => {
            const mesh = streamMeshTopology.get(streamId);
            const node = mesh.get(viewer1Socket.id);
            expect(node.parent).toBe(hostSocket.id);
            expect(node.isBroadcaster).toBe(false);

            // 3. Promote Viewer 1 to broadcaster
            viewer1Socket.emit("join-stream", { streamId, username: streamId });

            setTimeout(() => {
              const promotedNode = mesh.get(viewer1Socket.id);
              expect(promotedNode.isBroadcaster).toBe(true);
              expect(promotedNode.parent).toBe(null);

              // Check that they were removed from host's children
              const hostNode = mesh.get(hostSocket.id);
              expect(hostNode.children.has(viewer1Socket.id)).toBe(false);

              done();
            }, 500);
          }, 500);
        });
      }, 500);
    });
  });

  test("Should heal orphans when a new node starts providing bandwidth", (done) => {
    const streamId = "bandwidth_heal_stream";

    // 1. Host joins
    hostSocket = Client(`http://localhost:${port}`);
    hostSocket.on("connect", () => {
      hostSocket.emit("join-stream", { streamId, username: streamId });

      setTimeout(() => {
        // 2. Viewer 1 joins with no bandwidth initially
        viewer1Socket = Client(`http://localhost:${port}`);
        viewer1Socket.on("connect", () => {
          viewer1Socket.emit("join-stream", { streamId, username: "viewer1" });

          setTimeout(() => {
            // 3. Viewer 2 joins. Should connect to host initially.
            viewer2Socket = Client(`http://localhost:${port}`);
            viewer2Socket.on("connect", () => {
              viewer2Socket.emit("join-stream", { streamId, username: "viewer2" });

              setTimeout(() => {
                const mesh = streamMeshTopology.get(streamId);
                // Manually orphan viewer 2 to simulate a disconnection or islanding
                const viewer2Node = mesh.get(viewer2Socket.id);
                const hostNode = mesh.get(hostSocket.id);

                hostNode.children.delete(viewer2Socket.id);
                viewer2Node.parent = null;

                expect(viewer2Node.parent).toBe(null);

                // 4. Viewer 1 reports bandwidth, triggering heal
                viewer1Socket.emit("metrics-report", { streamId, latency: 10, uploadMbps: 50 });

                setTimeout(() => {
                  // Verify viewer 2 was healed and re-parented
                  expect(viewer2Node.parent).not.toBe(null);
                  expect(viewer2Node.parent === hostSocket.id || viewer2Node.parent === viewer1Socket.id).toBe(true);
                  done();
                }, 500);
              }, 500);
            });
          }, 500);
        });
      }, 500);
    });
  });
});
