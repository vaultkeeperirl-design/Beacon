## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Reducing DB Roundtrips with SQL RETURNING
**Learning:** Redundant database lookups (SELECT) following updates (UPDATE) in high-frequency paths like credit distribution and tipping introduce unnecessary latency and CPU overhead. SQLite 3.35+ supports the `RETURNING` clause, which can merge these into a single atomic operation.
**Action:** Use `RETURNING` in `UPDATE` statements to retrieve modified fields immediately. This reduced database roundtrips by 50% in the wallet credit update logic, improving performance for metrics reporting (every 2s per user) and tipping events.
