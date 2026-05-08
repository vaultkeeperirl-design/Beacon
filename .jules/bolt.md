## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-05-08 - [Backend] Mirrored Collections for O(1) Stream Selection
**Learning:** Selecting a random element from a Map or paginating through it is (N)$ in Node.js because it requires iterator traversal. For high-traffic endpoints like random stream redirection or browsing, this becomes a bottleneck as the number of active streams (N) grows.
**Action:** Maintain a mirrored array of keys alongside the Map, using a second Map to track the index of each key in the array. This enables (1)$ random access by index and (1)$ removal via the swap-with-last pattern, while keeping all metadata lookups (1)$.
