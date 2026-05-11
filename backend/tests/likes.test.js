const { io: Client } = require('socket.io-client');
const { server, io, activeStreams } = require('../server');

describe('Stream Like Functionality', () => {
  let clientSocket, port;
  beforeAll((done) => { server.listen(() => { port = server.address().port; done(); }); });
  afterAll((done) => { io.close(); server.close(done); });
  beforeEach((done) => {
    clientSocket = new Client(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true });
    clientSocket.on('connect', done);
  });
  afterEach(() => { clientSocket.disconnect(); activeStreams.clear(); });

  test('should toggle like status and broadcast update', (done) => {
    const streamId = 'test-stream';
    activeStreams.set(streamId, { title: 'T', streamer: streamId, likedBy: new Set() });
    clientSocket.emit('join-stream', { streamId });
    clientSocket.once('like-update', (data) => {
      expect(data.likes).toBe(1);
      clientSocket.emit('like-stream', { streamId });
      clientSocket.once('like-update', (d) => { expect(d.likes).toBe(0); done(); });
    });
    setTimeout(() => clientSocket.emit('like-stream', { streamId }), 50);
  });
});
