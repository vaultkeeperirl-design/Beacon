## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2025-05-15 - Local State Synchronization for Interaction Toggles

**Learning:** When implementing interactive toggles (like "Like" or "Follow") in a multi-route environment, local state must be synchronized with route changes to prevent state leakage between items. Using `useEffect` to reset local state when a resource ID (e.g., `streamId`) changes ensures a fresh UI state for every new resource viewed.

**Action:** Always include a reset effect for local interaction states when the primary route parameter or resource ID changes in a reusable view component.
