const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET, streamMeshTopology } = require("../server");
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe("Relay Revenue Split (Forge Implementation)", () => {
  let port;
  let broadcasterSocket, relayerSocket, squadSocket, leafSocket;
  let broadcasterToken, relayerToken, squadToken, leafToken;
  let broadcasterUser, relayerUser, squadUser, leafUser;

  beforeAll(async () => {
    const timestamp = Date.now();
    broadcasterUser = `host_${timestamp}`;
    relayerUser = `relayer_${timestamp}`;
    squadUser = `squad_${timestamp}`;
    leafUser = `leaf_${timestamp}`;

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    const insertStmt = db.prepare('INSERT OR IGNORE INTO Users (username, password_hash, credits) VALUES (?, ?, ?)');
    insertStmt.run(broadcasterUser, hash, 0.0);
    insertStmt.run(relayerUser, hash, 0.0);
    insertStmt.run(squadUser, hash, 0.0);
    insertStmt.run(leafUser, hash, 0.0);

    const hostId = db.prepare('SELECT id FROM Users WHERE username = ?').get(broadcasterUser).id;
    const relayerId = db.prepare('SELECT id FROM Users WHERE username = ?').get(relayerUser).id;
    const squadId = db.prepare('SELECT id FROM Users WHERE username = ?').get(squadUser).id;
    const leafId = db.prepare('SELECT id FROM Users WHERE username = ?').get(leafUser).id;

    broadcasterToken = jwt.sign({ id: hostId, username: broadcasterUser }, JWT_SECRET, { expiresIn: '1h' });
    relayerToken = jwt.sign({ id: relayerId, username: relayerUser }, JWT_SECRET, { expiresIn: '1h' });
    squadToken = jwt.sign({ id: squadId, username: squadUser }, JWT_SECRET, { expiresIn: '1h' });
    leafToken = jwt.sign({ id: leafId, username: leafUser }, JWT_SECRET, { expiresIn: '1h' });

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

  afterEach(() => {
    if (broadcasterSocket) broadcasterSocket.close();
    if (relayerSocket) relayerSocket.close();
    if (squadSocket) squadSocket.close();
    if (leafSocket) leafSocket.close();
  });

  test("Should distribute 20% of ad revenue to active relayers and 80% to squad", (done) => {
    const streamId = broadcasterUser;

    broadcasterSocket = Client(`http://localhost:${port}`);
    relayerSocket = Client(`http://localhost:${port}`);
    squadSocket = Client(`http://localhost:${port}`);
    leafSocket = Client(`http://localhost:${port}`);

    let readyCount = 0;
    const checkReady = () => {
      readyCount++;
      if (readyCount === 4) {
        setTimeout(async () => {
          // ⚡ Manually setup mesh to ensure relayer qualifies
          const mesh = streamMeshTopology.get(streamId);
          const broadcasterNode = mesh.get(broadcasterSocket.id);
          const relayerNode = mesh.get(relayerSocket.id);
          const leafNode = mesh.get(leafSocket.id);

          relayerNode.parent = broadcasterSocket.id;
          broadcasterNode.children.add(relayerSocket.id);

          leafNode.parent = relayerSocket.id;
          relayerNode.children.add(leafSocket.id);

          // Report metrics for relayer
          relayerSocket.emit("metrics-report", { streamId, latency: 50, uploadMbps: 10 });

          setTimeout(async () => {
            try {
              // viewersCount = 4 (host, relayer, squad, leaf)
              // revenue = 4 * 0.5 = 2.0 CR
              // 20% (0.4 CR) to relayers (1 relayer)
              // 80% (1.6 CR) to squad (host 50%, squad 50%) -> 0.8 each

              const res = await request(server)
                .post('/api/ads/trigger')
                .set('Authorization', `Bearer ${broadcasterToken}`)
                .send({ streamId });

              expect(res.statusCode).toBe(200);
              expect(res.body.revenue).toBe(2.0);

              setTimeout(() => {
                const hostCredits = db.prepare('SELECT credits FROM Users WHERE username = ?').get(broadcasterUser).credits;
                const squadCredits = db.prepare('SELECT credits FROM Users WHERE username = ?').get(squadUser).credits;
                const relayerCredits = db.prepare('SELECT credits FROM Users WHERE username = ?').get(relayerUser).credits;

                expect(hostCredits).toBeCloseTo(0.8);
                expect(squadCredits).toBeCloseTo(0.8);
                expect(relayerCredits).toBeCloseTo(0.5); // 0.4 ad + 0.1 metrics
                done();
              }, 500);
            } catch (err) {
              done(err);
            }
          }, 500);
        }, 500);
      }
    };

    broadcasterSocket.on("connect", () => {
      broadcasterSocket.emit("register-auth", { token: broadcasterToken });
      broadcasterSocket.emit("join-stream", { streamId, username: broadcasterUser });
      broadcasterSocket.emit("update-squad", {
        streamId,
        squad: [
          { name: broadcasterUser, split: 50 },
          { name: squadUser, split: 50 }
        ]
      });
      checkReady();
    });

    relayerSocket.on("connect", () => {
      relayerSocket.emit("register-auth", { token: relayerToken });
      relayerSocket.emit("join-stream", { streamId, username: relayerUser });
      checkReady();
    });

    squadSocket.on("connect", () => {
      squadSocket.emit("register-auth", { token: squadToken });
      squadSocket.emit("join-stream", { streamId, username: squadUser });
      checkReady();
    });

    leafSocket.on("connect", () => {
      leafSocket.emit("join-stream", { streamId, username: leafUser });
      checkReady();
    });
  }, 15000);
});
