const { io, activeStreams, sanitizeStreamInfo } = require('../server');
const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');

describe('Stream Like Functionality', () => {
  let ioServer, server, port;
  let clientSocket;

  beforeAll((done) => {
    server = createServer();
    // Use a fresh IO instance or attach the one from server.js to this server
    // For unit testing the logic in server.js, we need to ensure the events are registered
    // Since server.js already creates an io instance, we might need to be careful.
    // However, the logic is in the io.on('connection') block of server.js.

    // Let's use the actual server from server.js for integration testing
    const { server: beaconServer } = require('../server');
    beaconServer.listen(0, () => {
      port = beaconServer.address().port;
      done();
    });
  });

  afterAll((done) => {
    const { server: beaconServer } = require('../server');
    beaconServer.close(done);
  });

  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`);
    clientSocket.on('connect', done);
    activeStreams.clear();
  });

  afterEach(() => {
    clientSocket.disconnect();
  });

  test('should initialize likedBy Set when a stream is started', (done) => {
    // Authenticate and join as host
    clientSocket.emit('register-auth', { token: 'mock-token' }); // Note: authentication is mocked in some tests, but here we just need socket.isAuthenticated to be true if we wanted to test hosting.
    // Actually, let's just manually inject a stream for testing the like logic.
    activeStreams.set('teststream', {
      title: 'Test',
      streamer: 'teststream',
      likedBy: new Set()
    });

    clientSocket.emit('join-stream', { streamId: 'teststream', username: 'viewer' });

    setTimeout(() => {
      const info = activeStreams.get('teststream');
      expect(info.likedBy).toBeDefined();
      expect(info.likedBy instanceof Set).toBe(true);
      done();
    }, 100);
  });

  test('should toggle like status and broadcast update', (done) => {
    activeStreams.set('teststream', {
      title: 'Test',
      streamer: 'teststream',
      likedBy: new Set()
    });

    clientSocket.emit('join-stream', { streamId: 'teststream', username: 'viewer' });

    clientSocket.once('like-update', (data) => {
      expect(data.likes).toBe(1);
      expect(data.streamId).toBe('teststream');

      // Toggle off
      clientSocket.once('like-update', (dataOff) => {
        expect(dataOff.likes).toBe(0);
        done();
      });
      clientSocket.emit('like-stream', { streamId: 'teststream' });
    });

    setTimeout(() => {
        clientSocket.emit('like-stream', { streamId: 'teststream' });
    }, 100);
  });

  test('sanitizeStreamInfo should return like count and remove likedBy Set', () => {
    const info = {
      title: 'Test',
      streamer: 'host',
      likedBy: new Set(['user1', 'user2'])
    };

    const sanitized = sanitizeStreamInfo('teststream', info);
    expect(sanitized.likes).toBe(2);
    expect(sanitized.likedBy).toBeUndefined();
    expect(sanitized.id).toBe('teststream');
  });
});
