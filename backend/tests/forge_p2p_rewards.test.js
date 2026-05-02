const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET, streamMeshTopology } = require("../server");
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe("Forge: P2P Rewards Verification (Islanding & Leaf Node Protection)", () => {
  let port;
  let hostUser, relayerUser, leafUser, islandUser, childOfIslandUser;
  let hostToken, relayerToken, leafToken, islandToken, childOfIslandToken, tipperToken;

  beforeAll(async () => {
    const timestamp = Date.now();
    hostUser = `host_${timestamp}`;
    relayerUser = `relayer_${timestamp}`;
    leafUser = `leaf_${timestamp}`;
    islandUser = `island_${timestamp}`;
    childOfIslandUser = `child_of_island_${timestamp}`;
    const tipperUser = `tipper_${timestamp}`;

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    const insertStmt = db.prepare('INSERT INTO Users (username, password_hash, credits) VALUES (?, ?, ?)');
    insertStmt.run(hostUser, hash, 0.0);
    insertStmt.run(relayerUser, hash, 0.0);
    insertStmt.run(leafUser, hash, 0.0);
    insertStmt.run(islandUser, hash, 0.0);
    insertStmt.run(childOfIslandUser, hash, 0.0);
    insertStmt.run(tipperUser, hash, 1000.0);

    hostToken = jwt.sign({ username: hostUser }, JWT_SECRET);
    relayerToken = jwt.sign({ username: relayerUser }, JWT_SECRET);
    leafToken = jwt.sign({ username: leafUser }, JWT_SECRET);
    islandToken = jwt.sign({ username: islandUser }, JWT_SECRET);
    childOfIslandToken = jwt.sign({ username: childOfIslandUser }, JWT_SECRET);
    tipperToken = jwt.sign({ username: tipperUser }, JWT_SECRET);

    return new Promise((resolve) => {
      server.listen(0, () => {
        port = server.address().port;
        resolve();
      });
    });
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  test("Should only reward authenticated relayers with children and path to broadcaster", (done) => {
    const streamId = hostUser;
    const hostSocket = Client(`http://localhost:${port}`);
    const relayerSocket = Client(`http://localhost:${port}`);
    const leafSocket = Client(`http://localhost:${port}`);
    const islandSocket = Client(`http://localhost:${port}`);
    const childOfIslandSocket = Client(`http://localhost:${port}`);

    let readyCount = 0;
    const checkReady = () => {
      readyCount++;
      if (readyCount === 5) {
        // ⚡ Wait a moment for mesh to be initialized on server
        setTimeout(() => {
        // Setup Mesh Topology Manually to ensure specific states
        const mesh = streamMeshTopology.get(streamId);

        // Relayer: Parent is Host, Child is Leaf
        const relayerNode = mesh.get(relayerSocket.id);
        const leafNode = mesh.get(leafSocket.id);
        const islandNode = mesh.get(islandSocket.id);
        const childOfIslandNode = mesh.get(childOfIslandSocket.id);
        const hostNode = mesh.get(hostSocket.id);

        // 1. Relayer -> Host (Valid)
        relayerNode.parent = hostSocket.id;
        hostNode.children.add(relayerSocket.id);

        // 2. Leaf -> Relayer (Valid Path, but Leaf has no children)
        leafNode.parent = relayerSocket.id;
        relayerNode.children.add(leafSocket.id);

        // 3. Island -> No Parent (or itself/cycle), but has child
        islandNode.parent = null;
        islandNode.children.add(childOfIslandSocket.id);
        childOfIslandNode.parent = islandSocket.id;

        // Metrics Report: 10 Mbps each
        relayerSocket.emit("metrics-report", { streamId, latency: 50, uploadMbps: 10 });
        // leafSocket is valid in mesh but has no children - should be rejected by server
        leafSocket.emit("metrics-report", { streamId, latency: 50, uploadMbps: 10 });
        // islandSocket has children but no path to broadcaster - should be rejected by server
        islandSocket.emit("metrics-report", { streamId, latency: 50, uploadMbps: 10 });

        setTimeout(async () => {
          try {
            // Check Metrics Rewards (Passive)
            // Relayer should get 10 * 0.01 = 0.1
            // Leaf should get 0
            // Island should get 0
            const rCreditsM = db.prepare('SELECT credits FROM Users WHERE username = ?').get(relayerUser).credits;
            const lCreditsM = db.prepare('SELECT credits FROM Users WHERE username = ?').get(leafUser).credits;
            const iCreditsM = db.prepare('SELECT credits FROM Users WHERE username = ?').get(islandUser).credits;

            expect(rCreditsM).toBeCloseTo(0.1);
            // We use toBeCloseTo(0) for floating point consistency
            expect(lCreditsM).toBeCloseTo(0.0);
            expect(iCreditsM).toBeCloseTo(0.0);

            // Send Tip: 100 CR
            // Relay portion (20%): 20 CR
            // Only 'relayerUser' should qualify for the relay portion
            const res = await request(server)
              .post('/api/tip')
              .set('Authorization', `Bearer ${tipperToken}`)
              .send({ streamId, amount: 100 });

            expect(res.statusCode).toBe(200);

            setTimeout(() => {
              const rCreditsFinal = db.prepare('SELECT credits FROM Users WHERE username = ?').get(relayerUser).credits;
              const lCreditsFinal = db.prepare('SELECT credits FROM Users WHERE username = ?').get(leafUser).credits;
              const iCreditsFinal = db.prepare('SELECT credits FROM Users WHERE username = ?').get(islandUser).credits;

              // Relayer: 0.1 (metrics) + 20 (tip) = 20.1
              expect(rCreditsFinal).toBeCloseTo(20.1);

              // Leaf and Island should still be 0 (or original metrics reward if logic failed)
              expect(lCreditsFinal).toBe(0.0);
              expect(iCreditsFinal).toBe(0.0);

              hostSocket.close();
              relayerSocket.close();
              leafSocket.close();
              islandSocket.close();
              childOfIslandSocket.close();
              done();
            }, 500);
          } catch (err) {
            done(err);
          }
        }, 500);
        }, 200); // ⚡ Mesh initialization delay
      }
    };

    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token: hostToken });
      hostSocket.emit("join-stream", { streamId, username: hostUser });
      checkReady();
    });
    relayerSocket.on("connect", () => {
      relayerSocket.emit("register-auth", { token: relayerToken });
      relayerSocket.emit("join-stream", { streamId, username: relayerUser });
      checkReady();
    });
    leafSocket.on("connect", () => {
      leafSocket.emit("register-auth", { token: leafToken });
      leafSocket.emit("join-stream", { streamId, username: leafUser });
      checkReady();
    });
    islandSocket.on("connect", () => {
      islandSocket.emit("register-auth", { token: islandToken });
      islandSocket.emit("join-stream", { streamId, username: islandUser });
      checkReady();
    });
    childOfIslandSocket.on("connect", () => {
      childOfIslandSocket.emit("register-auth", { token: childOfIslandToken });
      childOfIslandSocket.emit("join-stream", { streamId, username: childOfIslandUser });
      checkReady();
    });
  }, 10000);
});
