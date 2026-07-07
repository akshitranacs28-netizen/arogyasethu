import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const ChartContext = createContext(null);

export function useChart() {
  return useContext(ChartContext);
}


// ─── Math helpers ──────────────────────────────────────────────────────────────

// Build flat-tangent cubic bezier path string
function buildPath(pts) {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i], p2 = pts[i + 1];
    const cp1x = p1.x + (p2.x - p1.x) / 3;
    const cp2x = p2.x - (p2.x - p1.x) / 3;
    d += ` C ${cp1x} ${p1.y}, ${cp2x} ${p2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

// Cubic bezier: evaluate Y at parameter t for one segment
function cubicBezierY(p1y, cp1y, cp2y, p2y, t) {
  const mt = 1 - t;
  return mt * mt * mt * p1y + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * p2y;
}
function cubicBezierX(p1x, cp1x, cp2x, p2x, t) {
  const mt = 1 - t;
  return mt * mt * mt * p1x + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * p2x;
}

// Given points array and target mouseX, return the interpolated Y on the curve
function interpolateYOnCurve(pts, mouseX) {
  if (pts.length === 0) return null;
  if (pts.length === 1) return pts[0].y;

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i], p2 = pts[i + 1];
    if (mouseX < p1.x || mouseX > p2.x) continue;

    const cp1x = p1.x + (p2.x - p1.x) / 3;
    const cp2x = p2.x - (p2.x - p1.x) / 3;

    // Binary search for t such that bezierX(t) = mouseX
    let lo = 0, hi = 1;
    for (let iter = 0; iter < 32; iter++) {
      const mid = (lo + hi) / 2;
      const bx = cubicBezierX(p1.x, cp1x, cp2x, p2.x, mid);
      if (Math.abs(bx - mouseX) < 0.1) { lo = hi = mid; break; }
      if (bx < mouseX) lo = mid; else hi = mid;
    }
    const t = (lo + hi) / 2;
    return cubicBezierY(p1.y, p1.y, p2.y, p2.y, t);
  }

  // Clamp to edges
  if (mouseX <= pts[0].x) return pts[0].y;
  return pts[pts.length - 1].y;
}

// ─── LineChart ──────────────────────────────────────────────────────────────

export function LineChart({
  data = [],
  xDataKey = 'date',
  margin = { top: 30, right: 48, bottom: 40, left: 48 },
  aspectRatio = '2 / 1',
  children,
  className = '',
  style = {}
}) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(300);

  // Continuous mouse X position in SVG space (null = not hovering)
  const [mouseX, setMouseX] = useState(null);

  // For snapped data-point highlighting (used only by ChartTooltip)
  const [hoveredIndex, setHoveredIndex] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        setWidth(w);
        const [num, den] = aspectRatio.split('/').map(Number);
        setHeight(w / (num / den));
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [aspectRatio]);

  if (!data || data.length === 0) {
    return (
      <div ref={containerRef} className={className} style={{ width: '100%', minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
        <span style={{ color: 'var(--text-muted)' }}>No data</span>
      </div>
    );
  }

  // Collect data keys from Line children
  const dataKeys = [];
  React.Children.forEach(children, (c) => { if (c?.type === Line) dataKeys.push(c.props.dataKey); });

  const allY = data.flatMap((d) => dataKeys.map((k) => Number(d[k]) || 0));
  const yMinVal = 0;
  const yMaxVal = Math.max(...allY, 10) * 1.15;

  const xMin = margin.left;
  const xMax = width - margin.right;
  const yMin = height - margin.bottom;
  const yMax = margin.top;

  const xScale = (i) => data.length <= 1 ? xMin : xMin + (i / (data.length - 1)) * (xMax - xMin);
  const yScale = (v) => yMin - ((v - yMinVal) / (yMaxVal - yMinVal)) * (yMin - yMax);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;

    // Clamp to chart plot area
    const clamped = Math.max(xMin, Math.min(xMax, mx));
    setMouseX(clamped);

    // Also compute snapped index for tooltip
    let closestIdx = 0, minDist = Infinity;
    for (let i = 0; i < data.length; i++) {
      const d = Math.abs(xScale(i) - clamped);
      if (d < minDist) { minDist = d; closestIdx = i; }
    }
    setHoveredIndex(closestIdx);
  }, [data.length, xMin, xMax]);

  const handleMouseLeave = useCallback(() => {
    setMouseX(null);
    setHoveredIndex(null);
  }, []);

  const svgChildren = [], htmlChildren = [];
  React.Children.forEach(children, (c) => {
    if (!c) return;
    c.type === ChartTooltip ? htmlChildren.push(c) : svgChildren.push(c);
  });

  const ctx = {
    data, xDataKey, margin, width, height,
    xScale, yScale, yMinVal, yMaxVal,
    mouseX,       // continuous raw X
    hoveredIndex, // snapped index
    activePoint: hoveredIndex !== null ? data[hoveredIndex] : null,
  };

  return (
    <ChartContext.Provider value={ctx}>
      <div
        ref={containerRef}
        className={`line-chart-container ${className}`}
        style={{ position: 'relative', width: '100%', userSelect: 'none', ...style }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <svg width={width} height={height} style={{ overflow: 'visible', display: 'block' }}>
          <defs>
            <linearGradient id="chart-area-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
            {/* Fade edges mask — same horizontal gradient as Bklit */}
            <linearGradient id="edge-fade-gradient" x1={xMin} y1="0" x2={xMax} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%"   stopColor="white" stopOpacity="0" />
              <stop offset="5%"   stopColor="white" stopOpacity="1" />
              <stop offset="95%"  stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="chart-edge-mask">
              <rect x="0" y="0" width={width} height={height} fill="url(#edge-fade-gradient)" />
            </mask>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {svgChildren}
        </svg>

        {htmlChildren}
      </div>
    </ChartContext.Provider>
  );
}

// ─── Line ──────────────────────────────────────────────────────────────────────

export function Line({
  dataKey,
  stroke = 'var(--chart-line-primary, var(--primary))',
  strokeWidth = 2,
  dashFromIndex = null,
  dashArray = '6,4',
  fadeEdges = true,
}) {
  // Destructure ALL needed context values at the top — no conditional hook calls
  const { data, xScale, yScale, mouseX, yMinVal, yMaxVal, margin, height, width } = useChart();

  const pts = data.map((d, i) => ({ x: xScale(i), y: yScale(Number(d[dataKey]) || 0) }));

  let solidPts = pts, dashedPts = [];
  if (dashFromIndex !== null && dashFromIndex < pts.length) {
    solidPts = pts.slice(0, dashFromIndex + 1);
    dashedPts = pts.slice(dashFromIndex);
  }

  const solidPath = buildPath(solidPts);
  const dashedPath = buildPath(dashedPts);
  const fullAreaPath = solidPath
    ? `${solidPath} L ${solidPts[solidPts.length - 1].x} ${yScale(0)} L ${solidPts[0].x} ${yScale(0)} Z`
    : '';

  const mask = fadeEdges ? 'url(#chart-edge-mask)' : undefined;

  // Interpolate the exact Y on the bezier for the current mouseX
  let interpY = null;
  let interpX = null;
  if (mouseX !== null) {
    interpX = mouseX;
    interpY = interpolateYOnCurve(pts, mouseX);
  }

  // Choose marker shape: ▼ for the higher line, ▲ for the lower line
  const midY = pts[Math.floor(pts.length / 2)]?.y ?? 0;
  const isHigherLine = midY < (yScale(0) + yScale(1)) / 2; // SVG Y is inverted
  const MarkerPath = isHigherLine
    ? 'M 0,-6 L 5,3 L -5,3 Z'
    : 'M 0,6 L 5,-3 L -5,-3 Z';

  // Static start-point info
  const startPt = pts[0];
  const startVal = Number(data[0]?.[dataKey]) || 0;

  // Reverse-map interpolated SVG Y → data-domain value for live label
  const yMin = height - margin.bottom;
  const yMax = margin.top;
  const liveVal = interpY !== null
    ? Math.round(yMinVal + ((yMin - interpY) / (yMin - yMax)) * (yMaxVal - yMinVal))
    : null;

  return (
    <g>
      {/* Area fill */}
      {fullAreaPath && (
        <path d={fullAreaPath} fill="url(#chart-area-gradient)" stroke="none" mask={mask} />
      )}

      {/* Solid line */}
      {solidPath && (
        <path d={solidPath} fill="none" stroke={stroke} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeLinejoin="round" mask={mask} filter="url(#glow)" />
      )}

      {/* Dashed projection */}
      {dashedPath && (
        <path d={dashedPath} fill="none" stroke={stroke} strokeWidth={strokeWidth}
          strokeDasharray={dashArray} strokeLinecap="round" strokeLinejoin="round" mask={mask} filter="url(#glow)" />
      )}

      {/* ── Start dot — rendered WITHOUT mask so edge-fade never clips it ── */}
      {startPt && (
        <g>
          {/* Outer glow ring */}
          <circle cx={startPt.x} cy={startPt.y} r={8} fill={stroke} opacity={0.15} />
          {/* Main dot */}
          <circle cx={startPt.x} cy={startPt.y} r={4.5} fill={stroke} stroke="var(--bg-card)" strokeWidth={2} />
          {/* Starting value label — always to the right of the dot */}
          <text
            x={startPt.x + 12}
            y={isHigherLine ? startPt.y - 6 : startPt.y + 14}
            fill={stroke}
            fontSize="11"
            fontWeight="700"
            fontFamily="var(--font-sans)"
            textAnchor="start"
          >
            {startVal}
          </text>
        </g>
      )}

      {/* ── Bklit-style triangle marker riding the curve ── */}
      {interpX !== null && interpY !== null && (
        <g
          transform={`translate(${interpX}, ${interpY})`}
          style={{ transition: 'transform 0.05s linear' }}
        >
          <path d={MarkerPath} fill={stroke} stroke="none" opacity="0.95" />

          {/* ── Live stat value label — flips side when near right edge ── */}
          {liveVal !== null && (
            <text
              x={interpX > (width * 0.65) ? -12 : 10}
              y={isHigherLine ? -10 : 18}
              fill={stroke}
              fontSize="12"
              fontWeight="800"
              fontFamily="var(--font-sans)"
              textAnchor={interpX > (width * 0.65) ? 'end' : 'start'}
              style={{
                paintOrder: 'stroke',
                stroke: 'var(--bg-card)',
                strokeWidth: 4,
                strokeLinejoin: 'round',
              }}
            >
              {liveVal}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

// ─── Grid ──────────────────────────────────────────────────────────────────────

export function Grid({ horizontal = true, vertical = false, numTicksRows = 5, stroke = 'var(--chart-grid, var(--border-color))' }) {
  const { margin, width, height, yScale, yMinVal, yMaxVal, xScale, data } = useChart();
  const xMin = margin.left, xMax = width - margin.right;
  const yMin = height - margin.bottom, yMax = margin.top;

  const yTicks = Array.from({ length: numTicksRows }, (_, i) =>
    yMinVal + (i / (numTicksRows - 1)) * (yMaxVal - yMinVal)
  );

  return (
    <g>
      {horizontal && yTicks.map((val, i) => (
        <line key={i} x1={xMin} y1={yScale(val)} x2={xMax} y2={yScale(val)}
          stroke={stroke} strokeWidth="1" strokeDasharray="4,4" />
      ))}
      {vertical && data.map((_, i) => (
        <line key={i} x1={xScale(i)} y1={yMax} x2={xScale(i)} y2={yMin}
          stroke={stroke} strokeWidth="1" strokeDasharray="4,4" />
      ))}
    </g>
  );
}

// ─── YAxis ─────────────────────────────────────────────────────────────────────

export function YAxis({ showLeft = true, showRight = true, numTicks = 5 }) {
  const { yScale, yMinVal, yMaxVal, margin, width } = useChart();
  const xLeft = margin.left - 12, xRight = width - margin.right + 12;
  const ticks = Array.from({ length: numTicks }, (_, i) =>
    yMinVal + (i / (numTicks - 1)) * (yMaxVal - yMinVal)
  );
  return (
    <g>
      {ticks.map((val, i) => {
        const y = yScale(val) + 3;
        return (
          <g key={i}>
            {showLeft && <text x={xLeft} y={y} textAnchor="end" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-sans)">{Math.round(val)}</text>}
            {showRight && <text x={xRight} y={y} textAnchor="start" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-sans)">{Math.round(val)}</text>}
          </g>
        );
      })}
    </g>
  );
}

// ─── XAxis ─────────────────────────────────────────────────────────────────────

export function XAxis() {
  const { data, xDataKey, margin, height, xScale } = useChart();
  const yPos = height - margin.bottom + 20;
  const step = Math.max(1, Math.ceil(data.length / 6));

  return (
    <g>
      {data.map((d, i) => {
        if (i % step !== 0 && i !== data.length - 1) return null;
        let label = d[xDataKey];
        if (label instanceof Date) label = label.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return (
          <text key={i} x={xScale(i)} y={yPos} textAnchor="middle"
            fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-sans)">
            {label}
          </text>
        );
      })}
    </g>
  );
}

// ─── ChartMarkers ──────────────────────────────────────────────────────────────

export function ChartMarkers({ items = [], size = 28 }) {
  const { data, xDataKey, xScale, height, margin } = useChart();
  return (
    <g>
      {items.map((marker, i) => {
        const idx = data.findIndex((d) => {
          const v = d[xDataKey];
          if (v instanceof Date && marker.date instanceof Date) return v.toDateString() === marker.date.toDateString();
          return String(v) === String(marker.date);
        });
        if (idx === -1) return null;
        const x = xScale(idx);
        return (
          <g key={i}>
            {marker.showLines !== false && (
              <line x1={x} y1={margin.top} x2={x} y2={height - margin.bottom}
                stroke={marker.color || 'var(--warning)'} strokeWidth="1.5" strokeDasharray="2,2" />
            )}
            <foreignObject x={x - size / 2} y={margin.top - size / 2 - 2} width={size} height={size} style={{ overflow: 'visible' }}>
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                backgroundColor: marker.color || '#fff',
                border: `1.5px solid ${marker.color || 'var(--border-color)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.875rem', cursor: 'pointer', boxShadow: 'var(--shadow-sm)',
              }}
                onClick={(e) => { e.stopPropagation(); if (marker.onClick) marker.onClick(); }}
                title={`${marker.title} — ${marker.description}`}
              >
                {marker.icon || '📍'}
              </div>
            </foreignObject>
          </g>
        );
      })}
    </g>
  );
}

// ─── ChartTooltip ──────────────────────────────────────────────────────────────

export function ChartTooltip({ children }) {
  const { hoveredIndex, mouseX, xScale, data, margin, height, xDataKey } = useChart();
  if (hoveredIndex === null || !data[hoveredIndex] || mouseX === null) return null;

  const activeData = data[hoveredIndex];
  const x = mouseX;

  const style = {
    position: 'absolute',
    left: `${x}px`,
    top: `${margin.top}px`,
    transform: x > 400 ? 'translateX(-108%)' : 'translateX(8%)',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    padding: '0.75rem',
    boxShadow: 'var(--shadow-md)',
    zIndex: 40,
    pointerEvents: 'none',
    minWidth: '150px',
    transition: 'left 0.05s linear',
  };

  return (
    <div style={style}>
      {children ? (
        React.isValidElement(children) ? React.cloneElement(children, { activeData }) : children
      ) : (
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
            {activeData[xDataKey] instanceof Date
              ? activeData[xDataKey].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : String(activeData[xDataKey])}
          </div>
          {Object.entries(activeData).map(([key, val]) => {
            if (['date', 'dayName', xDataKey].includes(key)) return null;
            return (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{key}:</span>
                <span style={{ fontWeight: 700 }}>{val}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
