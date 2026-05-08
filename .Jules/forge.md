## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-08 - O(1) Mirrored Stream Tracking

**Learning:** Managing a dynamic set of active streams with high-frequency random selection (for redirects/raids) and pagination using only a Map leads to O(N) performance penalties due to iterator traversal. Implementing a mirrored collection using an Array for contiguous storage and a Map for index lookups enables O(1) random selection and O(1) removal via the "swap-with-last" technique.

**Action:** Use the `registerStream` and `terminateStream` helpers in `backend/server.js` to maintain synchronized mirrored collections, ensuring architectural integrity and constant-time performance for stream lifecycle operations.
