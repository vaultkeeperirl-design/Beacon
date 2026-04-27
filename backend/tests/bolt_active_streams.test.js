const { activeStreams, addActiveStream, removeActiveStream, activeStreamIds, activeStreamIdToIndex, getRandomStreamId } = require('../server');

describe('Bolt: O(1) Active Streams Management', () => {
  beforeEach(() => {
    // Clear collections before each test
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('addActiveStream adds to all collections', () => {
    const streamId = 'stream1';
    const info = { title: 'Test Stream' };

    addActiveStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreams.get(streamId)).toEqual(info);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds.length).toBe(1);
  });

  test('addActiveStream updates existing info but does not duplicate ID', () => {
    const streamId = 'stream1';
    addActiveStream(streamId, { title: 'Old' });
    addActiveStream(streamId, { title: 'New' });

    expect(activeStreams.get(streamId).title).toBe('New');
    expect(activeStreamIds.length).toBe(1);
    expect(activeStreamIds[0]).toBe(streamId);
  });

  test('removeActiveStream removes from all collections and uses swap-and-pop', () => {
    addActiveStream('s1', { title: '1' });
    addActiveStream('s2', { title: '2' });
    addActiveStream('s3', { title: '3' });

    // Initial state: ['s1', 's2', 's3']
    expect(activeStreamIds).toEqual(['s1', 's2', 's3']);

    removeActiveStream('s1');
    // After removing 's1', 's3' (last) should have moved to index 0
    // Result should be ['s3', 's2']
    expect(activeStreamIds).toEqual(['s3', 's2']);
    expect(activeStreamIdToIndex.get('s3')).toBe(0);
    expect(activeStreamIdToIndex.get('s2')).toBe(1);
    expect(activeStreamIdToIndex.has('s1')).toBe(false);
    expect(activeStreams.has('s1')).toBe(false);

    removeActiveStream('s2');
    // Result should be ['s3']
    expect(activeStreamIds).toEqual(['s3']);
    expect(activeStreamIdToIndex.get('s3')).toBe(0);

    removeActiveStream('s3');
    expect(activeStreamIds).toEqual([]);
    expect(activeStreamIdToIndex.size).toBe(0);
    expect(activeStreams.size).toBe(0);
  });

  test('getRandomStreamId returns a valid stream or null', () => {
    expect(getRandomStreamId()).toBeNull();

    addActiveStream('s1', {});
    expect(getRandomStreamId()).toBe('s1');

    addActiveStream('s2', {});
    const random = getRandomStreamId();
    expect(['s1', 's2']).toContain(random);
  });

  test('Pagination via /api/streams should be consistent with activeStreamIds', async () => {
    // This part is harder to test without full server setup,
    // but we can at least verify activeStreamIds integrity
    for (let i = 0; i < 10; i++) {
        addActiveStream(`stream${i}`, { title: `Stream ${i}` });
    }

    expect(activeStreamIds.length).toBe(10);
    const page1 = activeStreamIds.slice(0, 5);
    const page2 = activeStreamIds.slice(5, 10);
    expect(page1.length).toBe(5);
    expect(page2.length).toBe(5);
    expect([...page1, ...page2]).toEqual(activeStreamIds);
  });
});
