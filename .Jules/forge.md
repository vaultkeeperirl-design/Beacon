## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-14 - Centralized Mesh Healing with BFS

**Learning:** Managing orphans and islands in a dynamic P2P mesh network becomes error-prone when handled manually across multiple events (disconnect, role change, performance eviction). A centralized `healOrphans` function using Breadth-First Search (BFS) reachability from the mesh root(s) provides a deterministic way to identify and re-integrate disconnected nodes, ensuring the entire tree remains healthy and connected to the broadcaster.

**Action:** Use a reachability-based healing mechanism instead of fragmented manual re-parenting when managing complex tree-based topologies in high-concurrency environments.
