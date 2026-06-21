import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ThermometerSun, Wind, Eye, Droplets, AlertTriangle, Clock, CloudRain, CloudSun } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import CityModel from '@/components/CityModel';
import WeatherStation from '@/components/WeatherStation';
import CloudLayer from '@/components/CloudLayer';
import RainArea from '@/components/RainArea';
import RadarStation from '@/components/RadarStation';
import StationDetailPanel from '@/components/StationDetailPanel';

export default function DashboardPage() {
  const stations = useAppStore(s => s.stations);
  const weatherData = useAppStore(s => s.weatherData);
  const warnings = useAppStore(s => s.warnings);
  const selectedStationId = useAppStore(s => s.selectedStationId);
  const setSelectedStation = useAppStore(s => s.setSelectedStation);
  const addLog = useAppStore(s => s.addLog);

  const activeWarnings = warnings.filter(w => w.status !== 'published' && w.status !== 'rejected').length;

  const latestByStation = stations.map(s => {
    const list = weatherData.filter(d => d.stationId === s.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return { station: s, latest: list[0] };
  });

  const handleStationClick = (id: string) => {
    setSelectedStation(id);
    const s = stations.find(st => st.id === id);
    if (s) addLog('查看', s.name, '打开观测站详情面板');
  };

  return (
    <div className="h-screen w-full flex bg-space-deep overflow-hidden">
      <div className="flex-1 relative flex flex-col min-w-0">
        <div className="absolute top-0 left-0 right-0 z-10 p-4 flex items-start justify-between pointer-events-none">
          <div className="glass-panel p-4 pointer-events-auto">
            <div className="flex items-center gap-2 mb-2">
              <CloudSun size={18} className="text-tech-cyan" />
              <h2 className="font-display text-sm text-tech-cyan tracking-wider">SMART CITY WEATHER</h2>
            </div>
            <div className="text-xs text-gray-400">
              <Clock size={12} className="inline mr-1" />
              {new Date().toLocaleString('zh-CN')}
            </div>
          </div>

          <div className="flex gap-3 pointer-events-auto">
            <div className="glass-panel px-4 py-3 flex items-center gap-3 min-w-[130px]">
              <ThermometerSun size={18} className="text-alert-red" />
              <div>
                <div className="text-xs text-gray-400">平均温度</div>
                <div className="font-display text-lg text-white">
                  {(latestByStation.reduce((s, x) => s + (x.latest?.temperature || 0), 0) / (latestByStation.length || 1)).toFixed(1)}°C
                </div>
              </div>
            </div>
            <div className="glass-panel px-4 py-3 flex items-center gap-3 min-w-[130px]">
              <Wind size={18} className="text-warn-orange" />
              <div>
                <div className="text-xs text-gray-400">平均风速</div>
                <div className="font-display text-lg text-white">
                  {(latestByStation.reduce((s, x) => s + (x.latest?.windSpeed || 0), 0) / (latestByStation.length || 1)).toFixed(1)}m/s
                </div>
              </div>
            </div>
            <div className="glass-panel px-4 py-3 flex items-center gap-3 min-w-[130px]">
              <Droplets size={18} className="text-tech-blue" />
              <div>
                <div className="text-xs text-gray-400">平均湿度</div>
                <div className="font-display text-lg text-white">
                  {(latestByStation.reduce((s, x) => s + (x.latest?.humidity || 0), 0) / (latestByStation.length || 1)).toFixed(0)}%
                </div>
              </div>
            </div>
            {activeWarnings > 0 && (
              <div className="glass-panel px-4 py-3 flex items-center gap-3 pulse-warning border-alert-red/50">
                <AlertTriangle size={18} className="text-alert-red" />
                <div>
                  <div className="text-xs text-gray-400">待处理预警</div>
                  <div className="font-display text-lg text-alert-red">{activeWarnings}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 p-4 pointer-events-none">
          <div className="glass-panel p-3 pointer-events-auto max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm">
                <CloudRain size={16} className="text-tech-cyan" />
                <span className="text-white">未来3小时预报</span>
              </div>
              <div className="text-xs text-gray-400">更新于 刚刚</div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              {[0, 1, 2].map(i => {
                const time = new Date(Date.now() + i * 3600 * 1000);
                const temp = 20 + Math.sin(i / 2) * 2;
                const wind = 5 + i * 1.5;
                const vis = 2500 - i * 200;
                return (
                  <div key={i} className="p-2 rounded bg-space-deep/50 border border-glass-border">
                    <div className="text-gray-400 mb-1">
                      {time.getHours().toString().padStart(2, '0')}:00
                    </div>
                    <div className="flex justify-between">
                      <span className="text-tech-cyan">{temp.toFixed(1)}°C</span>
                      <span className="text-warn-orange">{wind.toFixed(1)}m/s</span>
                    </div>
                    <div className="text-gray-400 mt-0.5">能见度 {vis.toFixed(0)}m</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex-1 relative">
          <Canvas camera={{ position: [18, 18, 18], fov: 50 }} shadows>
            <color attach="background" args={['#0a1628']} />
            <fog attach="fog" args={['#0a1628', 25, 60]} />
            <ambientLight intensity={0.4} />
            <directionalLight position={[10, 20, 10]} intensity={0.7} color="#a0c4ff" castShadow />
            <pointLight position={[0, 10, 0]} intensity={0.5} color="#ffd27a" />

            <Suspense fallback={null}>
              <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />
              <CityModel />
              {stations.map(s => (
                <WeatherStation
                  key={s.id}
                  id={s.id}
                  position={[s.positionX, 0, s.positionZ]}
                  name={s.name}
                  isSelected={selectedStationId === s.id}
                  onClick={() => handleStationClick(s.id)}
                />
              ))}
              <RadarStation position={[12, 0, 0]} />
              <CloudLayer count={6} />
              <RainArea />
              <OrbitControls
                enablePan
                enableZoom
                enableRotate
                minDistance={8}
                maxDistance={40}
                maxPolarAngle={Math.PI / 2.1}
              />
            </Suspense>
          </Canvas>

          <div className="absolute bottom-24 left-4 glass-panel p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-tech-blue shadow-[0_0_8px_#1e88ff]" />
              <span className="text-gray-300">正常观测站</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-alert-red shadow-[0_0_8px_#ff4757] animate-pulse" />
              <span className="text-gray-300">预警观测站</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye size={14} className="text-tech-cyan" />
              <span className="text-gray-300">点击站点查看详情</span>
            </div>
          </div>
        </div>
      </div>

      {selectedStationId && (
        <div className="w-[380px] flex-shrink-0">
          <StationDetailPanel
            stationId={selectedStationId}
            onClose={() => {
              setSelectedStation(null);
              addLog('关闭', '详情面板', '');
            }}
          />
        </div>
      )}
    </div>
  );
}
