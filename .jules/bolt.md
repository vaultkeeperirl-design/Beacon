## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection & Pagination
**Learning:** Selecting a random element from a Map or paginating over it requires O(N) or O(offset + limit) traversal of iterators. This creates a performance bottleneck and increases GC pressure in high-concurrency environments as the number of active streams grows.
**Action:** Use a mirrored array (activeStreamIds) and an index Map (activeStreamIdToIndex) to enable O(1) random selection and O(limit) pagination. Use the "swap-with-last" technique for O(1) removal from the array to maintain synchronization without expensive re-indexing.
