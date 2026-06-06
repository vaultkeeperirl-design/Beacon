## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-24 - Map-Array-Index & Swap-and-Pop Performance

**Learning:** For high-frequency operations like random item selection and indexed pagination in large collections, the Map-Array-Index pattern provides significant performance gains (O(1) vs O(N)). Using the "swap-and-pop" technique for deletions maintains O(1) performance while keeping the array compact for random access. Centralizing item lifecycle in `activate`/`deactivate` helpers ensures consistency across multiple data structures and prevents memory leaks in complex socket-based state machines.

**Action:** Implement Map-Array-Index when O(1) random selection or O(limit) deep pagination is required for in-memory collections. Ensure all related state structures are cleaned up in a centralized deactivation helper.
