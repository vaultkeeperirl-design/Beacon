## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-15 - Mesh Healing & Broadcaster Promotion

**Learning:** In a P2P mesh network, dynamic topology requires proactive healing. Implementing a `healOrphans` function that identifies "islands" (nodes with no path to root) and triggers on key events—like broadcaster promotion, node removal, or when a node starts providing bandwidth—ensures continuous stream availability. Recursive healing must be toggleable (e.g., `skipHealing` flag) to prevent infinite loops during bulk re-parenting.

**Action:** Always trigger mesh healing after topology-altering events and ensure viewer-to-broadcaster promotions explicitly detach from previous parents to maintain a clean tree structure.
