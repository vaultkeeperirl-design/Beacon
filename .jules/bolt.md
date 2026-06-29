## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Access and O(limit) Pagination
**Learning:** Using a Map for active streams is efficient for lookups but makes random selection and deep pagination O(N). The Map-Array-Index pattern provides O(1) random access and O(limit) pagination by maintaining an auxiliary array of IDs and an index map.
**Action:** Implement activateStream/deactivateStream helpers to maintain atomicity between the Map, ID Array, and Index Map (using swap-with-last for O(1) removals). This pattern is a robust way to handle high-frequency random sampling and deep pagination in Node.js services.
