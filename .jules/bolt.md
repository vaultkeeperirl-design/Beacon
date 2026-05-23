## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Reducing Database Roundtrips with RETURNING Clause
**Learning:** High-frequency operations like credit distribution (every 2s per user) previously required an `UPDATE` followed by a `SELECT` to retrieve updated balances for socket emissions. Using the SQLite `RETURNING` clause (supported in better-sqlite3) allows merging these into a single atomic operation.
**Action:** Replace `.run()` plus separate `.get()` with a single `.get()` call on an `UPDATE ... RETURNING` statement. This halves database roundtrips for wallet updates and streamlines revenue distribution logic.
