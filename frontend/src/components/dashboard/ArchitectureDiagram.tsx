import { useState } from 'react';
import { ArrowDown, BrainCircuit, FileSearch, Monitor, ScanEye, Server } from 'lucide-react';
import { ARCHITECTURE_NODES } from '@/src/lib/data/platform';
import type { ArchitectureNode } from '@/src/types/research';
import { cn } from '@/src/lib/utils/cn';
import { StatusLabel } from '@/src/components/shared/StatusLabel';

const NODE_ICONS: Record<ArchitectureNode['id'], typeof Monitor> = {
  frontend: Monitor,
  gateway: Server,
  'service-ml': BrainCircuit,
  'service-image': ScanEye,
  'service-rag': FileSearch,
};

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<string>('frontend');

  const frontendNode = ARCHITECTURE_NODES.find((n) => n.id === 'frontend')!;
  const gatewayNode = ARCHITECTURE_NODES.find((n) => n.id === 'gateway')!;
  const serviceNodes = ARCHITECTURE_NODES.filter((n) => n.layer === 'service');
  const selected =
    ARCHITECTURE_NODES.find((n) => n.id === selectedId) ?? frontendNode;

  const renderNodeButton = (node: ArchitectureNode, compact = false) => {
    const Icon = NODE_ICONS[node.id] ?? Server;
    const isActive = selectedId === node.id;
    return (
      <button
        key={node.id}
        type="button"
        onClick={() => setSelectedId(node.id)}
        aria-pressed={isActive}
        className={cn(
          'w-full rounded-lg border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
          isActive
            ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-500/10'
            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0C1525] dark:hover:border-slate-700',
          compact && 'h-full flex flex-col justify-between',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon
              className={cn(
                'h-4 w-4 shrink-0',
                isActive
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-500 dark:text-slate-400',
              )}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {node.title}
            </span>
          </div>
          <StatusLabel status={node.status} />
        </div>
        <p className="mt-2 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
          {node.stack}
        </p>
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Interactive layered diagram */}
      <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-[#0A1220] p-5 sm:p-6 research-grid-bg">
        <p className="mb-4 text-xs text-slate-600 dark:text-slate-400">
          Select any layer to inspect its responsibilities, planned API routes, and current connection state.
        </p>

        <div className="space-y-3">
          {renderNodeButton(frontendNode)}

          <div className="flex flex-col items-center gap-1 py-0.5 text-slate-400 dark:text-slate-600">
            <div className="h-3 w-px bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>REST JSON over HTTPS (planned contract)</span>
            </div>
            <div className="h-3 w-px bg-slate-300 dark:bg-slate-700" />
          </div>

          {renderNodeButton(gatewayNode)}

          <div className="flex flex-col items-center py-0.5">
            <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />
            <div className="hidden sm:block h-px w-[68%] bg-slate-300 dark:bg-slate-700" />
            <div className="hidden sm:grid sm:grid-cols-3 w-full">
              <div className="flex justify-center"><div className="h-4 w-px bg-slate-300 dark:bg-slate-700" /></div>
              <div className="flex justify-center"><div className="h-4 w-px bg-slate-300 dark:bg-slate-700" /></div>
              <div className="flex justify-center"><div className="h-4 w-px bg-slate-300 dark:bg-slate-700" /></div>
            </div>
            <ArrowDown className="sm:hidden h-3.5 w-3.5 text-slate-400 my-1" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-stretch">
            {serviceNodes.map((node) => renderNodeButton(node, true))}
          </div>
        </div>
      </div>

      {/* Inspection details panel */}
      <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">Selected layer</p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {selected.title}
            </h3>
            <p className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
              {selected.stack}
            </p>
          </div>
          <StatusLabel status={selected.status} />
        </div>

        <dl className="space-y-4 text-xs">
          <div>
            <dt className="font-medium text-slate-900 dark:text-slate-100">Connection status</dt>
            <dd className="mt-1 text-slate-600 dark:text-slate-400">{selected.connectionState}</dd>
          </div>

          <div>
            <dt className="font-medium text-slate-900 dark:text-slate-100">Scientific role</dt>
            <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
              {selected.scientificRole}
            </dd>
          </div>

          <div>
            <dt className="font-medium text-slate-900 dark:text-slate-100">Key responsibilities</dt>
            <dd className="mt-1.5">
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400 leading-relaxed list-disc pl-4">
                {selected.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div>
              <dt className="font-medium text-slate-900 dark:text-slate-100">Data input</dt>
              <dd className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
                {selected.dataFlowIn}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900 dark:text-slate-100">Data output</dt>
              <dd className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
                {selected.dataFlowOut}
              </dd>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <dt className="font-medium text-slate-900 dark:text-slate-100">
              Associated routes / endpoints
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
              {selected.endpointExamples.map((ep) => (
                <span key={ep}>{ep}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
