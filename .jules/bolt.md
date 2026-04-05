## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Atomic Credit Updates with RETURNING
**Learning:** Redundant database round-trips (separate UPDATE and SELECT) for credit balance updates are a performance anti-pattern. SQLite's `RETURNING` clause allows combining these into a single atomic operation, reducing latency and database load.
**Action:** Use `UPDATE ... RETURNING credits` and `better-sqlite3`'s `.get()` method to retrieve the updated value immediately. This is particularly effective for high-frequency updates like metrics reporting or revenue distribution.
