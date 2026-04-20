import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Chat from './Chat';
import * as useChatModule from '../hooks/useChat';

vi.mock('../hooks/useChat', () => ({
  useChat: vi.fn(),
}));

vi.mock('./PollWidget', () => ({
  default: () => <div data-testid="poll-widget" />
}));

describe('Chat Component Accessibility', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('should have accessible connection status indicator', () => {
    useChatModule.useChat.mockReturnValue({
      messages: [],
      sendMessage: vi.fn(),
      isConnected: true,
    });

    render(<Chat streamId="test" />);

    const status = screen.getByRole('img', { name: /Connected/i });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('title', 'Connected');
  });

  it('should have accessible emotes with labels and titles', () => {
    useChatModule.useChat.mockReturnValue({
      messages: [],
      sendMessage: vi.fn(),
      isConnected: true,
    });

    render(<Chat streamId="test" />);

    // Open emote picker
    const emoteToggle = screen.getByRole('button', { name: /Open emotes menu/i });
    act(() => {
      fireEvent.click(emoteToggle);
    });

    // Check for Fire emote
    const fireEmote = screen.getByRole('button', { name: /Add Fire emote/i });
    expect(fireEmote).toBeInTheDocument();
    expect(fireEmote).toHaveAttribute('title', 'Add Fire emote');

    // Check for Rocket emote
    const rocketEmote = screen.getByRole('button', { name: /Add Rocket emote/i });
    expect(rocketEmote).toBeInTheDocument();
    expect(rocketEmote).toHaveAttribute('title', 'Add Rocket emote');
  });
});
