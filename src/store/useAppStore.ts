import { create } from 'zustand';
import type { User, UserRole, Station, WeatherData, Warning, Briefing, DailyReport, OperationLog } from '@/types';
import { mockStations, mockWeatherData, mockUsers, mockWarnings, mockBriefings, mockDailyReports, mockOperationLogs } from '@/data/mockData';

interface AppState {
  currentUser: User | null;
  users: User[];
  stations: Station[];
  weatherData: WeatherData[];
  warnings: Warning[];
  briefings: Briefing[];
  dailyReports: DailyReport[];
  operationLogs: OperationLog[];
  selectedStationId: string | null;
  activeRoute: string;
  login: (role: UserRole) => Promise<boolean>;
  logout: () => void;
  setSelectedStation: (id: string | null) => void;
  setActiveRoute: (route: string) => void;
  addLog: (action: string, target: string, detail: string) => void;
  updateWeatherData: () => void;
  approveWarning: (warningId: string, remark: string) => void;
  rejectWarning: (warningId: string, remark: string) => void;
  generateBriefing: () => Briefing;
  generateDailyReport: (date: string) => DailyReport;
}

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
};

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: loadFromStorage<User | null>('currentUser', null),
  users: mockUsers,
  stations: mockStations,
  weatherData: loadFromStorage<WeatherData[]>('weatherData', mockWeatherData),
  warnings: loadFromStorage<Warning[]>('warnings', mockWarnings),
  briefings: loadFromStorage<Briefing[]>('briefings', mockBriefings),
  dailyReports: loadFromStorage<DailyReport[]>('dailyReports', mockDailyReports),
  operationLogs: loadFromStorage<OperationLog[]>('operationLogs', mockOperationLogs),
  selectedStationId: null,
  activeRoute: 'dashboard',

  login: async (role: UserRole) => {
    const user = mockUsers.find(u => u.role === role);
    if (!user) return false;
    const updatedUser = { ...user, lastLogin: new Date().toISOString() };
    set({ currentUser: updatedUser });
    saveToStorage('currentUser', updatedUser);
    get().addLog('登录', '系统', '人脸识别登录成功');
    return true;
  },

  logout: () => {
    const { currentUser, addLog } = get();
    if (currentUser) {
      addLog('登出', '系统', '用户主动登出');
    }
    set({ currentUser: null, selectedStationId: null });
    localStorage.removeItem('currentUser');
  },

  setSelectedStation: (id) => set({ selectedStationId: id }),

  setActiveRoute: (route) => set({ activeRoute: route }),

  addLog: (action, target, detail) => {
    const { currentUser, operationLogs } = get();
    if (!currentUser) return;
    const log: OperationLog = {
      id: `ol-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      target,
      detail,
      timestamp: new Date().toISOString(),
    };
    const newLogs = [log, ...operationLogs].slice(0, 500);
    set({ operationLogs: newLogs });
    saveToStorage('operationLogs', newLogs);
  },

  updateWeatherData: () => {
    const { weatherData, stations, warnings } = get();
    const now = Date.now();
    const newData: WeatherData[] = stations.map(s => {
      const baseTemp = s.status === 'warning' ? 22 : 20;
      const baseWind = s.id === 'st-003' ? 14 : 5;
      const baseVis = s.id === 'st-003' ? 300 : 3000;
      return {
        id: `wd-${s.id}-${now}`,
        stationId: s.id,
        temperature: +(baseTemp + (Math.random() - 0.5) * 4).toFixed(1),
        humidity: +(60 + (Math.random() - 0.5) * 20).toFixed(0),
        pressure: +(1013 + (Math.random() - 0.5) * 10).toFixed(1),
        windSpeed: +(baseWind + (Math.random() - 0.5) * 4).toFixed(1),
        windDirection: +(Math.random() * 360).toFixed(0),
        visibility: +Math.max(100, baseVis + (Math.random() - 0.5) * 500).toFixed(0),
        timestamp: new Date(now).toISOString(),
      };
    });

    const allData = [...newData, ...weatherData];
    set({ weatherData: allData });
    saveToStorage('weatherData', allData);

    newData.forEach(d => {
      if (d.windSpeed > 10.8 || d.visibility < 500) {
        const station = stations.find(s => s.id === d.stationId);
        const hasActive = warnings.some(w => w.stationId === d.stationId && w.status !== 'published' && w.status !== 'rejected');
        if (!hasActive && station) {
          const isWind = d.windSpeed > 10.8;
          const newWarning: Warning = {
            id: `w-${Date.now()}-${d.stationId}`,
            stationId: d.stationId,
            type: isWind ? 'wind' : 'fog',
            level: isWind ? (d.windSpeed > 13.8 ? '橙色预警' : '蓝色预警') : (d.visibility < 200 ? '红色预警' : '橙色预警'),
            description: isWind
              ? `${station.name}监测到阵风风速达${d.windSpeed}m/s，已超过六级阈值。`
              : `${station.name}能见度仅${d.visibility}米，已触发低能见度预警。`,
            status: 'pending',
            currentApprover: 'observer',
            createdAt: new Date().toISOString(),
          };
          const newWarnings = [newWarning, ...warnings];
          set({ warnings: newWarnings });
          saveToStorage('warnings', newWarnings);
          get().addLog('系统生成', `预警${newWarning.id}`, newWarning.description);
        }
      }
    });
  },

  approveWarning: (warningId, remark) => {
    const { warnings, currentUser, addLog } = get();
    if (!currentUser) return;
    const updated = warnings.map(w => {
      if (w.id !== warningId) return w;
      const next: Partial<Warning> = {};
      if (currentUser.role === 'observer') {
        next.observerRemark = remark;
        next.status = 'reviewing';
        next.currentApprover = 'forecaster';
      } else if (currentUser.role === 'forecaster') {
        next.forecasterRemark = remark;
        next.status = 'finalizing';
        next.currentApprover = 'director';
      } else if (currentUser.role === 'director') {
        next.directorRemark = remark;
        next.status = 'published';
        next.publishedAt = new Date().toISOString();
      }
      return { ...w, ...next };
    });
    set({ warnings: updated });
    saveToStorage('warnings', updated);
    addLog('审批通过', `预警${warningId}`, remark || '无审批意见');
  },

  rejectWarning: (warningId, remark) => {
    const { warnings, currentUser, addLog } = get();
    if (!currentUser) return;
    const updated = warnings.map(w => {
      if (w.id !== warningId) return w;
      const next: Partial<Warning> = { status: 'rejected' };
      if (currentUser.role === 'observer') next.observerRemark = `驳回：${remark}`;
      else if (currentUser.role === 'forecaster') next.forecasterRemark = `驳回：${remark}`;
      else if (currentUser.role === 'director') next.directorRemark = `驳回：${remark}`;
      return { ...w, ...next };
    });
    set({ warnings: updated });
    saveToStorage('warnings', updated);
    addLog('审批驳回', `预警${warningId}`, remark || '无驳回原因');
  },

  generateBriefing: () => {
    const { stations, weatherData, briefings } = get();
    const latestData = stations.map(s => weatherData.find(w => w.stationId === s.id)!).filter(Boolean);
    const warningCount = latestData.filter(d => d.windSpeed > 10.8 || d.visibility < 500).length;
    const summary = warningCount > 0
      ? `当前有${warningCount}个站点触发预警阈值。西部区域风力较大且能见度较低，其余区域气象条件平稳。`
      : '各观测站数据正常，全市气象条件平稳，无异常预警。';
    const briefing: Briefing = {
      id: `b-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      summary,
      stationData: latestData,
    };
    const newBriefings = [briefing, ...briefings];
    set({ briefings: newBriefings });
    saveToStorage('briefings', newBriefings);
    get().addLog('生成简报', `简报${briefing.id}`, '系统自动生成天气简报');
    return briefing;
  },

  generateDailyReport: (date) => {
    const { stations, weatherData, warnings, dailyReports } = get();
    const stationExtremes: Record<string, { maxTemp: number; minTemp: number; maxWind: number; minVisibility: number }> = {};
    stations.forEach(s => {
      const stationData = weatherData.filter(d => d.stationId === s.id);
      if (stationData.length > 0) {
        stationExtremes[s.id] = {
          maxTemp: Math.max(...stationData.map(d => d.temperature)),
          minTemp: Math.min(...stationData.map(d => d.temperature)),
          maxWind: Math.max(...stationData.map(d => d.windSpeed)),
          minVisibility: Math.min(...stationData.map(d => d.visibility)),
        };
      }
    });
    const warningCount = warnings.filter(w => w.createdAt.startsWith(date)).length;
    const report: DailyReport = {
      id: `dr-${date}`,
      date,
      stationExtremes,
      warningCount,
      accuracy: +(92 + Math.random() * 6).toFixed(1),
      createdAt: new Date().toISOString(),
    };
    const updated = [...dailyReports.filter(r => r.date !== date), report];
    set({ dailyReports: updated });
    saveToStorage('dailyReports', updated);
    get().addLog('生成日报', `日报${date}`, `统计${stations.length}个站点数据`);
    return report;
  },
}));
