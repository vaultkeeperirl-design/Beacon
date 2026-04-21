## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-05-15 - [Backend] Atomic Credit Updates & O(N) Mesh Reachability
**Learning:** Sequential DB operations (UPDATE followed by SELECT) in high-frequency paths (like metrics-report) create unnecessary latency and round-trip overhead. Additionally, performing $O(H)$ reachability checks inside $O(N)$ loops for mesh joining results in $O(N \cdot H)$ complexity, which degrades as trees grow deeper.
**Action:** Use the SQLite `RETURNING` clause to consolidate state changes and data retrieval into a single atomic statement. For mesh topology, pre-calculate reachability with a single $O(N)$ BFS pass before selecting parents to maintain linear scalability.
