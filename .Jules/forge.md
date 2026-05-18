## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2027-01-20 - Dual-Event State Sync (Likes)

**Learning:** Real-time features requiring both global counts and individual state (like stream 'Likes') are best handled with a dual-event strategy. Broadcasting a global update (`like-update`) ensures all viewers see the same metric, while a targeted emission (`like-status`) provides immediate personal feedback to the user who performed the action. Sanitizing internal Set objects into numeric counts before delivery prevents state leakage and ensures JSON serializability across the network.

**Action:** Use a dedicated `sanitizeStreamInfo` helper to prepare complex internal stream metadata for public socket and REST delivery.
