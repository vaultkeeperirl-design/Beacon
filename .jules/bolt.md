## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Map-Array-Index Pattern for Scalable Collections
**Learning:** Standard JS Map key iteration for random selection or pagination becomes a bottleneck ($O(N)$) as the collection size grows. This causes CPU spikes and event loop delays in high-concurrency environments like the active stream registry.
**Action:** Implement the Map-Array-Index pattern. Use a Map for O(1) lookups, an Array for O(1) random access and efficient pagination, and a "swap-and-pop" technique to maintain O(1) removals. Centralize these operations in helper functions to ensure tracking consistency.
