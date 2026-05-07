## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-07 - O(1) Stream Lifecycle Management

**Learning:** Managing active streams using only a Map leads to O(N) random selection and O(offset) pagination. Implementing mirrored collections (Array + Map) allows for O(1) random selection and O(limit) pagination. Consolidating logic into `registerStream` and `terminateStream` helpers ensures atomicity across multiple state tracking Maps and prevents resource leaks during complex transitions like raids or user deletions.

**Action:** Use mirrored collections and centralized lifecycle helpers when managing high-concurrency state that requires both frequent lookups and random sampling.
