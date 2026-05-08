const { activeStreams, activeStreamIds, activeStreamIdToIndex, registerStream, terminateStream, getRandomStreamId } = require('../server');

describe('Stream Lifecycle and O(1) Operations', () => {
  beforeEach(() => {
    activeStreams.clear();
    activeStreamIds.length = 0;
    activeStreamIdToIndex.clear();
  });

  test('registerStream adds stream to all collections', () => {
    const info = { title: 'Test' };
    registerStream('user1', info);

    expect(activeStreams.get('user1')).toEqual(info);
    expect(activeStreamIds).toContain('user1');
    expect(activeStreamIdToIndex.get('user1')).toBe(0);
  });

  test('registerStream updates existing stream info without duplicating IDs', () => {
    registerStream('user1', { title: 'v1' });
    registerStream('user1', { title: 'v2' });

    expect(activeStreamIds).toHaveLength(1);
    expect(activeStreams.get('user1').title).toBe('v2');
  });

  test('terminateStream removes stream from all collections using O(1) swap', () => {
    registerStream('u1', { t: '1' });
    registerStream('u2', { t: '2' });
    registerStream('u3', { t: '3' });

    const u2Index = activeStreamIdToIndex.get('u2');
    expect(u2Index).toBe(1);

    terminateStream('u2');

    expect(activeStreams.has('u2')).toBe(false);
    expect(activeStreamIds).not.toContain('u2');
    expect(activeStreamIds).toHaveLength(2);

    // Check swap: last element (u3) should now be at u2's old index
    expect(activeStreamIds[u2Index]).toBe('u3');
    expect(activeStreamIdToIndex.get('u3')).toBe(u2Index);
  });

  test('getRandomStreamId returns an active stream ID in O(1)', () => {
    registerStream('u1', { t: '1' });
    registerStream('u2', { t: '2' });

    const randomId = getRandomStreamId();
    expect(['u1', 'u2']).toContain(randomId);
  });

  test('getRandomStreamId returns null when no streams are active', () => {
    expect(getRandomStreamId()).toBeNull();
  });
});
