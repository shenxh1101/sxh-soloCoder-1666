import type { Station, WeatherData, User, Warning, Briefing, DailyReport, OperationLog } from '@/types';

export const mockStations: Station[] = [
  { id: 'st-001', name: '中心气象站', lat: 31.2304, lng: 121.4737, positionX: 0, positionZ: 0, status: 'normal' },
  { id: 'st-002', name: '东部观测站', lat: 31.2354, lng: 121.5237, positionX: 8, positionZ: -2, status: 'normal' },
  { id: 'st-003', name: '西部观测站', lat: 31.2254, lng: 121.4237, positionX: -8, positionZ: 2, status: 'warning' },
  { id: 'st-004', name: '南部观测站', lat: 31.1804, lng: 121.4737, positionX: 2, positionZ: 8, status: 'normal' },
  { id: 'st-005', name: '北部观测站', lat: 31.2804, lng: 121.4737, positionX: -2, positionZ: -8, status: 'normal' },
  { id: 'st-006', name: '雷达监测站', lat: 31.2304, lng: 121.5537, positionX: 12, positionZ: 0, status: 'normal' },
];

const now = Date.now();

function generateHourlyData(stationId: string, hours: number): WeatherData[] {
  const data: WeatherData[] = [];
  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now - i * 3600 * 1000).toISOString();
    const baseTemp = stationId === 'st-003' ? 22 : 20;
    const baseWind = stationId === 'st-003' ? 14 : 5;
    const baseVis = stationId === 'st-003' ? 300 : 3000;
    data.push({
      id: `wd-${stationId}-${i}`,
      stationId,
      temperature: +(baseTemp + Math.sin(i / 4) * 4 + Math.random() * 2).toFixed(1),
      humidity: +(60 + Math.sin(i / 6) * 20 + Math.random() * 10).toFixed(0),
      pressure: +(1013 + Math.sin(i / 8) * 10 + Math.random() * 5).toFixed(1),
      windSpeed: +(baseWind + Math.sin(i / 3) * 3 + Math.random() * 2).toFixed(1),
      windDirection: +((i * 15 + Math.random() * 30) % 360).toFixed(0),
      visibility: +Math.max(100, baseVis + Math.sin(i / 5) * 500 + Math.random() * 300).toFixed(0),
      timestamp,
    });
  }
  return data;
}

export const mockWeatherData: WeatherData[] = mockStations.flatMap(s => generateHourlyData(s.id, 24));

export const mockUsers: User[] = [
  { id: 'u-001', name: '张明', role: 'observer', avatar: '👨‍💼', lastLogin: new Date(now - 3600000).toISOString() },
  { id: 'u-002', name: '李华', role: 'forecaster', avatar: '👩‍🔬', lastLogin: new Date(now - 7200000).toISOString() },
  { id: 'u-003', name: '王局长', role: 'director', avatar: '👨‍✈️', lastLogin: new Date(now - 1800000).toISOString() },
];

export const mockWarnings: Warning[] = [
  {
    id: 'w-001',
    stationId: 'st-003',
    type: 'wind',
    level: '橙色预警',
    description: '西部观测站监测到阵风风速达14.2m/s，已超过六级阈值，可能对高空作业和户外活动造成影响。',
    status: 'pending',
    currentApprover: 'observer',
    createdAt: new Date(now - 1800000).toISOString(),
  },
  {
    id: 'w-002',
    stationId: 'st-003',
    type: 'fog',
    level: '红色预警',
    description: '西部观测站能见度持续低于300米，已触发红色预警标准，建议对主要交通干道实施管控。',
    status: 'reviewing',
    currentApprover: 'forecaster',
    observerRemark: '数据已核实，能见度确实持续偏低，建议发布。',
    createdAt: new Date(now - 3600000).toISOString(),
  },
  {
    id: 'w-003',
    stationId: 'st-001',
    type: 'wind',
    level: '蓝色预警',
    description: '中心区域风力逐渐增大，阵风可达6级。',
    status: 'published',
    currentApprover: 'director',
    observerRemark: '属实',
    forecasterRemark: '数据趋势支持该判断',
    directorRemark: '同意发布',
    createdAt: new Date(now - 86400000).toISOString(),
    publishedAt: new Date(now - 82800000).toISOString(),
  },
];

export const mockBriefings: Briefing[] = [
  {
    id: 'b-001',
    generatedAt: new Date(now - 900000).toISOString(),
    summary: '全市整体天气平稳，西部区域出现大风低能见度天气，已触发预警。预计未来3小时西部区域风力维持在10-14m/s，能见度缓慢回升至500米以上。其余区域天气正常。',
    stationData: mockStations.map(s => mockWeatherData.find(d => d.stationId === s.id)!).filter(Boolean),
  },
  {
    id: 'b-002',
    generatedAt: new Date(now - 1800000).toISOString(),
    summary: '各观测站数据正常，全市温度20-24℃，湿度55-75%，能见度良好。',
    stationData: [],
  },
];

function generateDailyReport(date: string): DailyReport {
  const stationExtremes: Record<string, { maxTemp: number; minTemp: number; maxWind: number; minVisibility: number }> = {};
  mockStations.forEach(s => {
    stationExtremes[s.id] = {
      maxTemp: +(25 + Math.random() * 5).toFixed(1),
      minTemp: +(15 + Math.random() * 5).toFixed(1),
      maxWind: +(8 + Math.random() * 8).toFixed(1),
      minVisibility: +(800 + Math.random() * 3000).toFixed(0),
    };
  });
  return {
    id: `dr-${date}`,
    date,
    stationExtremes,
    warningCount: Math.floor(Math.random() * 5),
    accuracy: +(92 + Math.random() * 6).toFixed(1),
    createdAt: new Date(now).toISOString(),
  };
}

const today = new Date().toISOString().slice(0, 10);
const yesterday = new Date(now - 86400000).toISOString().slice(0, 10);
const dayBefore = new Date(now - 86400000 * 2).toISOString().slice(0, 10);

export const mockDailyReports: DailyReport[] = [
  generateDailyReport(today),
  generateDailyReport(yesterday),
  generateDailyReport(dayBefore),
];

export const mockOperationLogs: OperationLog[] = [
  { id: 'ol-001', userId: 'u-001', userName: '张明', userRole: 'observer', action: '登录', target: '系统', detail: '人脸识别登录成功', timestamp: new Date(now - 3600000).toISOString() },
  { id: 'ol-002', userId: 'u-001', userName: '张明', userRole: 'observer', action: '查看', target: '西部观测站', detail: '查看实时气象数据', timestamp: new Date(now - 3000000).toISOString() },
  { id: 'ol-003', userId: 'u-002', userName: '李华', userRole: 'forecaster', action: '登录', target: '系统', detail: '人脸识别登录成功', timestamp: new Date(now - 7200000).toISOString() },
  { id: 'ol-004', userId: 'u-002', userName: '李华', userRole: 'forecaster', action: '复核', target: '预警w-002', detail: '提交复核意见，建议发布', timestamp: new Date(now - 2400000).toISOString() },
  { id: 'ol-005', userId: 'u-003', userName: '王局长', userRole: 'director', action: '登录', target: '系统', detail: '人脸识别登录成功', timestamp: new Date(now - 1800000).toISOString() },
  { id: 'ol-006', userId: 'u-003', userName: '王局长', userRole: 'director', action: '终审', target: '预警w-003', detail: '终审通过，预警已发布', timestamp: new Date(now - 82800000).toISOString() },
];
