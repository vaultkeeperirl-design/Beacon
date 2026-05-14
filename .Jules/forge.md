## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-22 - Data Sanitization & Serialization

**Learning:** When using in-memory Sets for tracking unique interactions (like `likedBy`), internal state must be sanitized before being sent over the wire. Sets do not natively serialize to JSON, and they often contain sensitive user identifiers (socket IDs or usernames). A central `sanitizeStreamInfo` helper ensures that these are converted to numeric counts and prevents data leakage across REST and Socket.io layers.

**Action:** Always apply sanitization helpers to complex internal state objects before broadcasting or returning them in API responses to maintain security and ensure JSON compatibility.
