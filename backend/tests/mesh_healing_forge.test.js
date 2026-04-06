const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, streamMeshTopology } = require("../server");

describe("Mesh Network Healing (Forge)", () => {
  let port;
  let broadcaster, viewer1, viewer2;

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
  });

  test("Orphaned node should be healed when a potential parent increases uploadMbps from 0", (done) => {
    const streamId = "test_healing_forge";

    // 1. Broadcaster connects
    broadcaster = Client(`http://localhost:${port}`);
    broadcaster.on("connect", () => {
      broadcaster.emit("join-stream", { streamId, username: streamId });
    });

    setTimeout(() => {
      // 2. Viewer 1 connects but has 0 uploadMbps (cannot be a parent yet)
      viewer1 = Client(`http://localhost:${port}`);
      viewer1.on("connect", () => {
        viewer1.emit("join-stream", { streamId, username: "viewer1" });
        viewer1.emit("metrics-report", { streamId, latency: 10, uploadMbps: 0 });
      });

      setTimeout(() => {
        // 3. Viewer 2 connects.
        viewer2 = Client(`http://localhost:${port}`);
        viewer2.on("connect", () => {
          viewer2.emit("join-stream", { streamId, username: "viewer2" });
        });

        setTimeout(() => {
            const mesh = streamMeshTopology.get(streamId);
            const v2Node = mesh.get(viewer2.id);

            // Orphaning viewer 2
            v2Node.parent = null;
            mesh.get(broadcaster.id).children.delete(viewer2.id);

            // 4. Viewer 1 reports upload capacity > 0. This SHOULD trigger healOrphans.
            // But we need to make sure the metrics report is processed.
            viewer1.emit("metrics-report", { streamId, latency: 10, uploadMbps: 50 });

            // The healOrphans logic inside metrics-report:
            // if (prevUploadMbps === 0 && uploadMbps > 0) { healOrphans(streamId); }

            setTimeout(() => {
                const finalV2Node = mesh.get(viewer2.id);
                if (finalV2Node.parent !== null) {
                    done();
                } else {
                    done(new Error("Viewer 2 was not re-parented after Viewer 1 gained capacity"));
                }
            }, 1000);

        }, 1000);
      }, 1000);
    }, 500);
  }, 15000);
});
