import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { expect, test, vi, describe } from 'vitest';
import PollCreator from './PollCreator';
import React from 'react';

describe('PollCreator', () => {
  const mockOnClose = vi.fn();
  const mockOnStartPoll = vi.fn();

  test('renders with accessibility attributes', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'poll-creator-title');
    expect(screen.getByText('Create Poll')).toHaveAttribute('id', 'poll-creator-title');
  });

  test('has semantic fieldset and legend for options', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const fieldset = screen.getByRole('group', { name: /poll options/i });
    expect(fieldset).toBeDefined();
    expect(screen.getByText('Options')).toBeDefined();
  });

  test('shows character counters for question and options', () => {
    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    expect(screen.getByText('0/100')).toBeDefined();
    // Default 2 options
    const counters = screen.getAllByText('0/50');
    expect(counters.length).toBe(2);

    const questionInput = screen.getByLabelText(/question/i);
    fireEvent.change(questionInput, { target: { value: 'Is this a test?' } });
    expect(screen.getByText('15/100')).toBeDefined();

    const option1Input = screen.getByPlaceholderText('Option 1');
    fireEvent.change(option1Input, { target: { value: 'Yes' } });
    expect(screen.getByText('3/50')).toBeDefined();
  });

  test('automatically focuses newly added options', async () => {
    // We need to mock document.getElementById because Vitest/JSDOM might not handle the focus well with setTimeout(..., 0) if we don't wait.
    // Actually JSDOM should handle it if we wait.

    render(
      <PollCreator isOpen={true} onClose={mockOnClose} onStartPoll={mockOnStartPoll} />
    );

    const addButton = screen.getByText(/add option/i);
    fireEvent.click(addButton);

    await waitFor(() => {
      const option3Input = screen.getByPlaceholderText('Option 3');
      expect(document.activeElement).toBe(option3Input);
    });
  });
});
