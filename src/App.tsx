/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ChecklistsScreen } from './components/ChecklistsScreen';
import { FacilitiesScreen } from './components/FacilitiesScreen';
import { FieldReportModal } from './components/FieldReportModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OverviewScreen } from './components/OverviewScreen';
import { RoutePlannerScreen } from './components/RoutePlannerScreen';
import { TopBar } from './components/TopBar';
import {
  CHECKLIST_PROCEDURES,
  CIVIC_FACILITIES,
  INITIAL_ROUTE_STOPS,
  TRANSIT_ADVISORIES,
} from './data/civicData';
import {
  AppScreen,
  CivicFacility,
  ReadinessStatus,
  RouteStopConfig,
} from './types/civic';

const STORAGE_KEYS = {
  route: 'civic_readiness_route_v1',
  checked: 'civic_readiness_checked_v1',
  codes: 'civic_readiness_codes_v1',
  departure: 'civic_readiness_departure_v1',
};

const DEFAULT_CHECKED: Record<string, boolean> = {
  'ri-1': true,
  'ri-2': true,
  'ri-3': true,
  'ri-4': true,
  'vr-1': true,
  'vr-2': true,
  'pp-1': true,
  'pp-2': true,
};

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('overview');
  const [facilities, setFacilities] = useState<CivicFacility[]>(CIVIC_FACILITIES);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(CIVIC_FACILITIES[0].id);
  const [selectedProcedureId, setSelectedProcedureId] = useState<string>(
    CHECKLIST_PROCEDURES[0].id
  );

  const [routeStops, setRouteStops] = useState<RouteStopConfig[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.route);
      return saved ? (JSON.parse(saved) as RouteStopConfig[]) : INITIAL_ROUTE_STOPS;
    } catch {
      return INITIAL_ROUTE_STOPS;
    }
  });

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.checked);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : DEFAULT_CHECKED;
    } catch {
      return DEFAULT_CHECKED;
    }
  });

  const [confirmationCodes, setConfirmationCodes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.codes);
      return saved
        ? (JSON.parse(saved) as Record<string, string>)
        : { 'proc-real-id': 'DL44-8912-SF' };
    } catch {
      return { 'proc-real-id': 'DL44-8912-SF' };
    }
  });

  const [departureTime, setDepartureTime] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.departure) || '09:30';
    } catch {
      return '09:30';
    }
  });

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportFacilityId, setReportFacilityId] = useState<string>(CIVIC_FACILITIES[0].id);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.route, JSON.stringify(routeStops));
    } catch {
      // Ignore storage quota errors
    }
  }, [routeStops]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checked, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.codes, JSON.stringify(confirmationCodes));
    } catch {
      // Ignore storage quota errors
    }
  }, [confirmationCodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.departure, departureTime);
    } catch {
      // Ignore storage quota errors
    }
  }, [departureTime]);

  const handleToggleRouteStop = (facility: CivicFacility) => {
    setRouteStops((prev) => {
      const exists = prev.some((s) => s.facilityId === facility.id);
      if (exists) {
        return prev.filter((s) => s.facilityId !== facility.id);
      }
      return [
        ...prev,
        {
          facilityId: facility.id,
          procedureId: facility.linkedProcedureId,
          travelMinutesFromPrev: 12,
          distanceLabel: '1.4 mi',
        },
      ];
    });
  };

  const handleMoveStop = (index: number, direction: -1 | 1) => {
    setRouteStops((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleRemoveStop = (facilityId: string) => {
    setRouteStops((prev) => prev.filter((s) => s.facilityId !== facilityId));
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleUpdateConfirmationCode = (procedureId: string, code: string) => {
    setConfirmationCodes((prev) => ({
      ...prev,
      [procedureId]: code,
    }));
  };

  const handleResetProcedure = (procedureId: string) => {
    const proc = CHECKLIST_PROCEDURES.find((p) => p.id === procedureId);
    if (!proc) return;
    setCheckedItems((prev) => {
      const next = { ...prev };
      proc.items.forEach((item) => {
        next[item.id] = false;
      });
      return next;
    });
  };

  const handleSubmitFieldReport = ({
    facilityId,
    statusObserved,
    waitMinutes,
    author,
    note,
  }: {
    facilityId: string;
    statusObserved: ReadinessStatus;
    waitMinutes: number;
    author: string;
    note: string;
  }) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setFacilities((prev) =>
      prev.map((facility) => {
        if (facility.id !== facilityId) return facility;
        return {
          ...facility,
          status: statusObserved,
          waitMinutes,
          lastVerifiedAt: timestamp,
          statusHeadline: note,
          verificationConfidence: 'Updated via Field Verification',
          fieldReports: [
            {
              id: `fr-${Date.now()}`,
              timestamp,
              source: 'Citizen Field Report',
              author,
              statusObserved,
              note,
            },
            ...facility.fieldReports,
          ],
        };
      })
    );
    setSelectedFacilityId(facilityId);
  };

  const routeFacilityIds = routeStops.map((s) => s.facilityId);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF] text-[#0B1C30]">
      <TopBar
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        onOpenReportModal={() => {
          setReportFacilityId(selectedFacilityId);
          setReportModalOpen(true);
        }}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {activeScreen === 'overview' && (
          <OverviewScreen
            facilities={facilities}
            routeStops={routeStops}
            procedures={CHECKLIST_PROCEDURES}
            checkedItems={checkedItems}
            advisories={TRANSIT_ADVISORIES}
            departureTime={departureTime}
            onSelectFacility={setSelectedFacilityId}
            onSelectProcedure={setSelectedProcedureId}
            onNavigate={setActiveScreen}
            onMoveStop={handleMoveStop}
            onRemoveStop={handleRemoveStop}
          />
        )}

        {activeScreen === 'facilities' && (
          <FacilitiesScreen
            facilities={facilities}
            selectedFacilityId={selectedFacilityId}
            routeFacilityIds={routeFacilityIds}
            onSelectFacility={setSelectedFacilityId}
            onToggleRouteStop={handleToggleRouteStop}
            onOpenChecklist={(procedureId) => {
              setSelectedProcedureId(procedureId);
              setActiveScreen('checklists');
            }}
            onNavigate={setActiveScreen}
            onOpenReportModal={(facilityId) => {
              setReportFacilityId(facilityId);
              setReportModalOpen(true);
            }}
          />
        )}

        {activeScreen === 'checklists' && (
          <ChecklistsScreen
            procedures={CHECKLIST_PROCEDURES}
            selectedProcedureId={selectedProcedureId}
            checkedItems={checkedItems}
            confirmationCodes={confirmationCodes}
            onSelectProcedure={setSelectedProcedureId}
            onToggleItem={handleToggleChecklistItem}
            onUpdateConfirmationCode={handleUpdateConfirmationCode}
            onResetProcedure={handleResetProcedure}
            onOpenFacility={(facilityId) => {
              setSelectedFacilityId(facilityId);
              setActiveScreen('facilities');
            }}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'route' && (
          <RoutePlannerScreen
            facilities={facilities}
            routeStops={routeStops}
            procedures={CHECKLIST_PROCEDURES}
            checkedItems={checkedItems}
            departureTime={departureTime}
            onChangeDepartureTime={setDepartureTime}
            onSelectFacility={(facilityId) => {
              setSelectedFacilityId(facilityId);
              setActiveScreen('facilities');
            }}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E2E8F0] bg-[#FFFFFF] no-print">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-[#434655]">
          <span>Civic Readiness · San Francisco Municipal &amp; Federal Verification</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveScreen('facilities')}
              className="hover:text-[#0B1C30] cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('checklists')}
              className="hover:text-[#0B1C30] cursor-pointer"
            >
              Document Rules
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('route')}
              className="hover:text-[#0B1C30] cursor-pointer"
            >
              Route Brief
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeScreen={activeScreen} onNavigate={setActiveScreen} />

      <FieldReportModal
        key={reportFacilityId + String(reportModalOpen)}
        isOpen={reportModalOpen}
        facilities={facilities}
        initialFacilityId={reportFacilityId}
        onClose={() => setReportModalOpen(false)}
        onSubmitReport={handleSubmitFieldReport}
      />
    </div>
  );
}
