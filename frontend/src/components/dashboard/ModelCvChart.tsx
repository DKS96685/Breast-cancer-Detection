import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BASELINE_CV_MODELS, TUNED_CV_MODELS } from '@/src/lib/data/platform';
import { cn, formatDelta, formatMetric } from '@/src/lib/utils/cn';
import type { Theme } from '@/src/hooks/useTheme';

interface ModelCvChartProps {
  theme: Theme;
}

type ViewTab = 'baseline' | 'tuned';
type MetricKey = 'rocAuc' | 'accuracy' | 'precision' | 'recall' | 'f1Score';

const METRIC_OPTIONS: { key: MetricKey; label: string; domain: [number, number] }[] = [
  { key: 'rocAuc', label: 'ROC-AUC', domain: [0.88, 1.0] },
  { key: 'accuracy', label: 'Accuracy', domain: [0.88, 1.0] },
  { key: 'precision', label: 'Precision', domain: [0.88, 1.0] },
  { key: 'recall', label: 'Recall', domain: [0.88, 1.0] },
  { key: 'f1Score', label: 'F1-score', domain: [0.88, 1.0] },
];

export function ModelCvChart({ theme }: ModelCvChartProps) {
  const [tab, setTab] = useState<ViewTab>('baseline');
  const [metric, setMetric] = useState<MetricKey>('rocAuc');

  const isDark = theme === 'dark';
  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.16)';
  const selectedMeta = METRIC_OPTIONS.find((m) => m.key === metric) ?? METRIC_OPTIONS[0];

  return (
    <div className="flex h-full flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            5-fold stratified CV · Training data only (not final test set)
          </p>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            {tab === 'baseline'
              ? 'Baseline Classifier Comparison'
              : 'Hyperparameter Tuning Results'}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Model benchmark view"
          className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#070D19] p-1 shrink-0 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'baseline'}
            onClick={() => setTab('baseline')}
            className={cn(
              'rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[32px]',
              tab === 'baseline'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            Baseline (5)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tuned'}
            onClick={() => setTab('tuned')}
            className={cn(
              'rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[32px]',
              tab === 'tuned'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            Tuned (3)
          </button>
        </div>
      </div>

      {tab === 'baseline' ? (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {METRIC_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setMetric(opt.key)}
                className={cn(
                  'rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  metric === opt.key
                    ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500/70 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={BASELINE_CV_MODELS}
                margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: axisColor, fontSize: 11, fontFamily: 'Public Sans, sans-serif' }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  domain={selectedMeta.domain}
                  tickFormatter={(v) => Number(v).toFixed(2)}
                  tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.04)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0F1B2E' : '#FFFFFF',
                    borderColor: isDark ? '#233554' : '#E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                  }}
                  formatter={(value) => [formatMetric(Number(value), 4), selectedMeta.label]}
                />
                <Bar dataKey={metric} radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {BASELINE_CV_MODELS.map((entry, idx) => (
                    <Cell
                      key={entry.id}
                      fill={
                        idx === 0
                          ? isDark
                            ? '#2dd4bf'
                            : '#0f766e'
                          : isDark
                            ? '#38bdf8'
                            : '#0369a1'
                      }
                      fillOpacity={idx === 0 ? 1 : 0.72}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Model</th>
                <th className="py-2.5 pr-4 font-medium">Selected CV parameters</th>
                <th className="py-2.5 pr-4 text-right font-medium">Baseline AUC</th>
                <th className="py-2.5 pr-4 text-right font-medium">Tuned CV AUC</th>
                <th className="py-2.5 text-right font-medium">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {TUNED_CV_MODELS.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                    {row.bestParams.map((p) => `${p.key}=${p.value}`).join(', ')}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-tabular text-slate-600 dark:text-slate-400">
                    {formatMetric(row.baselineRocAuc, 4)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                    {formatMetric(row.bestCvRocAuc, 7)}
                  </td>
                  <td
                    className={cn(
                      'py-3 text-right font-mono-tabular whitespace-nowrap',
                      row.deltaRocAuc >= 0
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-slate-500 dark:text-slate-400',
                    )}
                  >
                    {formatDelta(row.deltaRocAuc, 7)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Note: Baseline AUC values are reported to 4 decimal places while tuned grid-search CV
            ROC-AUC scores preserve full 7-decimal precision from training cross-validation.
          </p>
        </div>
      )}

      <p className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
        Offline benchmark metrics only. No Python ML backend is connected in Phase 1.
      </p>
    </div>
  );
}
