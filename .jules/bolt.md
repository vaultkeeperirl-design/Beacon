## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Optimized credit transactions with SQLite RETURNING clause
**Learning:** High-frequency operations like credit updates (every 2s per user) often require an immediate follow-up SELECT to sync state (e.g., notifying the user of their new balance). Standard `run()` then `get()` patterns double the database roundtrips.
**Action:** Use the SQLite `RETURNING` clause to combine `UPDATE` and `SELECT` into a single atomic operation. This reduces database roundtrips by 50% in critical paths like `metrics-report` and revenue distribution.
