## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] SQL RETURNING for Atomic Updates
**Learning:** High-frequency credit updates (e.g., every 2s in `metrics-report`) were performing an `UPDATE` followed by a `SELECT` to fetch the new balance for socket emission. This doubles the database overhead and increases event loop latency under load.
**Action:** Use the SQLite `RETURNING` clause (supported since 3.35) to combine modification and retrieval into a single atomic operation. This halves the DB roundtrips for all wallet-syncing logic, including tips and ad revenue distribution.
