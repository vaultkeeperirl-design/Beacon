## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Iterating over Map keys to pick a random element ((N)$) becomes increasingly expensive as the number of active streams grows. By mirroring the Map keys into an array, we can achieve true (1)$ random selection.
**Action:** Implement mirrored collections ( array and  Map) and use the 'swap-with-last' technique to maintain (1)$ removals from the array. This pattern should be considered for any collection requiring frequent random access or high-frequency lifecycle management.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Iterating over Map keys to pick a random element ($O(N)$) becomes increasingly expensive as the number of active streams grows. By mirroring the Map keys into an array, we can achieve true $O(1)$ random selection.
**Action:** Implement mirrored collections (`activeStreamIds` array and `activeStreamIdToIndex` Map) and use the 'swap-with-last' technique to maintain $O(1)$ removals from the array. This pattern should be considered for any collection requiring frequent random access or high-frequency lifecycle management.
