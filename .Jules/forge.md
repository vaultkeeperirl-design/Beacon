## 2026-05-30 - Real-time Stream Metrics and Sanitization

**Learning:** When broadcasting state that includes complex JavaScript types like `Set` over Socket.io, they must be manually converted to serializable formats (e.g., arrays or integers). Native `Set` objects serialize to empty JSON objects `{}`. Additionally, centralizing state sanitization in a helper like `getSanitizedStreamInfo` ensures consistency between REST API responses and real-time socket broadcasts.

**Action:** Always use a sanitization helper before emitting stream metadata or returning it from an API. Ensure that real-time UI synchronization (like viewer counts and like counts) is handled by broadcasting sanitized updates during high-frequency lifecycle events (join, leave, disconnect).
