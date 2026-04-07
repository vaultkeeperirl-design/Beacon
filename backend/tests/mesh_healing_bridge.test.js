const { streamMeshTopology, addNodeToMesh, healOrphans, removeNodeFromMesh } = require('../server');

/**
 * 🌉 Bridge: Mesh Healing Logic Unit Tests
 * Testing the core healing logic directly via the exported functions
 * to avoid Socket.io race conditions in the sandbox.
 */
describe("Mesh Healing Core Logic", () => {
  const streamId = "unit_test_stream";

  beforeEach(() => {
    streamMeshTopology.clear();
  });

  test("healOrphans should re-parent a disconnected island", () => {
    // Topology: Broadcaster (B) -> Middle (M) -> Viewer (V)
    // 1. Setup Broadcaster
    addNodeToMesh(streamId, "B", true);

    // 2. Setup Middle (Child of B)
    // Manually mock metrics to ensure it's a valid parent
    const mesh = streamMeshTopology.get(streamId);
    mesh.set("M", {
        children: new Set(),
        parent: "B",
        isBroadcaster: false,
        metrics: { uploadMbps: 10, latency: 10 }
    });
    mesh.get("B").children.add("M");

    // 3. Setup Viewer (Child of M)
    mesh.set("V", {
        children: new Set(),
        parent: "M",
        isBroadcaster: false,
        metrics: { uploadMbps: 0, latency: 100 }
    });
    mesh.get("M").children.add("V");

    // Verify initial state
    expect(mesh.get("V").parent).toBe("M");

    // 4. Simulate Middle node departure without calling removeNodeFromMesh yet
    // (This creates the "island" condition where V's parent is gone)
    mesh.delete("M");
    mesh.get("B").children.delete("M");

    // 5. Trigger Heal
    healOrphans(streamId);

    // 6. Viewer should now be child of Broadcaster
    expect(mesh.get("V").parent).toBe("B");
    expect(mesh.get("B").children.has("V")).toBe(true);
  });

  test("Broadcaster promotion should trigger mesh healing", () => {
    // Topology: B -> M -> V
    addNodeToMesh(streamId, "B", true);

    const mesh = streamMeshTopology.get(streamId);
    mesh.set("M", {
        children: new Set(),
        parent: "B",
        isBroadcaster: false,
        metrics: { uploadMbps: 10, latency: 10 }
    });
    mesh.get("B").children.add("M");

    mesh.set("V", {
        children: new Set(),
        parent: "M",
        isBroadcaster: false,
        metrics: { uploadMbps: 0, latency: 100 }
    });
    mesh.get("M").children.add("V");

    // Promote V to Broadcaster
    // In reality, a stream can only have one broadcaster, but let's test the logic.
    addNodeToMesh(streamId, "V", true);

    // V should have detached from M
    expect(mesh.get("V").parent).toBeNull();
    expect(mesh.get("M").children.has("V")).toBe(false);
    expect(mesh.get("V").isBroadcaster).toBe(true);
  });

  test("removeNodeFromMesh should trigger healing for sub-orphans", () => {
    // B -> M -> V1
    //        -> V2
    addNodeToMesh(streamId, "B", true);
    const mesh = streamMeshTopology.get(streamId);

    mesh.set("M", {
        children: new Set(["V1", "V2"]),
        parent: "B",
        isBroadcaster: false,
        metrics: { uploadMbps: 10, latency: 10 }
    });
    mesh.get("B").children.add("M");

    mesh.set("V1", { children: new Set(), parent: "M", isBroadcaster: false, metrics: { uploadMbps: 0 } });
    mesh.set("V2", { children: new Set(), parent: "M", isBroadcaster: false, metrics: { uploadMbps: 0 } });

    // Remove M
    removeNodeFromMesh(streamId, "M");

    // V1 and V2 should be re-parented to B
    expect(mesh.get("V1").parent).toBe("B");
    expect(mesh.get("V2").parent).toBe("B");
    expect(mesh.get("B").children.has("V1")).toBe(true);
    expect(mesh.get("B").children.has("V2")).toBe(true);
  });
});
