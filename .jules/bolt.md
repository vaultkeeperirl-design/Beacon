## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Atomic DB Updates with RETURNING
**Learning:** Performing an `UPDATE` followed by a `SELECT` (e.g., to fetch a new balance after awarding credits) doubles database roundtrips and increases contention. In high-frequency paths like `metrics-report` (every 2s per user), this adds significant latency and CPU overhead to the event loop.
**Action:** Utilize the SQLite `RETURNING` clause to combine `UPDATE` and `SELECT` into a single atomic operation. This reduces DB roundtrips by 50% in critical paths. When using `better-sqlite3`, use `.get()` to retrieve the resulting row directly from the update statement.
