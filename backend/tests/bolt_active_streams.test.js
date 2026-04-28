const Client = require("socket.io-client");
const { server, io, JWT_SECRET } = require("../server");
const db = require('../db');
const jwt = require('jsonwebtoken');

describe("Mirrored Collections for Active Streams", () => {
  let client1, client2, client3;
  let port;

  beforeAll((done) => {
    server.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  const createAuthenticatedClient = (username) => {
    const token = jwt.sign({ username }, JWT_SECRET);
    const client = Client(`http://localhost:${port}`, {
      transports: ['websocket'],
      forceNew: true
    });

    return new Promise((resolve) => {
        client.on('connect', () => {
            client.emit('register-auth', { token });
            // Small delay to ensure auth is processed
            setTimeout(() => resolve(client), 100);
        });
    });
  };

  afterEach(() => {
    if (client1) client1.disconnect();
    if (client2) client2.disconnect();
    if (client3) client3.disconnect();
  });

  test("should keep activeStreamIds in sync with activeStreams", async () => {
    client1 = await createAuthenticatedClient("user1");
    client2 = await createAuthenticatedClient("user2");

    client1.emit("join-stream", "user1"); // user1 starts their own stream
    await new Promise(r => setTimeout(r, 200));

    client2.emit("join-stream", "user2"); // user2 starts their own stream
    await new Promise(r => setTimeout(r, 200));

    client3 = Client(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true });
    await new Promise(resolve => client3.on('connect', resolve));

    client3.emit("join-stream", "user1"); // client3 joins user1's stream
    await new Promise(r => setTimeout(r, 200));

    const endedPromise = new Promise((resolve) => {
        client3.on("stream-ended", (data) => {
            expect(data.redirect).toBe("user2");
            resolve();
        });
    });

    client1.emit("leave-stream");
    await endedPromise;
  }, 10000);

  test("swap-and-pop logic should work correctly", async () => {
    client1 = await createAuthenticatedClient("user1");
    client2 = await createAuthenticatedClient("user2");
    client3 = await createAuthenticatedClient("user3");

    client1.emit("join-stream", "user1");
    await new Promise(r => setTimeout(r, 100));
    client2.emit("join-stream", "user2");
    await new Promise(r => setTimeout(r, 100));
    client3.emit("join-stream", "user3");
    await new Promise(r => setTimeout(r, 200));

    // All 3 active
    client1.emit("leave-stream"); // user1 leaves, user2 & user3 remain
    await new Promise(r => setTimeout(r, 200));

    const client4 = Client(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true });
    await new Promise(resolve => client4.on('connect', resolve));
    client4.emit("join-stream", "user2");
    await new Promise(r => setTimeout(r, 200));

    const endedPromise = new Promise((resolve) => {
        client4.on("stream-ended", (data) => {
            expect(data.redirect).toBe("user3");
            resolve();
        });
    });

    client2.emit("leave-stream");
    await endedPromise;
    client4.disconnect();
  }, 15000);
});
