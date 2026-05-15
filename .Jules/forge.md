## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-22 - Stream Likes & Data Sanitization

**Learning:** When implementing social features like "Likes" that track user interactions, using a `Set` for `likedBy` in the internal server state provides O(1) toggling and automatic deduplication. However, to maintain privacy and reduce payload size, it is critical to use a data sanitization helper (e.g., `sanitizeStreamInfo`) to convert these sets into numeric counts before sending them to the client via REST or WebSockets.

**Action:** Always sanitize internal server objects containing user lists or sensitive identifiers into serializable, privacy-preserving formats before delivery to the frontend.
