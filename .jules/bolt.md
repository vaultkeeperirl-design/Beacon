## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] O(1) Random Stream Selection
**Learning:** Selecting a random element from a Map by iterating through keys is an O(N) operation. While it avoids intermediate array allocations, it scales poorly with size.
**Action:** Implement a swap-with-last pattern using an auxiliary array and an index Map to achieve O(1) random selection and O(1) removals. This pattern is critical for high-performance registries where random selection is frequent.
