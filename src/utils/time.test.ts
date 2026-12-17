import { describe, expect, it } from 'vitest';
import { formatDwell, getRangeForDate, percentChange, shiftDate, todayInTz } from './time';
import { formatClock, formatDuration, pageList, toEpochMs } from './time';

describe('formatDwell', () => {
  it('formats minutes like the Figma card', () => {
    expect(formatDwell(8.5)).toBe('08min 30sec');
    expect(formatDwell(0)).toBe('00min 00sec');
  });

  it('rolls 60 seconds over into the next minute', () => {
    expect(formatDwell(4.999)).toBe('05min 00sec');
  });
});

describe('percentChange', () => {
  it('returns the rounded change and direction', () => {
    expect(percentChange(110, 100)).toEqual({ value: 10, up: true });
    expect(percentChange(90, 100)).toEqual({ value: 10, up: false });
  });

  it('returns null when yesterday has no data (avoids dividing by zero)', () => {
    expect(percentChange(50, 0)).toBeNull();
  });
});

describe('getRangeForDate', () => {
  it('uses midnight-to-midnight in the site timezone (Dubai is UTC+4)', () => {
    const { fromUtc, toUtc } = getRangeForDate('Asia/Dubai', '2026-12-10');
    expect(new Date(fromUtc).toISOString()).toBe('2026-12-09T20:00:00.000Z');
    expect(toUtc - fromUtc).toBe(24 * 60 * 60 * 1000 - 1);
  });

  it('matches the example range from the Kloudspot Figma (a UTC+9 day)', () => {
    const { fromUtc, toUtc } = getRangeForDate('Asia/Tokyo', '2025-12-10');
    expect(fromUtc).toBe(1765292400000);
    expect(toUtc).toBe(1765378799999);
  });

  it('handles daylight-saving days (23-hour day in Los Angeles)', () => {
    const { fromUtc, toUtc } = getRangeForDate('America/Los_Angeles', '2026-03-08');
    expect(toUtc - fromUtc + 1).toBe(23 * 60 * 60 * 1000);
  });
});

describe('date helpers', () => {
  it('shifts dates across month ends', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
  });

  it("gives today's date in the site timezone", () => {
    // 22:00 UTC on 15 Dec is already 16 Dec in Dubai
    const now = new Date('2026-12-15T22:00:00Z');
    expect(todayInTz('Asia/Dubai', now)).toBe('2026-12-16');
    expect(todayInTz('America/Los_Angeles', now)).toBe('2026-12-15');
  });
});

describe('Crowd Entries formatting', () => {
  it('shows entry/exit times as 12-hour clock in the site timezone', () => {
    // 2025-12-10 05:35 UTC = 11:05 AM in Asia/Kolkata
    expect(formatClock(Date.UTC(2025, 11, 10, 5, 35), 'Asia/Kolkata')).toBe('11:05 AM');
  });

  it('shows dwell time as hours:minutes', () => {
    expect(formatDuration(20)).toBe('00:20');
    expect(formatDuration(95)).toBe('01:35');
  });

  it('builds a short page list with gaps', () => {
    expect(pageList(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageList(1, 14)).toEqual([1, 2, 3, '…', 14]);
    expect(pageList(7, 14)).toEqual([1, '…', 6, 7, 8, '…', 14]);
  });
});

describe('toEpochMs', () => {
  it('accepts ms, seconds, numeric strings and ISO strings', () => {
    expect(toEpochMs(1765346700000)).toBe(1765346700000);
    expect(toEpochMs(1765346700)).toBe(1765346700000);
    expect(toEpochMs('1765346700000')).toBe(1765346700000);
    expect(toEpochMs('2025-12-10T06:05:00Z')).toBe(Date.UTC(2025, 11, 10, 6, 5));
    expect(toEpochMs(null)).toBeNull();
    expect(toEpochMs('')).toBeNull();
  });
});
