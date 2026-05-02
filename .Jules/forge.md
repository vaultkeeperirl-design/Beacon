## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2024-05-24 - Consolidated Stream Termination & O(1) Selection

**Learning:** Fragmented resource cleanup (Maps, Sets, timeouts) leads to state desync and memory leaks. Implementing a centralized termination helper (`terminateStream`) ensures all stream-related metadata, caches, and polls are cleared consistently across different exit paths (leave, disconnect, raid). Utilizing a mirrored array with swap-with-last deletion enables O(1) random stream selection, providing significant performance wins in high-concurrency environments compared to O(N) Map-to-Array conversions.

**Action:** Always use the `terminateStream` helper when ending a session and maintain the `activeStreamIds` / `activeStreamIdToIndex` mirrored collections to ensure system-wide consistency and performance.
