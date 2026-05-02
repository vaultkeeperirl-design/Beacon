## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection via Mirrored Collections
**Learning:** Iterating over Map keys to select a random element is an O(N) operation that causes high CPU and GC pressure as the number of active streams grows. While Map.size is O(1), Map.keys() iteration is proportional to the number of entries.
**Action:** Implement mirrored collections (an array for O(1) random access and a Map for O(1) index lookups) using the swap-with-last pattern for O(1) deletions. Consolidate lifecycle management in a `terminateStream` helper to ensure consistency.
