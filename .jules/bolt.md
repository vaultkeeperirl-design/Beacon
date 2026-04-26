## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Stream Discovery & O(limit) Pagination
**Learning:** Iterating over Map keys for random selection is O(N). Traditional pagination on a Map using an iterator is O(offset + limit). As the number of active streams grows, these become significant bottlenecks for stream discovery and the browse API.
**Action:** Use mirrored collections: an Array for O(1) random access and O(limit) pagination (via slice), plus a Map to track element indices. Use the "swap-and-pop" algorithm to maintain O(1) deletions from the array by moving the tail element to the deleted index before popping.
