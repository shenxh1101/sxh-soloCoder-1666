import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import {
  Globe, AlertTriangle, FileText, Download, ScrollText, LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

interface NavItem {
  path: string;
  label: string;
  icon: typeof Globe;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { path: '/dashboard', label: '3D监测', icon: LayoutDashboard, roles: ['observer', 'forecaster', 'director'] },
  { path: '/warning', label: '预警中心', icon: AlertTriangle, roles: ['observer', 'forecaster', 'director'] },
  { path: '/briefing', label: '天气简报', icon: FileText, roles: ['forecaster', 'director'] },
  { path: '/export', label: '日报导出', icon: Download, roles: ['observer', 'forecaster', 'director'] },
  { path: '/logs', label: '操作日志', icon: ScrollText, roles: ['director'] },
];

const roleLabels: Record<UserRole, string> = {
  observer: '观测员',
  forecaster: '预报员',
  director: '局长',
};

export default function AppLayout() {
  const navigate = useNavigate();
  const currentUser = useAppStore(s => s.currentUser);
  const warnings = useAppStore(s => s.warnings);
  const logout = useAppStore(s => s.logout);
  const updateWeatherData = useAppStore(s => s.updateWeatherData);
  const generateBriefing = useAppStore(s => s.generateBriefing);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login', { replace: true });
      return;
    }
    updateWeatherData();
    const dataTimer = window.setInterval(updateWeatherData, 30000);
    const briefingTimer = window.setInterval(generateBriefing, 15 * 60 * 1000);
    return () => {
      clearInterval(dataTimer);
      clearInterval(briefingTimer);
    };
  }, [currentUser, navigate, updateWeatherData, generateBriefing]);

  if (!currentUser) return null;

  const pendingCount = warnings.filter(w => {
    if (w.status === 'published' || w.status === 'rejected') return false;
    return w.currentApprover === currentUser.role;
  }).length;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-space-deep">
      <aside className="w-60 border-r border-glass-border bg-space-dark/50 backdrop-blur flex flex-col">
        <div className="p-5 border-b border-glass-border">
          <div className="font-display text-xl font-bold text-tech-cyan text-glow-cyan tracking-wider">
            WEATHER·3D
          </div>
          <div className="text-xs text-gray-400 mt-1">智慧城市气象监测</div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.filter(item => item.roles.includes(currentUser.role)).map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 px-4 py-2.5 rounded-md text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-tech-blue/15 text-tech-cyan shadow-glow-blue/30'
                      : 'text-gray-300 hover:bg-glass hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.path === '/warning' && pendingCount > 0 && (
                  <span className="absolute right-3 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full bg-alert-red text-white pulse-warning">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-glass-border space-y-3">
          <div className="glass-panel p-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentUser.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{currentUser.name}</div>
                <div className="text-xs text-tech-cyan">{roleLabels[currentUser.role]}</div>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm text-gray-300 hover:bg-alert-red/10 hover:text-alert-red transition-colors"
          >
            <LogOut size={16} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
