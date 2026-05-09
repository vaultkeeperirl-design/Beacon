## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-14 - [Backend] O(1) Stream Selection and Pagination
**Learning:** Iterating over a Map's keys to select a random element is $O(N)$ and creates GC pressure in Node.js. Similarly, iterator-based pagination for active streams is $O(offset + limit)$, which scales poorly for large directories.
**Action:** Implement mirrored collections: an array of IDs for $O(1)$ random access and an index Map for $O(1)$ lookups. Use the 'swap-with-last' technique to maintain $O(1)$ removals from the array. This enables $O(1)$ random selection and $O(limit)$ pagination.
