import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Broadcast from './Broadcast';
import * as P2PContext from '../context/P2PContext';
import { BrowserRouter } from 'react-router-dom';

// Mock the hooks and components that are not needed for this UI test
vi.mock('../hooks/usePoll', () => ({
  usePoll: () => ({ startPoll: vi.fn(), activePoll: null, endPoll: vi.fn() })
}));
vi.mock('../hooks/useP2PStream', () => ({
  useP2PStream: () => ({ peers: {} })
}));
vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ socket: { on: vi.fn(), off: vi.fn(), emit: vi.fn() } })
}));
vi.mock('../components/Chat', () => ({
  default: () => <div data-testid="chat-mock">Chat</div>
}));
vi.mock('../components/CoStreamingPanel', () => ({
  default: () => <div data-testid="costreaming-mock">CoStreamingPanel</div>
}));

vi.mock('../context/P2PContext', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useP2PSettings: vi.fn(),
    useP2PStats: vi.fn(() => ({
      uploadSpeed: 0,
      downloadSpeed: 0,
      peersConnected: 0,
      credits: 0,
      totalUploaded: 0,
      bufferHealth: 5,
      latency: 0
    })),
  };
});

const mockSettings = {
  username: 'testuser',
  setCurrentStreamId: vi.fn(),
  settings: { showStats: false, quality: '1080p' }
};

const renderBroadcast = () => {
  vi.mocked(P2PContext.useP2PSettings).mockReturnValue(mockSettings);
  return render(
    <BrowserRouter>
      <Broadcast />
    </BrowserRouter>
  );
};

describe('Broadcast Component UX', () => {
  it('displays the character counter for Go Live Notification', () => {
    renderBroadcast();

    const textarea = screen.getByLabelText(/Go Live Notification/i);
    expect(textarea).toBeDefined();

    // Initial state (empty)
    expect(screen.getByText('0/200')).toBeDefined();

    // Type some text
    fireEvent.change(textarea, { target: { value: 'Hello Beacon!' } });
    expect(screen.getByText('13/200')).toBeDefined();

    // Check maxLength attribute
    expect(textarea.getAttribute('maxLength')).toBe('200');
  });

  it('changes color of counter when nearing limit', () => {
    renderBroadcast();
    const textarea = screen.getByLabelText(/Go Live Notification/i);

    // Type 180 characters
    const longText = 'a'.repeat(180);
    fireEvent.change(textarea, { target: { value: longText } });

    const counter = screen.getByText('180/200');
    expect(counter.className).toContain('text-beacon-500');
  });
});
