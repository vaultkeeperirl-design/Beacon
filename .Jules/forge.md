## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-23 - BFS Mesh Healing & Node Promotion

**Learning:** In a tree-based P2P mesh network, local re-parenting during node churn can lead to "islands" or cycles that bypass the broadcaster. Implementing a centralized O(N) BFS reachability pass () allows the system to identify all disconnected sub-trees and re-integrate them systematically. Furthermore, supporting Broadcaster promotion in the mesh ensures that when a viewer authenticates as the host, they are correctly detached from their previous parent and elevated to the root of the tree.

**Action:** Use centralized BFS reachability checks to maintain mesh integrity in P2P topologies, and implement explicit promotion logic for nodes that transition between viewer and broadcaster roles.

## 2025-05-23 - BFS Mesh Healing & Node Promotion

**Learning:** In a tree-based P2P mesh network, local re-parenting during node churn can lead to "islands" or cycles that bypass the broadcaster. Implementing a centralized O(N) BFS reachability pass (`healOrphans`) allows the system to identify all disconnected sub-trees and re-integrate them systematically. Furthermore, supporting Broadcaster promotion in the mesh ensures that when a viewer authenticates as the host, they are correctly detached from their previous parent and elevated to the root of the tree.

**Action:** Use centralized BFS reachability checks to maintain mesh integrity in P2P topologies, and implement explicit promotion logic for nodes that transition between viewer and broadcaster roles.
