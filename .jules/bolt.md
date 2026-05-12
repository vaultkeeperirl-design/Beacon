## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] SQLite RETURNING for Credit Distribution
**Learning:** Using SQLite's `RETURNING` clause allows combining `UPDATE` and `SELECT` into a single atomic operation. In high-frequency paths like credit distribution and tipping, this halves the number of database roundtrips, reducing CPU overhead and latency.
**Action:** Use `RETURNING` clauses for value updates in SQLite to consolidate logic and improve performance.
