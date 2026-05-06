## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2024-05-23 - O(1) Random Selection with Mirrored Collections

**Learning:** To achieve true O(1) random selection in Node.js while maintaining O(1) deletion, a mirrored array of IDs must be used alongside the primary data Map. Removal from the array is performed using the "swap-with-last" technique: replace the element at the target index with the last element of the array, update its new index in the lookup Map, and then pop the last element.

**Action:** Use centralized lifecycle helpers like `registerStream` and `terminateStream` to maintain synchronization across mirrored collections and ensure consistent cleanup of related metadata (polls, squads, etc.).
