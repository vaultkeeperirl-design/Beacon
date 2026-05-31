## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Stream Management & Pagination
**Learning:** Map-based collections in Node.js lack efficient random sampling and direct offset-based indexing, leading to $O(N)$ and $O(offset + limit)$ bottlenecks. Maintaining a parallel index Map and ID Array allows for $O(1)$ random selection and $O(limit)$ pagination.
**Action:** Implement the Map-Array-Index pattern for high-frequency collections. Use the "swap-and-pop" technique (swapping the target element with the last element before popping) to maintain $O(1)$ deletion performance in the auxiliary array.
