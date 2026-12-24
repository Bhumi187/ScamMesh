import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap, useNodesState, useEdgesState,
  Handle, Position, type Node, type Edge, type NodeProps,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { X, ShieldCheck, HelpCircle, Info } from 'lucide-react';
import type { Entity, Relationship, ScanReport } from '@/types/scam';
import { ENTITY_COLORS, RELATIONSHIP_LABELS } from '@/lib/riskMeta';
import { Badge } from '@/components/ui/primitives';

const ENTITY_TYPES = [
  'person', 'website', 'brand', 'application', 'domain', 'email',
  'phone', 'location', 'workplace', 'personal_info', 'risk_indicator', 'evidence_source',
];

function positionInCircle(index: number, total: number, radius: number) {
  if (total === 1) return { x: 0, y: 0 };
  const angle = (2 * Math.PI * index) / total - Math.PI / 2;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.75 };
}

function EntityNode({ data }: NodeProps) {
  const { entity, selected, onSelect } = data as { entity: Entity; selected: boolean; onSelect: (e: Entity) => void };
  const color = ENTITY_COLORS[entity.type] ?? '#A3A69F';
  return (
    <div
      onClick={() => onSelect(entity)}
      className="cursor-pointer rounded-xl border bg-base-800 px-3.5 py-2.5 transition-all"
      style={{
        borderColor: selected ? color : 'rgba(64,76,78,0.9)',
        boxShadow: selected ? `0 0 0 2px ${color}55, 0 8px 24px -8px rgba(0,0,0,0.6)` : '0 4px 12px -4px rgba(0,0,0,0.5)',
        minWidth: 130,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
        <span className="truncate text-xs font-medium text-slate-100">{entity.label}</span>
      </div>
      <span className="mt-1 block text-2xs capitalize text-slate-500">{entity.type.replace('_', ' ')}</span>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = { entity: EntityNode };

export default function RelationshipGraph({ report, height = 520 }: { report: ScanReport; height?: number }) {
  const [selected, setSelected] = useState<Entity | null>(null);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [hideVerified, setHideVerified] = useState(false);
  const [activeEdge, setActiveEdge] = useState<string | null>(null);

  const entities = report.entities ?? [];
  const relationships = report.relationships ?? [];

  const visibleEntities = useMemo(() => {
    return entities.filter((e) => !typeFilter.length || typeFilter.includes(e.type));
  }, [entities, typeFilter]);

  const { nodes, edges } = useMemo(() => {
    const visibleIds = new Set(visibleEntities.map((e) => e.id));
    const central = entities.find((e) => e.type === 'person' || e.type === 'website' || e.type === 'application');
    const positioned: Node[] = visibleEntities.map((e, i) => {
      const isCenter = central && e.id === central.id;
      const pos = isCenter ? { x: 0, y: 0 } : positionInCircle(i, visibleEntities.length - 1, 240);
      return {
        id: e.id,
        type: 'entity',
        position: pos,
        data: { entity: e, selected: selected?.id === e.id, onSelect: setSelected },
      };
    });
    const eds: Edge[] = relationships
      .filter((r) => visibleIds.has(r.source) && visibleIds.has(r.target))
      .filter((r) => !(hideVerified && r.verified))
      .map((r, i) => ({
        id: r.id,
        source: r.source,
        target: r.target,
        animated: !r.verified,
        style: {
          stroke: activeEdge === r.id ? '#C6F36A' : r.verified ? '#33527a' : '#8B5CF688',
          strokeWidth: activeEdge === r.id ? 2.5 : 1.5,
        },
        label: RELATIONSHIP_LABELS[r.kind] ?? r.kind,
        labelStyle: { fill: '#A3A69F', fontSize: 9.5 },
        labelBgStyle: { fill: '#191F21', fillOpacity: 0.9 },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 4,
        zIndex: activeEdge === r.id ? 10 : 1,
        index: i,
      }));
    return { nodes: positioned, edges: eds };
  }, [visibleEntities, relationships, entities, selected, hideVerified, activeEdge]);

  const [rfNodes, setRfNodes, onNodesChange] = useNodesState(nodes);
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState(edges);

  useEffect(() => {
    setRfNodes(nodes);
    setRfEdges(edges);
  }, [nodes, edges, setRfNodes, setRfEdges]);

  const onEdgeClick = useCallback((_: unknown, edge: Edge) => {
    setActiveEdge(edge.id === activeEdge ? null : edge.id);
  }, [activeEdge]);

  const activeRelationship = relationships.find((r) => r.id === activeEdge);
  const activeEntityRelationships = selected
    ? relationships.filter((r) => r.source === selected.id || r.target === selected.id)
    : [];

  const toggleType = (t: string) => {
    setTypeFilter((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-xl border border-base-700/70" style={{ height }}>
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onEdgeClick={onEdgeClick}
          fitView
          minZoom={0.3}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#2D3739" gap={18} />
          <Controls
            className="!border !border-base-600 !bg-base-800 !rounded-lg [&>button]:!border-base-600 [&>button]:!bg-base-800 [&>button]:!fill-slate-300 [&>button:hover]:!bg-base-700"
            showInteractive={false}
          />
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => ENTITY_COLORS[(n.data as { entity: Entity }).entity?.type] ?? '#334155'}
            maskColor="rgba(16,19,21,0.8)"
            style={{ background: '#191F21', border: '1px solid #404C4E', borderRadius: 8 }}
          />
        </ReactFlow>
      </div>

      <div className="space-y-4">
        <div className="card p-4">
          <p className="text-2xs font-semibold text-white">Filter by entity type</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ENTITY_TYPES.filter((t) => entities.some((e) => e.type === t)).map((t) => (
              <button
                key={t}
                onClick={() => toggleType(t)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-2xs transition-colors ${
                  typeFilter.includes(t)
                    ? 'border-accent-500/50 bg-accent-500/10 text-accent-300'
                    : 'border-base-600/70 bg-base-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: ENTITY_COLORS[t] }} />
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-2xs text-slate-400">
            <input type="checkbox" checked={hideVerified} onChange={(e) => setHideVerified(e.target.checked)} className="accent-teal-500" />
            Hide verified relationships (show inferred scenarios only)
          </label>
          {(typeFilter.length > 0 || hideVerified) && (
            <button
              onClick={() => { setTypeFilter([]); setHideVerified(false); }}
              className="mt-2 text-2xs text-accent-300 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {activeRelationship ? (
          <div className="card border-accent-500/40 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-2xs font-semibold text-accent-300">Relationship detail</p>
              <button onClick={() => setActiveEdge(null)} aria-label="Close detail"><X className="h-3.5 w-3.5 text-slate-500 hover:text-slate-300" /></button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">{activeRelationship.explanation}</p>
            <div className="mt-3 space-y-1.5">
              <Badge className={activeRelationship.verified ? 'border-accent-500/30 bg-accent-500/10 text-accent-300' : 'border-intel-500/30 bg-intel-500/10 text-intel-300'}>
                {activeRelationship.verified ? <ShieldCheck className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />}
                {activeRelationship.verified ? 'Verified from extracted data' : 'Inferred risk scenario'}
              </Badge>
              {activeRelationship.evidence.map((ev, i) => (
                <p key={i} className="text-2xs text-slate-400">· {ev}</p>
              ))}
            </div>
          </div>
        ) : selected ? (
          <div className="card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-white">{selected.label}</p>
                <p className="text-2xs capitalize text-slate-500">{selected.type.replace('_', ' ')}{selected.demo ? ' · demo data' : ''}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close detail"><X className="h-3.5 w-3.5 text-slate-500 hover:text-slate-300" /></button>
            </div>
            {selected.detail && <p className="mt-2 text-2xs leading-relaxed text-slate-400">{selected.detail}</p>}
            {activeEntityRelationships.length > 0 && (
              <div className="mt-3">
                <p className="text-2xs font-semibold text-slate-300">Connected relationships</p>
                <ul className="mt-1.5 space-y-1.5">
                  {activeEntityRelationships.map((r) => (
                    <li key={r.id}>
                      <button
                        onClick={() => setActiveEdge(r.id)}
                        className="w-full rounded-lg border border-base-600/60 bg-base-800/60 px-2.5 py-1.5 text-left text-2xs text-slate-300 transition-colors hover:border-accent-500/40 hover:text-accent-300"
                      >
                        {r.verified ? <ShieldCheck className="mr-1.5 inline h-3 w-3 text-accent-400" /> : <HelpCircle className="mr-1.5 inline h-3 w-3 text-intel-400" />}
                        {(r.source === selected.id ? r.target : r.source).replace(/-/g, ' ')} — {RELATIONSHIP_LABELS[r.kind]}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="card p-4">
            <p className="flex items-center gap-2 text-2xs font-semibold text-white"><Info className="h-3.5 w-3.5 text-accent-400" /> Explore the graph</p>
            <p className="mt-2 text-2xs leading-relaxed text-slate-400">
              Click a node to inspect it. Click a connection line to read why that relationship
              matters, what evidence supports it, and whether it is verified or an inferred scenario.
              Drag nodes, zoom and pan freely.
            </p>
          </div>
        )}

        <div className="card p-4">
          <p className="text-2xs font-semibold text-white">Legend</p>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {Object.entries(ENTITY_COLORS)
              .filter(([t]) => entities.some((e) => e.type === t))
              .map(([t, c]) => (
                <span key={t} className="flex items-center gap-1.5 text-2xs text-slate-400">
                  <span className="h-2 w-2 rounded-full" style={{ background: c }} />
                  {t.replace('_', ' ')}
                </span>
              ))}
          </div>
          <div className="mt-3 space-y-1 border-t border-base-700/60 pt-3 text-2xs text-slate-400">
            <p><span className="mr-1.5 inline-block h-0.5 w-4 bg-[#33527a] align-middle" /> verified relationship</p>
            <p><span className="mr-1.5 inline-block h-0.5 w-4 bg-[#8B5CF688] align-middle" /> inferred (animated)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
