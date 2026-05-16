const io = require('socket.io-client');
const http = require('http');
const { activeStreams, server } = require('../server');

describe('Stream Like Functionality', () => {
  let clientSocket;
  let clientSocket2;
  const streamId = 'test-stream';
  const port = 3005;

  beforeAll(async () => {
    // Mock an active stream
    activeStreams.set(streamId, {
      title: 'Test Stream',
      tags: 'test',
      streamer: streamId,
      likedBy: new Set()
    });

    await new Promise((resolve) => {
      server.listen(port, resolve);
    });

    clientSocket = io(`http://localhost:${port}`);
    clientSocket2 = io(`http://localhost:${port}`);

    await Promise.all([
      new Promise(r => clientSocket.on('connect', r)),
      new Promise(r => clientSocket2.on('connect', r))
    ]);
  });

  afterAll(async () => {
    clientSocket.close();
    clientSocket2.close();
    activeStreams.delete(streamId);
    await new Promise(r => server.close(r));
  });

  test('should toggle like and broadcast update', (done) => {
    clientSocket.emit('join-stream', { streamId });
    clientSocket2.emit('join-stream', { streamId });

    let likeCount = 0;

    clientSocket2.on('like-update', (data) => {
      if (data.streamId === streamId) {
        likeCount = data.likes;
        if (likeCount === 1) {
            // Toggle off
            clientSocket.emit('like-stream', { streamId });
        } else if (likeCount === 0) {
            done();
        }
      }
    });

    // Wait a bit for join to process
    setTimeout(() => {
      clientSocket.emit('like-stream', { streamId });
    }, 500);
  }, 10000);

  test('should send like status and count upon joining', (done) => {
      const anotherStreamId = 'another-stream';
      activeStreams.set(anotherStreamId, {
          title: 'Another Stream',
          tags: 'test',
          streamer: anotherStreamId,
          likedBy: new Set(['user1', 'user2'])
      });

      const client3 = io(`http://localhost:${port}`);

      let statusReceived = false;
      let updateReceived = false;

      client3.on('like-status', (data) => {
          if (data.streamId === anotherStreamId) {
            expect(data.isLiked).toBe(false);
            statusReceived = true;
            if (statusReceived && updateReceived) {
                client3.close();
                activeStreams.delete(anotherStreamId);
                done();
            }
          }
      });

      client3.on('like-update', (data) => {
          if (data.streamId === anotherStreamId) {
            expect(data.likes).toBe(2);
            updateReceived = true;
            if (statusReceived && updateReceived) {
                client3.close();
                activeStreams.delete(anotherStreamId);
                done();
            }
          }
      });

      client3.emit('join-stream', { streamId: anotherStreamId });
  }, 10000);
});
