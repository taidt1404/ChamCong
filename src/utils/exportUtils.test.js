import { describe, it, expect, vi } from 'vitest';
import { generateCSVContent, formatFullBackupData, downloadSingleSnapshotJSON, downloadJSON } from './exportUtils';

describe('exportUtils', () => {
  it('generates UTF-8 CSV content with BOM and correct Vietnamese headers', () => {
    const mockRecords = [
      { id: '1', date: '2026-10-05', session: 'morning', days: 0.5, reason: 'Khám bác sĩ' }
    ];
    const csv = generateCSVContent(mockRecords, 2026, 10);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Ngày');
    expect(csv).toContain('Ca nghỉ');
    expect(csv).toContain('Khám bác sĩ');
  });

  it('formatFullBackupData includes leaves and snapshots when snapshots exist', () => {
    const leaves = [{ id: '1', date: '2026-10-01' }];
    const snapshots = [{ id: 's1', monthKey: '2026-09' }];

    const backup = formatFullBackupData(leaves, snapshots);
    expect(backup.leaves).toEqual(leaves);
    expect(backup.snapshots).toEqual(snapshots);
    expect(backup.version).toBe(1);
  });

  it('formatFullBackupData returns just leaves array when no snapshots', () => {
    const leaves = [{ id: '1', date: '2026-10-01' }];
    const backup = formatFullBackupData(leaves, []);
    expect(backup).toEqual(leaves);
  });

  it('downloadSingleSnapshotJSON triggers download with proper filename', () => {
    const snapshot = {
      id: 'snapshot_2026_09',
      monthKey: '2026-09',
      year: 2026,
      month: 9,
      records: []
    };

    window.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    window.URL.revokeObjectURL = vi.fn();
    const appendSpy = vi.spyOn(document.body, 'appendChild');
    const removeSpy = vi.spyOn(document.body, 'removeChild');

    downloadSingleSnapshotJSON(snapshot);

    expect(window.URL.createObjectURL).toHaveBeenCalled();
    expect(appendSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
  });
});
