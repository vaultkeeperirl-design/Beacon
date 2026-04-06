const Client = require("socket.io-client");
const { server, io, JWT_SECRET, streamMeshTopology, addNodeToMesh, healOrphans, removeNodeFromMesh } = require("../server");
const jwt = require('jsonwebtoken');

describe("Mesh Network Healing and Broadcaster Promotion (Forge)", () => {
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

  test("Should heal islands (orphans with no path to broadcaster)", (done) => {
    const streamId = "heal_test";
    const broadcasterId = "broadcaster";
    const viewer1Id = "viewer1";
    const viewer2Id = "viewer2";

    // Manually construct an island in the topology
    if (!streamMeshTopology.has(streamId)) {
      streamMeshTopology.set(streamId, new Map());
    }
    const mesh = streamMeshTopology.get(streamId);

    // Root node
    mesh.set(broadcasterId, {
      children: new Set(),
      parent: null,
      isBroadcaster: true,
      metrics: { uploadMbps: 10 }
    });

    // Islanded nodes (viewer1 is parent of viewer2, but viewer1 has no parent)
    mesh.set(viewer1Id, {
      children: new Set([viewer2Id]),
      parent: null,
      isBroadcaster: false,
      metrics: { uploadMbps: 10 }
    });
    mesh.set(viewer2Id, {
      children: new Set(),
      parent: viewer1Id,
      isBroadcaster: false,
      metrics: { uploadMbps: 10 }
    });

    // Heal the mesh
    healOrphans(streamId);

    // After healing, viewer1 should be re-parented to broadcaster
    const node1 = mesh.get(viewer1Id);
    expect(node1.parent).toBe(broadcasterId);
    expect(mesh.get(broadcasterId).children.has(viewer1Id)).toBe(true);

    // Viewer2 should still be a child of viewer1
    expect(mesh.get(viewer2Id).parent).toBe(viewer1Id);

    done();
  });

  test("Should promote viewer to broadcaster and detach from previous parent", (done) => {
    const streamId = "promotion_test";
    const broadcasterId = "root";
    const viewerId = "to_promote";

    if (!streamMeshTopology.has(streamId)) {
      streamMeshTopology.set(streamId, new Map());
    }
    const mesh = streamMeshTopology.get(streamId);

    mesh.set(broadcasterId, {
      children: new Set([viewerId]),
      parent: null,
      isBroadcaster: true,
      metrics: { uploadMbps: 10 }
    });
    mesh.set(viewerId, {
      children: new Set(),
      parent: broadcasterId,
      isBroadcaster: false,
      metrics: { uploadMbps: 10 }
    });

    // Promote viewerId to broadcaster
    addNodeToMesh(streamId, viewerId, true);

    const promotedNode = mesh.get(viewerId);
    expect(promotedNode.isBroadcaster).toBe(true);
    expect(promotedNode.parent).toBeNull();
    expect(mesh.get(broadcasterId).children.has(viewerId)).toBe(false);

    done();
  });

  test("Should handle retroactive host activation via register-auth", (done) => {
    const username = "hostuser";
    const token = jwt.sign({ username }, JWT_SECRET);
    const clientSocket = Client(`http://localhost:${port}`);

    clientSocket.on("connect", () => {
      // 1. Join own stream room as guest
      clientSocket.emit("join-stream", { streamId: username });

      setTimeout(() => {
        const socket = Array.from(io.sockets.sockets.values()).find(s => s.id === clientSocket.id);
        expect(socket.currentRoom).toBe(username);
        expect(socket.isAuthenticated).toBe(false);

        // 2. Authenticate
        clientSocket.emit("register-auth", { token });

        setTimeout(() => {
          // 3. Verify retroactive promotion
          expect(socket.isAuthenticated).toBe(true);
          const mesh = streamMeshTopology.get(username);
          expect(mesh).toBeDefined();
          const node = mesh.get(socket.id);
          expect(node).toBeDefined();
          expect(node.isBroadcaster).toBe(true);

          clientSocket.close();
          done();
        }, 300);
      }, 300);
    });
  });
});
