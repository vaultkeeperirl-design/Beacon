## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-04-20 - [Backend] Atomic Credit Updates with RETURNING
**Learning:** Performing an `UPDATE` followed by a `SELECT` ($O(2)$ round-trips) for every metrics report (every 2s per user) or tip creates unnecessary database pressure and latency. SQLite 3.35+ support for the `RETURNING` clause allows consolidating these into a single atomic operation.
**Action:** Use `UPDATE ... RETURNING credits` to immediately obtain the new balance after a credit modification. This eliminates redundant prepared statement executions and reduces the complexity of transaction results, as seen in the refactored `revenueTx` and `distributeCreditsToStream` logic.
