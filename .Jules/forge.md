## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2024-05-23 - Repository Hygiene for SQLite

**Learning:** When using better-sqlite3 in a development environment that frequently restarts or runs tests, SQLite generates temporary Shared Memory (.db-shm) and Write-Ahead Log (.db-wal) files. If these are not explicitly ignored in .gitignore, they can be accidentally committed, leading to repository pollution and potential database locks for other contributors.

**Action:** Ensure .gitignore includes "backend/beacon.db*" to capture all SQLite-related artifacts including temporary buffers.
