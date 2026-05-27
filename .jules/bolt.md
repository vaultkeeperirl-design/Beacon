## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-05-27 - [Backend] Map-Array-Index Pattern for O(1) Operations
**Learning:** While JavaScript Maps provide O(1) access by key, selecting a random element or performing indexed pagination requires O(N) iteration. This becomes a bottleneck as the collection size grows.
**Action:** Synchronize a Map with an Array and an Index Map. Use the "swap-and-pop" technique (replacing the target element with the last element and popping) to maintain O(1) deletions in the Array while keeping it compact for O(1) random selection and O(limit) pagination.
