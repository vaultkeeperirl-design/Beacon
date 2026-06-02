## 2024-05-22 - Mesh Cycle Prevention

**Learning:** In a decentralized P2P mesh network using a tree topology, naive greedy parent selection can lead to cycles or "islands" where nodes are connected to each other but not to the broadcaster. Implementing a recursive (or iterative) path verification helper (`hasPathToBroadcaster`) ensures that every node in the mesh has a valid upstream path to the root.

**Action:** Always verify upstream connectivity when assigning or re-parenting nodes in a P2P tree to maintain stream integrity for all viewers.

## 2026-03-15 - Raid Notification & Validation

**Learning:** Raid functionality in a streaming platform requires cross-room synchronization. Validating target stream existence in the `activeStreams` Map prevents "dead-end" raids. Calculating viewer counts via `io.sockets.adapter.rooms.get(streamId)?.size` allows for meaningful system announcements in the target stream's chat, enhancing the social connectivity of the platform.

**Action:** Always validate target room state and notify the recipient when implementing features that move or redirect users between rooms or streams.

## 2026-06-02 - Real-time Metrics & Like Logic

**Learning:** Implementing a unified state synchronization pattern using a centralized helper () and a single socket event () reduces redundant broadcasts and ensures consistency between REST and real-time interfaces. Combining this with optimistic UI updates on the frontend for low-latency feedback (e.g., likes) creates a much more responsive user experience.

**Action:** Use centralized "state aggregators" in the backend to broadcast complex, multi-source stream metadata and prioritize optimistic updates for interactive social features.

## 2024-05-23 - Real-time Metrics & Like Logic

**Learning:** Implementing a unified state synchronization pattern using a centralized helper (`getSanitizedStreamInfo`) and a single socket event (`stream-info-updated`) reduces redundant broadcasts and ensures consistency between REST and real-time interfaces. Combining this with optimistic UI updates on the frontend for low-latency feedback (e.g., likes) creates a much more responsive user experience.

**Action:** Use centralized "state aggregators" in the backend to broadcast complex, multi-source stream metadata and prioritize optimistic updates for interactive social features.
