## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-15 - O(1) Stream Selection and Lifecycle Management

**Learning:** Managing an active set of items (like live streams) using only a Map is O(N) for random selection (requiring iterator traversal or array conversion). Mirroring the Map keys in an array combined with a key-to-index Map enables O(1) random selection. Using the "swap-with-last" technique allows for O(1) removals from the array while keeping the index map synchronized, providing a highly performant lifecycle management pattern for high-concurrency systems.

**Action:** Implement mirrored array/index-map collections for any state requiring frequent random sampling and dynamic updates to avoid O(N) bottlenecks.
