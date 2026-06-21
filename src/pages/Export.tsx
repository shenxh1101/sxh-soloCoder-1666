import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Calendar, FileSpreadsheet, TrendingUp, AlertTriangle, Target, ThermometerSun, Wind, Eye } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function ExportPage() {
  const stations = useAppStore(s => s.stations);
  const weatherData = useAppStore(s => s.weatherData);
  const warnings = useAppStore(s => s.warnings);
  const generateDailyReport = useAppStore(s => s.generateDailyReport);
  const dailyReports = useAppStore(s => s.dailyReports);
  const addLog = useAppStore(s => s.addLog);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [generating, setGenerating] = useState(false);

  const getReportData = () => {
    const existing = dailyReports.find(r => r.date === date);
    if (existing) return existing;

    const stationExtremes: Record<string, { maxTemp: number; minTemp: number; maxWind: number; minVisibility: number }> = {};
    stations.forEach(s => {
      const sd = weatherData.filter(d => d.stationId === s.id);
      if (sd.length > 0) {
        stationExtremes[s.id] = {
          maxTemp: Math.max(...sd.map(d => d.temperature)),
          minTemp: Math.min(...sd.map(d => d.temperature)),
          maxWind: Math.max(...sd.map(d => d.windSpeed)),
          minVisibility: Math.min(...sd.map(d => d.visibility)),
        };
      }
    });
    const warningCount = warnings.filter(w => w.createdAt.startsWith(date) || w.status === 'published').length;
    return {
      id: `dr-${date}`,
      date,
      stationExtremes,
      warningCount,
      accuracy: 94.5,
      createdAt: new Date().toISOString(),
    };
  };

  const report = getReportData();

  const handleExport = async () => {
    setGenerating(true);
    try {
      generateDailyReport(date);

      const ws1Data: any[][] = [
        ['智慧城市气象监测平台 - 气象日报'],
        [`日期: ${date}`],
        [],
        ['统计概要'],
        ['预警次数', report.warningCount, '次'],
        ['预报准确率', report.accuracy, '%'],
        ['覆盖站点数', Object.keys(report.stationExtremes).length, '个'],
        [],
        ['各站点极值统计'],
        ['站点名称', '最高温度(°C)', '最低温度(°C)', '最大风速(m/s)', '最低能见度(m)'],
      ];

      Object.entries(report.stationExtremes).forEach(([sid, ext]) => {
        const station = stations.find(s => s.id === sid);
        ws1Data.push([
          station?.name || sid,
          ext.maxTemp.toFixed(1),
          ext.minTemp.toFixed(1),
          ext.maxWind.toFixed(1),
          ext.minVisibility.toFixed(0),
        ]);
      });

      const warningRecords: any[][] = [
        [],
        ['预警记录'],
        ['预警ID', '站点', '类型', '级别', '状态', '创建时间'],
      ];
      warnings.filter(w => w.createdAt.startsWith(date) || w.status === 'published').forEach(w => {
        const s = stations.find(st => st.id === w.stationId);
        const statusLabel: Record<string, string> = {
          pending: '待审核', reviewing: '复核中', finalizing: '终审中',
          approved: '审批通过', rejected: '已驳回', published: '已发布',
        };
        warningRecords.push([
          w.id, s?.name || w.stationId,
          w.type === 'wind' ? '大风' : '低能见度',
          w.level, statusLabel[w.status] || w.status,
          new Date(w.createdAt).toLocaleString('zh-CN'),
        ]);
      });

      const allData = [...ws1Data, ...warningRecords];
      const ws = XLSX.utils.aoa_to_sheet(allData);
      ws['!cols'] = [{ wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 22 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '气象日报');
      XLSX.writeFile(wb, `气象日报_${date}.xlsx`);

      addLog('导出', '气象日报', `导出日期: ${date}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="h-screen flex flex-col p-6 bg-space-deep overflow-hidden">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <FileSpreadsheet size={22} className="text-tech-green" />
          <h1 className="font-display text-2xl text-white tracking-wider">日报导出</h1>
        </div>
        <p className="text-sm text-gray-400">按日期导出气象日报 Excel，包含各站极值、预警次数和准确率统计</p>
      </div>

      <div className="glass-panel p-5 mb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-tech-cyan" />
            <label className="text-sm text-gray-300">选择日期</label>
          </div>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input-field w-48"
            max={new Date().toISOString().slice(0, 10)}
          />
          <button onClick={handleExport} disabled={generating} className="btn-success flex items-center gap-2">
            <Download size={16} />
            {generating ? '正在生成...' : '导出 Excel'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <AlertTriangle size={16} className="text-alert-red" />
              <span>当日预警次数</span>
            </div>
            <div className="font-display text-4xl text-alert-red">{report.warningCount}</div>
            <div className="text-xs text-gray-500 mt-1">次</div>
          </div>
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <Target size={16} className="text-tech-green" />
              <span>预报准确率</span>
            </div>
            <div className="font-display text-4xl text-tech-green">{report.accuracy.toFixed(1)}%</div>
            <div className="text-xs text-gray-500 mt-1">综合评分</div>
          </div>
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <TrendingUp size={16} className="text-tech-cyan" />
              <span>覆盖站点</span>
            </div>
            <div className="font-display text-4xl text-tech-cyan">{Object.keys(report.stationExtremes).length}</div>
            <div className="text-xs text-gray-500 mt-1">个</div>
          </div>
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="p-4 border-b border-glass-border">
            <h3 className="text-sm font-medium text-white">各站点极值统计</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-space-deep/50 text-xs text-gray-400">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">站点名称</th>
                  <th className="px-4 py-3 text-right font-medium">最高温度</th>
                  <th className="px-4 py-3 text-right font-medium">最低温度</th>
                  <th className="px-4 py-3 text-right font-medium">最大风速</th>
                  <th className="px-4 py-3 text-right font-medium">最低能见度</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(report.stationExtremes).map(([sid, ext]) => {
                  const station = stations.find(s => s.id === sid);
                  return (
                    <tr key={sid} className="border-t border-glass-border hover:bg-glass/30">
                      <td className="px-4 py-3 text-white">{station?.name || sid}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="flex items-center justify-end gap-1">
                          <ThermometerSun size={12} className="text-alert-red" />
                          <span className="text-alert-red font-display">{ext.maxTemp.toFixed(1)}°C</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="flex items-center justify-end gap-1">
                          <ThermometerSun size={12} className="text-tech-blue" />
                          <span className="text-tech-blue font-display">{ext.minTemp.toFixed(1)}°C</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="flex items-center justify-end gap-1">
                          <Wind size={12} className={ext.maxWind > 10.8 ? 'text-alert-red' : 'text-warn-orange'} />
                          <span className={`font-display ${ext.maxWind > 10.8 ? 'text-alert-red' : 'text-warn-orange'}`}>{ext.maxWind.toFixed(1)}m/s</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="flex items-center justify-end gap-1">
                          <Eye size={12} className={ext.minVisibility < 500 ? 'text-alert-red' : 'text-tech-cyan'} />
                          <span className={`font-display ${ext.minVisibility < 500 ? 'text-alert-red' : 'text-tech-cyan'}`}>{ext.minVisibility.toFixed(0)}m</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
