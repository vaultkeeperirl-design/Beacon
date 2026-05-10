## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-24 - Asynchronous Socket Auth in Tests

**Learning:** Integration tests for socket-based features must account for the asynchronous nature of JWT verification. When a client emits `register-auth`, the server may take a few milliseconds to process and update the socket's internal state (e.g., `isAuthenticated`). Emitting dependent events (like `join-stream`) immediately after can lead to race conditions where the server treats the request as unauthenticated.

**Action:** Incorporate small, deterministic delays (e.g., `setTimeout` or waiting for an 'authenticated' ack) after authentication events in test suites to ensure server-side state is synchronized before proceeding.
