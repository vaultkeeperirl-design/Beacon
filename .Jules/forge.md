## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2024-05-23 - Mesh Tree Healing & Broadcaster Promotion

**Learning:** In a tree-based P2P mesh, simply re-parenting immediate children of a departing node is insufficient to prevent "islands." Implementing a global 'healOrphans' function that recursively (via path verification) identifies and re-integrates all disconnected sub-trees ensures topological integrity. Additionally, handling retroactive broadcaster promotion during authentication prevents race conditions where a host joins as a viewer before their credentials are verified.

**Action:** Always implement a holistic mesh healing strategy that verifies path-to-root for all nodes, and ensure identity-based promotion logic is idempotent and retroactive.
