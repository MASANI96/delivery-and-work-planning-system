export type Weekday = '月' | '火' | '水' | '木' | '金' | '土' | '日';

export type TimeWindowPreset =
  | '終日OK'
  | '午前NG'
  | '午後NG'
  | '昼休み指定(12-13時)'
  | 'その他指定';

export type PlacementType = 'entrance' | 'inner' | 'multi_floor';

export type StaffTier = 'ベテラン' | '中堅' | '若手';

export type SpecialNoteTag =
  | '入館証必要'
  | 'エレベーター養生'
  | '駐車場所注意'
  | 'フリー装飾あり';

export type PageId =
  | 'calendar'
  | 'route'
  | 'efficiency'
  | 'simulation'
  | 'master';

export interface PlantCounts {
  l: number;
  m: number;
  s: number;
  other: number;
}

export interface Customer {
  id: string;
  name: string;
  courseId: string;
  address: string;
  lat: number;
  lng: number;
  ngDays: Weekday[];
  timeWindowPreset: TimeWindowPreset;
  timeWindowNote?: string;
  /** Optional hour constraints used by the route builder */
  earliestHour?: number; // e.g. 13 for 午前NG
  latestHour?: number;   // e.g. 12 for 午後NG, 15 for 15:00まで
  plants: PlantCounts;
  placement: PlacementType;
  specialTags: SpecialNoteTag[];
  memo: string;
  monthlyFee: number;
}

export interface Staff {
  id: string;
  name: string;
  tier: StaffTier;
  vehicle: string;
  mainArea: string;
}

export interface Course {
  id: string;
  name: string;
  shortName: string;
  ngLabel: string;
  areaLabel: string;
  defaultStaffId: string;
  /** Subtle muted surface and accessible text colors */
  bgColor: string;
  borderColor: string;
  textColor: string;
  mapColor: string;
  defaultWeekdays: Weekday[];
  centerLat: number;
  centerLng: number;
}

export interface CalendarEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'course' | 'event' | 'holiday';
  courseId?: string;
  staffId?: string;
  title: string;
  subText?: string;
}

export interface VisitRecord {
  id: string;
  date: string;
  staffId: string;
  customerId: string;
  driveMinutes: number;
  startTime: string;
  endTime: string;
  actualMinutes: number;
  plants: PlantCounts;
  monthlyFee: number;
  hasOtherWork: boolean;
}

export interface StandardTimeSettings {
  perPotL: number;
  perPotM: number;
  perPotS: number;
  perPotOther: number;
  addEntrance: number;
  addInner: number;
  addMultiFloor: number;
}

export interface RouteStop {
  order: number;
  customer: Customer;
  driveFromPrevMin: number;
  distanceFromPrevKm: number;
  arrivalTime: string;
  workStartTime: string;
  workEndTime: string;
  workMinutes: number;
  standardMinutes: number;
  placementAddMinutes: number;
  reasonShort: string;
  reasonDetail: string;
  warnings: string[];
  hasTimePriority: boolean;
}

export interface RouteBreak {
  afterOrder: number; // 0 means right after departure (unused), N means after stop N
  startTime: string;
  endTime: string;
  durationMin: number;
  label: string;
}

export interface RouteResult {
  date: string;
  weekday: Weekday;
  courseId: string;
  staffId: string;
  stops: RouteStop[];
  breaks: RouteBreak[];
  returnDriveMin: number;
  returnDistanceKm: number;
  departureTime: string;
  returnTime: string;
  totalDriveMin: number;
  totalWorkMin: number;
  totalBreakMin: number;
  totalOperatingMin: number;
  totalDistanceKm: number;
  warningCount: number;
}

export interface SimulationInput {
  courseId: string;
  areaName: string;
  ngDays: Weekday[];
  timeWindowPreset: TimeWindowPreset;
  plants: PlantCounts;
  placement: PlacementType;
}

export interface CourseRecommendation {
  course: Course;
  suggestedDays: Weekday[];
  conflictDays: Weekday[];
  currentStopCount: number;
  currentTotalMin: number;
  addedWorkMin: number;
  addedDriveMin: number;
  projectedTotalMin: number;
  remainingMinAfterAdd: number;
  nearestCustomerName: string;
  nearestDistanceKm: number;
  suitability: 'おすすめ' | '相談可' | '余裕少なめ';
  reasons: string[];
}
