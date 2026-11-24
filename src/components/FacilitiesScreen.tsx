import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  MapPin,
  Plus,
  Search,
  Train,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AppScreen,
  CivicFacility,
  FacilityCategory,
  ReadinessStatus,
} from '../types/civic';
import { FacilityImage } from './FacilityImage';
import { StatusIndicator } from './StatusIndicator';

interface FacilitiesScreenProps {
  facilities: CivicFacility[];
  selectedFacilityId: string;
  routeFacilityIds: string[];
  onSelectFacility: (id: string) => void;
  onToggleRouteStop: (facility: CivicFacility) => void;
  onOpenChecklist: (procedureId: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenReportModal: (facilityId: string) => void;
}

const STATUS_FILTERS: { value: 'all' | ReadinessStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'operational', label: 'Operational' },
  { value: 'cautionary', label: 'Cautionary' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'unverified', label: 'Unverified' },
];

const CATEGORIES: ('All Categories' | FacilityCategory)[] = [
  'All Categories',
  'Motor Vehicles',
  'Vital Records & Clerk',
  'Passport & Federal',
  'Permits & Building',
  'Tax & Assessor',
  'Courts & Legal',
];

export function FacilitiesScreen({
  facilities,
  selectedFacilityId,
  routeFacilityIds,
  onSelectFacility,
  onToggleRouteStop,
  onOpenChecklist,
  onOpenReportModal,
}: FacilitiesScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReadinessStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All Categories' | FacilityCategory>(
    'All Categories'
  );

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (categoryFilter !== 'All Categories' && f.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.agency.toLowerCase().includes(q) ||
        f.district.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [facilities, searchQuery, statusFilter, categoryFilter]);

  const activeFacility =
    facilities.find((f) => f.id === selectedFacilityId) ??
    filteredFacilities[0] ??
    facilities[0];

  const isInRoute = routeFacilityIds.includes(activeFacility.id);
  const maxForecastMinutes = Math.max(
    ...activeFacility.hourlyForecast.map((h) => h.minutes),
    45
  );

  return (
    <div className="space-y-6">
      {/* Page Header & Search / Segmented Filter Toolbar */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1C30]">
              Facility Verification Directory
            </h1>
            <p className="text-sm text-[#434655] mt-1">
              Inspect live window availability, walk-in cutoffs, payment rules, and hourly queue forecasts before departure.
            </p>
          </div>
          <div className="text-xs text-[#434655] font-mono-metric whitespace-nowrap">
            Showing {filteredFacilities.length} of {facilities.length} facilities
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search
                className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search office, agency, or district..."
                aria-label="Search civic facilities"
                className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All Categories' | FacilityCategory)
              }
              aria-label="Filter by agency category"
              className="min-h-[42px] px-3 py-2 text-sm bg-[#F8F9FF] border border-[#C4C5D7] rounded-lg text-[#0B1C30] focus:outline-none focus:border-[#1D4ED8]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Interactive Segmented Status Filter */}
          <div
            role="tablist"
            aria-label="Filter by operational status"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF4FF] border border-[#DCE9FF] rounded-lg"
          >
            {STATUS_FILTERS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] text-[#0037B0] font-semibold shadow-xs'
                      : 'text-[#434655] hover:text-[#0B1C30]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Split Workspace: High-Density Table (Left) + Detailed Verification Brief (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Facility Directory Table */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl overflow-hidden">
          {filteredFacilities.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0B1C30]">
                No facilities match the current filter criteria
              </p>
              <p className="text-xs text-[#434655]">
                Clear your search query or switch the status filter back to All.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('All Categories');
                }}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0037B0] bg-[#EFF4FF] hover:bg-[#DCE9FF] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8F9FF] text-[11px] font-semibold text-[#434655] tracking-wide">
                    <th className="py-3 px-4">Facility &amp; Agency</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Wait</th>
                    <th className="py-3 px-4 text-right">Cutoff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredFacilities.map((facility) => {
                    const isSelected = facility.id === activeFacility.id;
                    const inRoute = routeFacilityIds.includes(facility.id);
                    return (
                      <tr
                        key={facility.id}
                        onClick={() => onSelectFacility(facility.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#EFF4FF]' : 'hover:bg-[#F8F9FF]'
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-display text-sm font-semibold text-[#0B1C30]">
                            {facility.name}
                          </div>
                          <div className="text-xs text-[#434655] mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span>{facility.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {facility.openCounters}/{facility.totalCounters} windows
                            </span>
                            {inRoute && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#0037B0] font-semibold">On Route</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-middle">
                          <StatusIndicator status={facility.status} compact />
                        </td>
                        <td className="py-3.5 px-3 text-right align-middle font-mono-metric text-xs font-medium text-[#0B1C30] whitespace-nowrap">
                          {facility.status === 'blocked' ? 'Closed' : `${facility.waitMinutes} min`}
                        </td>
                        <td className="py-3.5 px-4 text-right align-middle font-mono-metric text-xs text-[#434655] whitespace-nowrap">
                          {facility.walkInCutoff}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Detailed Verification Brief */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="aspect-[16/8] w-full bg-[#EFF4FF] border-b border-[#E2E8F0] overflow-hidden">
            <FacilityImage
              src={activeFacility.imageUrl}
              alt={`${activeFacility.name} facility view`}
              title={activeFacility.name}
              className="w-full h-full"
            />
          </div>

          <div className="p-6 space-y-6">
            {/* Header & Primary Actions */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusIndicator status={activeFacility.status} />
                <span className="font-mono-metric text-xs text-[#434655]">
                  Verified {activeFacility.lastVerifiedAt} · {activeFacility.verificationConfidence}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-[#0B1C30]">
                  {activeFacility.name}
                </h2>
                <p className="text-xs text-[#434655] mt-0.5">
                  {activeFacility.agency} · {activeFacility.address}
                </p>
              </div>

              <p className="text-sm text-[#0B1C30] bg-[#F8F9FF] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5">
                {activeFacility.statusHeadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleRouteStop(activeFacility)}
                  className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isInRoute
                      ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                      : 'bg-[#1D4ED8] text-white hover:bg-[#0037B0]'
                  }`}
                >
                  {isInRoute ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Included in Today&apos;s Route</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add to Today&apos;s Route</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenChecklist(activeFacility.linkedProcedureId)}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0B1C30] bg-[#EFF4FF] hover:bg-[#DCE9FF] border border-[#C4C5D7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Open Required Documents</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenReportModal(activeFacility.id)}
                  className="min-h-[42px] px-3 py-2 text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Submit Field Update
                </button>
              </div>
            </div>

            {/* Key Operational Metrics Row */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#E2E8F0]">
              <div>
                <div className="text-[11px] font-medium text-[#434655]">Est. Wait</div>
                <div className="font-mono-metric text-lg font-semibold text-[#0B1C30] mt-0.5">
                  {activeFacility.status === 'blocked' ? 'Paused' : `${activeFacility.waitMinutes} min`}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#434655]">Walk-In Cutoff</div>
                <div className="font-mono-metric text-lg font-semibold text-[#0B1C30] mt-0.5">
                  {activeFacility.walkInCutoff}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#434655]">Active Queue</div>
                <div className="font-mono-metric text-lg font-semibold text-[#0B1C30] mt-0.5">
                  {activeFacility.queueDepth} ahead
                </div>
              </div>
            </div>

            {/* Counter Breakdown */}
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-[#0B1C30]">
                Service Counter Status ({activeFacility.openCounters} of {activeFacility.totalCounters} active)
              </h3>
              <div className="border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
                {activeFacility.counters.map((counter) => (
                  <div
                    key={counter.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#0B1C30]">{counter.label}</span>
                      <span className="text-[#434655]"> · {counter.serviceType}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono-metric">
                      <span className="text-[#434655]">{counter.activeTickets} tickets</span>
                      <span
                        className={`font-semibold ${
                          counter.status === 'open'
                            ? 'text-[#059669]'
                            : counter.status === 'appointment_only'
                            ? 'text-[#D97706]'
                            : 'text-[#DC2626]'
                        }`}
                      >
                        {counter.status === 'open'
                          ? 'Open'
                          : counter.status === 'appointment_only'
                          ? 'Appt Only'
                          : 'Offline'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hourly Wait Curve (Clean Inline SVG Chart) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#0B1C30]">
                  Hourly Wait Forecast (Minutes)
                </h3>
                <span className="text-xs text-[#434655]">Today {activeFacility.hoursToday}</span>
              </div>
              <div className="bg-[#F8F9FF] border border-[#E2E8F0] rounded-lg p-4">
                <div className="grid grid-cols-9 gap-2 items-end h-28">
                  {activeFacility.hourlyForecast.map((point) => {
                    const heightPct =
                      point.minutes === 0
                        ? 4
                        : Math.max(14, Math.round((point.minutes / maxForecastMinutes) * 100));
                    return (
                      <div key={point.hour} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="font-mono-metric text-[10px] text-[#434655]">
                          {point.minutes > 0 ? `${point.minutes}m` : '—'}
                        </span>
                        <div className="w-full flex items-end justify-center flex-1">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[24px] rounded-t transition-all ${
                              point.minutes === 0
                                ? 'bg-[#CBD5E1]'
                                : point.minutes >= 35
                                ? 'bg-[#D97706]'
                                : 'bg-[#1D4ED8]'
                            }`}
                            title={`${point.hour}: ${point.minutes} min expected wait`}
                          />
                        </div>
                        <span className="font-mono-metric text-[10px] text-[#434655]">
                          {point.hour.slice(0, 2)}h
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Payment, Transit & Parking Logistics */}
            <div className="space-y-2.5 text-xs text-[#434655] border-t border-[#E2E8F0] pt-4">
              <div className="flex items-start gap-2.5">
                <CreditCard className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#0B1C30]">Payment Acceptance: </span>
                  <span>{activeFacility.paymentRules}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Train className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#0B1C30]">Transit Access: </span>
                  <span>{activeFacility.transitAccess}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#0B1C30]">Parking Status: </span>
                  <span>{activeFacility.parkingStatus}</span>
                </div>
              </div>
            </div>

            {/* Recent Field Reports */}
            <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4">
              <h3 className="font-display text-sm font-semibold text-[#0B1C30]">
                Recent Verification Log
              </h3>
              <div className="space-y-2.5">
                {activeFacility.fieldReports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-[#F8F9FF] border border-[#E2E8F0] rounded-lg p-3 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0B1C30]">
                        {report.source} · {report.author}
                      </span>
                      <span className="font-mono-metric text-[#434655] inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {report.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#434655] leading-relaxed">{report.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
