const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET } = require("../server");
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe("Stream Likes (Forge Implementation)", () => {
  let port;
  let broadcasterSocket, viewer1Socket, viewer2Socket;
  let broadcasterToken, viewer1Token;
  let broadcasterUser, viewer1User;

  beforeAll(async () => {
    const timestamp = Date.now();
    broadcasterUser = `host_${timestamp}`;
    viewer1User = `viewer_${timestamp}`;

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    const insertStmt = db.prepare('INSERT OR IGNORE INTO Users (username, password_hash, credits) VALUES (?, ?, ?)');
    const hostInfo = insertStmt.run(broadcasterUser, hash, 0.0);
    const viewerInfo = insertStmt.run(viewer1User, hash, 0.0);

    let hostId = hostInfo.lastInsertRowid;
    let viewerId = viewerInfo.lastInsertRowid;

    broadcasterToken = jwt.sign({ id: hostId, username: broadcasterUser }, JWT_SECRET, { expiresIn: '1h' });
    viewer1Token = jwt.sign({ id: viewerId, username: viewer1User }, JWT_SECRET, { expiresIn: '1h' });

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
    if (viewer1Socket) viewer1Socket.close();
    if (viewer2Socket) viewer2Socket.close();
  });

  test("Should track likes and broadcast updates to the room", (done) => {
    const streamId = broadcasterUser;
    let likeUpdateCount = 0;

    broadcasterSocket = Client(`http://localhost:${port}`);
    viewer1Socket = Client(`http://localhost:${port}`);
    viewer2Socket = Client(`http://localhost:${port}`); // Guest

    const checkLikes = async () => {
        try {
            const res = await request(server).get(`/api/streams/${streamId}`);
            expect(res.statusCode).toBe(200);
            expect(res.body.likes).toBe(2); // Viewer1 + Guest
            done();
        } catch (err) {
            done(err);
        }
    };

    viewer1Socket.on("like-update", (data) => {
      expect(data.streamId).toBe(streamId);
      likeUpdateCount++;
      if (likeUpdateCount === 2) {
          checkLikes();
      }
    });

    broadcasterSocket.on("connect", () => {
      broadcasterSocket.emit("register-auth", { token: broadcasterToken });
      broadcasterSocket.emit("join-stream", { streamId, username: broadcasterUser });

      // After host is live, viewers join
      setTimeout(() => {
          viewer1Socket.emit("register-auth", { token: viewer1Token });
          viewer1Socket.emit("join-stream", { streamId, username: viewer1User });

          viewer2Socket.emit("join-stream", { streamId }); // Join as guest

          // Wait for join to settle
          setTimeout(() => {
              viewer1Socket.emit("like-stream", { streamId });
              viewer2Socket.emit("like-stream", { streamId });

              // Duplicate like from viewer1 should be ignored
              viewer1Socket.emit("like-stream", { streamId });
          }, 200);
      }, 200);
    });
  }, 10000);
});
