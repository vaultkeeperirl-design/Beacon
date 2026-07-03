## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Map-Array-Index Pattern for O(1) Random Selection
**Learning:** Iterating through Map keys to select a random element or skip offsets for pagination results in (N)$ or (\text{offset} + \text{limit})$ complexity, which causes CPU spikes and GC pressure in high-concurrency environments. Maintaining a parallel packed array of IDs and a Map of their indices (Map-Array-Index pattern) converts random selection to (1)$ and pagination to (\text{limit})$.
**Action:** Use a parallel array and index map for collections that require random access or deep pagination. Use the 'swap-with-last' technique during deletions to maintain the array in (1)$ without expensive splices.
