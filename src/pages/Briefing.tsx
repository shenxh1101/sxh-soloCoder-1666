import { FileText, Clock, ThermometerSun, Wind, Eye, Droplets, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function BriefingPage() {
  const briefings = useAppStore(s => s.briefings);
  const stations = useAppStore(s => s.stations);
  const generateBriefing = useAppStore(s => s.generateBriefing);
  const addLog = useAppStore(s => s.addLog);

  const handleGenerate = () => {
    generateBriefing();
    addLog('手动生成', '天气简报', '用户手动触发生成天气简报');
  };

  return (
    <div className="h-screen flex flex-col p-6 bg-space-deep overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText size={22} className="text-tech-cyan" />
            <h1 className="font-display text-2xl text-white tracking-wider">天气简报</h1>
          </div>
          <p className="text-sm text-gray-400">系统每15分钟自动汇总生成天气简报，可追溯历史简报</p>
        </div>
        <button onClick={handleGenerate} className="btn-primary flex items-center gap-2">
          <RefreshCw size={16} />
          立即生成简报
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {briefings.length === 0 && (
          <div className="glass-panel p-12 text-center text-gray-500">
            <FileText size={48} className="mx-auto mb-3 opacity-30" />
            <p>暂无简报数据</p>
          </div>
        )}
        {briefings.map(b => (
          <div key={b.id} className="glass-panel p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-tech-cyan" />
                <span className="text-white font-medium">
                  {new Date(b.generatedAt).toLocaleString('zh-CN')}
                </span>
                <span className="px-2 py-0.5 text-xs rounded bg-tech-blue/20 text-tech-blue border border-tech-blue/30">
                  自动生成
                </span>
              </div>
              <span className="text-xs text-gray-500">ID: {b.id}</span>
            </div>

            <div className="p-4 rounded-lg bg-space-deep/60 border border-glass-border mb-4">
              <p className="text-sm text-gray-200 leading-relaxed">{b.summary}</p>
            </div>

            {b.stationData && b.stationData.length > 0 && (
              <div>
                <div className="text-sm text-gray-300 mb-2">各站数据摘要</div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {b.stationData.map(d => {
                    const station = stations.find(s => s.id === d.stationId);
                    return (
                      <div key={d.id} className="p-3 rounded bg-space-dark/50 border border-glass-border">
                        <div className="text-sm text-tech-cyan mb-2">{station?.name || d.stationId}</div>
                        <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                          <div className="flex items-center gap-1 text-gray-400">
                            <ThermometerSun size={12} className="text-alert-red" />
                            <span>温度</span>
                          </div>
                          <div className="text-right text-white">{d.temperature.toFixed(1)}°C</div>
                          <div className="flex items-center gap-1 text-gray-400">
                            <Droplets size={12} className="text-tech-blue" />
                            <span>湿度</span>
                          </div>
                          <div className="text-right text-white">{d.humidity.toFixed(0)}%</div>
                          <div className="flex items-center gap-1 text-gray-400">
                            <Wind size={12} className="text-warn-orange" />
                            <span>风速</span>
                          </div>
                          <div className={`text-right ${d.windSpeed > 10.8 ? 'text-alert-red' : 'text-white'}`}>{d.windSpeed.toFixed(1)}m/s</div>
                          <div className="flex items-center gap-1 text-gray-400">
                            <Eye size={12} className="text-tech-cyan" />
                            <span>能见度</span>
                          </div>
                          <div className={`text-right ${d.visibility < 500 ? 'text-alert-red' : 'text-white'}`}>{d.visibility.toFixed(0)}m</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
