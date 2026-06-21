import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Eye, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

const roles: { role: UserRole; label: string; desc: string; icon: typeof User }[] = [
  { role: 'observer', label: '观测员', desc: '实时数据监控 · 审核工单', icon: Eye },
  { role: 'forecaster', label: '预报员', desc: '复核工单 · 发布预警', icon: Shield },
  { role: 'director', label: '局长', desc: '终审预警 · 全局管理', icon: CheckCircle },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAppStore(s => s.login);
  const [selectedRole, setSelectedRole] = useState<UserRole>('observer');
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let timer: number;
    if (scanning) {
      setScanProgress(0);
      const start = Date.now();
      timer = window.setInterval(() => {
        const elapsed = Date.now() - start;
        const pct = Math.min(100, (elapsed / 2500) * 100);
        setScanProgress(pct);
        if (pct >= 100) {
          clearInterval(timer);
          handleLogin();
        }
      }, 50);
    }
    return () => clearInterval(timer);
  }, [scanning]);

  const handleLogin = async () => {
    try {
      const ok = await login(selectedRole);
      if (ok) {
        setScanning(false);
        navigate('/dashboard');
      } else {
        setError('人脸识别失败，请重试');
        setScanning(false);
      }
    } catch {
      setError('系统错误，请稍后重试');
      setScanning(false);
    }
  };

  const startScan = () => {
    setError('');
    setScanning(true);
  };

  return (
    <div className="min-h-screen w-full grid-bg flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-tech-blue/10 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-tech-cyan/10 blur-3xl animate-pulse-slow" />
      </div>

      <div className="glass-panel w-full max-w-5xl grid md:grid-cols-2 gap-0 overflow-hidden relative z-10">
        <div className="p-10 bg-gradient-to-br from-space-dark to-space-deep flex flex-col justify-center border-r border-glass-border">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-tech-cyan text-glow-cyan tracking-wider">
              WEATHER · 3D
            </h1>
            <h2 className="mt-2 text-xl text-white/90">智慧城市气象监测平台</h2>
            <p className="mt-2 text-sm text-gray-400">三维可视化 · 智能预警 · 多级审批</p>
          </div>

          <div className="space-y-3">
            {roles.map(r => {
              const Icon = r.icon;
              const active = selectedRole === r.role;
              return (
                <button
                  key={r.role}
                  onClick={() => !scanning && setSelectedRole(r.role)}
                  disabled={scanning}
                  className={`w-full p-4 rounded-lg border transition-all duration-200 text-left flex items-center gap-4 ${
                    active
                      ? 'border-tech-cyan bg-tech-cyan/10 shadow-glow-cyan'
                      : 'border-glass-border hover:border-tech-blue/50 hover:bg-glass'
                  } disabled:opacity-60`}
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    active ? 'bg-tech-cyan/20 text-tech-cyan' : 'bg-glass text-gray-400'
                  }`}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <div className={`font-medium ${active ? 'text-tech-cyan' : 'text-white'}`}>{r.label}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{r.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-10 flex flex-col items-center justify-center bg-space-deep/50">
          <div className="relative w-48 h-48 mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-tech-blue/40 animate-spin-slow" />
            <div className="absolute inset-3 rounded-full border border-tech-cyan/30" />
            <div className="absolute inset-6 rounded-full bg-gradient-to-br from-tech-blue/20 to-tech-cyan/20 flex items-center justify-center overflow-hidden">
              <span className="text-6xl">
                {selectedRole === 'observer' && '👨‍💼'}
                {selectedRole === 'forecaster' && '👩‍🔬'}
                {selectedRole === 'director' && '👨‍✈️'}
              </span>
              {scanning && (
                <div className="absolute inset-0 bg-tech-cyan/5">
                  <div
                    className="absolute left-0 right-0 h-0.5 bg-tech-cyan shadow-glow-cyan animate-scan"
                    style={{ animationDuration: '2s' }}
                  />
                </div>
              )}
            </div>
            {scanning && (
              <svg className="absolute inset-0 -rotate-90 w-full h-full">
                <circle
                  cx="96"
                  cy="96"
                  r="94"
                  fill="none"
                  stroke="rgba(30,136,255,0.2)"
                  strokeWidth="2"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="94"
                  fill="none"
                  stroke="#00d9ff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 94}
                  strokeDashoffset={2 * Math.PI * 94 * (1 - scanProgress / 100)}
                  style={{ filter: 'drop-shadow(0 0 6px #00d9ff)' }}
                />
              </svg>
            )}
          </div>

          <div className="text-center mb-2">
            <div className="text-sm text-gray-400">当前身份</div>
            <div className="font-display text-lg text-white mt-1">
              {roles.find(r => r.role === selectedRole)?.label}
            </div>
          </div>

          {error && (
            <div className="w-full max-w-xs mb-4 p-3 rounded-md bg-alert-red/10 border border-alert-red/30 flex items-center gap-2 text-alert-red text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={startScan}
            disabled={scanning}
            className="w-full max-w-xs btn-primary py-3 font-display tracking-wider"
          >
            {scanning ? '人脸识别中...' : '开始人脸识别'}
          </button>

          <p className="mt-6 text-xs text-gray-500 text-center max-w-xs">
            本系统所有操作均记录在案，请确保为本人操作
          </p>
        </div>
      </div>
    </div>
  );
}
