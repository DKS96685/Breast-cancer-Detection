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
import { WDBC_SUMMARY } from '@/src/lib/data/platform';
import type { Theme } from '@/src/hooks/useTheme';

interface DatasetCompositionChartProps {
  theme: Theme;
}

const CHART_DATA = [
  {
    label: 'Benign (B)',
    count: WDBC_SUMMARY.benignCount,
    percentage: WDBC_SUMMARY.benignPercent,
    colorDark: '#2dd4bf',
    colorLight: '#0f766e',
  },
  {
    label: 'Malignant (M)',
    count: WDBC_SUMMARY.malignantCount,
    percentage: WDBC_SUMMARY.malignantPercent,
    colorDark: '#38bdf8',
    colorLight: '#0369a1',
  },
];

export function DatasetCompositionChart({ theme }: DatasetCompositionChartProps) {
  const isDark = theme === 'dark';
  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.16)';

  return (
    <div className="flex h-full flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Verified project data · Diagnosis distribution
        </p>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          WDBC Class Composition
        </h3>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          569 digitized fine needle aspirate (FNA) records across two target classes.
        </p>
      </div>

      <div className="mt-6 h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={CHART_DATA}
            layout="vertical"
            margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
            <XAxis
              type="number"
              domain={[0, 400]}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={98}
              tick={{ fill: axisColor, fontSize: 12, fontFamily: 'Public Sans, sans-serif' }}
              axisLine={false}
              tickLine={false}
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
              formatter={(value) => {
                const count = Number(value);
                const pct = ((count / WDBC_SUMMARY.totalSamples) * 100).toFixed(2);
                return [`${count} samples (${pct}%)`, 'Count'];
              }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={32}>
              {CHART_DATA.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={isDark ? entry.colorDark : entry.colorLight}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4">
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Benign (357)</dt>
          <dd className="mt-0.5 font-mono-tabular text-base font-semibold text-teal-700 dark:text-teal-400">
            {WDBC_SUMMARY.benignPercent.toFixed(2)}%
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Malignant (212)</dt>
          <dd className="mt-0.5 font-mono-tabular text-base font-semibold text-sky-700 dark:text-sky-400">
            {WDBC_SUMMARY.malignantPercent.toFixed(2)}%
          </dd>
        </div>
      </dl>
    </div>
  );
}
