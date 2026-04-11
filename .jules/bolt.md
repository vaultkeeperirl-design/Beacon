## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-11 - [Backend] O(1) Random Collection Selection
**Learning:** Using `Array.from(map.keys())` or iterating through a Map to pick a random element takes $O(N)$ time. This becomes a significant bottleneck in high-concurrency environments as the collection grows.
**Action:** Use a dual-structure (Map + Array) with a swap-with-last removal strategy to provide $O(1)$ random access while maintaining $O(1)$ additions and removals.
