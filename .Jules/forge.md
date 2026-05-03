## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-05-03 - O(1) Stream Management & Index-Based Pagination

**Learning:** In a high-concurrency streaming backend, iterating over a `Map` of active streams to pick a random one or to paginate results becomes a bottleneck ($O(N)$). Implementing a mirrored array (`activeStreamIds`) alongside an index Map (`activeStreamIdToIndex`) allows for true $O(1)$ random selection and $O(1)$ deletion using the "swap-with-last" technique. This also enables index-based pagination for the REST API, reducing time complexity from $O(offset + limit)$ to $O(limit)$.

**Action:** Use mirrored collections and the "swap-with-last" pattern when you need efficient random access and removal from a set of active resources.
