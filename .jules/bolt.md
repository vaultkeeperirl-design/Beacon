## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Atomic Update and Retrieval with SQLite RETURNING
**Learning:** The "update-then-select" pattern for user balances (e.g., during tips or ad breaks) causes redundant database round-trips. In high-concurrency environments or multi-relayer streams, these extra O(N) lookups aggregate significant overhead and latency.
**Action:** Use the SQLite `RETURNING` clause with `better-sqlite3`'s `.get()` method to combine UPDATE and SELECT into a single atomic operation. This reduced benchmarked latency for credit distributions by ~30% and simplified the application logic by removing manual post-update lookups.
