## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-20 - Centralized Stream Lifecycle & O(1) Management

**Learning:** Managing active stream state across multiple Maps and Arrays can lead to memory leaks and state desync if not centralized. Implementing a `deactivateStream` helper that encapsulates all cleanup logic (likes, squads, polls, metrics) ensures consistency. Additionally, using a "swap-and-pop" technique with a Map-Array-Index pattern (`activeStreamIds` + `streamIdToIndex`) enables O(1) performance for both random stream selection and removals, which is critical for scaling.

**Action:** Always use `activateStream` and `deactivateStream` helpers to manage the stream lifecycle, and leverage the Map-Array-Index pattern for high-performance collection management in the backend.
