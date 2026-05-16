## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Reducing DB Round-trips with SQL RETURNING
**Learning:** High-frequency operations like credit updates (triggered every 2s per active user via `metrics-report`) often involve an `UPDATE` followed by a `SELECT` to retrieve the new state for socket emission. This doubles the database round-trips and increases contention on the event loop.
**Action:** Use the SQLite `RETURNING` clause (supported in better-sqlite3 via `.get()`) to combine the update and retrieval into a single atomic operation. This halves the number of queries in critical paths and streamlines transaction logic.
