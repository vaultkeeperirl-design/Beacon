const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require('../server');

describe('⚡ Bolt: Stream Selection Performance & Lifecycle', () => {
  beforeEach(() => {
    // Clear collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream maintains mirrored collections correctly', () => {
    const streamId = 'test-stream-1';
    const info = { title: 'Test', streamer: 'testuser' };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test('getRandomStreamId achieves O(1) selection', () => {
    const streamCount = 100;
    for (let i = 0; i < streamCount; i++) {
      registerStream(`stream-${i}`, { title: `Stream ${i}` });
    }

    expect(activeStreamIds.length).toBe(streamCount);

    // Multiple samples to ensure it's picking from the full range
    const samples = new Set();
    for (let i = 0; i < 50; i++) {
      const randomId = getRandomStreamId();
      expect(activeStreamIds).toContain(randomId);
      samples.add(randomId);
    }
    // Very high probability that at least some are different
    expect(samples.size).toBeGreaterThan(1);
  });

  test('terminateStream performs O(1) removal using swap-with-last', () => {
    registerStream('stream-0', { title: 'S0' });
    registerStream('stream-1', { title: 'S1' });
    registerStream('stream-2', { title: 'S2' });
    registerStream('stream-3', { title: 'S3' });

    // Remove 'stream-1' (index 1)
    // Expected: 'stream-3' (last) moves to index 1
    terminateStream('stream-1');

    expect(activeStreams.has('stream-1')).toBe(false);
    expect(activeStreamIds).not.toContain('stream-1');
    expect(activeStreamIds.length).toBe(3);

    expect(activeStreamIds[1]).toBe('stream-3');
    expect(activeStreamIdToIndex.get('stream-3')).toBe(1);
    expect(activeStreamIdToIndex.get('stream-0')).toBe(0);
    expect(activeStreamIdToIndex.get('stream-2')).toBe(2);
  });

  test('registerStream handles updates without duplicate IDs', () => {
    const streamId = 'test-stream';
    registerStream(streamId, { title: 'V1' });
    registerStream(streamId, { title: 'V2' });

    expect(activeStreams.get(streamId).title).toBe('V2');
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIds[0]).toBe(streamId);
  });

  test('terminateStream handles non-existent streams gracefully', () => {
    expect(() => terminateStream('non-existent')).not.toThrow();
  });
});
