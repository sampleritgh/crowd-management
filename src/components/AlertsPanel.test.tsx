import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import AlertsPanel from './AlertsPanel';

const alerts = [
  { id: '1', title: 'Ahmad Entered', zoneName: 'Zone A', severity: 'high', siteId: 's1', time: Date.UTC(2025, 2, 3, 6, 42) },
  { id: '2', title: 'Rony Exited', zoneName: 'Zone B', severity: 'low', siteId: 's1', time: Date.UTC(2025, 2, 3, 6, 40) },
];

describe('AlertsPanel', () => {
  it('lists alerts with name, zone, severity and time in the site timezone', () => {
    render(<AlertsPanel alerts={alerts} newCount={1} timeZone="Asia/Kolkata" onClose={() => {}} />);
    expect(screen.getByText('Ahmad Entered')).toBeInTheDocument();
    expect(screen.getByText('Zone A')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('12:12')).toBeInTheDocument(); // 06:42 UTC = 12:12 IST
  });

  it('closes with the X button and with Escape', () => {
    const onClose = vi.fn();
    render(<AlertsPanel alerts={[]} newCount={0} timeZone="UTC" onClose={onClose} />);
    expect(screen.getByText('No alerts yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close alerts' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
