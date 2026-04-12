import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PollCreator from './PollCreator';

describe('PollCreator Component - UX & Accessibility', () => {
  const mockOnClose = vi.fn();
  const mockOnStartPoll = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should have aria-label for each option input', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const option1 = screen.getByLabelText('Option 1');
    const option2 = screen.getByLabelText('Option 2');

    expect(option1).toBeInTheDocument();
    expect(option2).toBeInTheDocument();
  });

  it('should automatically focus the new option when "Add Option" is clicked', async () => {
    vi.useFakeTimers();
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const addButton = screen.getByText(/Add Option/i);
    fireEvent.click(addButton);

    // Fast-forward the setTimeout in the focus useEffect
    act(() => {
      vi.runAllTimers();
    });

    const option3 = screen.getByLabelText('Option 3');
    expect(document.activeElement).toBe(option3);

    vi.useRealTimers();
  });

  it('duration buttons should have focus-visible classes', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const durationButton = screen.getByText('1m');
    expect(durationButton.className).toContain('focus-visible:ring-2');
    expect(durationButton.className).toContain('focus-visible:ring-offset-2');
    expect(durationButton.className).toContain('focus-visible:ring-beacon-500');
  });

  it('Add Option button should have focus-visible classes', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const addButton = screen.getByRole('button', { name: /Add Option/i });
    expect(addButton.className).toContain('focus-visible:ring-1');
    expect(addButton.className).toContain('focus-visible:ring-beacon-500');
  });
});
