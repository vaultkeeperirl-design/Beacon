## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection (Map-Array-Index)
**Learning:** Selecting a random entry from a `Map` in Node.js (e.g., for stream redirection) requires iterating over keys, which is an $O(N)$ operation. In a high-concurrency environment with thousands of active streams, this causes CPU spikes and event loop delays whenever a stream ends.
**Action:** Implement the Map-Array-Index (Sparse Set) pattern. Maintain an array of active IDs for $O(1)$ random access and a Map of `ID -> Index` to allow $O(1)$ deletions using the "swap-with-last" technique. This ensures all stream lifecycle operations remain constant time regardless of the platform's scale.
