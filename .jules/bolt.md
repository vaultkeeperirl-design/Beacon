## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-05-14 - [Backend] SQLite RETURNING Clause Limitations
**Learning:** SQLite's `RETURNING` clause is a powerful tool for reducing database roundtrips, but it has strict limitations: it does NOT support subqueries in the return list. Attempting to use a subquery (e.g., to count followers while updating a profile) results in a SQL execution error.
**Action:** Use `RETURNING` only for columns directly present in the table being updated. For complex data requiring joins or subqueries, continue using a separate `SELECT` statement after the update.
