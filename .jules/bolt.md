## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Stream Management with Map-Array-Index
**Learning:** Managing active streams using only a `Map` makes random selection (for auto-hosting) and deep pagination $O(N)$ operations. As the platform scales to thousands of streams, these operations cause measurable latency and GC pressure.
**Action:** Implement the Map-Array-Index pattern. Use a Map for O(1) lookups and an auxiliary Array for O(1) random selection. Use the "swap-and-pop" technique for O(1) removals from the array. This also enables O(limit) pagination by directly indexing the array.
