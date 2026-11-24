import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  MapPin,
  Printer,
  Train,
} from 'lucide-react';
import { useState } from 'react';
import {
  ChecklistProcedure,
  CivicFacility,
  RouteStopConfig,
} from '../types/civic';
import { StatusIndicator } from './StatusIndicator';

interface RoutePlannerScreenProps {
  facilities: CivicFacility[];
  routeStops: RouteStopConfig[];
  procedures: ChecklistProcedure[];
  checkedItems: Record<string, boolean>;
  departureTime: string;
  onChangeDepartureTime: (time: string) => void;
  onSelectFacility: (facilityId: string) => void;
}

type TravelMode = 'transit' | 'drive' | 'walk';

function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 9 * 60;
  return h * 60 + m;
}

function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function RoutePlannerScreen({
  facilities,
  routeStops,
  procedures,
  checkedItems,
  departureTime,
  onChangeDepartureTime,
  onSelectFacility,
}: RoutePlannerScreenProps) {
  const [travelMode, setTravelMode] = useState<TravelMode>('transit');
  const [copied, setCopied] = useState(false);

  const facilityMap = new Map(facilities.map((f) => [f.id, f]));
  const procedureMap = new Map(procedures.map((p) => [p.id, p]));

  const modeMultiplier = travelMode === 'transit' ? 1 : travelMode === 'drive' ? 0.85 : 1.75;

  let cursorMinutes = parseTimeToMinutes(departureTime);

  const computedLegs = routeStops
    .map((stop, idx) => {
      const facility = facilityMap.get(stop.facilityId);
      if (!facility) return null;
      const procedure = procedureMap.get(stop.procedureId);

      const legTransitMinutes =
        idx === 0 ? 12 : Math.max(4, Math.round(stop.travelMinutesFromPrev * modeMultiplier));
      const arrivalMinutes = cursorMinutes + legTransitMinutes;
      const serviceAndWaitMinutes =
        facility.status === 'blocked' ? 0 : facility.waitMinutes + 15;
      const departureFromStopMinutes = arrivalMinutes + serviceAndWaitMinutes;

      cursorMinutes = departureFromStopMinutes;

      const cutoffMissed =
        facility.walkInCutoffMinutes !== null &&
        arrivalMinutes > facility.walkInCutoffMinutes;

      const tightMargin =
        facility.walkInCutoffMinutes !== null &&
        !cutoffMissed &&
        facility.walkInCutoffMinutes - arrivalMinutes < 30;

      const reqItems = procedure?.items.filter((i) => i.required) ?? [];
      const doneItems = reqItems.filter((i) => checkedItems[i.id]).length;

      return {
        index: idx,
        stop,
        facility,
        procedure,
        legTransitMinutes,
        arrivalTime: formatMinutesToHHMM(arrivalMinutes),
        exitTime: formatMinutesToHHMM(departureFromStopMinutes),
        cutoffMissed,
        tightMargin,
        docsReady: reqItems.length > 0 && doneItems === reqItems.length,
        doneItems,
        totalReq: reqItems.length,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const finalFinishTime =
    computedLegs.length > 0
      ? computedLegs[computedLegs.length - 1].exitTime
      : departureTime;

  const anyCutoffMissed = computedLegs.some((l) => l.cutoffMissed);

  const handleCopyBrief = async () => {
    const lines = [
      `CIVIC READINESS — PRE-DEPARTURE ROUTE BRIEF`,
      `Departure: ${departureTime} | Mode: ${travelMode.toUpperCase()} | Est. Completion: ${finalFinishTime}`,
      ``,
      ...computedLegs.map(
        (leg, i) =>
          `0${i + 1}. ${leg.facility.name} (${leg.facility.status.toUpperCase()})\n    Arrive ${leg.arrivalTime} · Cutoff ${leg.facility.walkInCutoff} · Wait ~${leg.facility.waitMinutes}m · Docs ${leg.doneItems}/${leg.totalReq}\n    Address: ${leg.facility.address}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Timing Header */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1C30]">
              Pre-Departure Route &amp; Cutoff Timeline
            </h1>
            <p className="text-sm text-[#434655] mt-1">
              Simulate arrival times against municipal walk-in cutoffs, counter wait times, and transit mode.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1C30] bg-[#EFF4FF] hover:bg-[#DCE9FF] border border-[#C4C5D7] rounded-lg transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                  <span>Brief Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Copy Trip Brief</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#0037B0] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Brief</span>
            </button>
          </div>
        </div>

        {/* Interactive Departure & Travel Mode Toolbar */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="departure-time-input" className="text-xs font-semibold text-[#0B1C30]">
              Departure Time
            </label>
            <input
              id="departure-time-input"
              type="time"
              value={departureTime}
              onChange={(e) => onChangeDepartureTime(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 font-mono-metric text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
            />
            <div className="flex items-center gap-1.5">
              {['08:30', '09:30', '12:30', '14:15'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeDepartureTime(preset)}
                  className={`min-h-[34px] px-2.5 py-1 font-mono-metric text-xs rounded-md border transition-colors cursor-pointer ${
                    departureTime === preset
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F8F9FF] text-[#434655] border-[#E2E8F0] hover:text-[#0B1C30]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Travel Mode Switch */}
          <div className="flex items-center gap-1 p-1 bg-[#EFF4FF] border border-[#DCE9FF] rounded-lg self-start">
            {(
              [
                { id: 'transit', label: 'Transit (BART/Muni)' },
                { id: 'drive', label: 'Drive + Garage' },
                { id: 'walk', label: 'Walking' },
              ] as { id: TravelMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTravelMode(mode.id)}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  travelMode === mode.id
                    ? 'bg-[#FFFFFF] text-[#0037B0] font-semibold shadow-xs'
                    : 'text-[#434655] hover:text-[#0B1C30]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Projected Completion</div>
          <div className="font-mono-metric text-2xl font-bold text-[#0B1C30] mt-1">
            {finalFinishTime}
          </div>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Cutoff Margin Status</div>
          <div className="mt-1.5">
            <StatusIndicator status={anyCutoffMissed ? 'blocked' : 'operational'} />
          </div>
        </div>
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Active Itinerary Stops</div>
          <div className="font-mono-metric text-2xl font-bold text-[#0B1C30] mt-1">
            {computedLegs.length} destinations
          </div>
        </div>
      </section>

      {/* Step-by-Step Timeline */}
      {computedLegs.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#434655]">
          No destinations are currently scheduled on your route. Add facilities from the Facilities Directory to calculate arrival and cutoff timings.
        </div>
      ) : (
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {computedLegs.map((leg) => (
            <div key={leg.facility.id} className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="h-8 w-8 rounded-md bg-[#EFF4FF] border border-[#DCE9FF] text-[#0037B0] font-mono-metric text-xs font-semibold flex items-center justify-center shrink-0">
                    0{leg.index + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectFacility(leg.facility.id)}
                        className="font-display text-base font-semibold text-[#0B1C30] hover:text-[#1D4ED8] text-left cursor-pointer"
                      >
                        {leg.facility.name}
                      </button>
                      <StatusIndicator status={leg.facility.status} compact />
                    </div>
                    <div className="text-xs text-[#434655] mt-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Train className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                        <span>{leg.legTransitMinutes} min travel ({leg.stop.distanceLabel})</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                        <span>{leg.facility.address}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Computed Times */}
                <div className="flex items-center gap-6 font-mono-metric text-xs bg-[#F8F9FF] border border-[#E2E8F0] rounded-lg px-4 py-2.5 shrink-0">
                  <div>
                    <div className="text-[10px] text-[#434655]">Arrive</div>
                    <div className="text-sm font-semibold text-[#0B1C30]">{leg.arrivalTime}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#434655]">Cutoff</div>
                    <div
                      className={`text-sm font-semibold ${
                        leg.cutoffMissed ? 'text-[#DC2626]' : 'text-[#0B1C30]'
                      }`}
                    >
                      {leg.facility.walkInCutoff}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#434655]">Est. Exit</div>
                    <div className="text-sm font-semibold text-[#0B1C30]">{leg.exitTime}</div>
                  </div>
                </div>
              </div>

              {/* Warnings / Logistics Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <div className="flex flex-wrap items-center gap-4 text-[#434655]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span>
                      Queue wait ~{leg.facility.waitMinutes}m + 15m counter processing
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Parking / Access:{' '}
                    {travelMode === 'drive'
                      ? leg.facility.parkingStatus
                      : leg.facility.transitAccess}
                  </span>
                </div>

                {leg.cutoffMissed ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#DC2626]">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Arrives after {leg.facility.walkInCutoff} walk-in cutoff — depart earlier</span>
                  </span>
                ) : leg.tightMargin ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Under 30 min buffer before cutoff</span>
                  </span>
                ) : (
                  <span
                    className={`font-medium ${
                      leg.docsReady ? 'text-[#059669]' : 'text-[#D97706]'
                    }`}
                  >
                    Docs: {leg.doneItems}/{leg.totalReq} verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
