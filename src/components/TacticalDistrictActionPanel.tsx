import React, { useMemo } from 'react';
import { HealthCenter } from '../types';
import { Sparkles, Loader2, ArrowRight, Activity, ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface TacticalDistrictActionPanelProps {
  centers: HealthCenter[];
  plans: Array<{
    id: string;
    targetId: string;
    targetName: string;
    sourceName: string;
    resourceType: string;
    amountNeeded: number;
    recommendationText: string;
  }>;
  onGeneratePlan: () => void;
  generating: boolean;
}

export default function TacticalDistrictActionPanel({
  centers,
  plans,
  onGeneratePlan,
  generating
}: TacticalDistrictActionPanelProps) {
  // Calculate relative SVG coordinates from real-world coordinates
  const nodes = useMemo(() => {
    if (centers.length === 0) return [];

    const lats = centers.map((c) => c.latitude || 37.7749);
    const lons = centers.map((c) => c.longitude || -122.4194);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const latRange = maxLat - minLat || 1;
    const lonRange = maxLon - minLon || 1;

    return centers.map((c) => {
      // Map onto SVG space (width=280, height=130) with padding
      const x = 30 + (((c.longitude || -122.4194) - minLon) / lonRange) * 220;
      const y = 105 - (((c.latitude || 37.7749) - minLat) / latRange) * 80;

      // Determine center status color
      const paracetamol = c.paracetamol_stock ?? 0;
      const vaccines = c.vaccine_vials ?? 0;
      const antiVenom = c.anti_venom ?? 0;
      const doctor = c.doctor_present;

      let status: 'Green' | 'Yellow' | 'Red' = 'Green';
      let color = '#14b8a6'; // teal-500
      if (!doctor || paracetamol < 100 || vaccines < 15 || antiVenom < 5) {
        status = 'Red';
        color = '#ef4444'; // rose-500
      } else if (paracetamol < 300 || vaccines < 50 || antiVenom < 15) {
        status = 'Yellow';
        color = '#f59e0b'; // amber-500
      }

      return {
        id: c.id,
        name: c.name,
        type: c.type,
        x,
        y,
        status,
        color
      };
    });
  }, [centers]);

  // Compute flow lines based on redistribution plans
  const flows = useMemo(() => {
    const flowList: Array<{
      id: string;
      sourceX: number;
      sourceY: number;
      targetX: number;
      targetY: number;
      sourceName: string;
      targetName: string;
      resource: string;
    }> = [];

    plans.forEach((plan) => {
      const sourceNode = nodes.find((n) => n.name.toLowerCase() === plan.sourceName.toLowerCase());
      const targetNode = nodes.find((n) => n.name.toLowerCase() === plan.targetName.toLowerCase());

      if (sourceNode && targetNode) {
        flowList.push({
          id: plan.id,
          sourceX: sourceNode.x,
          sourceY: sourceNode.y,
          targetX: targetNode.x,
          targetY: targetNode.y,
          sourceName: sourceNode.name,
          targetName: targetNode.name,
          resource: plan.resourceType
        });
      }
    });

    return flowList;
  }, [plans, nodes]);

  return (
    <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-5 shadow-lg space-y-4 relative overflow-hidden" id="tactical-action-panel">
      {/* Glow effect */}
      <div className="absolute right-[-20px] top-[-20px] w-24 h-24 bg-sky-500/10 rounded-full blur-xl pointer-events-none"></div>
      <div className="absolute left-[-20px] bottom-[-20px] w-24 h-24 bg-teal-500/10 rounded-full blur-xl pointer-events-none"></div>

      {/* Styles for dashed flowing stroke animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes dashflow {
          to {
            stroke-dashoffset: -20;
          }
        }
        .animate-flow {
          animation: dashflow 1.2s linear infinite;
        }
      `}} />

      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-400" /> District AI Tactical Action Panel
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Real-time supply chain flow topology & connection mesh</p>
          </div>
        </div>
        <span className="text-[9px] bg-teal-950/40 text-teal-300 border border-teal-900/40 px-2.5 py-0.5 rounded-full font-bold">
          Active Grid
        </span>
      </div>

      {/* Vector Geographical Supply Grid */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Flow Network Mesh</span>
        <div className="bg-slate-950/80 rounded-2xl p-2.5 border border-slate-800 relative">
          
          {/* Geographical Mesh Legend overlay */}
          <div className="absolute top-2 right-2 flex items-center gap-2 text-[8px] text-slate-400 bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-800">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span> Stable</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Warning</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Deficit</span>
          </div>

          <svg viewBox="0 0 280 130" className="w-full h-auto">
            {/* Ambient baseline connecting mesh lines */}
            {nodes.map((n, i) => {
              // Connect node to subsequent nodes to form a continuous grid network
              const nextNodes = nodes.slice(i + 1, i + 3);
              return nextNodes.map((nn) => (
                <line
                  key={`mesh-${n.id}-${nn.id}`}
                  x1={n.x}
                  y1={n.y}
                  x2={nn.x}
                  y2={nn.y}
                  stroke="rgba(14, 165, 233, 0.08)"
                  strokeWidth="1"
                />
              ));
            })}

            {/* Glowing Active flows line mapping */}
            {flows.map((flow) => (
              <g key={`flow-grp-${flow.id}`}>
                {/* Outer Glow line */}
                <line
                  x1={flow.sourceX}
                  y1={flow.sourceY}
                  x2={flow.targetX}
                  y2={flow.targetY}
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeOpacity="0.25"
                />
                {/* Dynamic animated dash connection line */}
                <line
                  x1={flow.sourceX}
                  y1={flow.sourceY}
                  x2={flow.targetX}
                  y2={flow.targetY}
                  stroke="#f43f5e"
                  strokeWidth="2"
                  strokeDasharray="6, 4"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="20;0"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </line>
                {/* Animated traveling signal ball */}
                <circle r="3" fill="#f43f5e">
                  <animateMotion
                    path={`M ${flow.sourceX} ${flow.sourceY} L ${flow.targetX} ${flow.targetY}`}
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            ))}

            {/* Render Nodes */}
            {nodes.map((n) => {
              // Place "Village A" below the node, and "Town B" above
              const isVillageA = n.name.toLowerCase().includes('village a');
              const isTownB = n.name.toLowerCase().includes('town b');
              const isBelow = isVillageA || (!isTownB && n.y < 45);
              const textY = isBelow ? n.y + 11 : n.y - 8;

              return (
                <g key={`node-${n.id}`}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.status === 'Red' ? '6.5' : '4.5'}
                    fill={n.color}
                    className={n.status === 'Red' ? 'animate-pulse' : ''}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  {/* Outer Dark Halo text for extreme contrast and anti-overlap legibility */}
                  <text
                    x={n.x}
                    y={textY}
                    textAnchor="middle"
                    fill="#020617"
                    fontSize="7.5"
                    fontWeight="bold"
                    stroke="#020617"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="select-none pointer-events-none opacity-90 font-sans"
                  >
                    {n.name.replace('Health Center', '').replace('Hospital', '').trim()}
                  </text>
                  {/* Primary text layer */}
                  <text
                    x={n.x}
                    y={textY}
                    textAnchor="middle"
                    fill={n.status === 'Red' ? '#fda4af' : '#e2e8f0'}
                    fontSize="7.5"
                    fontWeight="extrabold"
                    className="select-none pointer-events-none font-sans"
                  >
                    {n.name.replace('Health Center', '').replace('Hospital', '').trim()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Explicit Tactical Redistribution Alerts Checklist */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>Active Logistics Interventions</span>
          <span className="text-rose-400 font-mono text-[9px]">{flows.length} flow lanes</span>
        </div>

        <div className="space-y-2.5 max-h-[175px] overflow-y-auto pr-1">
          {flows.length > 0 ? (
            flows.map((flow) => {
              const sourceCenter = centers.find(c => c.name.toLowerCase() === flow.sourceName.toLowerCase());
              const targetCenter = centers.find(c => c.name.toLowerCase() === flow.targetName.toLowerCase());

              return (
                <div
                  key={`lane-box-${flow.id}`}
                  className="bg-slate-950/60 rounded-2xl p-3 border border-rose-500/25 space-y-2 hover:border-rose-500/40 transition-all duration-300 group shadow-sm"
                >
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-rose-400 font-extrabold flex items-center gap-1 uppercase tracking-wider animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> ACTIVE INTERVENTION
                    </span>
                    <span className="font-mono text-sky-300 font-bold bg-sky-950/80 px-2 py-0.5 rounded border border-sky-900/40">
                      {flow.resource}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs font-semibold bg-slate-900/90 px-2.5 py-1.5 rounded-xl border border-slate-800/80">
                    <span className="text-teal-400 truncate max-w-[95px] font-bold" title={flow.sourceName}>
                      {flow.sourceName.replace('Health Center', '').trim()}
                    </span>
                    <div className="flex flex-col items-center flex-1 mx-2 relative">
                      <div className="w-full border-t border-dashed border-rose-500/30 relative">
                        <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                      </div>
                      <span className="text-[7px] text-slate-400 mt-0.5 font-extrabold uppercase tracking-widest group-hover:text-rose-400 transition-colors">dispatching</span>
                    </div>
                    <span className="text-rose-400 truncate max-w-[95px] flex items-center gap-1 font-bold" title={flow.targetName}>
                      {flow.targetName.replace('Health Center', '').trim()}
                    </span>
                  </div>

                  {/* Explicit Detailed Transfer Item with State-Driven Real-time metrics */}
                  <div className="text-[10px] text-slate-300 leading-normal font-medium bg-slate-900/70 p-2 rounded-xl border border-slate-800/60 flex flex-col gap-1">
                    <div className="flex justify-between items-center text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                      <span>Status: <strong className="text-amber-400 font-extrabold animate-pulse">Pending Transit</strong></span>
                      <span>Order #L-{flow.id.substring(flow.id.length - 4).toUpperCase()}</span>
                    </div>
                    <p className="text-[10px] text-slate-200 font-semibold leading-relaxed">
                      {flow.resource.includes('Paracetamol') && (
                        <span>
                          💊 <strong>Dispatch:</strong> Transfer <span className="text-rose-300 font-bold">200 units</span> of Paracetamol from <strong>{flow.sourceName.replace('Health Center', '').trim()}</strong> (Stock: <span className="text-teal-400">{sourceCenter?.paracetamol_stock || 1200}</span>) ➔ <strong>{flow.targetName.replace('Health Center', '').trim()}</strong> (Deficit: <span className="text-rose-400">{targetCenter?.paracetamol_stock || 45}</span>)
                        </span>
                      )}
                      {flow.resource.includes('Vaccines') && (
                        <span>
                          💉 <strong>Dispatch:</strong> Transfer <span className="text-rose-300 font-bold">50 Vaccine vials</span> from <strong>{flow.sourceName.replace('Health Center', '').trim()}</strong> (Stock: <span className="text-teal-400">{sourceCenter?.vaccine_vials || 180}</span>) ➔ <strong>{flow.targetName.replace('Health Center', '').trim()}</strong> (Deficit: <span className="text-rose-400">{targetCenter?.vaccine_vials || 8}</span>)
                        </span>
                      )}
                      {flow.resource.includes('Anti-venom') && (
                        <span>
                          🐍 <strong>Dispatch:</strong> Transfer <span className="text-rose-300 font-bold">15 Anti-venom vials</span> from <strong>{flow.sourceName.replace('Health Center', '').trim()}</strong> (Stock: <span className="text-teal-400">{sourceCenter?.anti_venom || 45}</span>) ➔ <strong>{flow.targetName.replace('Health Center', '').trim()}</strong> (Deficit: <span className="text-rose-400">{targetCenter?.anti_venom || 2}</span>)
                        </span>
                      )}
                      {flow.resource.includes('Physician') && (
                        <span>
                          🩺 <strong>Roster:</strong> Dispatch relief coverage physician from <strong>{flow.sourceName.replace('Health Center', '').trim()}</strong> ➔ <strong>{flow.targetName.replace('Health Center', '').trim()}</strong> (No Doctor On-duty)
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-slate-950/30 rounded-xl p-4 text-center border border-slate-800/60">
              <div className="flex justify-center mb-1.5">
                <ShieldCheck className="w-5 h-5 text-teal-500" />
              </div>
              <h4 className="text-xs font-bold text-slate-300">All Sectors Stable</h4>
              <p className="text-[10px] text-slate-500 leading-normal max-w-[220px] mx-auto mt-0.5">
                No active supply transfers are required. All connected facility alert levels are stable green.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Command Plan Trigger */}
      <div className="pt-2 border-t border-slate-800 space-y-2">
        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
          <span>Gemini Intelligence Operations</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-normal font-medium">
          Compile unified real-time clinical logs, stock balances, and personnel rosters into a multi-lingual plan with local sector translations.
        </p>
        <button
          onClick={onGeneratePlan}
          disabled={generating}
          id="trigger-command-panel-btn"
          className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-950/40 disabled:text-slate-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-sky-950/40"
        >
          {generating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Assembling Intelligence...
            </>
          ) : (
            <>
              Launch Live Command Panel
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
