## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-05-30 - [Backend] Map-Array-Index for O(1) Stream Selection
**Learning:** Iterating over Map keys to pick a random element (e.g., in `getRandomStreamId`) or to paginate results (e.g., in `GET /api/streams`) is an O(N) operation that increases GC pressure and CPU usage as the collection grows.
**Action:** Implement the Map-Array-Index pattern. Use a Map for O(1) lookups and an Array for O(1) random access. Deletions are kept at O(1) using the "swap-and-pop" technique (swapping the target with the last element before popping). This also enables O(limit) pagination via Array.slice().
