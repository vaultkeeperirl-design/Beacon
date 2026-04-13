import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PollCreator from './PollCreator';

describe('PollCreator', () => {
  const mockOnClose = vi.fn();
  const mockOnStartPoll = vi.fn();

  it('should not render when isOpen is false', () => {
    const { container } = render(
      <PollCreator isOpen={false} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render when isOpen is true', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );
    expect(screen.getByText('Create Poll')).toBeInTheDocument();
    expect(screen.getByLabelText('Question')).toBeInTheDocument();
  });

  it('should allow adding and removing options', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    // Initial 2 options
    expect(screen.getByPlaceholderText('Option 1')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Option 2')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Option 3')).not.toBeInTheDocument();

    // Add option
    const addButton = screen.getByText('Add Option');
    fireEvent.click(addButton);
    expect(screen.getByPlaceholderText('Option 3')).toBeInTheDocument();
    expect(screen.getByLabelText('Poll Option 3')).toBeInTheDocument();

    // Remove option
    const removeButtons = screen.getAllByLabelText(/Remove option/);
    fireEvent.click(removeButtons[2]); // Remove option 3
    expect(screen.queryByPlaceholderText('Option 3')).not.toBeInTheDocument();
  });

  it('should disable Start Poll button when form is invalid', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const startButton = screen.getByText('Start Poll');
    expect(startButton).toBeDisabled();

    // Add question but only 1 option filled
    fireEvent.change(screen.getByLabelText('Question'), { target: { value: 'What is your favorite color?' } });
    fireEvent.change(screen.getByPlaceholderText('Option 1'), { target: { value: 'Red' } });
    expect(startButton).toBeDisabled();

    // Fill second option
    fireEvent.change(screen.getByPlaceholderText('Option 2'), { target: { value: 'Blue' } });
    expect(startButton).not.toBeDisabled();
  });

  it('should call onStartPoll with correct data', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    fireEvent.change(screen.getByLabelText('Question'), { target: { value: 'Test Question' } });
    fireEvent.change(screen.getByPlaceholderText('Option 1'), { target: { value: 'Opt 1' } });
    fireEvent.change(screen.getByPlaceholderText('Option 2'), { target: { value: 'Opt 2' } });

    // Select duration (2m = 120s)
    fireEvent.click(screen.getByText('2m'));

    fireEvent.click(screen.getByText('Start Poll'));

    expect(mockOnStartPoll).toHaveBeenCalledWith('Test Question', ['Opt 1', 'Opt 2'], 120);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should show character counters for options', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    fireEvent.change(screen.getByPlaceholderText('Option 1'), { target: { value: 'Hello' } });
    expect(screen.getByText('5/50')).toBeInTheDocument();
  });

  it('should autofocus the new option when added', async () => {
    vi.useFakeTimers();
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const addButton = screen.getByText('Add Option');
    fireEvent.click(addButton);

    // Fast-forward the setTimeout(..., 0)
    vi.runAllTimers();

    const option3 = screen.getByPlaceholderText('Option 3');
    expect(document.activeElement).toBe(option3);

    vi.useRealTimers();
  });
});
