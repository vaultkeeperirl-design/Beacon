## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Stream Management via Mirrored Collections
**Learning:** The previous `getRandomStreamId` implementation used an (N)$ traversal of `activeStreams.keys()`, which scaled poorly as the network grew. Similarly, `/api/streams` used iterator-based pagination with (offset)$ overhead.
**Action:** Implement mirrored `activeStreamIds` (Array) and `activeStreamIdToIndex` (Map). This enables (1)$ random selection and (limit)$ pagination. Use the 'swap-with-last' technique to maintain (1)$ removal from the array without shifting elements.
