const Client = require("socket.io-client");
const request = require('supertest');
const { server, io, JWT_SECRET } = require("../server");
const db = require('../db');
const jwt = require('jsonwebtoken');

describe("Stream Like Functionality (Forge Implementation)", () => {
  let port;
  let hostSocket, viewer1Socket, viewer2Socket;
  let hostToken, viewer1Token;
  let hostUser = "host_likes";
  let viewer1User = "viewer_likes";

  beforeAll((done) => {
    // Clear users if they exist
    db.prepare('DELETE FROM Users WHERE username IN (?, ?)').run(hostUser, viewer1User);
    db.prepare('INSERT INTO Users (username, password_hash) VALUES (?, ?), (?, ?)').run(
      hostUser, 'hash', viewer1User, 'hash'
    );

    const hostId = db.prepare('SELECT id FROM Users WHERE username = ?').get(hostUser).id;
    const viewer1Id = db.prepare('SELECT id FROM Users WHERE username = ?').get(viewer1User).id;

    hostToken = jwt.sign({ id: hostId, username: hostUser }, JWT_SECRET, { expiresIn: '1h' });
    viewer1Token = jwt.sign({ id: viewer1Id, username: viewer1User }, JWT_SECRET, { expiresIn: '1h' });

    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  afterEach(() => {
    if (hostSocket) hostSocket.close();
    if (viewer1Socket) viewer1Socket.close();
    if (viewer2Socket) viewer2Socket.close();
  });

  test("Should toggle likes and broadcast personalized updates", (done) => {
    const streamId = hostUser;

    hostSocket = Client(`http://localhost:${port}`);
    viewer1Socket = Client(`http://localhost:${port}`);
    viewer2Socket = Client(`http://localhost:${port}`); // Guest viewer

    let hostReady = false;
    let viewer1Ready = false;
    let viewer2Ready = false;

    let viewer1Updates = 0;
    let viewer2Updates = 0;

    const checkReady = () => {
      if (hostReady && viewer1Ready && viewer2Ready) {
        // Trigger like from viewer1 (authenticated)
        setTimeout(() => {
          viewer1Socket.emit('like-stream');
        }, 100);
      }
    };

    hostSocket.on("connect", () => {
      hostSocket.emit("register-auth", { token: hostToken });
      hostSocket.emit("join-stream", { streamId, username: hostUser });
      hostReady = true;
      checkReady();
    });

    viewer1Socket.on("connect", () => {
      viewer1Socket.emit("register-auth", { token: viewer1Token });
      viewer1Socket.emit("join-stream", { streamId, username: viewer1User });
      viewer1Ready = true;
      checkReady();
    });

    viewer1Socket.on("stream-info-updated", (info) => {
      viewer1Updates++;
      // First update is from join-stream, second is from like-stream
      if (viewer1Updates === 2) {
        expect(info.likesCount).toBe(1);
        expect(info.hasLiked).toBe(true);

        // Trigger second like (unlike) from viewer1
        viewer1Socket.emit('like-stream');
      } else if (viewer1Updates === 3) {
        expect(info.likesCount).toBe(0);
        expect(info.hasLiked).toBe(false);

        // Now trigger like from viewer2 (guest)
        viewer2Socket.emit('like-stream');
      }
    });

    viewer2Socket.on("connect", () => {
      viewer2Socket.emit("join-stream", { streamId });
      viewer2Ready = true;
      checkReady();
    });

    viewer2Socket.on("stream-info-updated", (info) => {
      viewer2Updates++;
      // console.log(`Viewer 2 Update #${viewer2Updates}:`, info);
      // 1. Initial join
      // 2. Viewer1 liked
      // 3. Viewer1 unliked
      // 4. Viewer2 liked (own like)
      if (viewer2Updates === 2 && info.likesCount === 1) {
        expect(info.hasLiked).toBe(false); // Personal state for viewer2
      } else if (info.likesCount === 1 && info.hasLiked === true) {
        done();
      }
    });

    viewer1Socket.on("stream-info-updated", (info) => {
      // console.log(`Viewer 1 Update:`, info);
    });
  });
});
