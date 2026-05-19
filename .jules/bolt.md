## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-19 - [Backend] Reducing DB Roundtrips with SQL RETURNING
**Learning:** High-frequency operations like metrics reporting (every 2s per user) and tipping often follow an "Update then Select" pattern to retrieve updated state (e.g., wallet balance). This double database roundtrip significantly increases latency and CPU overhead.
**Action:** Use the SQLite `RETURNING` clause (supported in 3.35+) to combine UPDATE and SELECT into a single atomic operation. In `better-sqlite3`, switching from `.run()` to `.get()` on such statements allows retrieving the modified row immediately, halving the database execution time for these critical paths.
