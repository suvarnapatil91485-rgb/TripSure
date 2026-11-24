import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CivicFacility, ReadinessStatus } from '../types/civic';

interface FieldReportModalProps {
  isOpen: boolean;
  facilities: CivicFacility[];
  initialFacilityId: string;
  onClose: () => void;
  onSubmitReport: (payload: {
    facilityId: string;
    statusObserved: ReadinessStatus;
    waitMinutes: number;
    author: string;
    note: string;
  }) => void;
}

export function FieldReportModal({
  isOpen,
  facilities,
  initialFacilityId,
  onClose,
  onSubmitReport,
}: FieldReportModalProps) {
  const [facilityId, setFacilityId] = useState(initialFacilityId || facilities[0]?.id || '');
  const [statusObserved, setStatusObserved] = useState<ReadinessStatus>('operational');
  const [waitMinutes, setWaitMinutes] = useState<number>(15);
  const [author, setAuthor] = useState('');
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    onSubmitReport({
      facilityId,
      statusObserved,
      waitMinutes: statusObserved === 'blocked' ? 0 : Math.max(0, waitMinutes),
      author: author.trim() || 'Field Observer',
      note: note.trim(),
    });
    setNote('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-report-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1C30]/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 id="field-report-title" className="font-display text-lg font-bold text-[#0B1C30]">
            Log Live Field Verification
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#434655] hover:bg-[#EFF4FF] hover:text-[#0B1C30] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="report-facility" className="block text-xs font-semibold text-[#0B1C30]">
              Civic Facility
            </label>
            <select
              id="report-facility"
              value={facilityId}
              onChange={(e) => setFacilityId(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="report-status" className="block text-xs font-semibold text-[#0B1C30]">
                Observed Status
              </label>
              <select
                id="report-status"
                value={statusObserved}
                onChange={(e) => setStatusObserved(e.target.value as ReadinessStatus)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="operational">Operational</option>
                <option value="cautionary">Cautionary</option>
                <option value="blocked">Blocked / Suspended</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-wait" className="block text-xs font-semibold text-[#0B1C30]">
                Observed Wait (Minutes)
              </label>
              <input
                id="report-wait"
                type="number"
                min={0}
                max={240}
                disabled={statusObserved === 'blocked'}
                value={statusObserved === 'blocked' ? 0 : waitMinutes}
                onChange={(e) => setWaitMinutes(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 font-mono-metric text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] disabled:opacity-50 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-author" className="block text-xs font-semibold text-[#0B1C30]">
              Observer Name / Initials
            </label>
            <input
              id="report-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g., A. Rivera"
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-note" className="block text-xs font-semibold text-[#0B1C30]">
              Counter, Security Line, or Outage Observation
            </label>
            <textarea
              id="report-note"
              required
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe open windows, ticketing kiosk status, or security wait time..."
              className="w-full px-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#434655] hover:text-[#0B1C30] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#0037B0] rounded-lg transition-colors cursor-pointer"
            >
              Publish Field Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
