export type ReadinessStatus = 'operational' | 'cautionary' | 'blocked' | 'unverified';

export type FacilityCategory =
  | 'Motor Vehicles'
  | 'Vital Records & Clerk'
  | 'Passport & Federal'
  | 'Permits & Building'
  | 'Tax & Assessor'
  | 'Courts & Legal';

export type AppScreen = 'overview' | 'facilities' | 'checklists' | 'route';

export interface CounterWindow {
  id: string;
  label: string;
  serviceType: string;
  status: 'open' | 'appointment_only' | 'offline';
  activeTickets: number;
}

export interface HourlyWaitForecast {
  hour: string;
  minutes: number;
}

export interface FieldReport {
  id: string;
  timestamp: string;
  source: 'Municipal Sync' | 'Inspector Verified' | 'Citizen Field Report';
  author: string;
  statusObserved: ReadinessStatus;
  note: string;
}

export interface CivicFacility {
  id: string;
  name: string;
  agency: string;
  category: FacilityCategory;
  address: string;
  district: string;
  status: ReadinessStatus;
  statusHeadline: string;
  waitMinutes: number;
  queueDepth: number;
  openCounters: number;
  totalCounters: number;
  hoursToday: string;
  walkInCutoff: string; // HH:MM 24h format or 'Appointments Only'
  walkInCutoffMinutes: number | null; // minutes from midnight, null if appointments only / closed
  lastVerifiedAt: string;
  verificationConfidence: string;
  paymentRules: string;
  transitAccess: string;
  parkingStatus: string;
  imageUrl: string;
  linkedProcedureId: string;
  counters: CounterWindow[];
  hourlyForecast: HourlyWaitForecast[];
  fieldReports: FieldReport[];
}

export interface ChecklistItem {
  id: string;
  title: string;
  requirementType: 'Original Document' | 'Official Form' | 'Payment Instrument' | 'Confirmation';
  detail: string;
  required: boolean;
}

export interface ChecklistProcedure {
  id: string;
  title: string;
  facilityId: string;
  facilityName: string;
  estimatedFee: string;
  acceptedPayments: string;
  processingNote: string;
  items: ChecklistItem[];
}

export interface TransitAdvisory {
  id: string;
  severity: ReadinessStatus;
  title: string;
  scope: string;
  window: string;
  impact: string;
}

export interface RouteStopConfig {
  facilityId: string;
  procedureId: string;
  travelMinutesFromPrev: number;
  distanceLabel: string;
}
