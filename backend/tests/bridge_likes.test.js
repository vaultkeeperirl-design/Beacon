const Client = require("socket.io-client");
const { server, io, activeStreams, JWT_SECRET } = require("../server");
const jwt = require('jsonwebtoken');

describe("Bridge: Stream Liking Logic", () => {
  let client1, client2;
  let port;

  beforeAll((done) => {
    server.listen(() => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  afterEach(() => {
    if (client1 && client1.connected) client1.disconnect();
    if (client2 && client2.connected) client2.disconnect();
    activeStreams.clear();
  });

  const createClient = (username, isAuth = true) => {
    return new Promise((resolve) => {
      const socket = new Client(`http://localhost:${port}`);
      if (isAuth) {
        const token = jwt.sign({ username }, JWT_SECRET);
        socket.on("connect", () => {
          socket.emit("register-auth", { token });
          setTimeout(() => resolve(socket), 50);
        });
      } else {
        socket.on("connect", () => resolve(socket));
      }
    });
  };

  test("should allow users to like a stream and sync state", async () => {
    const host = "host123";
    const guestName = "guest456";

    // 1. Host starts a stream
    client1 = await createClient(host);
    client1.emit("join-stream", { streamId: host, username: host });
    await new Promise(r => setTimeout(r, 100));

    expect(activeStreams.has(host)).toBe(true);
    const stream = activeStreams.get(host);
    expect(stream.likedBy.size).toBe(0);

    // 2. Guest joins
    client2 = await createClient(guestName, false);
    client2.emit("join-stream", { streamId: host, username: guestName });

    let guestStreamInfo;
    client2.on("stream-info-updated", (info) => {
      guestStreamInfo = info;
    });

    await new Promise(r => setTimeout(r, 100));
    expect(guestStreamInfo.likesCount).toBe(0);
    expect(guestStreamInfo.hasLiked).toBe(false);

    // 3. Guest likes the stream
    client2.emit("like-stream");
    await new Promise(r => setTimeout(r, 100));

    expect(stream.likedBy.size).toBe(1);
    expect(guestStreamInfo.likesCount).toBe(1);
    expect(guestStreamInfo.hasLiked).toBe(true);

    // 4. Guest unlikes the stream
    client2.emit("like-stream");
    await new Promise(r => setTimeout(r, 100));

    expect(stream.likedBy.size).toBe(0);
    expect(guestStreamInfo.likesCount).toBe(0);
    expect(guestStreamInfo.hasLiked).toBe(false);
  });

  test("should provide personalized hasLiked status", async () => {
    const host = "host123";
    const userA = "userA";
    const userB = "userB";

    client1 = await createClient(host); // Host
    client1.emit("join-stream", { streamId: host, username: host });

    const socketA = await createClient(userA);
    const socketB = await createClient(userB);

    socketA.emit("join-stream", { streamId: host, username: userA });
    socketB.emit("join-stream", { streamId: host, username: userB });

    let infoA, infoB;
    socketA.on("stream-info-updated", (info) => infoA = info);
    socketB.on("stream-info-updated", (info) => infoB = info);

    await new Promise(r => setTimeout(r, 100));

    // User A likes
    socketA.emit("like-stream");
    await new Promise(r => setTimeout(r, 100));

    expect(infoA.likesCount).toBe(1);
    expect(infoA.hasLiked).toBe(true);
    expect(infoB.likesCount).toBe(1);
    expect(infoB.hasLiked).toBe(false);

    socketA.disconnect();
    socketB.disconnect();
  });
});
