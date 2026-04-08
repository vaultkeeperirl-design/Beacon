## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-20 - Mesh Network Healing & Promotion

**Learning:** Implementing a centralized `healOrphans` function that identifies and repairs islanded nodes in a P2P tree is critical for network stability. Handling broadcaster "promotion" (where a viewer becomes the root) requires explicitly detaching the new root from its previous parent and triggering a heal cycle to re-parent any resulting islands to the new broadcaster. Additionally, enforcing positive `uploadMbps` capacity for non-broadcaster parents prevents "dead-end" nodes from bottlenecking the mesh.

**Action:** Use a `skipHealing` flag to prevent infinite recursion during healing cycles, and always verify that potential parents have active upload capacity.
