import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PollCreator from './PollCreator';

describe('PollCreator', () => {
  const mockOnClose = vi.fn();
  const mockOnStartPoll = vi.fn();

  it('should render the poll options within a semantic fieldset and legend', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const fieldset = screen.getByRole('group', { name: /poll options/i });
    expect(fieldset).toBeInTheDocument();

    // Check for the visually hidden legend
    const legend = within(fieldset).getByText(/poll options/i);
    expect(legend).toHaveClass('sr-only');
  });

  it('should update character counters for poll options', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const option1Input = screen.getByPlaceholderText(/option 1/i);
    fireEvent.change(option1Input, { target: { value: 'Test Option' } });

    expect(screen.getByText('11/50')).toBeInTheDocument();
  });

  it('should auto-focus the new input when an option is added', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const addButton = screen.getByText(/add option/i);
    fireEvent.click(addButton);

    const option3Input = screen.getByPlaceholderText(/option 3/i);
    expect(document.activeElement).toBe(option3Input);
  });

  it('should apply focus-visible classes to inputs', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const questionInput = screen.getByLabelText(/question/i);
    expect(questionInput).toHaveClass('focus-visible:ring-2');
    expect(questionInput).toHaveClass('focus-visible:ring-beacon-500');

    const option1Input = screen.getByPlaceholderText(/option 1/i);
    expect(option1Input).toHaveClass('focus-visible:ring-2');
  });

  it('should apply focus-visible classes to duration buttons', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const durationButtons = screen.getAllByRole('button', { name: /^(None|1m|2m|5m)$/ });
    durationButtons.forEach(btn => {
      expect(btn).toHaveClass('focus-visible:ring-2');
    });
  });
});
