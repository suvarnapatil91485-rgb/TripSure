import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckSquare,
  Clock,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AppScreen,
  ChecklistProcedure,
  CivicFacility,
  RouteStopConfig,
  TransitAdvisory,
} from '../types/civic';
import { FacilityImage } from './FacilityImage';
import { StatusIndicator } from './StatusIndicator';

interface OverviewScreenProps {
  facilities: CivicFacility[];
  routeStops: RouteStopConfig[];
  procedures: ChecklistProcedure[];
  checkedItems: Record<string, boolean>;
  advisories: TransitAdvisory[];
  departureTime: string;
  onSelectFacility: (facilityId: string) => void;
  onSelectProcedure: (procedureId: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onMoveStop: (index: number, direction: -1 | 1) => void;
  onRemoveStop: (facilityId: string) => void;
}

export function OverviewScreen({
  facilities,
  routeStops,
  procedures,
  checkedItems,
  advisories,
  departureTime,
  onSelectFacility,
  onSelectProcedure,
  onNavigate,
  onMoveStop,
  onRemoveStop,
}: OverviewScreenProps) {
  const facilityMap = new Map(facilities.map((f) => [f.id, f]));
  const procedureMap = new Map(procedures.map((p) => [p.id, p]));

  const activeStops = routeStops
    .map((stop) => ({
      stop,
      facility: facilityMap.get(stop.facilityId),
      procedure: procedureMap.get(stop.procedureId),
    }))
    .filter((entry): entry is { stop: RouteStopConfig; facility: CivicFacility; procedure: ChecklistProcedure | undefined } =>
      Boolean(entry.facility)
    );

  const operationalCount = facilities.filter((f) => f.status === 'operational').length;
  const totalEstimatedWait = activeStops.reduce((acc, s) => acc + s.facility.waitMinutes, 0);

  // Compute document readiness across active route stops
  let totalReqDocs = 0;
  let completedReqDocs = 0;
  activeStops.forEach(({ procedure }) => {
    if (!procedure) return;
    procedure.items.forEach((item) => {
      if (item.required) {
        totalReqDocs += 1;
        if (checkedItems[item.id]) completedReqDocs += 1;
      }
    });
  });

  const hasBlockedStop = activeStops.some((s) => s.facility.status === 'blocked');
  const hasCautionaryStop = activeStops.some((s) => s.facility.status === 'cautionary');
  const docsIncomplete = completedReqDocs < totalReqDocs;

  let verdictStatus: 'operational' | 'cautionary' | 'blocked' = 'operational';
  let verdictTitle = 'Cleared for Departure';
  let verdictDescription =
    'All scheduled civic destinations are operational and required documents are verified.';

  if (activeStops.length === 0) {
    verdictStatus = 'cautionary';
    verdictTitle = 'No Active Route Stops Selected';
    verdictDescription = 'Add municipal facilities from the directory to verify pre-departure readiness.';
  } else if (hasBlockedStop) {
    verdictStatus = 'blocked';
    verdictTitle = 'Departure Hold — Outage on Active Route';
    verdictDescription =
      'One or more selected destinations currently report suspended live counters. Review advisories or reschedule stop.';
  } else if (hasCautionaryStop || docsIncomplete) {
    verdictStatus = 'cautionary';
    verdictTitle = docsIncomplete
      ? 'Action Required — Incomplete Prerequisites'
      : 'Proceed with Caution — Elevated Wait Window';
    verdictDescription = docsIncomplete
      ? `${totalReqDocs - completedReqDocs} required document item(s) remain unverified before departure.`
      : 'All required documents are ready, but at least one counter reports slower throughput today.';
  }

  const featuredFacility = activeStops[0]?.facility ?? facilities[0];

  return (
    <div className="space-y-8">
      {/* Operational Briefing Header */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-semibold text-[#1D4ED8]">
              Welcome to TripSure – Your Smart Service Assistant
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#434655]">
              <span>San Francisco Civic District</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-metric">Target Departure {departureTime}</span>
              <span aria-hidden="true">·</span>
              <span>Live Verification Sync</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#0B1C30] text-balance leading-tight">
              {verdictTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#434655] leading-relaxed">
              {verdictDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <StatusIndicator status={verdictStatus} />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('checklists')}
                className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#0B1C30] bg-[#EFF4FF] hover:bg-[#DCE9FF] border border-[#C4C5D7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Verify Documents
              </button>
              <button
                type="button"
                onClick={() => onNavigate('route')}
                className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#0037B0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Route Timeline
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Readiness Strip */}
      <section aria-label="District readiness summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">District Facilities Open</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0B1C30] tabular-nums">
              {operationalCount} / {facilities.length}
            </span>
            <span className="text-xs text-[#059669] font-medium">Fully operational</span>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Active Route Stops</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0B1C30] tabular-nums">
              {activeStops.length}
            </span>
            <span className="text-xs text-[#434655]">Scheduled destinations</span>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Combined Queue Estimate</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0B1C30] tabular-nums">
              {totalEstimatedWait} min
            </span>
            <span className="text-xs text-[#434655]">Across active counters</span>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-[#434655]">Required Documents Ready</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0B1C30] tabular-nums">
              {completedReqDocs} / {totalReqDocs}
            </span>
            <span
              className={`text-xs font-medium ${
                totalReqDocs > 0 && completedReqDocs === totalReqDocs
                  ? 'text-[#059669]'
                  : 'text-[#D97706]'
              }`}
            >
              {totalReqDocs > 0 && completedReqDocs === totalReqDocs ? 'All cleared' : 'Review checklist'}
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Today's Errand Queue (7 cols) */}
        <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl flex flex-col">
          <div className="px-6 py-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1C30]">
                Today&apos;s Pre-Departure Errand Route
              </h2>
              <p className="text-xs text-[#434655] mt-0.5">
                Ordered stops with live counter status, intake cutoffs, and document clearance
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('facilities')}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0037B0] bg-[#EFF4FF] hover:bg-[#DCE9FF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Facility</span>
            </button>
          </div>

          {activeStops.length === 0 ? (
            <div className="p-10 text-center flex-1 flex flex-col items-center justify-center">
              <MapPin className="h-8 w-8 text-[#64748B] mb-3" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#0B1C30]">
                Your errand route is empty
              </h3>
              <p className="text-sm text-[#434655] mt-1 max-w-sm">
                Browse live municipal facilities to build your pre-departure errand sequence and verify prerequisites.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('facilities')}
                className="mt-4 min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#0037B0] rounded-lg transition-colors cursor-pointer"
              >
                Browse Facilities
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {activeStops.map(({ stop, facility, procedure }, idx) => {
                const reqItems = procedure?.items.filter((i) => i.required) ?? [];
                const doneItems = reqItems.filter((i) => checkedItems[i.id]).length;
                const allDocsDone = reqItems.length > 0 && doneItems === reqItems.length;

                return (
                  <div
                    key={facility.id}
                    className="p-5 sm:px-6 hover:bg-[#F8F9FF] transition-colors duration-150"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="h-7 w-7 rounded-md bg-[#EFF4FF] border border-[#DCE9FF] text-[#0037B0] font-mono-metric text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          0{idx + 1}
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFacility(facility.id);
                                onNavigate('facilities');
                              }}
                              className="font-display text-base font-semibold text-[#0B1C30] hover:text-[#1D4ED8] text-left transition-colors cursor-pointer"
                            >
                              {facility.name}
                            </button>
                            <StatusIndicator status={facility.status} compact />
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#434655]">
                            <span>{facility.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-metric">
                              {facility.status === 'blocked' ? 'Suspended' : `${facility.waitMinutes} min wait`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-metric">Cutoff {facility.walkInCutoff}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {facility.openCounters}/{facility.totalCounters} windows open
                            </span>
                          </div>

                          <p className="text-xs text-[#434655] leading-relaxed">
                            {facility.statusHeadline}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-4">
                            {procedure && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectProcedure(procedure.id);
                                  onNavigate('checklists');
                                }}
                                className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                                  allDocsDone ? 'text-[#059669]' : 'text-[#D97706]'
                                }`}
                              >
                                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="tabular-nums">
                                  Checklist: {doneItems}/{reqItems.length} verified
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFacility(facility.id);
                                onNavigate('facilities');
                              }}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                            >
                              <span>Inspect Counter Brief</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Stop Reorder & Remove Controls */}
                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMoveStop(idx, -1)}
                          aria-label={`Move ${facility.name} earlier`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#434655] hover:bg-[#EFF4FF] hover:text-[#0B1C30] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeStops.length - 1}
                          onClick={() => onMoveStop(idx, 1)}
                          aria-label={`Move ${facility.name} later`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#434655] hover:bg-[#EFF4FF] hover:text-[#0B1C30] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveStop(facility.id)}
                          aria-label={`Remove ${facility.name} from route`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#434655] hover:bg-[#FEF2F2] hover:text-[#DC2626] hover:border-[#FECACA] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Featured Destination Brief & Active Advisories (5 cols) */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          {/* Next Destination Brief */}
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="aspect-[16/9] w-full bg-[#EFF4FF] overflow-hidden border-b border-[#E2E8F0]">
              <FacilityImage
                src={featuredFacility.imageUrl}
                alt={`${featuredFacility.name} building`}
                title={featuredFacility.name}
                className="w-full h-full"
              />
            </div>
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#434655]">
                  Primary Destination Brief
                </span>
                <span className="font-mono-metric text-xs text-[#434655]">
                  Verified {featuredFacility.lastVerifiedAt}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1C30]">
                {featuredFacility.name}
              </h3>
              <p className="text-xs text-[#434655] leading-relaxed">
                {featuredFacility.address} · {featuredFacility.transitAccess}
              </p>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="text-[#434655] inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Hours: {featuredFacility.hoursToday}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectFacility(featuredFacility.id);
                    onNavigate('facilities');
                  }}
                  className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Full Status &amp; Counters
                </button>
              </div>
            </div>
          </div>

          {/* Municipal & Transit Advisories */}
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl flex-1 flex flex-col">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B1C30]">
                Municipal &amp; Transit Advisories
              </h2>
              <span className="text-xs text-[#434655] tabular-nums">
                {advisories.length} active
              </span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {advisories.map((adv) => (
                <div key={adv.id} className="p-4 sm:px-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusIndicator status={adv.severity} compact />
                    <span className="font-mono-metric text-xs text-[#434655]">
                      {adv.window}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0B1C30] leading-snug pt-0.5">
                    {adv.title}
                  </h3>
                  <p className="text-xs text-[#434655] leading-relaxed">
                    {adv.scope} — {adv.impact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
