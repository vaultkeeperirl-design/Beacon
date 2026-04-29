## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-04-29 - State Synchronization & Tactile UI

**Learning:** When implementing interactive toggle elements (like 'Like' buttons) that must synchronize with route changes (e.g., switching streams), utilize a `useEffect` hook to reset local state. To maintain code quality and follow repo conventions, use `// eslint-disable-next-line react-hooks/set-state-in-effect` when setting state during the effect to acknowledge the intentional synchronization. Enhancing accessibility with `aria-pressed` and dynamic `aria-label` attributes, combined with tactile CSS animations like `active:scale-125`, creates a production-ready interactive experience.

**Action:** Always ensure local interaction state is properly reset on navigation and use standard ARIA attributes to communicate toggle states to assistive technologies.
