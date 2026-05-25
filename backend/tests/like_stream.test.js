const Client = require("socket.io-client");
const { server, io, activeStreams, broadcasterSessions } = require("../server");

describe("Stream Like Functionality", () => {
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
    activeStreams.clear();
    broadcasterSessions.clear();
  });

  test('should toggle like on a stream and broadcast updated count', async () => {
    const streamId = 'testStream';

    // Setup active stream
    activeStreams.set(streamId, {
      title: 'Test Stream',
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket.emit('join-stream', { streamId });
    await waitFor(clientSocket, 'room-users-update');

    clientSocket2.emit('join-stream', { streamId });
    await waitFor(clientSocket2, 'room-users-update');

    const updatePromise = new Promise((resolve) => {
        clientSocket2.on('stream-info-updated', (info) => {
            if (info.likeCount === 1) resolve(info);
        });
    });

    clientSocket.emit('like-stream', { streamId, visitorId: 'v1' });

    const info = await updatePromise;
    expect(info.id).toBe(streamId);
    expect(info.likeCount).toBe(1);
  });

  test('should remove like when toggled twice', async () => {
    const streamId = 'testStream2';

    activeStreams.set(streamId, {
      title: 'Test Stream',
      streamer: streamId,
      likedBy: new Set()
    });

    clientSocket.emit('join-stream', { streamId });
    // Wait for the FIRST stream-info-updated (from join)
    await waitFor(clientSocket, 'stream-info-updated');

    clientSocket.emit('like-stream', { streamId, visitorId: 'v2' });
    // Wait for the SECOND stream-info-updated (from like)
    const info1 = await waitFor(clientSocket, 'stream-info-updated');
    expect(info1.likeCount).toBe(1);

    clientSocket.emit('like-stream', { streamId, visitorId: 'v2' });
    // Wait for the THIRD stream-info-updated (from unlike)
    const info2 = await waitFor(clientSocket, 'stream-info-updated');
    expect(info2.likeCount).toBe(0);
  });
});
