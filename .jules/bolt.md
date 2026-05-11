## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Reducing DB Roundtrips with SQL RETURNING
**Learning:** High-frequency credit updates (e.g., in `metrics-report` every 2s) and bulk distributions previously required two SQL operations: an `UPDATE` followed by a `SELECT` to get the new balance. This effectively doubled the database overhead. SQLite 3.35+ supports the `RETURNING` clause, which allows fetching the updated state in the same atomic operation.
**Action:** Use the `RETURNING` clause for all `UPDATE` or `INSERT` operations where the resulting state is immediately needed. This halves database roundtrips and reduces lock contention in high-concurrency paths.
