import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PollCreator from './PollCreator';

describe('PollCreator', () => {
  const mockOnClose = vi.fn();
  const mockOnStartPoll = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render when open', () => {
    render(<PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />);
    expect(screen.getByText('Create Poll')).toBeInTheDocument();
  });

  it('should handle adding options and focus the new input', () => {
    render(<PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />);

    const addButton = screen.getByLabelText('Add an option to the poll');

    // Initially 2 options
    expect(screen.getByPlaceholderText('Option 1')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Option 2')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Option 3')).not.toBeInTheDocument();

    // Click add
    fireEvent.click(addButton);

    // Now 3 options
    const option3 = screen.getByPlaceholderText('Option 3');
    expect(option3).toBeInTheDocument();

    // Verify focus
    expect(document.activeElement).toBe(option3);
  });

  it('should have accessibility attributes on duration buttons', () => {
    render(<PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />);

    expect(screen.getByLabelText('No duration')).toBeInTheDocument();
    expect(screen.getByLabelText('1 minute duration')).toBeInTheDocument();
    expect(screen.getByLabelText('2 minutes duration')).toBeInTheDocument();
    expect(screen.getByLabelText('5 minutes duration')).toBeInTheDocument();
  });

  it('should call onClose when Escape is pressed', () => {
    render(<PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mockOnClose).toHaveBeenCalled();
  });
});
