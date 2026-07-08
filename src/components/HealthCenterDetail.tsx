import { HealthCenter, typeConfigs } from '../types';
import { X, MapPin, Phone, Mail, Globe, Clock, Star, Heart, Check, Navigation, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

interface HealthCenterDetailProps {
  center: HealthCenter;
  onClose: () => void;
}

export default function HealthCenterDetail({ center, onClose }: HealthCenterDetailProps) {
  const [favorite, setFavorite] = useState<boolean>(false);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'hospital': return '🏥';
      case 'clinic': return '⚕️';
      case 'dental': return '🦷';
      case 'pharmacy': return '💊';
      case 'urgent care': return '⚡';
      case 'therapy': return '🧘';
      default: return '🏢';
    }
  };

  const handleContactAction = (type: 'call' | 'email' | 'navigate') => {
    if (type === 'call') {
      setContactSuccess(`Simulating phone call to ${center.phone}...`);
    } else if (type === 'email') {
      setContactSuccess(`Simulating draft email to ${center.email}...`);
    } else {
      setContactSuccess(`Calculating directions to ${center.latitude}, ${center.longitude}...`);
    }
    setTimeout(() => {
      setContactSuccess(null);
    }, 4000);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 24, stiffness: 220 }}
      className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-100 dark:border-slate-800 z-50 flex flex-col h-full text-slate-800 dark:text-slate-100"
      id="health-center-detail-drawer"
    >
      {/* Detail Header */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/30">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getTypeIcon(center.type)}</span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded border border-sky-100 dark:border-sky-900/30">
              {center.type}
            </span>
            <div className="text-xs text-slate-400 mt-0.5">ID: {center.id}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFavorite(!favorite)}
            id="toggle-fav-btn"
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              favorite
                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-4.5 h-4.5 ${favorite ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={onClose}
            id="close-detail-btn"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Detail Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Title and Rating */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 leading-snug mb-2">{center.name}</h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 fill-current ${
                    i < Math.round(center.rating) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{center.rating.toFixed(1)} / 5.0</span>
          </div>
        </div>

        {/* Status Warning Banner for Inactive / Emergency Only */}
        {center.status === 'Emergency Only' && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl flex gap-3 text-amber-800 dark:text-amber-300 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Emergency Only Status:</span> This facility is currently operating under restricted emergency protocols. Contact before arrival.
            </div>
          </div>
        )}
        {center.status === 'Inactive' && (
          <div className="p-3 bg-slate-50 dark:bg-slate-950/10 border border-slate-200 dark:border-slate-800 rounded-xl flex gap-3 text-slate-600 dark:text-slate-400 text-xs">
            <AlertTriangle className="w-5 h-5 text-slate-400 shrink-0" />
            <div>
              <span className="font-bold">Temporarily Inactive:</span> This health center is reported as temporarily closed. Please seek alternatives.
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">About Facility</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/30 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
            {center.description}
          </p>
        </div>

        {/* Real-Time Resource Levels */}
        {(() => {
          const currentConfig = typeConfigs[center.type] || typeConfigs['Clinic'];
          
          let b1_label = currentConfig.label1;
          let b1_icon = b1_label.includes('Dental') ? '🦷' : b1_label.includes('Therapy') ? '🧘' : '💊';
          let b1_val = center.paracetamol_stock ?? 0;
          let b1_unit = b1_label.includes('Kit') ? 'kits' : 'units';
          let b1_max = b1_label.includes('Dental') ? 1000 : b1_label.includes('Therapy') ? 800 : 2000;
          let b1_targetText = `Target: ${b1_max.toLocaleString()} ${b1_unit}`;

          let b2_label = currentConfig.label2;
          let b2_icon = b2_label.includes('Vials') ? '💉' : b2_label.includes('Chairs') ? '🪑' : '🛏️';
          let b2_val = center.available_beds ?? 0;
          let b2_unit = b2_label.includes('Beds') ? 'beds' : b2_label.includes('Vials') ? 'vials' : b2_label.includes('Chairs') ? 'chairs' : 'mats';
          let b2_max = b2_label.includes('Beds') ? 50 : b2_label.includes('Vials') ? 500 : b2_label.includes('Chairs') ? 15 : 30;
          let b2_targetText = `${b2_label.includes('Beds') || b2_label.includes('Chairs') || b2_label.includes('Mats') ? 'Capacity' : 'Target'}: ${b2_max.toLocaleString()} ${b2_unit}`;

          let b3_label = center.type === 'Pharmacy' ? 'Pharmacist Status' : `${currentConfig.label3} Status`;
          let b3_valText = center.doctor_present 
            ? (center.type === 'Pharmacy' ? 'On Duty' : 'On Site') 
            : (center.type === 'Pharmacy' ? 'No Pharmacist' : `No ${currentConfig.label3}`);
          let b3_color = center.doctor_present ? 'text-teal-600 dark:text-teal-400' : 'text-rose-500 dark:text-rose-400';
          let b3_dot = center.doctor_present ? 'bg-teal-500 ring-teal-100 dark:ring-teal-950/50' : 'bg-rose-400 ring-rose-100 dark:ring-rose-950/50 animate-pulse';

          const isClinicalType = ['Clinic', 'Hospital', 'Urgent Care', 'Other'].includes(center.type);
          let showB5 = isClinicalType || center.type === 'Pharmacy';
          let b5_label = 'Vaccine Vials';
          let b5_icon = '💉';
          let b5_val = center.vaccine_vials ?? 0;
          let b5_unit = 'vials';
          let b5_max = 500;
          let b5_targetText = 'Target: 500 vials';

          if (center.type === 'Pharmacy') {
            b5_label = 'Prescriptions Filled';
            b5_icon = '📋';
            b5_val = Math.round((center.daily_footfall ?? 0) * 1.4);
            b5_unit = 'scripts/day';
            b5_max = 300;
            b5_targetText = 'Capacity: 300 scripts';
          }

          return (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Real-Time Resource Levels</h3>
              <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                {/* Block 1 */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">{b1_icon} {b1_label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      {b1_val.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500">{b1_unit}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-teal-500"
                      style={{ width: `${Math.min(100, (b1_val / b1_max) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{b1_targetText}</span>
                </div>

                {/* Block 2 */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">{b2_icon} {b2_label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      {b2_val}
                    </span>
                    <span className="text-xs text-slate-500">{b2_unit}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-sky-500"
                      style={{ width: `${Math.min(100, (b2_val / b2_max) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{b2_targetText}</span>
                </div>

                {/* Block 3 */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-3xs col-span-1">
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block">{b3_label}</span>
                    <span className={`text-sm font-bold block mt-1 ${b3_color}`}>
                      {b3_valText}
                    </span>
                  </div>
                  <span className={`w-3 h-3 rounded-full ring-4 ${b3_dot}`} />
                </div>

                {/* Block 4 */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">👥 Daily Footfall</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      {center.daily_footfall ?? 0}
                    </span>
                    <span className="text-xs text-slate-500">pax/day</span>
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Average visits</span>
                </div>

                {/* Block 5 (Vaccine Vials or custom) */}
                {showB5 && (
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs">
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">{b5_icon} {b5_label}</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                        {b5_val}
                      </span>
                      <span className="text-xs text-slate-500">{b5_unit}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-teal-500"
                        style={{ width: `${Math.min(100, (b5_val / b5_max) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{b5_targetText}</span>
                  </div>
                )}

                {/* Anti-venom Vials */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">🐍 Anti-Venom Stock</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      {center.anti_venom ?? 0}
                    </span>
                    <span className="text-xs text-slate-500">vials</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-teal-500"
                      style={{ width: `${Math.min(100, (((center.anti_venom ?? 0)) / 100) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Target: 100 vials</span>
                </div>

                {/* Staff Attendance Rate */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-3xs col-span-2">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block mb-1">📋 Staff Attendance Ratio</span>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {center.staff_attendance || '95% On-duty'}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Daily Remarks Section */}
        {center.remarks && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Daily Operational Remarks</h3>
            <p className="text-sm italic text-slate-600 dark:text-slate-300 bg-teal-50/40 dark:bg-teal-950/20 p-4 rounded-xl border border-teal-100/50 dark:border-teal-900/30 leading-relaxed">
              " {center.remarks} "
            </p>
          </div>
        )}

        {/* Quick Contact simulation bar */}
        {contactSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-teal-50 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300 text-xs font-medium rounded-xl border border-teal-200 dark:border-teal-900/40 flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-teal-600" />
            {contactSuccess}
          </motion.div>
        )}

        {/* Contacts Grid */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Contact & Location</h3>
          <div className="space-y-2.5">
            <button
              onClick={() => handleContactAction('call')}
              className="w-full flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left transition-colors group cursor-pointer"
            >
              <Phone className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">Phone Number</div>
                <div className="text-sm font-semibold text-sky-500 dark:text-sky-400 group-hover:underline">
                  {center.phone || center.contact || "+91 98765 43210"}
                </div>
              </div>
            </button>

            <button
              onClick={() => handleContactAction('email')}
              className="w-full flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left transition-colors group cursor-pointer"
            >
              <Mail className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">Email Address</div>
                <div className="text-sm font-semibold text-sky-500 dark:text-sky-400 group-hover:underline">
                  {center.email || "info@district-health.org"}
                </div>
              </div>
            </button>

            <a
              href={center.website || "https://district-health.org"}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left transition-colors group"
            >
              <Globe className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">Official Website</div>
                <div className="text-sm font-semibold text-sky-500 dark:text-sky-400 group-hover:underline truncate max-w-[260px]">
                  {center.website || "https://district-health.org"}
                </div>
              </div>
            </a>

            <div className="w-full flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-left transition-colors">
              <MapPin className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="text-xs text-slate-400">Full Address</div>
                <div className="text-sm text-slate-700 dark:text-slate-300 font-medium">{center.address || center.location || "District Zone A"}</div>
                <button
                  onClick={() => handleContactAction('navigate')}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 font-semibold transition-colors cursor-pointer"
                >
                  <Navigation className="w-3 h-3" /> Get Directions
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Operating Hours */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Operating Hours</h3>
          <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800 rounded-xl p-4 divide-y divide-slate-200/60 dark:divide-slate-800 space-y-2.5">
            <div className="flex justify-between text-sm pt-0">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Weekdays (Mon-Fri)
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{center.operatingHours.weekday}</span>
            </div>
            <div className="flex justify-between text-sm pt-2.5">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Weekends (Sat-Sun)
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{center.operatingHours.weekend}</span>
            </div>
          </div>
        </div>

        {/* Services Chips */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Services Offered</h3>
          <div className="flex flex-wrap gap-1.5">
            {center.services.map((service, idx) => (
              <span
                key={idx}
                className="text-xs font-medium text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/40 px-3 py-1 rounded-full flex items-center gap-1"
              >
                <span className="w-1 h-1 rounded-full bg-sky-500"></span>
                {service}
              </span>
            ))}
          </div>
        </div>

        {/* Geographic Coordinates details */}
        <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/30 space-y-2">
          <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">Coordinates Details</div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Latitude</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{center.latitude.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Longitude</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{center.longitude.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
