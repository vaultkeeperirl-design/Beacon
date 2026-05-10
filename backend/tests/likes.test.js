const io = require('socket.io-client');
const http = require('http');
const { server, activeStreams } = require('../server');
const request = require('supertest');

describe('Stream Likes', () => {
  let socket;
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

  beforeEach((done) => {
    socket = io(`http://localhost:${port}`);
    socket.on('connect', done);
    // Clear active streams for a clean slate
    activeStreams.clear();
  });

  afterEach(() => {
    if (socket.connected) {
      socket.disconnect();
    }
  });

  it('should allow a user to like a stream and broadcast the update', (done) => {
    const streamId = 'test-stream';

    // Manually set an active stream as if a broadcaster joined
    activeStreams.set(streamId, {
      title: 'Test Stream',
      streamer: streamId,
      likes: new Set()
    });

    socket.emit('join-stream', { streamId });

    socket.on('like-update', (data) => {
      expect(data.streamId).toBe(streamId);
      expect(data.likes).toBe(1);

      const stream = activeStreams.get(streamId);
      expect(stream.likes.size).toBe(1);
      done();
    });

    // Wait a bit to ensure join-stream is processed (room join is async in socket.io)
    setTimeout(() => {
      socket.emit('like-stream', { streamId });
    }, 50);
  });

  it('should toggle likes correctly', (done) => {
    const streamId = 'test-stream';
    activeStreams.set(streamId, {
      title: 'Test Stream',
      streamer: streamId,
      likes: new Set()
    });

    socket.emit('join-stream', { streamId });

    let updates = 0;
    socket.on('like-update', (data) => {
      updates++;
      if (updates === 1) {
        expect(data.likes).toBe(1);
        socket.emit('like-stream', { streamId }); // Toggle off
      } else if (updates === 2) {
        expect(data.likes).toBe(0);
        done();
      }
    });

    setTimeout(() => {
      socket.emit('like-stream', { streamId }); // Toggle on
    }, 50);
  });

  it('should expose like counts in API endpoints', async () => {
    const streamId = 'api-test-stream';
    activeStreams.set(streamId, {
      title: 'API Test',
      streamer: streamId,
      likes: new Set(['user1', 'user2'])
    });

    // Test detail endpoint
    const detailRes = await request(server).get(`/api/streams/${streamId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.likes).toBe(2);

    // Test list endpoint
    const listRes = await request(server).get('/api/streams');
    expect(listRes.status).toBe(200);
    const stream = listRes.body.find(s => s.id === streamId);
    expect(stream).toBeDefined();
    expect(stream.likes).toBe(2);
    // Ensure the internal Set is not leaked
    expect(stream.likes_internal).toBeUndefined();
  });
});
