'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { GraphData } from '@/lib/types';

// ─── Constants ─────────────────────────────────────────────────────────────────

const BRAND_ORANGE = '#da7756';
const MAX_JURISDICTIONS = 20;

// ─── Layout helpers ────────────────────────────────────────────────────────────

function polarToXY(
  cx: number,
  cy: number,
  radius: number,
  angleRad: number,
): { x: number; y: number } {
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

// ─── Node styles ───────────────────────────────────────────────────────────────

const baseNodeStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'box-shadow 0.2s',
};

const companyNodeStyle: React.CSSProperties = {
  ...baseNodeStyle,
  width: 120,
  height: 120,
  background: `radial-gradient(circle at 35% 35%, ${BRAND_ORANGE}cc, ${BRAND_ORANGE}99)`,
  border: `2.5px solid ${BRAND_ORANGE}`,
  boxShadow: `0 0 32px ${BRAND_ORANGE}55, inset 0 1px 0 rgba(255,255,255,0.15)`,
  color: '#fff',
  fontSize: 12,
  fontWeight: 700,
  textAlign: 'center',
  padding: '0 10px',
};

const jurisdictionNodeStyle: React.CSSProperties = {
  ...baseNodeStyle,
  width: 88,
  height: 88,
  background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
  border: `2px solid ${BRAND_ORANGE}`,
  boxShadow: '0 4px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
  backdropFilter: 'blur(12px)',
  flexDirection: 'column' as const,
  gap: 2,
  color: '#fff',
};

const subsidiaryNodeStyle: React.CSSProperties = {
  ...baseNodeStyle,
  width: 64,
  height: 64,
  background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
  border: '1.5px solid rgba(255,255,255,0.15)',
  boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  backdropFilter: 'blur(8px)',
  color: 'rgba(255,255,255,0.8)',
  fontSize: 9,
  textAlign: 'center',
  padding: '0 6px',
};

// ─── Graph builder ─────────────────────────────────────────────────────────────

interface JurisdictionGroup {
  id: string;
  label: string;
  count: number;
  subsidiaryIds: string[];
}

function buildGraphFromData(
  graphData: GraphData,
  expandedJurisdictions: Set<string>,
): { nodes: Node[]; edges: Edge[] } {
  const rfNodes: Node[] = [];
  const rfEdges: Edge[] = [];

  // Find company node
  const companyNode = graphData.nodes.find((n) => n.type === 'company');
  if (!companyNode) return { nodes: rfNodes, edges: rfEdges };

  // Center company node
  rfNodes.push({
    id: companyNode.id,
    position: { x: 0, y: 0 },
    data: {
      label: (
        <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3, color: '#fff' }}>
          {companyNode.label}
        </div>
      ),
    },
    style: companyNodeStyle,
    type: 'default',
    draggable: true,
  });

  // Group subsidiaries by jurisdiction
  const jurisdictionMap = new Map<string, JurisdictionGroup>();

  for (const node of graphData.nodes) {
    if (node.type === 'jurisdiction') {
      const jid = node.id;
      if (!jurisdictionMap.has(jid)) {
        jurisdictionMap.set(jid, {
          id: jid,
          label: node.label,
          count: node.count ?? 0,
          subsidiaryIds: [],
        });
      }
    }
  }

  // Attach subsidiaries to jurisdictions via edges
  const subsidiaryToJurisdiction = new Map<string, string>();
  for (const edge of graphData.edges) {
    const srcNode = graphData.nodes.find((n) => n.id === edge.source);
    const tgtNode = graphData.nodes.find((n) => n.id === edge.target);
    if (srcNode?.type === 'jurisdiction' && tgtNode?.type === 'subsidiary') {
      subsidiaryToJurisdiction.set(tgtNode.id, srcNode.id);
      const group = jurisdictionMap.get(srcNode.id);
      if (group && !group.subsidiaryIds.includes(tgtNode.id)) {
        group.subsidiaryIds.push(tgtNode.id);
      }
    }
  }

  // If no jurisdiction nodes exist, fall back to grouping subs by jurisdiction field
  const subsidiaryNodes = graphData.nodes.filter((n) => n.type === 'subsidiary');

  // Limit jurisdictions if too many nodes
  const totalNodes = graphData.nodes.length;
  let jurisdictionEntries = Array.from(jurisdictionMap.values()).sort(
    (a, b) => b.count - a.count,
  );
  if (totalNodes > 500) {
    jurisdictionEntries = jurisdictionEntries.slice(0, MAX_JURISDICTIONS);
  }

  const cx = 0;
  const cy = 0;
  const orbitRadius = 280;
  const count = jurisdictionEntries.length;

  jurisdictionEntries.forEach((jGroup, idx) => {
    const angle = (2 * Math.PI * idx) / count - Math.PI / 2;
    const pos = polarToXY(cx, cy, orbitRadius, angle);

    const isExpanded = expandedJurisdictions.has(jGroup.id);

    rfNodes.push({
      id: jGroup.id,
      position: pos,
      data: {
        label: (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', lineHeight: 1.2, textAlign: 'center' }}>
              {jGroup.label}
            </span>
            <span
              style={{
                fontSize: 9,
                fontWeight: 600,
                color: BRAND_ORANGE,
                background: `${BRAND_ORANGE}22`,
                border: `1px solid ${BRAND_ORANGE}55`,
                borderRadius: 999,
                padding: '1px 6px',
              }}
            >
              {jGroup.count}
            </span>
            {isExpanded && (
              <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>
                click to collapse
              </span>
            )}
          </div>
        ),
        jurisdictionId: jGroup.id,
        isJurisdiction: true,
      },
      style: {
        ...jurisdictionNodeStyle,
        boxShadow: isExpanded
          ? `0 0 20px ${BRAND_ORANGE}40, 0 4px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)`
          : jurisdictionNodeStyle.boxShadow,
        border: `2px solid ${isExpanded ? BRAND_ORANGE : BRAND_ORANGE}`,
      },
      type: 'default',
      draggable: true,
    });

    // Company → jurisdiction edge
    rfEdges.push({
      id: `e-company-${jGroup.id}`,
      source: companyNode.id,
      target: jGroup.id,
      style: { stroke: 'rgba(255,255,255,0.15)', strokeWidth: 1 },
      animated: false,
    });

    // If expanded, show subsidiaries
    if (isExpanded) {
      const subIds = jGroup.subsidiaryIds;
      const subRadius = 100;
      subIds.forEach((subId, subIdx) => {
        const subNode = subsidiaryNodes.find((n) => n.id === subId);
        if (!subNode) return;

        const subAngle = (2 * Math.PI * subIdx) / Math.max(subIds.length, 1);
        const subPos = polarToXY(pos.x, pos.y, subRadius, subAngle);

        rfNodes.push({
          id: subNode.id,
          position: subPos,
          data: {
            label: (
              <span
                style={{
                  fontSize: 9,
                  color: 'rgba(255,255,255,0.75)',
                  textAlign: 'center',
                  lineHeight: 1.3,
                  display: 'block',
                }}
              >
                {subNode.label.length > 22
                  ? `${subNode.label.slice(0, 20)}…`
                  : subNode.label}
              </span>
            ),
          },
          style: subsidiaryNodeStyle,
          type: 'default',
          draggable: true,
        });

        rfEdges.push({
          id: `e-${jGroup.id}-${subNode.id}`,
          source: jGroup.id,
          target: subNode.id,
          style: { stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 },
          animated: false,
        });
      });
    }
  });

  return { nodes: rfNodes, edges: rfEdges };
}

// ─── Mobile guard ──────────────────────────────────────────────────────────────

function MobileGuard() {
  return (
    <div className="glass-card rounded-2xl flex items-center justify-center h-[600px]">
      <p className="text-white/50 text-sm text-center px-6">
        Graph view available on desktop
      </p>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

interface CompanyGraphProps {
  graphData: GraphData;
}

export default function CompanyGraph({ graphData }: CompanyGraphProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [expandedJurisdictions, setExpandedJurisdictions] = useState<Set<string>>(new Set());

  useEffect(() => {
    function check() {
      setIsMobile(window.innerWidth < 768);
    }
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { nodes: builtNodes, edges: builtEdges } = useMemo(
    () => buildGraphFromData(graphData, expandedJurisdictions),
    [graphData, expandedJurisdictions],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(builtNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(builtEdges);

  // Sync when builtNodes/builtEdges change (jurisdiction expand/collapse)
  useEffect(() => {
    setNodes(builtNodes);
  }, [builtNodes, setNodes]);

  useEffect(() => {
    setEdges(builtEdges);
  }, [builtEdges, setEdges]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const data = node.data as { isJurisdiction?: boolean; jurisdictionId?: string };
      if (!data.isJurisdiction) return;
      const jId = data.jurisdictionId as string;
      setExpandedJurisdictions((prev) => {
        const next = new Set(prev);
        if (next.has(jId)) {
          next.delete(jId);
        } else {
          next.add(jId);
        }
        return next;
      });
    },
    [],
  );

  if (isMobile) return <MobileGuard />;

  return (
    <div
      className="glass-card rounded-2xl overflow-hidden"
      style={{ height: 600 }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2.5}
        style={{ background: 'transparent' }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="rgba(255,255,255,0.05)"
          gap={20}
          size={1}
        />
        <Controls
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            bottom: 16,
            right: 16,
            top: 'auto',
            left: 'auto',
          }}
          showInteractive={false}
          className="glass rounded-xl border border-white/10 overflow-hidden"
        />
      </ReactFlow>
    </div>
  );
}
