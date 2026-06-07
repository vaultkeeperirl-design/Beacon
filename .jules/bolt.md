## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.
## 2025-05-15 - [Backend] Map-Array-Index for Stream Management
**Learning:** Iterating over Map keys for random selection is (N)$ and pagination with iterators is (offset + limit)$. In Node.js, this causes CPU spikes and GC pressure as $ grows.
**Action:** Implement the Map-Array-Index pattern. Use an array for (1)$ random access and (limit)$ pagination, with a Map tracking indices for (1)$ removals via 'swap-and-pop'.
