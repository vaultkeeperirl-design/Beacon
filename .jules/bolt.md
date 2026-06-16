## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-06-16 - [Backend] Map-Array-Index for random access and pagination
**Learning:** Using a single `Map` for active items makes random selection and deep pagination $O(N)$ operations. Maintaining a parallel array of IDs allows for true $O(1)$ random access and $O(limit)$ pagination via slicing.
**Action:** Implement a Map-Array-Index pattern. Use the "swap-with-last" element technique for $O(1)$ removals from the array to maintain contiguity without the $O(N)$ cost of `splice`. Ensure all lifecycle caches (squads, ad triggers, polls) are cleaned up in a centralized `deactivate` helper.
