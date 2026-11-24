import {
  AlertTriangle,
  ArrowRight,
  Check,
  CreditCard,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { AppScreen, ChecklistProcedure } from '../types/civic';
import { StatusIndicator } from './StatusIndicator';

interface ChecklistsScreenProps {
  procedures: ChecklistProcedure[];
  selectedProcedureId: string;
  checkedItems: Record<string, boolean>;
  confirmationCodes: Record<string, string>;
  onSelectProcedure: (id: string) => void;
  onToggleItem: (itemId: string) => void;
  onUpdateConfirmationCode: (procedureId: string, code: string) => void;
  onResetProcedure: (procedureId: string) => void;
  onOpenFacility: (facilityId: string) => void;
  onNavigate: (screen: AppScreen) => void;
}

export function ChecklistsScreen({
  procedures,
  selectedProcedureId,
  checkedItems,
  confirmationCodes,
  onSelectProcedure,
  onToggleItem,
  onUpdateConfirmationCode,
  onResetProcedure,
  onOpenFacility,
}: ChecklistsScreenProps) {
  const activeProcedure =
    procedures.find((p) => p.id === selectedProcedureId) ?? procedures[0];

  const reqItems = activeProcedure.items.filter((i) => i.required);
  const completedReq = reqItems.filter((i) => checkedItems[i.id]).length;
  const totalChecked = activeProcedure.items.filter((i) => checkedItems[i.id]).length;
  const isCleared = completedReq === reqItems.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1C30]">
            Document &amp; Prerequisite Verifier
          </h1>
          <p className="text-sm text-[#434655] mt-1">
            Confirm every original document, payment instrument, and confirmation code before leaving home.
          </p>
        </div>
        <StatusIndicator status={isCleared ? 'operational' : 'cautionary'} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Procedure Selector */}
        <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="font-display text-sm font-semibold text-[#0B1C30]">
              Civic Procedures
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {procedures.map((proc) => {
              const pReq = proc.items.filter((i) => i.required);
              const pDone = pReq.filter((i) => checkedItems[i.id]).length;
              const pReady = pDone === pReq.length;
              const isSelected = proc.id === activeProcedure.id;

              return (
                <button
                  key={proc.id}
                  type="button"
                  onClick={() => onSelectProcedure(proc.id)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#EFF4FF]' : 'hover:bg-[#F8F9FF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`font-display text-sm font-semibold ${
                        isSelected ? 'text-[#0037B0]' : 'text-[#0B1C30]'
                      }`}
                    >
                      {proc.title}
                    </span>
                    <span
                      className={`font-mono-metric text-xs font-semibold shrink-0 ${
                        pReady ? 'text-[#059669]' : 'text-[#D97706]'
                      }`}
                    >
                      {pDone}/{pReq.length}
                    </span>
                  </div>
                  <div className="text-xs text-[#434655] mt-1">{proc.facilityName}</div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Checklist Details */}
        <section className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="space-y-1.5">
              <div className="text-xs text-[#434655] flex flex-wrap items-center gap-2">
                <span>{activeProcedure.facilityName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-metric">Fee: {activeProcedure.estimatedFee}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#0B1C30]">
                {activeProcedure.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onResetProcedure(activeProcedure.id)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#434655] hover:text-[#0B1C30] bg-[#F8F9FF] hover:bg-[#EFF4FF] border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Checks</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenFacility(activeProcedure.facilityId)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0037B0] bg-[#EFF4FF] hover:bg-[#DCE9FF] rounded-lg cursor-pointer"
              >
                <span>View Counter Status</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Payment & Intake Notice */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F8F9FF] border border-[#E2E8F0] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1C30]">
                <CreditCard className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>Accepted Payment Methods</span>
              </div>
              <p className="text-xs text-[#434655] leading-relaxed">
                {activeProcedure.acceptedPayments}
              </p>
            </div>
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#6B3700]">
                <AlertTriangle className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                <span>Counter Rejection Rule</span>
              </div>
              <p className="text-xs text-[#6B3700] leading-relaxed">
                {activeProcedure.processingNote}
              </p>
            </div>
          </div>

          {/* Interactive Checklist Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#0B1C30]">
                Required Packet Verification
              </h3>
              <span className="font-mono-metric text-xs text-[#434655]">
                {totalChecked} of {activeProcedure.items.length} items checked
              </span>
            </div>

            <div className="border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
              {activeProcedure.items.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3.5 p-4 cursor-pointer transition-colors ${
                      checked ? 'bg-[#ECFDF5]/40' : 'hover:bg-[#F8F9FF]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleItem(item.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 h-5 w-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#059669] border-[#059669] text-white'
                          : 'bg-white border-[#747686]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            checked ? 'text-[#059669]' : 'text-[#0B1C30]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="text-[11px] font-medium text-[#434655] whitespace-nowrap">
                          {item.requirementType} · {item.required ? 'Required' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-xs text-[#434655] leading-relaxed">{item.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Saved Reference / Confirmation Number */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
            <label
              htmlFor={`conf-${activeProcedure.id}`}
              className="flex items-center gap-2 text-xs font-semibold text-[#0B1C30]"
            >
              <FileText className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <span>Appointment or Application Reference Number (Saved Locally)</span>
            </label>
            <input
              id={`conf-${activeProcedure.id}`}
              type="text"
              value={confirmationCodes[activeProcedure.id] ?? ''}
              onChange={(e) =>
                onUpdateConfirmationCode(activeProcedure.id, e.target.value)
              }
              placeholder="e.g., DL44-9821-XK or Appt #2026-4410"
              className="w-full max-w-md min-h-[42px] px-3.5 py-2 font-mono-metric text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
