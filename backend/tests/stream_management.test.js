const { registerStream, terminateStream, getRandomStreamId, activeStreams, activeStreamIds, activeStreamIdToIndex } = require('../server');

describe('Stream Management O(1) Optimization', () => {
  beforeEach(() => {
    // Clear collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream adds stream to all mirrored collections', () => {
    const streamId = 'stream1';
    const info = { title: 'Test Stream', streamer: 'user1' };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreams.get(streamId)).toEqual(info);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds[0]).toBe(streamId);
  });

  test('terminateStream removes stream from all collections in O(1)', () => {
    registerStream('s1', { title: 'S1' });
    registerStream('s2', { title: 'S2' });
    registerStream('s3', { title: 'S3' });

    expect(activeStreamIds.length).toBe(3);

    // Remove s1 (should swap with s3)
    terminateStream('s1');

    expect(activeStreams.has('s1')).toBe(false);
    expect(activeStreamIdToIndex.has('s1')).toBe(false);
    expect(activeStreamIds).not.toContain('s1');
    expect(activeStreamIds.length).toBe(2);

    // Verify swap logic: s3 should now be at index 0
    expect(activeStreamIds[0]).toBe('s3');
    expect(activeStreamIdToIndex.get('s3')).toBe(0);
  });

  test('getRandomStreamId provides true O(1) selection', () => {
    const streams = ['a', 'b', 'c', 'd', 'e'];
    streams.forEach(id => registerStream(id, { title: id }));

    const results = new Set();
    // Run multiple times to ensure we get different streams (statistically likely)
    for (let i = 0; i < 50; i++) {
      results.add(getRandomStreamId());
    }

    expect(results.size).toBeGreaterThan(1);
    results.forEach(res => {
      expect(streams).toContain(res);
    });
  });

  test('api/streams uses index-based pagination correctly', async () => {
    const { io, server } = require('../server');
    const request = require('supertest');

    // Mock io.sockets.adapter.rooms.get to return size
    const mockRoomSize = new Map();
    io.sockets.adapter.rooms.get = (id) => mockRoomSize.get(id) || { size: 0 };

    for (let i = 0; i < 10; i++) {
      registerStream(`s${i}`, { title: `Stream ${i}` });
      mockRoomSize.set(`s${i}`, { size: i });
    }

    // Test limit
    let res = await request(server).get('/api/streams?limit=5');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(5);
    expect(res.body[0].id).toBe('s0');
    expect(res.body[4].id).toBe('s4');

    // Test offset
    res = await request(server).get('/api/streams?offset=5&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(5);
    expect(res.body[0].id).toBe('s5');
    expect(res.body[4].id).toBe('s9');

    // Test out of bounds
    res = await request(server).get('/api/streams?offset=10');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });

  test('integrity is maintained during high churn', () => {
    // Add 10 streams
    for (let i = 0; i < 10; i++) {
      registerStream(`stream${i}`, { title: `T${i}` });
    }

    // Randomly remove 5 streams
    const toRemove = ['stream1', 'stream3', 'stream5', 'stream7', 'stream9'];
    toRemove.forEach(id => terminateStream(id));

    expect(activeStreamIds.length).toBe(5);
    expect(activeStreamIdToIndex.size).toBe(5);
    expect(activeStreams.size).toBe(5);

    // Verify every ID in the array has a correct index mapping
    activeStreamIds.forEach((id, index) => {
      expect(activeStreamIdToIndex.get(id)).toBe(index);
      expect(activeStreams.has(id)).toBe(true);
    });
  });
});
