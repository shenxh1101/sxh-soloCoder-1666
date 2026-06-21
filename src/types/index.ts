export type UserRole = 'observer' | 'forecaster' | 'director';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  lastLogin: string;
}

export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  positionX: number;
  positionZ: number;
  status: 'normal' | 'warning';
}

export interface WeatherData {
  id: string;
  stationId: string;
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  timestamp: string;
}

export type WarningType = 'wind' | 'fog';
export type WarningStatus = 'pending' | 'reviewing' | 'finalizing' | 'approved' | 'rejected' | 'published';

export interface Warning {
  id: string;
  stationId: string;
  type: WarningType;
  level: string;
  description: string;
  status: WarningStatus;
  currentApprover: UserRole;
  observerRemark?: string;
  forecasterRemark?: string;
  directorRemark?: string;
  createdAt: string;
  publishedAt?: string;
}

export interface DailyReport {
  id: string;
  date: string;
  stationExtremes: Record<string, {
    maxTemp: number;
    minTemp: number;
    maxWind: number;
    minVisibility: number;
  }>;
  warningCount: number;
  accuracy: number;
  createdAt: string;
}

export interface Briefing {
  id: string;
  generatedAt: string;
  summary: string;
  stationData: WeatherData[];
}

export interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  target: string;
  detail: string;
  timestamp: string;
}

export interface StationExtremes {
  stationId: string;
  stationName: string;
  maxTemp: number;
  minTemp: number;
  maxWind: number;
  minVisibility: number;
  avgTemp: number;
  avgHumidity: number;
}
