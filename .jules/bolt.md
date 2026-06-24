## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection and O(limit) Pagination
**Learning:** Iterating over `activeStreams.keys()` to pick a random stream or for pagination in the `/api/streams` endpoint results in O(N) or O(offset + limit) complexity. This causes significant performance degradation as the number of active streams grows (e.g., 300ms for 1000 random picks with 10k streams).
**Action:** Implement the Map-Array-Index pattern (swap-with-last removal). Use an auxiliary array for O(1) random access and O(limit) slicing for pagination, while maintaining O(1) removals. This provides a ~1200x speedup for random selection and ~30x speedup for deep pagination.
