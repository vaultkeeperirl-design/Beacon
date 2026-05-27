## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2024-05-23 - Data Serialization and Privacy

**Learning:** Native JavaScript Sets do not serialize to JSON (resulting in empty objects `{}` in the payload). When broadcasting or returning stream information via REST API, internal Sets used for tracking (like `likedBy`) must be manually converted to a serializable format (like an integer `likeCount`). This practice also serves as a security layer, preventing the leakage of raw user identifiers to public endpoints.

**Action:** Use a dedicated sanitization helper to convert internal tracking Sets into numeric counts or arrays before network transmission.
