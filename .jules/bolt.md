## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-18 - [Backend] Atomic Credit Updates with SQLite RETURNING
**Learning:** Performing an UPDATE followed by a SELECT to retrieve the new state (e.g., wallet balance) doubles the database round-trips. For high-frequency transactions like revenue sharing or metrics-based credit rewards, this overhead scales linearly with the number of participants.
**Action:** Use the SQLite `RETURNING` clause to consolidate state modification and retrieval into a single atomic operation. This reduces I/O wait times and improves the throughput of credit-heavy transactions.
