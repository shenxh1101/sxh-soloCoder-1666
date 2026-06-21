import { ScrollText, Clock, User, Shield, Crown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

const roleConfig: Record<UserRole, { label: string; icon: typeof User; color: string }> = {
  observer: { label: '观测员', icon: User, color: 'text-tech-blue' },
  forecaster: { label: '预报员', icon: Shield, color: 'text-tech-cyan' },
  director: { label: '局长', icon: Crown, color: 'text-warn-orange' },
};

export default function LogsPage() {
  const logs = useAppStore(s => s.operationLogs);
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (roleFilter !== 'all' && l.userRole !== roleFilter) return false;
      if (keyword) {
        const kw = keyword.toLowerCase();
        return (
          l.userName.toLowerCase().includes(kw) ||
          l.action.toLowerCase().includes(kw) ||
          l.target.toLowerCase().includes(kw) ||
          l.detail.toLowerCase().includes(kw)
        );
      }
      return true;
    });
  }, [logs, keyword, roleFilter]);

  return (
    <div className="h-screen flex flex-col p-6 bg-space-deep overflow-hidden">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <ScrollText size={22} className="text-tech-blue" />
          <h1 className="font-display text-2xl text-white tracking-wider">操作日志</h1>
        </div>
        <p className="text-sm text-gray-400">所有用户操作全记录，支持按角色和关键词筛选</p>
      </div>

      <div className="glass-panel p-4 mb-4 flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="搜索用户、动作、目标或详情..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'observer', 'forecaster', 'director'] as const).map(r => {
            const label = r === 'all' ? '全部' : roleConfig[r].label;
            return (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  roleFilter === r
                    ? 'bg-tech-blue text-white'
                    : 'bg-glass text-gray-300 hover:bg-space-mid'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="text-xs text-gray-500 ml-auto">
          共 {filtered.length} 条记录
        </div>
      </div>

      <div className="flex-1 glass-panel overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-glass-border text-xs text-gray-400 font-medium">
          <div className="col-span-2">时间</div>
          <div className="col-span-2">用户</div>
          <div className="col-span-1">角色</div>
          <div className="col-span-1">动作</div>
          <div className="col-span-2">目标</div>
          <div className="col-span-4">详情</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="h-full flex items-center justify-center text-gray-500 text-sm py-20">
              暂无匹配的日志记录
            </div>
          )}
          {filtered.map(log => {
            const rc = roleConfig[log.userRole];
            const RoleIcon = rc.icon;
            return (
              <div key={log.id} className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-glass-border/50 hover:bg-glass/30 text-sm items-center transition-colors">
                <div className="col-span-2 flex items-center gap-1.5 text-gray-400 text-xs">
                  <Clock size={12} />
                  {new Date(log.timestamp).toLocaleString('zh-CN')}
                </div>
                <div className="col-span-2 text-white font-medium">{log.userName}</div>
                <div className="col-span-1">
                  <span className={`inline-flex items-center gap-1 text-xs ${rc.color}`}>
                    <RoleIcon size={12} />
                    {rc.label}
                  </span>
                </div>
                <div className="col-span-1">
                  <span className="px-2 py-0.5 rounded bg-tech-blue/15 text-tech-blue text-xs border border-tech-blue/30">
                    {log.action}
                  </span>
                </div>
                <div className="col-span-2 text-tech-cyan">{log.target}</div>
                <div className="col-span-4 text-gray-300 text-xs truncate" title={log.detail}>
                  {log.detail || '-'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
