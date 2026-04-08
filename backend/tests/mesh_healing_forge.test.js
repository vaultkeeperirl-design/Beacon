const Client = require("socket.io-client");
const { server, io, forceHeal } = require("../server");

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

  test("Should heal islands and re-parent orphans when a node reports upload capacity", (done) => {
    const streamId = "test_stream_forge_healing";

    // 1. Broadcaster connects
    broadcaster = Client(`http://localhost:${port}`);
    broadcaster.on("connect", () => {
      broadcaster.emit("join-stream", { streamId, username: streamId });
    });

    setTimeout(() => {
      // 2. Viewer 1 connects (will be child of broadcaster)
      viewer1 = Client(`http://localhost:${port}`);
      viewer1.on("connect", () => {
        viewer1.emit("join-stream", { streamId, username: "viewer1" });
      });

      // 3. Viewer 2 connects (will also be child of broadcaster as MAX_CHILDREN is 2)
      viewer2 = Client(`http://localhost:${port}`);
      viewer2.on("connect", () => {
        viewer2.emit("join-stream", { streamId, username: "viewer2" });
      });

      setTimeout(() => {
        // 4. Viewer 3 connects (will be an ORPHAN because broadcaster is full and viewers have 0 upload)
        viewer3 = Client(`http://localhost:${port}`);
        viewer3.on("connect", () => {
          viewer3.emit("join-stream", { streamId, username: "viewer3" });
        });

        // Wait a bit to ensure viewer3 is orphan
        setTimeout(() => {
          // 5. Viewer 1 starts uploading (metrics-report)
          // This SHOULD trigger healOrphans and viewer 3 should be assigned to viewer 1
          viewer1.emit("metrics-report", { streamId, latency: 10, uploadMbps: 100 });

          const onInitiate = ({ childId }) => {
            if (childId === viewer3.id) {
              viewer1.off("p2p-initiate-connection", onInitiate);
              done();
            }
          };
          viewer1.on("p2p-initiate-connection", onInitiate);

          // Fail if not healed
          setTimeout(() => {
            done(new Error("Mesh failed to heal: Orphan viewer 3 was not assigned to Viewer 1 after it reported capacity"));
          }, 4000);
        }, 1000);
      }, 1000);
    }, 500);
  }, 15000);
});
