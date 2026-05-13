## 2025-05-14 - [Backend] O(1) Broadcaster Session Tracking
**Learning:** Iterating over all room participants ($O(N)$) to check for authenticated broadcaster sessions (e.g., in `isAnotherBroadcasterActive`) can become a bottleneck as viewers increase. This is especially true for large streams where a host disconnect triggers an $O(N)$ loop that could block the event loop.
**Action:** Use a dedicated `Map<streamId, Set<socketId>>` to track authenticated broadcaster sessions. This enables $O(1)$ lookup and state management for host sessions, supporting multi-tab/multi-session hosts efficiently while maintaining high performance regardless of viewer count.

## 2026-05-13 - [Backend] Atomic Credit Transactions with SQL RETURNING
**Learning:** Credit distribution and tipping involve frequent 'Update then Select' patterns. In a high-concurrency Node.js environment, these separate roundtrips increase event loop latency and GC pressure. SQLite 3.35+ supports the `RETURNING` clause which allows merging these into a single atomic operation.
**Action:** Use `db.prepare('UPDATE ... RETURNING credits').get(...)` to perform updates and retrieve new state in one step. This reduces database roundtrips by 50% in critical paths like `metrics-report` and `distributeCredits`.
