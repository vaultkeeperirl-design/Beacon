## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-23 - Stream Like Implementation & Serialization

**Learning:** When using Socket.io and REST APIs to distribute in-memory state like a `Set` (e.g., `likedBy`), it is critical to explicitly serialize the data (e.g., to a `likeCount` integer) before emission. Native JavaScript `Set` objects serialize to empty JSON objects `{}`, which causes data loss at the client level. Additionally, maintaining internal state across socket events like `update-stream-info` requires careful merging to prevent client-provided metadata from overwriting server-side state.

**Action:** Always convert Sets to counts or arrays in API responses and ensure server-side stream state is merged defensively during metadata updates.
