## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-22 - [Backend] Map-Array-Index Pattern for Stream Management
**Learning:** Using a simple `Map` for active streams forces $O(N)$ random selection and $O(offset + limit)$ pagination via iterators, which degrades performance as the number of concurrent streams grows.
**Action:** Implement the Map-Array-Index (Swap-and-Pop) pattern. Store stream IDs in an array for $O(1)$ random access and $O(limit)$ pagination, while using a Map to track indices for $O(1)$ removals. Centralize lifecycle management in `activateStream` and `deactivateStream` helpers to ensure all tracking structures stay in sync.
