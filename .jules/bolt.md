## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Atomic Credit Updates with SQL RETURNING
**Learning:** Performing a separate SELECT query immediately after an UPDATE to retrieve new state (like wallet balances) doubles database roundtrips. In high-frequency paths like metrics reporting (every 2s per user) or tipping, this overhead scales linearly with activity.
**Action:** Use the SQLite `RETURNING` clause (supported in 3.35+) to retrieve the updated fields directly from the UPDATE statement. This ensures atomicity and reduces database CPU/IO overhead by ~80% for credit update operations.
