const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const jwt = require('jsonwebtoken');

describe("Stream Like Functionality", () => {
  let client1, client2, port;

  const waitFor = (socket, event) => {
    return new Promise((resolve) => {
      socket.once(event, resolve);
    });
  };

  const generateTestToken = (username) => {
    return jwt.sign({ username }, JWT_SECRET);
  };

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    io.close();
    server.close(done);
  });

  beforeEach((done) => {
    client1 = new Client(`http://localhost:${port}`);
    client2 = new Client(`http://localhost:${port}`);

    let connectedCount = 0;
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) done();
    };

    client1.on("connect", onConnect);
    client2.on("connect", onConnect);
  });

  afterEach(() => {
    if (client1.connected) client1.disconnect();
    if (client2.connected) client2.disconnect();
  });

  test("Should allow a user to like a stream and broadcast the count", async () => {
    const streamId = "testStream";

    client1.emit('register-auth', { token: generateTestToken(streamId) });
    // Small delay for auth
    await new Promise(r => setTimeout(r, 100));

    client1.emit('join-stream', { streamId, username: streamId });
    await waitFor(client1, 'room-users-update');

    client2.emit('join-stream', { streamId, username: 'viewer1' });
    await waitFor(client2, 'room-users-update');

    const updatePromise = new Promise((resolve) => {
      client2.on('stream-info-updated', (info) => {
        if (info.likesCount === 1) resolve(info);
      });
    });

    client2.emit('like-stream');
    const info = await updatePromise;

    expect(info.likesCount).toBe(1);
    expect(info.hasLiked).toBe(true);
  });

  test("Should allow a user to toggle a like", async () => {
    const streamId = "testStreamToggle";

    client1.emit('register-auth', { token: generateTestToken(streamId) });
    await new Promise(r => setTimeout(r, 100));

    client1.emit('join-stream', { streamId, username: streamId });
    await waitFor(client1, 'room-users-update');

    client2.emit('join-stream', { streamId, username: 'viewer1' });
    await waitFor(client2, 'room-users-update');

    // First like
    const likedPromise = new Promise((resolve) => {
      client2.on('stream-info-updated', (info) => {
        if (info.likesCount === 1) resolve(info);
      });
    });
    client2.emit('like-stream');
    await likedPromise;

    // Toggle off
    const unlikedPromise = new Promise((resolve) => {
      client2.on('stream-info-updated', (info) => {
        if (info.likesCount === 0) resolve(info);
      });
    });
    client2.emit('like-stream');
    const info = await unlikedPromise;

    expect(info.likesCount).toBe(0);
    expect(info.hasLiked).toBe(false);
  });

  test("Should maintain personalized 'hasLiked' state for different users", async () => {
    const streamId = "testStreamPersonalized";
    const host = new Client(`http://localhost:${port}`);
    await waitFor(host, 'connect');

    host.emit('register-auth', { token: generateTestToken(streamId) });
    await new Promise(r => setTimeout(r, 100));
    host.emit('join-stream', { streamId, username: streamId });
    await waitFor(host, 'room-users-update');

    client1.emit('join-stream', { streamId, username: 'viewer1' });
    await waitFor(client1, 'room-users-update');

    client2.emit('join-stream', { streamId, username: 'viewer2' });
    await waitFor(client2, 'room-users-update');

    const c1Update = new Promise(resolve => {
        client1.on('stream-info-updated', (info) => {
            if (info.likesCount === 1) resolve(info);
        });
    });
    const c2Update = new Promise(resolve => {
        client2.on('stream-info-updated', (info) => {
            if (info.likesCount === 1) resolve(info);
        });
    });

    client1.emit('like-stream');
    const [info1, info2] = await Promise.all([c1Update, c2Update]);

    expect(info1.likesCount).toBe(1);
    expect(info1.hasLiked).toBe(true);
    expect(info2.likesCount).toBe(1);
    expect(info2.hasLiked).toBe(false);

    host.disconnect();
  });
});
