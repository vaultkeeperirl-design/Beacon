## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - O(1) Random Selection and O(limit) Pagination
**Learning:** Iterating over a Map's keys or entries to implement random selection ((N)$) or pagination ((offset + limit)$) becomes a significant bottleneck as the number of active streams grows.
**Action:** Use a "Map-Array-Index" pattern: a Map for metadata, an Array for stream IDs, and a second Map tracking IDs to their indices in the array. This enables (1)$ random selection, (limit)$ pagination, and (1)$ deletions using the swap-and-pop technique.
