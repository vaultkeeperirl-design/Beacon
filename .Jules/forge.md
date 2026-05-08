## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-15 - Centralized Lifecycle & O(1) Operations

**Learning:** Managing high-concurrency stream state across multiple Maps and Arrays can lead to state desync if not centralized. Using a mirrored array (`activeStreamIds`) with a "swap-with-last" removal pattern allows for $O(1)$ stream termination and random selection, significantly reducing CPU overhead compared to $O(N)$ Map iteration. Centralizing these operations in `registerStream` and `terminateStream` helpers ensures that cleanup (polls, squads, caches) is handled consistently across all exit paths (disconnect, leave, raid, account deletion).

**Action:** Always use centralized `registerStream` and `terminateStream` helpers when modifying active stream state in the backend to ensure collection synchronization and proper resource cleanup.
