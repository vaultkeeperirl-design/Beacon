## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.
## 2026-06-21 - [Backend] Map-Array-Index for Stream Management
**Learning:** Standard Map iteration for random selection or pagination scales linearly ((N)$), which becomes a significant bottleneck as the number of active entries grows.
**Action:** Implement the Map-Array-Index pattern (Array of IDs + Map of ID-to-Index) to enable (1)$ random access and (limit)$ pagination. Use the "swap-with-last" technique for (1)$ deletions to keep the array dense and efficient.
