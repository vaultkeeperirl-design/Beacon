## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-27 - Stream Liking & Data Serialization

**Learning:** When broadcasting state that includes JavaScript `Set` objects (like `likedBy`), the server must explicitly convert them to serializable formats (e.g., numeric `likeCount`) before transmission. Socket.io's default JSON serialization results in empty objects `{}` for `Set` data, causing client-side state desync.

**Action:** Always use a sanitization helper (e.g., `getSanitizedStreamInfo`) to transform internal Map/Set structures into numeric or array equivalents before emitting via sockets or returning from REST API endpoints.
