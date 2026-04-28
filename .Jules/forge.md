## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-03-20 - Interactive State Synchronization in Route-Driven Components

**Learning:** When implementing interactive features (like toggles) in route-driven pages (e.g., `Watch.jsx`), local state must be explicitly synchronized with route parameters. Using `useEffect` to reset interaction states (like `isLiked`) when the ID changes ensures that user actions from one session don't bleed into the next viewed item. While `eslint-disable` may be needed for synchronous updates in the body of an effect, this pattern preserves the "fresh" feeling of navigating between resources without requiring complex state management.

**Action:** Always include reset logic for local interaction states in the primary route-synchronization `useEffect` of detail pages to maintain UI predictability.
