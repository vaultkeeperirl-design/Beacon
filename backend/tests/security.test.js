const { createServer } = require("http");
const { Server } = require("socket.io");
const Client = require("socket.io-client");
const { server, io, streamMeshTopology } = require("../server");

describe("Backend Security", () => {
  let clientSocket;
  let clientSocket2;
  let port;

  // Helper to wait for an event
  const waitFor = (socket, event) => {
    return new Promise((resolve) => {
      socket.once(event, resolve);
    });
  };

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(() => {
      done();
    });
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`);
    clientSocket2 = new Client(`http://localhost:${port}`);

    let connectedCount = 0;
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) done();
    };

    clientSocket.on("connect", onConnect);
    clientSocket2.on("connect", onConnect);
  });

  afterEach(() => {
    if (clientSocket.connected) clientSocket.disconnect();
    if (clientSocket2.connected) clientSocket2.disconnect();
  });

  test("should prevent user spoofing", async () => {
    const streamId = "stream-spoof";
    const username = "RealUser";

    const updatePromise1 = waitFor(clientSocket, "room-users-update");
    clientSocket.emit("join-stream", { streamId, username });
    await updatePromise1;

    // Join with another client so we can listen
    const updatePromise2 = waitFor(clientSocket2, "room-users-update");
    clientSocket2.emit("join-stream", streamId);
    await updatePromise2;

    const chatPromise = waitFor(clientSocket2, "chat-message");

    // Attempt to spoof "Admin"
    clientSocket.emit("chat-message", {
        streamId,
        user: "Admin", // Spoofed name
        text: "I am admin",
        color: "red"
    });

    const message = await chatPromise;
    // Current behavior: accept "Admin". Desired behavior: use "RealUser" or reject.
    // For now, let's assert the DESIRED behavior (which will fail initially)
    expect(message.user).toBe("RealUser");
  });

  test("should enforce max message length", async () => {
    const streamId = "stream-length";
    const username = "UserLength";

    const updatePromise1 = waitFor(clientSocket, "room-users-update");
    clientSocket.emit("join-stream", { streamId, username });
    await updatePromise1;

    // Join with another client so we can listen
    const updatePromise2 = waitFor(clientSocket2, "room-users-update");
    clientSocket2.emit("join-stream", streamId);
    await updatePromise2;

    const longText = "a".repeat(501);

    // We expect the message to be rejected or truncated.
    // If rejected, we won't receive it. If truncated, we receive 500 chars.
    // Let's assume we want to silently reject for now to keep it simple, or maybe just truncate.
    // The current implementation broadcasts everything.

    // Let's set up a listener that should NOT fire if we reject, or fire with truncated text.
    // But since `waitFor` waits indefinitely, we can't easily test "it didn't happen" without a timeout.

    // Let's try sending a valid message AFTER the invalid one. If the invalid one was skipped, we get the valid one first.

    const chatPromise = waitFor(clientSocket2, "chat-message");

    clientSocket.emit("chat-message", { streamId, user: username, text: longText });

    // Wait for rate limit to reset (since the invalid message might have consumed the token)
    await new Promise(r => setTimeout(r, 600));

    clientSocket.emit("chat-message", { streamId, user: username, text: "Valid" });

    const message = await chatPromise;

    // If the first message was processed, `message.text` will be longText (FAIL).
    // If the first message was rejected, `message.text` will be "Valid" (PASS).
    expect(message.text).toBe("Valid");
  });

  test("should rate limit messages", async () => {
    const streamId = "stream-rate";
    const username = "UserRate";

    const updatePromise1 = waitFor(clientSocket, "room-users-update");
    clientSocket.emit("join-stream", { streamId, username });
    await updatePromise1;

    const updatePromise2 = waitFor(clientSocket2, "room-users-update");
    clientSocket2.emit("join-stream", streamId);
    await updatePromise2;

    const messages = [];
    clientSocket2.on("chat-message", (msg) => messages.push(msg));

    // Send 3 messages rapidly
    clientSocket.emit("chat-message", { streamId, user: username, text: "1" });
    clientSocket.emit("chat-message", { streamId, user: username, text: "2" });
    clientSocket.emit("chat-message", { streamId, user: username, text: "3" });

    // Wait a bit for processing
    await new Promise(r => setTimeout(r, 100));

    // Expect only 1 message (the first one) to be received
    expect(messages.length).toBe(1);
    expect(messages[0].text).toBe("1");
  });

  test("should reject messages to unjoined rooms", async () => {
      const streamId = "stream-unjoined";

      // Client 2 joins the room to listen
      const updatePromise2 = waitFor(clientSocket2, "room-users-update");
      clientSocket2.emit("join-stream", streamId);
      await updatePromise2;

      const chatPromise = waitFor(clientSocket2, "chat-message");

      // Client 1 (not joined) sends message
      clientSocket.emit("chat-message", { streamId, user: "Stranger", text: "Hack" });

      // Send a valid message from Client 2 (who is joined) to ensure the listener resolves eventually
      clientSocket2.emit("chat-message", { streamId, user: "User2", text: "Valid" });

      const message = await chatPromise;

      // Expect the first message (Hack) to be ignored, so we receive "Valid"
      expect(message.text).toBe("Valid");
  });

  test("should prevent infinite credit exploits via bounds on uploadMbps", async () => {
    const streamId = "stream-credits";
    const username = "GreedyNode";
    const jwt = require('jsonwebtoken');
    const { JWT_SECRET } = require('../server');

    // 🛡️ SECURITY: Perform register-auth handshake to enable credit distribution
    const token = jwt.sign({ username }, JWT_SECRET);
    clientSocket.emit("register-auth", { token });

    // Wait for the room join
    const updatePromise1 = waitFor(clientSocket, "room-users-update");
    // Client must have accountName set to receive wallet updates
    // join-stream takes an object {streamId, username}
    clientSocket.emit("join-stream", { streamId, username });
    await updatePromise1;

    // In server.js, user room is user:${accountName} which is username in this case
    // We also need to add them to the database to ensure `distributeCredits` actually runs,
    // otherwise the DB query for `getCreditsStmt` returns null and NO wallet-update is emitted!
    // But since this is a test and we might not have them in the DB, let's create them!
    const db = require('../db');
    try {
        db.prepare("INSERT INTO Users (username, password_hash, credits) VALUES ('GreedyNode', 'hash', 0)").run();
    } catch (e) {
        // Ignore if exists
    }

    // ⚡ Forge Fix: Manually setup mesh to satisfy new contribution checks
    const mesh = streamMeshTopology.get(streamId);
    if (mesh) {
        const node = mesh.get(clientSocket.id);
        if (node) {
            node.isBroadcaster = false;
            node.children.add("dummy-child"); // Satisfy contribution check
            // Path check: Broadcaster is the room owner in server.js
            // But here streamId is "stream-credits". Let's mock a broadcaster.
            mesh.set("dummy-broadcaster", { isBroadcaster: true, children: new Set([clientSocket.id]) });
            node.parent = "dummy-broadcaster";
        }
    }

    // Listen for wallet updates
    const walletPromise = waitFor(clientSocket, "wallet-update");

    // Attempt exploit: report 999 million Mbps upload
    clientSocket.emit("metrics-report", {
        streamId,
        latency: 10,
        uploadMbps: 999999999
    });

    // We should receive a wallet update based on the capped value
    // Max capped uploadMbps = 100. 100 * 0.01 = 1 credit.
    const walletData = await walletPromise;
    expect(walletData.balance).toBeLessThanOrEqual(100); // 100 is way below millions
  });

  test("should prevent infinite credit exploits via rapid metrics-report spam", async () => {
    const streamId = "stream-spam";
    const username = "SpammerNode";
    const jwt = require('jsonwebtoken');
    const { JWT_SECRET } = require('../server');

    // 🛡️ SECURITY: Perform register-auth handshake to enable credit distribution
    const token = jwt.sign({ username }, JWT_SECRET);
    clientSocket.emit("register-auth", { token });

    const updatePromise1 = waitFor(clientSocket, "room-users-update");
    clientSocket.emit("join-stream", { streamId, username });
    await updatePromise1;

    const db = require('../db');
    try {
        db.prepare("INSERT INTO Users (username, password_hash, credits) VALUES ('SpammerNode', 'hash', 0)").run();
    } catch (e) {
        // Ignore if exists
    }

    // ⚡ Forge Fix: Manually setup mesh to satisfy new contribution checks
    const mesh = streamMeshTopology.get(streamId);
    if (mesh) {
        const node = mesh.get(clientSocket.id);
        if (node) {
            node.children.add("dummy-child");
            mesh.set("dummy-broadcaster", { isBroadcaster: true, children: new Set([clientSocket.id]) });
            node.parent = "dummy-broadcaster";
        }
    }

    let walletUpdateCount = 0;
    clientSocket.on("wallet-update", (data) => {
        walletUpdateCount++;
    });

    // Spam metrics-report 10 times in quick succession
    for (let i = 0; i < 10; i++) {
        clientSocket.emit("metrics-report", {
            streamId,
            latency: 10,
            uploadMbps: 100
        });
    }

    // Wait a bit to see how many updates we get
    await new Promise(r => setTimeout(r, 300));

    // Because of rate limiting, we should only get exactly 1 update, not 10.
    expect(walletUpdateCount).toBe(1);
  });

  test("should prevent cross-room signaling", async () => {
    const streamA = "stream-A";
    const streamB = "stream-B";

    // Client 1 joins Stream A
    clientSocket.emit("join-stream", streamA);
    await waitFor(clientSocket, "room-users-update");

    // Client 2 joins Stream B
    clientSocket2.emit("join-stream", streamB);
    await waitFor(clientSocket2, "room-users-update");

    let receivedSignal = false;
    clientSocket2.on("offer", () => {
        receivedSignal = true;
    });

    // Client 1 attempts to signal Client 2 across rooms
    clientSocket.emit("offer", {
        target: clientSocket2.id,
        sdp: "malicious-sdp"
    });

    // Wait a bit to see if signal arrives
    await new Promise(r => setTimeout(r, 200));

    expect(receivedSignal).toBe(false);

    // Now move Client 1 to Stream B
    clientSocket.emit("join-stream", streamB);
    await waitFor(clientSocket, "room-users-update");

    const offerPromise = waitFor(clientSocket2, "offer");
    clientSocket.emit("offer", {
        target: clientSocket2.id,
        sdp: "valid-sdp"
    });

    const received = await offerPromise;
    expect(received.sdp).toBe("valid-sdp");
  });
});
