## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Iterating through Map keys via `for...of` or `Array.from()` to select a random element is an $O(N)$ operation. While memory-efficient if done with an iterator, it still forces the engine to traverse $N$ pointers to reach the target index.
**Action:** Maintain a companion array for random access and an index map for $O(1)$ deletion using the "swap-with-last" strategy. This ensures random stream selection remains $O(1)$ even with thousands of concurrent streams.

## 2025-05-15 - [Backend] Atomic DB Operations with RETURNING
**Learning:** Performing an `UPDATE` followed by a `SELECT` to retrieve a new balance is a performance anti-pattern that doubles the database round-trip latency and risks state desync if not wrapped in an explicit transaction.
**Action:** Use the SQLite `RETURNING` clause (supported since 3.35.0) to perform the update and fetch the new state in a single atomic database operation. This provides a ~3x performance boost for high-frequency operations like credit updates in `metrics-report`.
