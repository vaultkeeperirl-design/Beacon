## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-04-13 - Recursive Mesh Healing & Promotion

**Learning:** Decentralized P2P mesh networks require a centralized healing mechanism () to handle complex topology shifts, such as broadcaster promotion or "bad" node eviction. Implementing recursion-safe re-parenting (via a `skipHealing` flag) prevent stack overflows while ensuring that every viewer maintains a valid upstream path to the root.

**Action:** Consolidate re-parenting logic into a single robust helper that performs a global sweep of the topology, rather than relying on fragmented local updates.

## 2026-04-13 - Recursive Mesh Healing & Promotion

**Learning:** Decentralized P2P mesh networks require a centralized healing mechanism (`healOrphans`) to handle complex topology shifts, such as broadcaster promotion or "bad" node eviction. Implementing recursion-safe re-parenting (via a `skipHealing` flag) prevents stack overflows while ensuring that every viewer maintains a valid upstream path to the root.

**Action:** Consolidate re-parenting logic into a single robust helper that performs a global sweep of the topology, rather than relying on fragmented local updates.
