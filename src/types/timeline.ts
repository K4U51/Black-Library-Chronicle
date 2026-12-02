export type EraId =
  | 'great-crusade'
  | 'horus-heresy'
  | 'scouring-interregnum'
  | 'time-of-ending'
  | 'era-indomitus';

export type PubEraId =
  | 'pub-early'
  | 'pub-founding'
  | 'pub-heresy-rise'
  | 'pub-storm'
  | 'pub-indomitus';

export type WorkFormat = 'novel' | 'novella' | 'anthology' | 'audio-drama';

export type TimelineAxis = 'imperial' | 'publication';

export type ViewTab = 'timeline' | 'series' | 'eras' | 'reading-list';

export type TimelineDisplayMode = 'horizontal' | 'ledger';

export type FormatFilter =
  | 'all'
  | 'novel'
  | 'novella'
  | 'anthology'
  | 'audio-drama'
  | 'has-audiobook';

export type ReadingStatus = 'unread' | 'reading' | 'completed';

export interface TimelineEntry {
  id: string;
  catalogNumber: string;
  title: string;
  author: string;
  format: WorkFormat;
  hasAudiobook: boolean;
  narrator?: string;
  audioDuration?: string;
  eraId: EraId;
  imperialDateLabel: string;
  imperialYearNumeric: number;
  publicationYear: number;
  series: string;
  seriesOrder?: number;
  factions: string[];
  synopsis: string;
  historicalNote: string;
  milestoneLabel?: string;
  isKeystone?: boolean;
}

export interface EraDefinition {
  id: EraId;
  romanNumeral: string;
  title: string;
  subtitle: string;
  imperialSpan: string;
  minImperial: number;
  maxImperial: number;
  accentHex: string;
  summary: string;
  plateImage: string;
  plateCaption: string;
  keyMilestones: Array<{
    imperialYear: number;
    label: string;
    dateLabel: string;
  }>;
}

export interface PubEraDefinition {
  id: PubEraId;
  romanNumeral: string;
  title: string;
  yearSpan: string;
  minYear: number;
  maxYear: number;
  accentHex: string;
  summary: string;
}

export interface TimelineFilters {
  searchQuery: string;
  eraId: EraId | 'all';
  formatFilter: FormatFilter;
  faction: string;
  series: string;
  onlyBookmarked: boolean;
  readingStatus: ReadingStatus | 'all';
}

export interface PositionedEntry {
  entry: TimelineEntry;
  xPx: number;
  lane: 0 | 1 | 2 | 3;
  isAboveSpine: boolean;
}

export interface TimelineTick {
  label: string;
  xPx: number;
  isMajor: boolean;
}

export interface EraBandLayout {
  id: string;
  romanNumeral: string;
  title: string;
  spanLabel: string;
  accentHex: string;
  xStart: number;
  xEnd: number;
}

export interface TimelineLayoutResult {
  items: PositionedEntry[];
  ticks: TimelineTick[];
  eraBands: EraBandLayout[];
  milestones: Array<{ label: string; dateLabel: string; xPx: number }>;
  totalWidthPx: number;
}

export interface SeriesGroup {
  name: string;
  entries: TimelineEntry[];
  eraSpan: string;
  audiobookCount: number;
  completedCount: number;
}
