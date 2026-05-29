## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-20 - Real-time Engagement Metrics & Serialization

**Learning:** Native JavaScript `Set` objects do not serialize to JSON, which can lead to empty objects being sent to clients. Implementing a sanitization helper like `getSanitizedStreamInfo` to convert internal state (e.g., `likedBy` Set) to numeric counts ensures consistent and predictable API/Socket responses. For guest persistence, leveraging `localStorage` with a stable `visitorId` allows for stateful interactions (like stream liking) without requiring full authentication.

**Action:** Always use sanitization helpers when broadcasting in-memory collections and use persistent identifiers for guest engagement features.
