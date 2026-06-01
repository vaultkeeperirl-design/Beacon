## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Selection & O(limit) Pagination
**Learning:** Using a `Map` for active streams results in $O(N)$ time complexity for random selection (via iterator traversal) and $O(offset + limit)$ for pagination. This creates linear performance degradation as the platform grows.
**Action:** Implement a Map-Array-Index pattern (`activeStreams`, `activeStreamIds`, `streamIdToIndex`). Use the array for $O(1)$ random access via index and $O(limit)$ pagination via slice/indexing. Use the "swap-and-pop" technique to maintain $O(1)$ deletions from the array by swapping the target element with the last one before popping.
