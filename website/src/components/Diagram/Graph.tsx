import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

export type GraphNode = {
  id: string;
  title: string;
  sub?: string | string[];
  x: number;
  y: number;
  w?: number;
  accent?: boolean;
};

export type GraphEdge = {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  at?: number;
  out?: Port;
  in?: Port;
};

type Side = 'top' | 'bottom' | 'left' | 'right';
type Port = [Side, number];

type Props = {
  label: string;
  width: number;
  height: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
};

type Pt = {x: number; y: number};

const NODE_W = 160;
const LINE = 15;
const ARROW = 9;

function size(n: GraphNode) {
  const subs = n.sub ? ([] as string[]).concat(n.sub) : [];
  return {w: n.w ?? NODE_W, h: 34 + subs.length * LINE, subs};
}

function boundary(n: GraphNode, toward: Pt): Pt {
  const {w, h} = size(n);
  const dx = toward.x - n.x;
  const dy = toward.y - n.y;
  const s = Math.min(
    dx === 0 ? Infinity : w / 2 / Math.abs(dx),
    dy === 0 ? Infinity : h / 2 / Math.abs(dy),
  );
  return {x: n.x + dx * s, y: n.y + dy * s};
}

function port(n: GraphNode, [side, offset]: Port): Pt {
  const {w, h} = size(n);
  if (side === 'top' || side === 'bottom') {
    return {x: n.x + offset, y: n.y + (side === 'top' ? -h / 2 : h / 2)};
  }
  return {x: n.x + (side === 'left' ? -w / 2 : w / 2), y: n.y + offset};
}

function Chip({node}: {node: GraphNode}) {
  const {subs} = size(node);
  return (
    <span className={clsx(styles.chip, node.accent && styles.chipAccent)}>
      <span className={styles.chipTitle}>{node.title}</span>
      {subs.map((s) => (
        <span key={s} className={styles.chipSub}>
          {s}
        </span>
      ))}
    </span>
  );
}

function labelWidth(text: string) {
  return text.length * 6.4 + 16;
}

function EdgeView({edge, byId}: {edge: GraphEdge; byId: Map<string, GraphNode>}) {
  const a = byId.get(edge.from)!;
  const b = byId.get(edge.to)!;
  const tip = edge.in ? port(b, edge.in) : boundary(b, a);
  const start = edge.out ? port(a, edge.out) : boundary(a, edge.in ? tip : b);
  const len = Math.hypot(tip.x - start.x, tip.y - start.y);
  const ux = (tip.x - start.x) / len;
  const uy = (tip.y - start.y) / len;
  const end = {x: tip.x - ux * 3, y: tip.y - uy * 3};
  const base = {x: end.x - ux * ARROW, y: end.y - uy * ARROW};
  const head = [
    end,
    {x: base.x - uy * 4.5, y: base.y + ux * 4.5},
    {x: base.x + uy * 4.5, y: base.y - ux * 4.5},
  ];
  const t = edge.at ?? 0.5;
  const mid = {x: start.x + (base.x - start.x) * t, y: start.y + (base.y - start.y) * t};
  const lw = edge.label ? labelWidth(edge.label) : 0;
  return (
    <g className={clsx(styles.edge, edge.dashed && styles.dashed)}>
      <line x1={start.x} y1={start.y} x2={base.x} y2={base.y} />
      <polygon points={head.map((p) => `${p.x},${p.y}`).join(' ')} />
      {edge.label && (
        <g className={styles.edgeLabel}>
          <rect x={mid.x - lw / 2} y={mid.y - 10} width={lw} height={20} rx={10} />
          <text x={mid.x} y={mid.y + 0.5} dominantBaseline="middle" textAnchor="middle">
            {edge.label}
          </text>
        </g>
      )}
    </g>
  );
}

function NodeView({node}: {node: GraphNode}) {
  const {w, h, subs} = size(node);
  const top = node.y - h / 2;
  return (
    <g className={clsx(styles.node, node.accent && styles.nodeAccent)}>
      <rect x={node.x - w / 2} y={top} width={w} height={h} rx={12} />
      <text className={styles.nodeTitle} x={node.x} y={top + 22} textAnchor="middle">
        {node.title}
      </text>
      {subs.map((s, i) => (
        <text
          key={s}
          className={styles.nodeSub}
          x={node.x}
          y={top + 22 + (i + 1) * LINE + 1}
          textAnchor="middle">
          {s}
        </text>
      ))}
    </g>
  );
}

export default function Graph({label, width, height, nodes, edges}: Props): ReactNode {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const grouped = new Map<string, GraphEdge[]>();
  edges.forEach((e) => grouped.set(e.from, [...(grouped.get(e.from) ?? []), e]));
  const groups = [...grouped];
  return (
    <figure className={styles.frame} role="group" aria-label={label}>
      <svg
        className={styles.graph}
        viewBox={`0 0 ${width} ${height}`}
        style={{maxWidth: width}}
        aria-hidden="true"
        focusable="false">
        {edges.map((e) => (
          <EdgeView key={`${e.from}-${e.to}`} edge={e} byId={byId} />
        ))}
        {nodes.map((n) => (
          <NodeView key={n.id} node={n} />
        ))}
      </svg>
      <ul className={styles.relations}>
        {groups.map(([from, out]) => {
          const a = byId.get(from)!;
          return (
            <li key={from}>
              <Chip node={a} />
              <ul>
                {out.map((e) => {
                  const b = byId.get(e.to)!;
                  return (
                    <li key={e.to}>
                      <span className={clsx(styles.relation, e.dashed && styles.relationDashed)}>
                        {e.label ?? <span className={styles.srOnly}>to</span>}
                        <span className={styles.relationArrow} />
                      </span>
                      <Chip node={b} />
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
