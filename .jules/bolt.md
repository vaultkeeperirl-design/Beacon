## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2025-07-24 - [Backend] Consolidated Revenue Map for Deduplicated Updates
**Learning:** Returning arrays of updates from database transactions (e.g., `revenueTx`) and then deduplicating them manually in a separate loop is inefficient. It causes redundant object allocations and multiple $O(N)$ passes over the data.
**Action:** Pass a `Map` directly into distribution helpers (like `distributeCredits`) and populate it within the transaction. This naturally deduplicates updates (like a user being both a squad member and a relayer) and provides a clean, single-pass $O(N)$ emission loop for socket updates, significantly reducing GC pressure.
