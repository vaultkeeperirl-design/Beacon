## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Selecting a random element from a Map using `Map.keys()` iteration is an $O(N)$ operation. In high-concurrency systems (like during a Raid or when many streams end simultaneously), multiple $O(N)$ selections can lead to event loop lag.
**Action:** Maintain a mirrored array (`activeStreamIds`) and an index map (`activeStreamIdToIndex`) alongside the primary metadata Map. This allows $O(1)$ random selection by index and $O(1)$ removal using the 'swap-with-last' technique.
