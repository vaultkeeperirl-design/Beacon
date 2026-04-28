## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-28 - [Backend] O(1) Random Selection with Mirrored Collections
**Learning:** Selecting a random element from a Map using iteration is (N)$, which can block the event loop during high-concurrency redirection events (e.g., auto-hosting or raids).
**Action:** Implement mirrored collections: an Array for (1)$ random access by index, and an index-tracking Map. Use the "swap-and-pop" algorithm (swapping the target with the last element before popping) to maintain (1)$ removals while keeping the array packed.
