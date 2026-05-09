const { activeStreams, activeStreamIds, activeStreamIdToIndex, registerStream, terminateStream, getRandomStreamId } = require('../server');

describe('Bolt: Stream Tracking Performance & Integrity', () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream should synchronize all collections', () => {
    const info = { title: 'Test Stream', streamer: 'alice' };
    registerStream('alice', info);

    expect(activeStreams.get('alice')).toEqual(info);
    expect(activeStreamIds).toContain('alice');
    expect(activeStreamIdToIndex.get('alice')).toBe(0);
  });

  test('terminateStream should perform O(1) removal using swap-with-last', () => {
    registerStream('alice', { streamer: 'alice' });
    registerStream('bob', { streamer: 'bob' });
    registerStream('charlie', { streamer: 'charlie' });

    // Initial state: ['alice', 'bob', 'charlie']
    expect(activeStreamIds).toEqual(['alice', 'bob', 'charlie']);
    expect(activeStreamIdToIndex.get('bob')).toBe(1);

    // Remove 'bob' (middle element)
    terminateStream('bob');

    // 'charlie' should have been swapped into bob's index (1)
    expect(activeStreamIds).toEqual(['alice', 'charlie']);
    expect(activeStreamIds.length).toBe(2);
    expect(activeStreams.has('bob')).toBe(false);
    expect(activeStreamIdToIndex.has('bob')).toBe(false);
    expect(activeStreamIdToIndex.get('charlie')).toBe(1);
  });

  test('getRandomStreamId should work with many streams', () => {
    const count = 1000;
    for (let i = 0; i < count; i++) {
      registerStream(`user${i}`, { streamer: `user${i}` });
    }

    expect(activeStreamIds.length).toBe(count);

    const randomId = getRandomStreamId();
    expect(activeStreamIds).toContain(randomId);

    // Verify randomness doesn't crash or return null
    for (let i = 0; i < 100; i++) {
        expect(getRandomStreamId()).not.toBeNull();
    }
  });

  test('terminateStream should handle removing the last element', () => {
    registerStream('alice', { streamer: 'alice' });
    terminateStream('alice');

    expect(activeStreamIds.length).toBe(0);
    expect(activeStreams.size).toBe(0);
    expect(activeStreamIdToIndex.size).toBe(0);
  });

  test('registerStream should handle updates to existing streams without duplicates', () => {
    registerStream('alice', { title: 'v1' });
    registerStream('alice', { title: 'v2' });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get('alice').title).toBe('v2');
    expect(activeStreamIdToIndex.get('alice')).toBe(0);
  });
});
