## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Map-Array-Index pattern for Active Streams
**Learning:** Randomly selecting an item from a Map or paginating with deep offsets (e.g., in `/api/streams`) is $O(N)$ or $O(offset + limit)$ in Node.js. As the number of active streams grows, this causes measurable CPU spikes and GC pressure.
**Action:** Implement a Map-Array-Index pattern. Maintain an array of IDs (`activeStreamIds`) alongside the Map. This enables $O(1)$ random selection via indexing and $O(limit)$ pagination. Use the "swap-and-pop" technique (replacing the target element with the last element) to maintain $O(1)$ removals from the array.
