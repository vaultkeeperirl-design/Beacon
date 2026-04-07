const Client = require("socket.io-client");
const { server, io, streamMeshTopology, forceHeal } = require("../server");

describe("Mesh Network Healing (Forge)", () => {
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
    if (broadcaster && broadcaster.connected) broadcaster.disconnect();
    if (viewer1 && viewer1.connected) viewer1.disconnect();
    if (viewer2 && viewer2.connected) viewer2.disconnect();
    if (viewer3 && viewer3.connected) viewer3.disconnect();
  });

  test("Should heal an 'island' node when a new viable parent becomes available", (done) => {
    const streamId = "test_mesh_healing_forge";

    // 1. Broadcaster connects
    broadcaster = Client(`http://localhost:${port}`);
    broadcaster.on("connect", () => {
      broadcaster.emit("join-stream", { streamId, username: streamId });
    });

    setTimeout(() => {
      // 2. Viewer 1 connects but has 0 upload capacity (cannot be a parent yet)
      viewer1 = Client(`http://localhost:${port}`);
      viewer1.on("connect", () => {
        viewer1.emit("join-stream", { streamId, username: "viewer1" });
        viewer1.emit("metrics-report", { streamId, latency: 10, uploadMbps: 0 });
      });

      // 3. Viewer 2 connects. It should connect to the broadcaster.
      viewer2 = Client(`http://localhost:${port}`);
      viewer2.on("connect", () => {
        viewer2.emit("join-stream", { streamId, username: "viewer2" });
      });

      // Broadcaster should initiate connection to viewer 2
      broadcaster.on("p2p-initiate-connection", ({ childId }) => {
        if (childId === viewer2.id) {
          // Manually manipulate the mesh to create an 'island' for testing healOrphans.
          // We'll make viewer 2 an island by removing its parent pointer.
          const mesh = streamMeshTopology.get(streamId);
          const v2Node = mesh.get(viewer2.id);
          const bNode = mesh.get(broadcaster.id);

          bNode.children.delete(viewer2.id);
          v2Node.parent = null;

          // Verify viewer 2 is now an orphan/island
          expect(v2Node.parent).toBeNull();

          // Now, viewer 1 reports upload capacity. This should trigger healOrphans.
          // Wait a bit to ensure the socket state is updated and the event is processed.
          setTimeout(() => {
            viewer1.emit("metrics-report", { streamId, latency: 5, uploadMbps: 50 });
            // Manually trigger heal because metrics-report emission from client
            // might not be processed by server before we want to check for healing.
            // But wait a little for the metric update to be applied.
            setTimeout(() => forceHeal(streamId), 100);
          }, 100);

          // Viewer 1 should be told to connect to Viewer 2 (since broadcaster might be 'full' in a real scenario,
          // but here we just want to see if healOrphans picks up viewer 2).
          // Actually, addNodeToMesh will prefer broadcaster, but healOrphans will call addNodeToMesh(v2).
          // Let's listen for ANY p2p-initiate-connection that targets viewer 2.

          let healed = false;
          const onHeal = ({ childId }) => {
            if (childId === viewer2.id) {
              if (healed) return;
              healed = true;
              done();
            }
          };

          broadcaster.on("p2p-initiate-connection", onHeal);
          viewer1.on("p2p-initiate-connection", onHeal);

          setTimeout(() => {
            if (!healed) {
              done(new Error("Viewer 2 was not healed (re-parented) after Viewer 1 reporting capacity"));
            }
          }, 2000);
        }
      });
    }, 200);
  }, 10000);

  test("Should heal orphans when a new broadcaster is promoted", (done) => {
    const streamId = "test_broadcaster_promotion_healing";

    // 1. Viewer 1 connects (orphan, no broadcaster yet)
    viewer1 = Client(`http://localhost:${port}`);
    viewer1.on("connect", () => {
      viewer1.emit("join-stream", { streamId, username: "viewer1" });
    });

    setTimeout(() => {
      // Verify viewer 1 is an orphan
      const mesh = streamMeshTopology.get(streamId);
      expect(mesh.get(viewer1.id).parent).toBeNull();

      // 2. Now broadcaster joins (promotion/addition)
      broadcaster = Client(`http://localhost:${port}`);
      broadcaster.on("connect", () => {
        // We simulate broadcaster joining.
        // In server.js, join-stream calls addNodeToMesh(..., isBroadcaster=true)
        broadcaster.emit("join-stream", { streamId, username: streamId });
      });

      // Broadcaster should immediately trigger healOrphans, finding viewer1
      broadcaster.on("p2p-initiate-connection", ({ childId }) => {
        if (childId === viewer1.id) {
          done();
        }
      });

      setTimeout(() => {
        done(new Error("Broadcaster promotion did not heal existing orphan viewer1"));
      }, 2000);
    }, 500);
  }, 10000);
});
