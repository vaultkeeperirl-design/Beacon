import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PollCreator from './PollCreator';
import '@testing-library/jest-dom';

describe('PollCreator', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onStartPoll: vi.fn(),
  };

  it('renders with correct accessibility elements', () => {
    render(<PollCreator {...defaultProps} />);

    // Check for fieldset and legend
    expect(screen.getByRole('group', { name: /poll options/i })).toBeInTheDocument();

    // Check for initial aria-labels
    expect(screen.getByLabelText(/poll option 1/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/poll option 2/i)).toBeInTheDocument();

    // Check for character counters
    expect(screen.getAllByText('0/50')).toHaveLength(2);
  });

  it('focuses the new input when adding an option', async () => {
    render(<PollCreator {...defaultProps} />);

    const addButton = screen.getByRole('button', { name: /add option/i });

    // Add third option
    fireEvent.click(addButton);

    const thirdInput = screen.getByLabelText(/poll option 3/i);
    expect(thirdInput).toBeInTheDocument();
    expect(thirdInput).toHaveFocus();

    // Add fourth option
    fireEvent.click(addButton);

    const fourthInput = screen.getByLabelText(/poll option 4/i);
    expect(fourthInput).toBeInTheDocument();
    expect(fourthInput).toHaveFocus();
  });

  it('updates character counters correctly', () => {
    render(<PollCreator {...defaultProps} />);

    const input = screen.getByLabelText(/poll option 1/i);
    fireEvent.change(input, { target: { value: 'Hello' } });

    expect(screen.getByText('5/50')).toBeInTheDocument();

    const longValue = 'A'.repeat(46);
    fireEvent.change(input, { target: { value: longValue } });

    const counter = screen.getByText('46/50');
    expect(counter).toHaveClass('text-beacon-500');
  });
});
