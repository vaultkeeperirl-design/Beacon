const { activeStreams, activeStreamIds, activeStreamIdToIndex, registerStream, terminateStream, getRandomStreamId } = require('../server');

describe('O(1) Stream Selection & Lifecycle', () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream correctly populates mirrored collections', () => {
    const streamId = 'stream1';
    const info = { title: 'Test Stream' };

    registerStream(streamId, info);

    expect(activeStreams.has(streamId)).toBe(true);
    expect(activeStreamIds).toContain(streamId);
    expect(activeStreamIdToIndex.get(streamId)).toBe(0);
    expect(activeStreamIds[0]).toBe(streamId);
  });

  test('getRandomStreamId provides O(1) random selection', () => {
    const streams = ['s1', 's2', 's3', 's4', 's5'];
    streams.forEach(id => registerStream(id, { title: id }));

    const randomId = getRandomStreamId();
    expect(streams).toContain(randomId);
    expect(activeStreamIds.length).toBe(5);
  });

  test('terminateStream uses swap-with-last for O(1) removal', () => {
    const streams = ['s1', 's2', 's3', 's4', 's5'];
    streams.forEach(id => registerStream(id, { title: id }));

    // Terminate s2 (index 1)
    // Last is s5 (index 4)
    // s5 should move to index 1
    terminateStream('s2');

    expect(activeStreams.has('s2')).toBe(false);
    expect(activeStreamIds).not.toContain('s2');
    expect(activeStreamIds.length).toBe(4);

    expect(activeStreamIds[1]).toBe('s5');
    expect(activeStreamIdToIndex.get('s5')).toBe(1);
    expect(activeStreamIdToIndex.has('s2')).toBe(false);
  });

  test('terminateStream handles removing the last element', () => {
    registerStream('s1', { title: 's1' });
    terminateStream('s1');

    expect(activeStreamIds.length).toBe(0);
    expect(activeStreamIdToIndex.size).toBe(0);
    expect(activeStreams.size).toBe(0);
  });

  test('registerStream prevents duplicates', () => {
    registerStream('s1', { title: 's1' });
    registerStream('s1', { title: 's1-again' });

    expect(activeStreamIds.length).toBe(1);
    expect(activeStreams.get('s1').title).toBe('s1');
  });
});
