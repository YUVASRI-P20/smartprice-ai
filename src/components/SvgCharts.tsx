interface SvgChartDataPoint {
  date?: string;
  month?: string;
  avgPrice?: number;
  savings?: number;
  lowestPrice?: number;
}

interface LineChartProps {
  data: SvgChartDataPoint[];
}

export function SavingsLineChart({ data }: LineChartProps) {
  if (!data || data.length === 0) return null;

  const width = 500;
  const height = 180;
  const padding = 30;

  // Extract extremes
  const values = data.map(d => [d.avgPrice || 0, d.lowestPrice || 0]).flat();
  const maxVal = Math.max(...values, 100);
  const minVal = Math.min(...values, 0) * 0.9;
  const valRange = maxVal - minVal;

  const getX = (index: number) => padding + (index * (width - padding * 2)) / (data.length - 1);
  const getY = (val: number) => height - padding - ((val - minVal) * (height - padding * 2)) / valRange;

  // Build svg paths
  let avgPath = '';
  let lowestPath = '';

  data.forEach((d, idx) => {
    const x = getX(idx);
    const yAvg = getY(d.avgPrice || 0);
    const yLowest = getY(d.lowestPrice || 0);

    if (idx === 0) {
      avgPath = `M ${x} ${yAvg}`;
      lowestPath = `M ${x} ${yLowest}`;
    } else {
      avgPath += ` L ${x} ${yAvg}`;
      lowestPath += ` L ${x} ${yLowest}`;
    }
  });

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.05)" />
        <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="rgba(255,255,255,0.05)" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.1)" />

        {/* Fill areas under line */}
        {data.length > 1 && (
          <>
            <path
              d={`${avgPath} L ${getX(data.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`}
              fill="url(#avgGrad)"
            />
            <path
              d={`${lowestPath} L ${getX(data.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`}
              fill="url(#lowGrad)"
            />
          </>
        )}

        {/* Draw Line paths */}
        <path d={avgPath} fill="none" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" />
        <path d={lowestPath} fill="none" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" />

        {/* Data nodes */}
        {data.map((d, idx) => (
          <g key={idx}>
            <circle
              cx={getX(idx)}
              cy={getY(d.avgPrice || 0)}
              r="3.5"
              fill="#1E1B4B"
              stroke="#8B5CF6"
              strokeWidth="2"
            />
            <circle
              cx={getX(idx)}
              cy={getY(d.lowestPrice || 0)}
              r="3.5"
              fill="#083344"
              stroke="#06B6D4"
              strokeWidth="2"
            />
            
            {/* Horizontal timeline labels */}
            {idx % 2 === 0 && d.date && (
              <text
                x={getX(idx)}
                y={height - 8}
                fill="#94A3B8"
                fontSize="9"
                fontFamily="monospace"
                textAnchor="middle"
              >
                {d.date}
              </text>
            )}
          </g>
        ))}

        {/* Left vertical metrics */}
        <text x={padding - 5} y={padding + 4} fill="#64748B" fontSize="8" fontFamily="monospace" textAnchor="end">
          ₹{Math.round(maxVal / 1000)}k
        </text>
        <text x={padding - 5} y={height / 2 + 3} fill="#64748B" fontSize="8" fontFamily="monospace" textAnchor="end">
          ₹{Math.round((minVal + valRange / 2) / 1000)}k
        </text>
        <text x={padding - 5} y={height - padding + 3} fill="#64748B" fontSize="8" fontFamily="monospace" textAnchor="end">
          ₹{Math.round(minVal / 1000)}k
        </text>
      </svg>
      {/* Legend */}
      <div className="flex justify-center gap-4 mt-2 text-[10px] font-mono">
        <div className="flex items-center gap-1.5 text-purple-400">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          Average Price Trend
        </div>
        <div className="flex items-center gap-1.5 text-cyan-400">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
          Lowest Store Price
        </div>
      </div>
    </div>
  );
}

interface DonutChartProps {
  data: { category: string; count: number }[];
}

export function CategoryDonutChart({ data }: DonutChartProps) {
  if (!data || data.length === 0) return null;

  const total = data.reduce((a, b) => a + b.count, 0);
  const colors = ['#6366F1', '#8B5CF6', '#06B6D4', '#F59E0B', '#10B981'];

  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center py-2">
      {/* Donut SVG */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
          {data.map((item, idx) => {
            const percent = (item.count / total) * 100;
            const strokeDash = `${percent} ${100 - percent}`;
            const strokeOffset = 100 - accumulatedPercent;
            accumulatedPercent += percent;

            return (
              <circle
                key={idx}
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke={colors[idx % colors.length]}
                strokeWidth="12"
                strokeDasharray={strokeDash}
                strokeDashoffset={strokeOffset}
                pathLength="100"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <div className="absolute text-center">
          <span className="block text-xl font-bold font-display text-white">{total}</span>
          <span className="text-[9px] font-mono uppercase text-slate-400 tracking-wider">Saved</span>
        </div>
      </div>

      {/* Legend list */}
      <div className="flex-1 space-y-2 max-w-[160px] text-left">
        {data.map((item, idx) => (
          <div key={idx} className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2 truncate">
              <span className="w-2.5 h-2.5 rounded shrink-0" style={{ backgroundColor: colors[idx % colors.length] }}></span>
              <span className="text-slate-300 truncate">{item.category}</span>
            </div>
            <span className="font-mono text-slate-400 font-semibold">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BarChartProps {
  data: { month: string; savings: number }[];
}

export function MonthlySavingsBarChart({ data }: BarChartProps) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map(d => d.savings), 100);
  const colors = ['bg-indigo-600', 'bg-indigo-500', 'bg-purple-600', 'bg-purple-500', 'bg-cyan-500'];

  return (
    <div className="w-full flex items-end justify-between h-40 pt-6 px-1">
      {data.map((d, idx) => {
        const heightPercent = Math.max(10, Math.round((d.savings / maxVal) * 100));
        return (
          <div key={idx} className="flex flex-col items-center flex-1 group">
            {/* Tooltip on hover */}
            <div className="absolute -mt-8 opacity-0 group-hover:opacity-100 transition bg-slate-900 border border-white/10 rounded px-1.5 py-0.5 text-[9px] font-mono text-white z-10 pointer-events-none">
              ₹{d.savings.toLocaleString()}
            </div>
            {/* Column bar */}
            <div className="w-8 sm:w-10 rounded-t-lg bg-gradient-to-t from-indigo-600 to-cyan-400 opacity-80 group-hover:opacity-100 shadow-md group-hover:shadow-cyan-500/20 transition-all cursor-pointer" style={{ height: `${heightPercent}px` }}></div>
            {/* Label */}
            <span className="text-[10px] text-slate-400 font-mono mt-2">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
}
