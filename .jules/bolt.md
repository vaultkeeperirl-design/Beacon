## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Map-Array-Index for O(1) Collection Management
**Learning:** Map iteration for random access ((N)$) or pagination ((offset)$) becomes a major bottleneck as the number of active streams grows. Using a synchronized Map-Array-Index pattern allows for (1)$ random selection and (limit)$ pagination regardless of offset.
**Action:** Implement `activateStream` and `deactivateStream` helpers to maintain an array for direct access and a Map for (1)$ index lookup. Use the "swap-with-last" technique for (1)$ removals from the array to maintain high performance during high churn.
