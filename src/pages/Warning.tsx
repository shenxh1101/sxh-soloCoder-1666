import { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Clock, User, Shield, Crown, Send, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { Warning, WarningStatus, UserRole } from '@/types';

const statusConfig: Record<WarningStatus, { label: string; color: string; bg: string; icon: typeof Clock }> = {
  pending: { label: '待观测员审核', color: 'text-warn-orange', bg: 'bg-warn-orange/10 border-warn-orange/30', icon: Clock },
  reviewing: { label: '待预报员复核', color: 'text-tech-blue', bg: 'bg-tech-blue/10 border-tech-blue/30', icon: User },
  finalizing: { label: '待局长终审', color: 'text-tech-cyan', bg: 'bg-tech-cyan/10 border-tech-cyan/30', icon: Shield },
  approved: { label: '审批通过', color: 'text-tech-green', bg: 'bg-tech-green/10 border-tech-green/30', icon: CheckCircle },
  rejected: { label: '已驳回', color: 'text-alert-red', bg: 'bg-alert-red/10 border-alert-red/30', icon: XCircle },
  published: { label: '已发布', color: 'text-tech-green', bg: 'bg-tech-green/10 border-tech-green/30', icon: CheckCircle },
};

const roleLabel: Record<UserRole, string> = {
  observer: '观测员',
  forecaster: '预报员',
  director: '局长',
};

export default function WarningPage() {
  const warnings = useAppStore(s => s.warnings);
  const stations = useAppStore(s => s.stations);
  const currentUser = useAppStore(s => s.currentUser);
  const approveWarning = useAppStore(s => s.approveWarning);
  const rejectWarning = useAppStore(s => s.rejectWarning);
  const addLog = useAppStore(s => s.addLog);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [remark, setRemark] = useState('');
  const [filter, setFilter] = useState<WarningStatus | 'all' | 'mine'>('mine');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (filter === 'all') return warnings;
    if (filter === 'mine' && currentUser) {
      return warnings.filter(w =>
        w.status !== 'published' && w.status !== 'rejected' && w.currentApprover === currentUser.role
      );
    }
    return warnings.filter(w => w.status === filter);
  }, [warnings, filter, currentUser]);

  const selected = warnings.find(w => w.id === selectedId) || null;
  const canApprove = selected && currentUser && selected.currentApprover === currentUser.role
    && selected.status !== 'published' && selected.status !== 'rejected';

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!remark.trim()) {
      e.remark = '审批意见不能为空';
    } else if (remark.trim().length < 2) {
      e.remark = '审批意见至少2个字符';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleApprove = () => {
    if (!selected || !validate()) return;
    approveWarning(selected.id, remark.trim());
    addLog('审批通过', `预警${selected.id}`, remark);
    setRemark('');
    setErrors({});
  };

  const handleReject = () => {
    if (!selected || !validate()) return;
    rejectWarning(selected.id, remark.trim());
    addLog('审批驳回', `预警${selected.id}`, remark);
    setRemark('');
    setErrors({});
  };

  const filterTabs: { key: WarningStatus | 'all' | 'mine'; label: string }[] = [
    { key: 'mine', label: '我的待办' },
    { key: 'pending', label: '待审核' },
    { key: 'reviewing', label: '复核中' },
    { key: 'finalizing', label: '终审中' },
    { key: 'published', label: '已发布' },
    { key: 'rejected', label: '已驳回' },
    { key: 'all', label: '全部' },
  ];

  return (
    <div className="h-screen flex flex-col p-6 bg-space-deep overflow-hidden">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle size={22} className="text-alert-red" />
          <h1 className="font-display text-2xl text-white tracking-wider">预警中心</h1>
        </div>
        <p className="text-sm text-gray-400">三级审批预警工单，观测员审核 → 预报员复核 → 局长终审</p>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {filterTabs.map(t => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-3 py-1.5 rounded-md text-sm transition-all ${
              filter === t.key
                ? 'bg-tech-blue text-white shadow-glow-blue'
                : 'bg-glass text-gray-300 hover:bg-space-mid'
            }`}
          >
            {t.label}
            {t.key !== 'all' && (
              <span className="ml-1.5 text-xs opacity-70">
                ({filter === 'all' ? warnings.length : filtered.length})
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        <div className="w-1/2 flex flex-col glass-panel overflow-hidden">
          <div className="p-3 border-b border-glass-border text-sm text-gray-300 font-medium">
            预警工单列表
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {filtered.length === 0 && (
              <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                暂无预警工单
              </div>
            )}
            {filtered.map((w: Warning) => {
              const station = stations.find(s => s.id === w.stationId);
              const cfg = statusConfig[w.status];
              const StatusIcon = cfg.icon;
              const active = selectedId === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => setSelectedId(w.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    active ? 'border-tech-cyan/60 bg-tech-cyan/5' : 'border-glass-border bg-space-deep/50 hover:bg-space-mid/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-1 h-full min-h-[60px] rounded ${w.type === 'wind' ? 'bg-warn-orange' : 'bg-tech-blue'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-white">{station?.name || w.stationId}</span>
                          <span className={`px-1.5 py-0.5 text-xs rounded border ${cfg.bg} ${cfg.color}`}>
                            <StatusIcon size={10} className="inline mr-1" />
                            {cfg.label}
                          </span>
                          <span className={`px-1.5 py-0.5 text-xs rounded ${
                            w.level.includes('红色') ? 'bg-alert-red/20 text-alert-red border border-alert-red/30' :
                            w.level.includes('橙色') ? 'bg-warn-orange/20 text-warn-orange border border-warn-orange/30' :
                            'bg-tech-blue/20 text-tech-blue border border-tech-blue/30'
                          }`}>
                            {w.level}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{w.description}</p>
                      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                        <span>ID: {w.id}</span>
                        <span>创建于 {new Date(w.createdAt).toLocaleString('zh-CN')}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-1/2 glass-panel flex flex-col overflow-hidden">
          <div className="p-3 border-b border-glass-border text-sm text-gray-300 font-medium">
            工单详情
          </div>
          {selected ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {(() => {
                const station = stations.find(s => s.id === selected.stationId);
                const cfg = statusConfig[selected.status];
                const StatusIcon = cfg.icon;
                return (
                  <>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg text-white font-medium">{station?.name}</h3>
                        <span className={`px-2 py-0.5 text-xs rounded border ${cfg.bg} ${cfg.color}`}>
                          <StatusIcon size={10} className="inline mr-1" />{cfg.label}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">工单 ID: {selected.id}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded bg-space-deep/50 border border-glass-border">
                        <div className="text-xs text-gray-400">预警类型</div>
                        <div className="text-sm text-white mt-1">{selected.type === 'wind' ? '大风预警' : '低能见度预警'}</div>
                      </div>
                      <div className="p-3 rounded bg-space-deep/50 border border-glass-border">
                        <div className="text-xs text-gray-400">预警级别</div>
                        <div className={`text-sm mt-1 ${
                          selected.level.includes('红色') ? 'text-alert-red' :
                          selected.level.includes('橙色') ? 'text-warn-orange' : 'text-tech-blue'
                        }`}>{selected.level}</div>
                      </div>
                    </div>

                    <div className="p-3 rounded bg-space-deep/50 border border-glass-border">
                      <div className="text-xs text-gray-400 mb-1">预警描述</div>
                      <p className="text-sm text-gray-200 leading-relaxed">{selected.description}</p>
                    </div>

                    <div>
                      <div className="text-sm text-white mb-2 flex items-center gap-2">
                        <Shield size={14} className="text-tech-cyan" />
                        审批流程
                      </div>
                      <div className="space-y-2">
                        {(['observer', 'forecaster', 'director'] as UserRole[]).map((role, idx) => {
                          const remarkField = role === 'observer' ? 'observerRemark' : role === 'forecaster' ? 'forecasterRemark' : 'directorRemark';
                          const r = (selected as any)[remarkField];
                          const steps = ['pending', 'reviewing', 'finalizing', 'published', 'approved'];
                          const curIdx = ['pending', 'reviewing', 'finalizing'].indexOf(selected.status);
                          const done = curIdx > idx || selected.status === 'published' || selected.status === 'approved';
                          const current = curIdx === idx;
                          const RoleIcon = role === 'observer' ? User : role === 'forecaster' ? Shield : Crown;
                          return (
                            <div key={role} className="flex gap-3">
                              <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                                  done ? 'bg-tech-green/20 border-tech-green text-tech-green' :
                                  current ? 'bg-tech-blue/20 border-tech-blue text-tech-blue animate-pulse' :
                                  'bg-space-dark border-glass-border text-gray-500'
                                }`}>
                                  {done ? <CheckCircle size={14} /> : <RoleIcon size={14} />}
                                </div>
                                {idx < 2 && <div className={`w-px flex-1 my-1 ${done ? 'bg-tech-green/50' : 'bg-glass-border'}`} />}
                              </div>
                              <div className="flex-1 pb-3">
                                <div className="text-sm text-white">{roleLabel[role]}{idx === 0 ? '审核' : idx === 1 ? '复核' : '终审'}</div>
                                {r ? (
                                  <div className="text-xs text-gray-400 mt-1 p-2 rounded bg-space-deep/70 border border-glass-border">
                                    {r}
                                  </div>
                                ) : current ? (
                                  <div className="text-xs text-tech-cyan mt-1">等待当前用户处理...</div>
                                ) : (
                                  <div className="text-xs text-gray-500 mt-1">尚未处理</div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        {selected.status === 'rejected' && (
                          <div className="p-3 rounded bg-alert-red/10 border border-alert-red/30">
                            <div className="text-xs text-alert-red flex items-center gap-1">
                              <XCircle size={14} />
                              该预警已被驳回
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {canApprove && (
                      <div className="pt-3 border-t border-glass-border space-y-3">
                        <div>
                          <label className="block text-sm text-gray-300 mb-1.5">审批意见 <span className="text-alert-red">*</span></label>
                          <textarea
                            value={remark}
                            onChange={e => { setRemark(e.target.value); if (errors.remark) setErrors(p => ({ ...p, remark: '' })); }}
                            rows={3}
                            placeholder="请输入审批意见..."
                            className={`input-field resize-none ${errors.remark ? 'border-alert-red focus:border-alert-red focus:ring-alert-red/50' : ''}`}
                          />
                          {errors.remark && (
                            <div className="mt-1 flex items-center gap-1 text-xs text-alert-red">
                              <AlertCircle size={12} />
                              <span>{errors.remark}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button onClick={handleApprove} className="btn-success flex-1 flex items-center justify-center gap-2">
                            <CheckCircle size={16} />
                            通过
                          </button>
                          <button onClick={handleReject} className="btn-danger flex-1 flex items-center justify-center gap-2">
                            <XCircle size={16} />
                            驳回
                          </button>
                        </div>
                      </div>
                    )}

                    {!canApprove && selected.status !== 'published' && selected.status !== 'rejected' && (
                      <div className="pt-3 border-t border-glass-border text-xs text-gray-500">
                        当前审批人：{roleLabel[selected.currentApprover]}，您暂无权限操作此工单。
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              <div className="text-center">
                <Send size={32} className="mx-auto mb-2 opacity-30" />
                <p>请从左侧选择一个预警工单查看详情</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
