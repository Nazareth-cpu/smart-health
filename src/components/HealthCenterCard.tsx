import React from 'react';
import { HealthCenter, typeConfigs } from '../types';
import { MapPin, Phone, Star, Building2, ShieldAlert, CheckCircle, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface HealthCenterCardProps {
  key?: string;
  center: HealthCenter;
  onSelect: (center: HealthCenter) => void;
  onEdit: (center: HealthCenter) => void;
  onDelete: (id: string) => void | Promise<void>;
}

export default function HealthCenterCard({ center, onSelect, onEdit, onDelete }: HealthCenterCardProps) {
  const getStatusBadge = (status: HealthCenter['status']) => {
    switch (status) {
      case 'Active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-900/50">
            <CheckCircle className="w-3.5 h-3.5" />
            Active
          </span>
        );
      case 'Emergency Only':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40">
            <ShieldAlert className="w-3.5 h-3.5" />
            Emergency Only
          </span>
        );
      case 'Inactive':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            <HelpCircle className="w-3.5 h-3.5" />
            Inactive
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'hospital':
        return '🏥';
      case 'clinic':
        return '⚕️';
      case 'dental':
        return '🦷';
      case 'pharmacy':
        return '💊';
      case 'urgent care':
        return '⚡';
      case 'therapy':
        return '🧘';
      default:
        return '🏢';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white dark:bg-slate-900 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800/80 hover:shadow-md hover:border-slate-200/80 hover:dark:border-slate-700 transition-all flex flex-col overflow-hidden h-full text-slate-800 dark:text-slate-100"
      id={`center-card-${center.id}`}
    >
      {/* Header Info */}
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-950/40 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-800/60">
            <span className="mr-0.5">{getTypeIcon(center.type)}</span>
            {center.type}
          </span>
          {getStatusBadge(center.status)}
        </div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 line-clamp-1 mb-1 hover:text-sky-500 dark:hover:text-sky-400 transition-colors cursor-pointer" onClick={() => onSelect(center)}>
          {center.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 fill-current ${
                  i < Math.round(center.rating) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{center.rating.toFixed(1)}</span>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {center.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{center.address || center.location || "District Zone A"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-xs">
            <Phone className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span>{center.phone || center.contact || "+91 98765 43210"}</span>
          </div>
        </div>

        {/* Real-time Custom Health Metrics Grid */}
        {(() => {
          const currentConfig = typeConfigs[center.type] || typeConfigs['Clinic'];

          let b1_label = currentConfig.label1;
          let b1_icon = b1_label.includes('Dental') ? '🦷' : b1_label.includes('Therapy') ? '🧘' : '💊';
          let b1_val = center.paracetamol_stock ?? 0;
          let b1_unit = b1_label.includes('Kit') ? 'kits' : 'units';
          let b1_max = b1_label.includes('Dental') ? 1000 : b1_label.includes('Therapy') ? 800 : 2000;
          let b1_color = b1_val > (b1_max * 0.25) ? 'bg-teal-500' : b1_val > (b1_max * 0.05) ? 'bg-amber-500' : 'bg-rose-500';

          let b2_label = currentConfig.label2;
          let b2_icon = b2_label.includes('Vials') ? '💉' : b2_label.includes('Chairs') ? '🪑' : '🛏️';
          let b2_val = center.available_beds ?? 0;
          let b2_unit = b2_label.includes('Beds') ? 'beds' : b2_label.includes('Vials') ? 'vials' : b2_label.includes('Chairs') ? 'chairs' : 'mats';
          let b2_max = b2_label.includes('Beds') ? 50 : b2_label.includes('Vials') ? 500 : b2_label.includes('Chairs') ? 15 : 30;
          let b2_color = b2_val > (b2_max * 0.2) ? 'bg-sky-500' : b2_val > 0 ? 'bg-amber-500' : 'bg-rose-500';

          let b3_label = center.type === 'Pharmacy' ? 'Pharmacist On Duty' : `${currentConfig.label3} Status`;
          let b3_valText = center.doctor_present 
            ? (center.type === 'Pharmacy' ? 'On Duty' : 'On Site') 
            : (center.type === 'Pharmacy' ? 'No Pharmacist' : `No ${currentConfig.label3}`);
          let b3_color = center.doctor_present ? 'text-teal-600 dark:text-teal-400' : 'text-rose-500 dark:text-rose-400';
          let b3_dot = center.doctor_present ? 'bg-teal-500 ring-teal-100/50 dark:ring-teal-950/50' : 'bg-rose-400 ring-rose-100/50 dark:ring-rose-950/50 animate-pulse';

          let b4_label = currentConfig.label4;
          let b4_icon = '👥';
          let b4_val = center.daily_footfall ?? 0;
          let b4_unit = 'pax/day';

          return (
            <div className="mt-4 pt-4 border-t border-dashed border-slate-150 dark:border-slate-800 grid grid-cols-2 gap-2 mb-4">
              {/* Block 1 */}
              <div className="bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <span>{b1_icon}</span> {b1_label}
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {b1_val.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">{b1_unit}</span>
                </div>
                <div className="w-full bg-slate-200/60 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${b1_color}`}
                    style={{ width: `${Math.min(100, (b1_val / b1_max) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Block 2 */}
              <div className="bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <span>{b2_icon}</span> {b2_label}
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {b2_val}
                  </span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">{b2_unit}</span>
                </div>
                <div className="w-full bg-slate-200/60 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${b2_color}`}
                    style={{ width: `${Math.min(100, (b2_val / b2_max) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Block 3 */}
              <div className="bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 flex items-center gap-2 justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {b3_label}
                  </span>
                  <span className={`text-xs font-bold mt-0.5 ${b3_color}`}>
                    {b3_valText}
                  </span>
                </div>
                <span className={`w-2.5 h-2.5 rounded-full ring-4 ${b3_dot}`} />
              </div>

              {/* Block 4 */}
              <div className="bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <span>{b4_icon}</span> {b4_label}
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {b4_val}
                  </span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">{b4_unit}</span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Services Tag list */}
        <div className="flex flex-wrap gap-1 mb-2">
          {center.services.slice(0, 3).map((service, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium text-sky-700 dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-100/60 dark:border-sky-900/40 px-2 py-0.5 rounded-full"
            >
              {service}
            </span>
          ))}
          {center.services.length > 3 && (
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-150 dark:border-slate-700 px-2 py-0.5 rounded-full">
              +{center.services.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800 px-5 py-3.5 flex justify-between items-center gap-2">
        <button
          onClick={() => onSelect(center)}
          id={`view-btn-${center.id}`}
          className="text-xs font-semibold text-sky-500 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 transition-colors px-2 py-1 rounded-md hover:bg-sky-50/50 dark:hover:bg-sky-950/20"
        >
          View Details
        </button>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onEdit(center)}
            id={`edit-btn-${center.id}`}
            className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 transition-colors px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-3xs"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(center.id!)}
            id={`delete-btn-${center.id}`}
            className="text-xs font-medium text-rose-600 hover:text-rose-800 transition-colors px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-800 hover:bg-rose-50/50 dark:hover:bg-rose-950/30 shadow-3xs"
          >
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}
