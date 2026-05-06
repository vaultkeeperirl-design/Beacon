## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Selection & Pagination with Mirrored Collections
**Learning:** Map-based iteration (e.g., `for...of map.keys()`) has O(N) complexity for random element selection and pagination offsets. In high-concurrency environments with many active objects (like streams), this causes linear CPU scaling and increased GC pressure.
**Action:** Implement mirrored collections using an Array (for O(1) random access and O(limit) pagination) and an index Map (for O(1) lookups). Use the "swap-with-last" technique for O(1) removal from the mirrored array to maintain data structure integrity without expensive O(N) array shifts or Map iterator traversals.
