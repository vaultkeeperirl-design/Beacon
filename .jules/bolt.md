## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-16 - Atomic Credit Updates with RETURNING
**Learning:** The "Update-then-Select" pattern in SQLite can be optimized using the `RETURNING` clause. This is particularly effective in loops (like revenue distribution) as it reduces the number of database operations by 50% and ensures atomicity. In `better-sqlite3`, using `.get()` on an `UPDATE...RETURNING` statement correctly returns the modified row.
**Action:** Use `RETURNING` for all credit-related updates to consolidate `UPDATE` and `SELECT` into a single atomic operation for better performance and data consistency.
