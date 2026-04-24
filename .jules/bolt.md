## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-22 - [Backend] O(1) Random Selection & O(limit) Pagination
**Learning:** Native `Map.prototype.keys()` and `Map.prototype.entries()` iterators in Node.js require $O(N)$ traversal for random access and $O(\text{offset} + \text{limit})$ for pagination. As the number of active streams grows, these operations block the event loop and increase latency for stream discovery and browsing.
**Action:** Maintain a mirrored `activeStreamIds` array alongside the `activeStreams` Map. This pattern enables $O(1)$ random stream selection via array indexing and $O(\text{limit})$ pagination via `array.slice().map()`, significantly improving scalability for the discovery engine.
