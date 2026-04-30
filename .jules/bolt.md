## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Selecting a random element from a `Map` using `for...of` or `Array.from()` is an O(N) operation. While `for...of` avoids intermediate array allocation, it still scales linearly with the number of entries, which can become a bottleneck for functions like `getRandomStreamId` as the number of active streams grows.
**Action:** Implement mirrored collections: an array for O(1) indexed random access and a Map for O(1) index lookups. Use the "swap-with-last" pattern during deletion to maintain array density without shifting elements, ensuring O(1) performance for additions, deletions, and random selections.
