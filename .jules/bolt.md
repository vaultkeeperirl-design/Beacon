## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Mirrored Collections for O(1) Random Selection
**Learning:** Selecting a random element from a Map using `Array.from(map.keys())` or iterating with a counter is $O(N)$. While memory-efficient, it becomes a bottleneck and increases GC pressure in high-concurrency environments like raid redirects or auto-hosting.
**Action:** Use a mirrored Array (`activeStreamIds`) and an Index Map (`activeStreamIdToIndex`) alongside the main Map. Implement "swap-and-pop" for $O(1)$ deletions to keep the array packed. This enables $O(1)$ random selection and $O(limit)$ pagination, significantly reducing CPU overhead during stream transitions.
