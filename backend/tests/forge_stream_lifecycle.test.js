const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require('../server');

describe('Forge: Stream Lifecycle Performance & Integrity', () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  it('should correctly register new streams and keep collections in sync', () => {
    const streamId = 'user123';
    const info = { title: 'Test Stream', streamer: 'user123' };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreams.get(streamId)).toEqual(info);
  });

  it('should correctly remove streams using swap-with-last (O(1) removal)', () => {
    const streams = ['s1', 's2', 's3', 's4'];
    streams.forEach(id => registerStream(id, { title: id }));

    expect(activeStreamIds.length).toBe(4);

    // Terminate s2 (middle element)
    // s2 is at index 1. Last element is s4 at index 3.
    // s4 should move to index 1.
    terminateStream('s2');

    expect(activeStreams.has('s2')).toBe(false);
    expect(activeStreamIds.length).toBe(3);
    expect(activeStreamIds).not.toContain('s2');

    expect(activeStreamIdToIndex.get('s4')).toBe(1);
    expect(activeStreamIds[1]).toBe('s4');

    // Terminate s4 (now at index 1)
    terminateStream('s4');
    expect(activeStreamIds.length).toBe(2);
    expect(activeStreamIds).toEqual(['s1', 's3']);
  });

  it('should provide O(1) random selection via getRandomStreamId', () => {
    registerStream('s1', { title: 's1' });
    registerStream('s2', { title: 's2' });

    const results = new Set();
    // Run multiple times to ensure randomness and coverage
    for (let i = 0; i < 20; i++) {
      results.add(getRandomStreamId());
    }

    expect(results.has('s1')).toBe(true);
    expect(results.has('s2')).toBe(true);
    expect(results.size).toBe(2);
  });

  it('should handle terminating the only active stream', () => {
    registerStream('s1', { title: 's1' });
    terminateStream('s1');

    expect(activeStreams.size).toBe(0);
    expect(activeStreamIds.length).toBe(0);
    expect(activeStreamIdToIndex.size).toBe(0);
    expect(getRandomStreamId()).toBeNull();
  });

  it('should handle terminating a non-existent stream gracefully', () => {
    registerStream('s1', { title: 's1' });
    terminateStream('non-existent');

    expect(activeStreams.size).toBe(1);
    expect(activeStreamIds.length).toBe(1);
  });
});
