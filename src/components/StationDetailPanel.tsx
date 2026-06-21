import { useMemo, useState } from 'react';
import { X, ThermometerSun, Droplets, Gauge, Wind, Eye, TrendingUp, TrendingDown } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { useAppStore } from '@/store/useAppStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

type MetricKey = 'temperature' | 'humidity' | 'pressure' | 'windSpeed' | 'visibility';

const metricConfig: Record<MetricKey, { label: string; unit: string; color: string; icon: typeof ThermometerSun }> = {
  temperature: { label: '温度', unit: '°C', color: '#ff6b6b', icon: ThermometerSun },
  humidity: { label: '湿度', unit: '%', color: '#4dabf7', icon: Droplets },
  pressure: { label: '气压', unit: 'hPa', color: '#51cf66', icon: Gauge },
  windSpeed: { label: '风速', unit: 'm/s', color: '#ffd43b', icon: Wind },
  visibility: { label: '能见度', unit: 'm', color: '#cc5de8', icon: Eye },
};

interface Props {
  stationId: string;
  onClose: () => void;
}

export default function StationDetailPanel({ stationId, onClose }: Props) {
  const stations = useAppStore(s => s.stations);
  const weatherData = useAppStore(s => s.weatherData);
  const addLog = useAppStore(s => s.addLog);
  const [metric, setMetric] = useState<MetricKey>('temperature');

  const station = stations.find(s => s.id === stationId);
  const dataList = useMemo(
    () => weatherData.filter(d => d.stationId === stationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-24),
    [weatherData, stationId],
  );
  const latest = dataList[dataList.length - 1];
  const previous = dataList[dataList.length - 2];

  const extremes = useMemo(() => {
    if (dataList.length === 0) return null;
    return {
      maxTemp: Math.max(...dataList.map(d => d.temperature)),
      minTemp: Math.min(...dataList.map(d => d.temperature)),
      maxWind: Math.max(...dataList.map(d => d.windSpeed)),
      minVisibility: Math.min(...dataList.map(d => d.visibility)),
      maxHumidity: Math.max(...dataList.map(d => d.humidity)),
      minHumidity: Math.min(...dataList.map(d => d.humidity)),
    };
  }, [dataList]);

  const chartData = useMemo(() => ({
    labels: dataList.map(d => {
      const t = new Date(d.timestamp);
      return `${t.getHours().toString().padStart(2, '0')}:00`;
    }),
    datasets: [{
      label: metricConfig[metric].label,
      data: dataList.map(d => d[metric]),
      borderColor: metricConfig[metric].color,
      backgroundColor: metricConfig[metric].color + '22',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointHoverRadius: 6,
      pointBackgroundColor: metricConfig[metric].color,
      pointBorderColor: '#0a1628',
      pointBorderWidth: 2,
      borderWidth: 2,
    }],
  }), [dataList, metric]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10,22,40,0.95)',
        borderColor: 'rgba(30,136,255,0.3)',
        borderWidth: 1,
        titleColor: '#e2e8f0',
        bodyColor: '#e2e8f0',
        padding: 10,
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
        grid: { color: 'rgba(30,136,255,0.08)' },
      },
      y: {
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(30,136,255,0.08)' },
      },
    },
  };

  if (!station || !latest) return null;

  const MetricIcon = metricConfig[metric].icon;

  const handleMetricClick = (m: MetricKey) => {
    setMetric(m);
    addLog('查看', station.name, `切换指标至${metricConfig[m].label}`);
  };

  return (
    <div className="h-full flex flex-col bg-space-dark/80 backdrop-blur-md border-l border-glass-border">
      <div className="flex items-center justify-between p-4 border-b border-glass-border">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg text-tech-cyan">{station.name}</h3>
            {station.status === 'warning' && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-alert-red/20 text-alert-red border border-alert-red/40">预警中</span>
            )}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">ID: {station.id}</div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-md hover:bg-glass text-gray-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {(['temperature', 'humidity', 'pressure', 'windSpeed', 'visibility'] as MetricKey[]).map(key => {
            const cfg = metricConfig[key];
            const Icon = cfg.icon;
            const value = latest[key];
            const prev = previous?.[key];
            const diff = prev !== undefined ? value - prev : 0;
            const isActive = metric === key;
            return (
              <button
                key={key}
                onClick={() => handleMetricClick(key)}
                className={`data-card text-left transition-all ${isActive ? 'ring-2 ring-tech-cyan/60' : ''}`}
              >
                <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                  <Icon size={14} style={{ color: cfg.color }} />
                  <span>{cfg.label}</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="font-display text-2xl" style={{ color: cfg.color }}>
                    {typeof value === 'number' ? value.toFixed(key === 'visibility' || key === 'humidity' ? 0 : 1) : value}
                  </span>
                  <span className="text-xs text-gray-500 mb-1">{cfg.unit}</span>
                  {diff !== 0 && (
                    <span className={`text-xs mb-1 flex items-center ${diff > 0 ? 'text-tech-green' : 'text-alert-red'}`}>
                      {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {Math.abs(diff).toFixed(1)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="data-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MetricIcon size={16} style={{ color: metricConfig[metric].color }} />
              <span className="text-sm font-medium">近24小时 {metricConfig[metric].label} 曲线</span>
            </div>
          </div>
          <div className="h-48">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="data-card">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <TrendingUp size={14} className="text-tech-cyan" />
            24小时历史极值
          </h4>
          {extremes && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最高温度</span>
                <span className="text-alert-red font-display">{extremes.maxTemp.toFixed(1)}°C</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最低温度</span>
                <span className="text-tech-blue font-display">{extremes.minTemp.toFixed(1)}°C</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最大风速</span>
                <span className="text-warn-orange font-display">{extremes.maxWind.toFixed(1)}m/s</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最低能见度</span>
                <span className="text-alert-red font-display">{extremes.minVisibility.toFixed(0)}m</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最大湿度</span>
                <span className="text-tech-cyan font-display">{extremes.maxHumidity.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-space-deep/50">
                <span className="text-gray-400">最小湿度</span>
                <span className="text-warn-orange font-display">{extremes.minHumidity.toFixed(0)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
