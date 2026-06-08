## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-06-08 - Session-based Identity for Guests

**Learning:** When implementing interactive features (like stream likes or polls) that require unique user tracking, it is critical to differentiate between authenticated and unauthenticated users. Using `socket.isAuthenticated ? socket.username : socket.id` provides a robust way to ensure guests can participate within their current session while preventing double-counting for logged-in users across tabs.

**Action:** Always use a unified user identifier helper that falls back to socket IDs for guests when implementing room-specific interaction logic.
