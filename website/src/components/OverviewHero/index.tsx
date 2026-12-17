import React, {type ReactNode} from 'react';

import {desktop, mobile, type Layout} from './graphData';
import styles from './styles.module.css';

type P = [number, number];

function EdgeLabel({from, to, text}: {from: P; to: P; text: string}): ReactNode {
  const rad = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const x = (from[0] + to[0]) / 2 + 7 * Math.sin(rad);
  const y = (from[1] + to[1]) / 2 - 7 * Math.cos(rad);
  const deg = ((rad * 180) / Math.PI).toFixed(1);
  return (
    <text className={styles.edgeLabel} x={x} y={y} transform={`rotate(${deg} ${x} ${y})`}>
      {text}
    </text>
  );
}

function Graph({
  layout,
  tagTop,
  connectors = [],
  className,
}: {
  layout: Layout;
  tagTop: number;
  connectors?: [P, P][];
  className: string;
}): ReactNode {
  const {w, h, nodes, edges, hints} = layout;
  const at = (i: number): P => [nodes[i][0], nodes[i][1]];
  const order = at(0);
  const acme = at(1);
  const jane = at(2);
  const tags: [string, number, number][] = [
    ['SAP', acme[0] - 44, 52],
    ['Salesforce', acme[0] + 44, 82],
  ];
  const path = `${order} ${acme} ${jane}`;

  return (
    <svg className={`${styles.graph} ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      {edges.map(([a, b]) => (
        <line key={`${a}-${b}`} className={styles.edge} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />
      ))}
      {nodes.slice(3).map(([x, y, r]) => (
        <circle key={`${x}-${y}`} className={styles.node} cx={x} cy={y} r={r} />
      ))}
      {hints.map(([x, y, label]) => (
        <text key={label} className={styles.hint} x={x} y={y}>
          {label}
        </text>
      ))}

      {connectors.map(([[x1, y1], [x2, y2]]) => (
        <line key={`${x1}-${y1}`} className={styles.connector} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}

      {tags.map(([label, cx]) => (
        <line
          key={`in-${label}`}
          className={styles.mergeIn}
          x1={cx}
          y1={tagTop + 20}
          x2={acme[0] + (cx < acme[0] ? -8 : 8)}
          y2={acme[1] - 12}
        />
      ))}
      {tags.map(([label, cx, tw]) => (
        <g key={label} className={styles.tag}>
          <rect x={cx - tw / 2} y={tagTop} width={tw} height={20} rx={10} />
          <text x={cx} y={tagTop + 14.5}>
            {label}
          </text>
        </g>
      ))}

      <polyline className={styles.pathGlow} points={path} />
      <polyline className={styles.pathEdge} points={path} />
      <EdgeLabel from={order} to={acme} text="for" />
      <EdgeLabel from={acme} to={jane} text="account manager" />

      <circle className={styles.pathNode} cx={order[0]} cy={order[1]} r={7.5} />
      <circle className={styles.pathNode} cx={jane[0]} cy={jane[1]} r={7.5} />
      <circle className={styles.mergeRing} cx={acme[0]} cy={acme[1]} r={13} />
      <circle className={styles.hub} cx={acme[0]} cy={acme[1]} r={8} />

      <text className={styles.nodeLabel} x={order[0]} y={order[1] + 26}>
        Order 4521
      </text>
      <text className={styles.nodeSource} x={order[0]} y={order[1] + 42}>
        SAP
      </text>
      <text className={styles.nodeLabel} x={acme[0]} y={acme[1] + 33}>
        Acme Corp
      </text>
      <text className={styles.nodeLabel} x={jane[0]} y={jane[1] + 26}>
        Jane Ortiz
      </text>
      <text className={styles.nodeSource} x={jane[0]} y={jane[1] + 42}>
        Salesforce
      </text>
    </svg>
  );
}

function Arrow(): ReactNode {
  return <span className={styles.arrow} aria-hidden="true" />;
}

export default function OverviewHero(): ReactNode {
  return (
    <figure
      className={styles.hero}
      role="img"
      aria-label="An agent asks who to call about late order 4521. Inside the engine is a dense graph of connected records from SAP and Salesforce: orders, invoices, products, companies and contacts. One path through it is highlighted. Order 4521, from SAP, is for Acme Corp. Acme Corp appears in both SAP and Salesforce, and the engine treats them as one company. The engine follows Acme to its account manager in Salesforce, Jane Ortiz. The agent gets back the answer, Jane Ortiz, and where it came from: the Acme account in Salesforce.">
      <div className={styles.layout}>
        <div className={styles.ask}>
          <div className={styles.eyebrow}>An agent asks</div>
          <div className={styles.bubble}>Who do I call about late order 4521?</div>
        </div>
        <Arrow />
        <div className={styles.engine}>
          <div className={styles.engineName}>Choreo Context Engine</div>
          <Graph
            layout={desktop}
            tagTop={48}
            connectors={[
              [[150, 90], [186, 143]],
              [[507, 146], [556, 172]],
            ]}
            className={styles.wide}
          />
          <Graph layout={mobile} tagTop={6} className={styles.narrow} />
        </div>
        <Arrow />
        <div className={styles.answer}>
          <div className={styles.eyebrow}>Answer</div>
          <div className={styles.card}>
            <div className={styles.subject}>Jane Ortiz</div>
            <div className={styles.stmt}>Acme&apos;s account manager</div>
            <div className={styles.source}>Source: the Acme account in Salesforce</div>
          </div>
        </div>
      </div>
    </figure>
  );
}
