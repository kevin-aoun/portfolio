// The process as a flowchart (React Flow), two steps to a row. Loaded only on wide screens (Process.tsx).
import { useEffect, useRef, useMemo } from 'react';
import { Handle, MarkerType, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react';

type StepNode = Node<{ title: string; text: string; on: boolean; now: boolean; dir: 'ltr' | 'rtl' }, 'step'>;
const GAP_X = 52;
const hidden = { opacity: 0, pointerEvents: 'none' as const };

function Step({ data }: NodeProps<StepNode>) {
  return (
    <div className="step" data-on={data.on} data-now={data.now} dir={data.dir}>
      {/* The card moves in on its own, so the handles the arrows are measured from stay still. */}
      <div className="step-card"><p className="step-title">{data.title}</p><p>{data.text}</p></div>
      {[Position.Left, Position.Right].map((p) => ['source', 'target'].map((type) => <Handle key={p + type} id={`${type}-${p}`} type={type as 'source' | 'target'} position={p} style={hidden} />))}
      <Handle id="source-bottom" type="source" position={Position.Bottom} style={hidden} />
      <Handle id="target-top" type="target" position={Position.Top} style={hidden} />
    </div>
  );
}
const nodeTypes = { step: Step };

type Props = { steps: { title: string; text: string }[]; reached: number; rtl: boolean; width: number; height: number; H: number; gapY: number };
export default function ProcessFlow({ steps, reached, rtl, width, height, H, gapY }: Props) {
  const w = (width - GAP_X) / 2;
  // The drawing is hidden from screen readers (they get the list), so its one link must not take the focus.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => { root.current?.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; }); }, []);
  const nodes = useMemo<StepNode[]>(() => steps.map((s, i) => ({
    id: String(i), type: 'step', width: w, height: H,
    // Two to a row, read like a line of text: left to right in English, right to left in Arabic.
    position: { x: (i % 2 === (rtl ? 1 : 0) ? 0 : w + GAP_X), y: Math.floor(i / 2) * (H + gapY) },
    data: { ...s, on: i <= reached, now: i === reached, dir: rtl ? 'rtl' : 'ltr' },
  })), [steps, w, rtl, reached, gapY, H]);
  const edges = useMemo<Edge[]>(() => steps.slice(1).map((_, i) => {
    const across = i % 2 === 0, [out, into] = rtl ? ['left', 'right'] : ['right', 'left'];
    return {
      id: `e${i}`, source: String(i), target: String(i + 1), type: 'smoothstep', pathOptions: { offset: (gapY - 5) / 2, borderRadius: 10 }, markerEnd: { type: MarkerType.ArrowClosed, color: 'currentColor', width: 7, height: 7 }, className: i + 1 <= reached ? 'on' : '',
      sourceHandle: across ? `source-${out}` : 'source-bottom', targetHandle: across ? `target-${into}` : 'target-top',
    };
  }), [steps, rtl, reached, gapY]);

  return (
    <ReactFlow
      ref={root}
      nodes={nodes} edges={edges} nodeTypes={nodeTypes} width={width} height={height}
      defaultViewport={{ x: 0, y: 0, zoom: 1 }} minZoom={1} maxZoom={1}
      nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
      panOnDrag={false} panOnScroll={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
    />
  );
}
