## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-20 - Set Serialization & State Merging

**Learning:** Native JavaScript `Set` objects do not serialize to JSON, appearing as empty objects `{}` when sent over Socket.io or REST APIs. Implementing a sanitization helper (e.g., `getSanitizedStreamInfo`) to convert Sets to counts (or arrays) is essential for data visibility. Furthermore, when updating stream metadata from a client, merging with existing server-side state (e.g., `...existing`) is critical to prevent accidental deletion of internal server-only properties like these Sets.

**Action:** Always sanitize complex data structures before transmission and use partial merges when updating global in-memory state from client-provided data.
