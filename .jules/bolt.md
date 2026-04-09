## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-09 - [Backend] O(1) Random Stream Selection
**Learning:** Selecting a random element from a JavaScript Map using `Map.keys()` and iteration is an O(N) operation. This becomes a significant bottleneck in high-concurrency environments or when the map grows large (e.g., thousands of active streams).
**Action:** Maintain a parallel array of keys (`activeStreamIds`) and a Map of their indices (`activeStreamIndices`) to allow O(1) random access by index and O(1) deletions via the "swap-with-last" strategy. Always use synchronized helper functions (`addActiveStream` / `removeActiveStream`) to keep these structures in sync.
