## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-20 - Mesh Topology Healing & Broadcaster Promotion

**Learning:** In a dynamic P2P mesh, nodes can become orphaned or islanded due to parent disconnects or timing issues during rejoin. Implementing a `healOrphans` mechanism that proactively verifies path integrity and re-parents disconnected nodes ensures network robustness. Furthermore, viewer nodes must be explicitly detached from upstream parents and promoted to roots when they authenticate as broadcasters to maintain a strictly hierarchical tree.

**Action:** Use proactive path-integrity healing (`healOrphans`) and explicit detachment logic during node role transitions (Viewer -> Broadcaster) to prevent stale topology or double-parenting.
