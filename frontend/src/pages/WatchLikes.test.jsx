import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Watch from './Watch';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import * as P2PContext from '../context/P2PContext';
import * as FollowingContext from '../context/FollowingContext';
import * as SocketHook from '../hooks/useSocket';
import * as P2PStreamHook from '../hooks/useP2PStream';
import axios from 'axios';

// Mock child components
vi.mock('../components/VideoPlayer', () => ({
  default: () => <div data-testid="video-player">Video Player</div>
}));

vi.mock('../components/Chat', () => ({
  default: () => <div data-testid="chat">Chat</div>
}));

vi.mock('../context/P2PContext', () => ({
  useP2PSettings: vi.fn(),
  useP2PStats: vi.fn(),
}));

vi.mock('../context/FollowingContext', () => ({
  useFollowing: vi.fn(),
}));

vi.mock('../hooks/useSocket', () => ({
  useSocket: vi.fn(),
}));

vi.mock('../hooks/useP2PStream', () => ({
  useP2PStream: vi.fn(),
}));

vi.mock('../components/StreamHealthIndicator', () => ({
  default: () => <div data-testid="stream-health-indicator">Health</div>
}));

vi.mock('../components/TipButton', () => ({
  default: () => <div data-testid="tip-button">Tip</div>
}));

vi.mock('axios');

describe('Watch Page Likes', () => {
  let mockSocket;

  beforeEach(() => {
    vi.clearAllMocks();

    mockSocket = {
      on: vi.fn(),
      off: vi.fn(),
      emit: vi.fn(),
    };

    P2PContext.useP2PSettings.mockReturnValue({
      username: 'TestUser',
      setCurrentStreamId: vi.fn(),
    });

    FollowingContext.useFollowing.mockReturnValue({
      follow: vi.fn(),
      unfollow: vi.fn(),
      isFollowing: vi.fn().mockReturnValue(false),
    });

    SocketHook.useSocket.mockReturnValue({
      socket: mockSocket,
    });

    P2PStreamHook.useP2PStream.mockReturnValue({
      remoteStream: null,
      peers: [],
    });

    axios.get.mockResolvedValue({
      data: {
        title: 'Test Stream',
        tags: 'test',
        streamer: 'host',
        likesCount: 5,
        hasLiked: false
      }
    });
  });

  it('emits like-stream event when like button is clicked', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/watch/host']}>
          <Routes>
            <Route path="/watch/:id" element={<Watch />} />
          </Routes>
        </MemoryRouter>
      );
    });

    const likeButton = screen.getByLabelText(/like stream/i);
    await userEvent.click(likeButton);

    expect(mockSocket.emit).toHaveBeenCalledWith('like-stream');
  });

  it('updates UI when stream-info-updated event is received with new like status', async () => {
    let streamInfoCallback;
    mockSocket.on.mockImplementation((event, cb) => {
      if (event === 'stream-info-updated') {
        streamInfoCallback = cb;
      }
    });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/watch/host']}>
          <Routes>
            <Route path="/watch/:id" element={<Watch />} />
          </Routes>
        </MemoryRouter>
      );
    });

    // Initial state from axios
    expect(screen.getByText('5')).toBeInTheDocument();

    // Simulate socket update
    await act(async () => {
      streamInfoCallback({
        title: 'Test Stream',
        tags: 'test',
        streamer: 'host',
        likesCount: 6,
        hasLiked: true
      });
    });

    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByLabelText(/unlike stream/i)).toBeInTheDocument();
  });
});
