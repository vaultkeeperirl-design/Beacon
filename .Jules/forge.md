## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-15 - State Serialization with Sets

**Learning:** When using JavaScript `Set` objects for unique tracking (e.g., unique likes) within a high-concurrency in-memory store like a `Map`, direct JSON serialization in Express endpoints will result in an empty object `{}`. Explicitly destructuring the internal `Set` and replacing it with its `.size` (or a converted Array) in the API response layer is necessary to ensure the frontend receives usable data while maintaining O(1) uniqueness checks on the backend.

**Action:** Always sanitize or transform non-serializable structures (Sets, Maps, circular refs) in the API controller layer before sending JSON responses.
