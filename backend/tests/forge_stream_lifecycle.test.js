const {
  activeStreams,
  activeStreamIds,
  activeStreamIdToIndex,
  registerStream,
  terminateStream,
  getRandomStreamId
} = require('../server');

describe('Stream Lifecycle Performance & Integrity', () => {
  beforeEach(() => {
    // Clear collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream correctly populates mirrored collections', () => {
    const streamId = 'user1';
    const info = { title: 'Test Stream' };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test('registerStream updates existing stream without duplicating in array', () => {
    const streamId = 'user1';
    registerStream(streamId, { title: 'v1' });
    registerStream(streamId, { title: 'v2' });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get(streamId).title).toBe('v2');
  });

  test('terminateStream performs O(1) swap-with-last removal', () => {
    const streams = ['user1', 'user2', 'user3', 'user4'];
    streams.forEach(id => registerStream(id, { title: id }));

    // Initial state: [user1, user2, user3, user4]
    expect(activeStreamIds).toEqual(['user1', 'user2', 'user3', 'user4']);

    // Terminate user2 (index 1)
    // Should swap user2 with user4 (last)
    // Result: [user1, user4, user3]
    terminateStream('user2');

    expect(activeStreamIds).toEqual(['user1', 'user4', 'user3']);
    expect(activeStreamIdToIndex.get('user4')).toBe(1);
    expect(activeStreamIdToIndex.has('user2')).toBe(false);
    expect(activeStreams.has('user2')).toBe(false);
  });

  test('getRandomStreamId returns a valid stream from the array', () => {
    registerStream('a', {});
    registerStream('b', {});
    registerStream('c', {});

    const randomId = getRandomStreamId();
    expect(['a', 'b', 'c']).toContain(randomId);
  });

  test('getRandomStreamId returns null when no streams are active', () => {
    expect(getRandomStreamId()).toBeNull();
  });

  test('Lifecycle sequence: register, remove last, remove middle', () => {
    registerStream('1', {});
    registerStream('2', {});
    registerStream('3', {});

    // [1, 2, 3]
    terminateStream('3'); // Remove last
    expect(activeStreamIds).toEqual(['1', '2']);

    registerStream('4', {});
    // [1, 2, 4]
    terminateStream('1'); // Remove first
    expect(activeStreamIds).toEqual(['4', '2']);
    expect(activeStreamIdToIndex.get('4')).toBe(0);
    expect(activeStreamIdToIndex.get('2')).toBe(1);
  });
});
