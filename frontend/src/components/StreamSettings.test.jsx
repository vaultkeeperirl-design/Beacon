import { render, screen, fireEvent } from '@testing-library/react';
import StreamSettings from './StreamSettings';
import { P2PProvider } from '../context/P2PContext';
import { describe, it, expect, vi } from 'vitest';

describe('StreamSettings', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <P2PProvider>
        <StreamSettings isOpen={false} onClose={() => {}} />
      </P2PProvider>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders settings when open', () => {
    render(
      <P2PProvider>
        <StreamSettings isOpen={true} onClose={() => {}} />
      </P2PProvider>
    );
    expect(screen.getByText('Stream Configuration')).toBeInTheDocument();
    expect(screen.getByText('Max Upload Speed')).toBeInTheDocument();
    expect(screen.getByText('Stats for Nerds')).toBeInTheDocument();
  });

  it('updates settings on interaction', () => {
    render(
      <P2PProvider>
        <StreamSettings isOpen={true} onClose={() => {}} />
      </P2PProvider>
    );

    // Click 720p60
    const qualityBtn = screen.getByText('720p60');
    fireEvent.click(qualityBtn);
    expect(qualityBtn).toHaveClass('bg-beacon-600');

    // Toggle Stats for Nerds
    const statsSwitch = screen.getByRole('switch', { name: /stats for nerds/i });
    fireEvent.click(statsSwitch);
    expect(statsSwitch).toHaveAttribute('aria-checked', 'true');
  });

  it('updates settings when clicking the switch', () => {
    render(
      <P2PProvider>
        <StreamSettings isOpen={true} onClose={() => {}} />
      </P2PProvider>
    );

    const statsSwitch = screen.getByRole('switch', { name: /stats for nerds/i });

    // Click the switch
    fireEvent.click(statsSwitch);
    expect(statsSwitch).toHaveAttribute('aria-checked', 'true');

    // Click again to toggle off
    fireEvent.click(statsSwitch);
    expect(statsSwitch).toHaveAttribute('aria-checked', 'false');
  });

  it('updates settings when clicking the label specifically', () => {
    render(
      <P2PProvider>
        <StreamSettings isOpen={true} onClose={() => {}} />
      </P2PProvider>
    );

    const statsSwitch = screen.getByRole('switch', { name: /stats for nerds/i });
    const label = screen.getByText('Stats for Nerds');

    // Click the label specifically
    fireEvent.click(label);
    expect(statsSwitch).toHaveAttribute('aria-checked', 'true');

    // Click again to toggle off
    fireEvent.click(label);
    expect(statsSwitch).toHaveAttribute('aria-checked', 'false');
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <P2PProvider>
        <StreamSettings isOpen={true} onClose={onClose} />
      </P2PProvider>
    );

    const closeBtn = screen.getByLabelText('Close Stream Settings');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
