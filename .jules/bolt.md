## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-06-02 - [Backend] O(1) Stream Management and Pagination
**Learning:** Iterating over Map keys for random selection is O(N) and iterator-based pagination is O(offset + limit). As the number of active streams grows, these become significant bottlenecks for both the CPU and the event loop.
**Action:** Implement a Map-Array-Index pattern. Use a sidecar array for O(1) random access and O(limit) pagination, and a "swap-and-pop" technique to maintain O(1) deletions. Centralize the logic in activateStream/deactivateStream helpers to ensure state consistency.
