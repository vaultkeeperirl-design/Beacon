## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Consolidated Database Operations via RETURNING
**Learning:** Performing an `UPDATE` followed by a `SELECT` to fetch updated state (e.g., wallet balances or user profiles) effectively doubles database roundtrips. In high-frequency paths like `metrics-report` (every 2s per user) or credit distribution, this adds significant latency and overhead.
**Action:** Use the SQLite `RETURNING` clause (available in SQLite 3.35+) to perform the update and fetch the new state in a single atomic operation. This halves database roundtrips and simplifies transaction logic by providing results directly from the mutation statement.
