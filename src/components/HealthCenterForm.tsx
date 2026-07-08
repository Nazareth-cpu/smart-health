import React, { useState, useEffect } from 'react';
import { HealthCenter, typeConfigs } from '../types';
import { X, Plus, Trash2, Calendar, MapPin, Tag } from 'lucide-react';
import { motion } from 'motion/react';

interface HealthCenterFormProps {
  centerToEdit?: HealthCenter | null;
  onSave: (center: HealthCenter) => void;
  onClose: () => void;
}

export default function HealthCenterForm({ centerToEdit, onSave, onClose }: HealthCenterFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Clinic');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [rating, setRating] = useState(4.5);
  const [status, setStatus] = useState<HealthCenter['status']>('Active');
  const [weekdayHours, setWeekdayHours] = useState('8:00 AM - 5:00 PM');
  const [weekendHours, setWeekendHours] = useState('Closed');
  const [latitude, setLatitude] = useState(37.7749);
  const [longitude, setLongitude] = useState(-122.4194);

  // Custom smart health parameters
  const [paracetamolStock, setParacetamolStock] = useState(0);
  const [availableBeds, setAvailableBeds] = useState(0);
  const [doctorPresent, setDoctorPresent] = useState(false);
  const [dailyFootfall, setDailyFootfall] = useState(0);
  const [vaccineVials, setVaccineVials] = useState(0);
  const [antiVenom, setAntiVenom] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [staffAttendance, setStaffAttendance] = useState('100%');
  
  // Tag manager for services
  const [services, setServices] = useState<string[]>([]);
  const [newService, setNewService] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Set initial fields if editing
  useEffect(() => {
    if (centerToEdit) {
      setName(centerToEdit.name || '');
      setType(centerToEdit.type || 'Clinic');
      setDescription(centerToEdit.description || '');
      setAddress(centerToEdit.address || '');
      setPhone(centerToEdit.phone || '');
      setEmail(centerToEdit.email || '');
      setWebsite(centerToEdit.website || '');
      setRating(centerToEdit.rating || 5.0);
      setStatus(centerToEdit.status || 'Active');
      setWeekdayHours(centerToEdit.operatingHours?.weekday || '8:00 AM - 5:00 PM');
      setWeekendHours(centerToEdit.operatingHours?.weekend || 'Closed');
      setServices(centerToEdit.services || []);
      setLatitude(centerToEdit.latitude || 37.7749);
      setLongitude(centerToEdit.longitude || -122.4194);
      setParacetamolStock(centerToEdit.paracetamol_stock ?? 0);
      setAvailableBeds(centerToEdit.available_beds ?? 0);
      setDoctorPresent(centerToEdit.doctor_present ?? false);
      setDailyFootfall(centerToEdit.daily_footfall ?? 0);
      setVaccineVials(centerToEdit.vaccine_vials ?? 0);
      setAntiVenom(centerToEdit.anti_venom ?? 0);
      setRemarks(centerToEdit.remarks || '');
      setStaffAttendance(centerToEdit.staff_attendance || '100%');
    } else {
      // Set sensible defaults for new facilities
      setName('');
      setType('Clinic');
      setDescription('');
      setAddress('');
      setPhone('');
      setEmail('');
      setWebsite('');
      setRating(4.5);
      setStatus('Active');
      setWeekdayHours('8:00 AM - 5:00 PM');
      setWeekendHours('Closed');
      setServices([]);
      setLatitude(37.7749);
      setLongitude(-122.4194);
      setParacetamolStock(250);
      setAvailableBeds(5);
      setDoctorPresent(true);
      setDailyFootfall(45);
      setVaccineVials(120);
      setAntiVenom(24);
      setRemarks('');
      setStaffAttendance('100%');
    }
  }, [centerToEdit]);

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanService = newService.trim();
    if (cleanService && !services.includes(cleanService)) {
      setServices([...services, cleanService]);
      setNewService('');
    }
  };

  const handleRemoveService = (serviceToRemove: string) => {
    setServices(services.filter(s => s !== serviceToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!name.trim()) {
      setError('Please provide a health center name.');
      return;
    }
    if (!address.trim()) {
      setError('Please provide a complete physical address.');
      return;
    }
    if (!phone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }
    if (services.length === 0) {
      setError('Please add at least one service tag.');
      return;
    }

    const savedCenter: HealthCenter = {
      ...(centerToEdit && { id: centerToEdit.id }),
      name: name.trim(),
      type,
      description: description.trim() || 'No description provided.',
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim() || 'contact@facility.org',
      website: website.trim() || 'https://google.com',
      rating: Number(rating) || 5.0,
      services,
      operatingHours: {
        weekday: weekdayHours.trim() || '9:00 AM - 5:00 PM',
        weekend: weekendHours.trim() || 'Closed'
      },
      status,
      latitude: Number(latitude) || 37.7749,
      longitude: Number(longitude) || -122.4194,
      paracetamol_stock: Number(paracetamolStock) || 0,
      available_beds: Number(availableBeds) || 0,
      doctor_present: Boolean(doctorPresent),
      daily_footfall: Number(dailyFootfall) || 0,
      vaccine_vials: Number(vaccineVials) || 0,
      anti_venom: Number(antiVenom) || 0,
      remarks: remarks.trim(),
      staff_attendance: staffAttendance.trim() || '100%'
    };

    onSave(savedCenter);
  };

  const popularServices = [
    'Primary Care', 'Emergency Room', 'Pediatrics', 'Cardiology', 
    'Radiology', 'Immunizations', 'Teeth Whitening', 'Root Canal Therapy', 
    'Acupuncture', 'Flu Shots', 'Sports Rehabilitation', 'Physical Exams'
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-100 dark:border-slate-800"
        id="health-center-form-modal"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/40">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {centerToEdit ? '✍️ Edit Health Center' : '➕ Add New Health Center'}
          </h2>
          <button
            onClick={onClose}
            id="close-form-btn"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold rounded-xl">
              ⚠️ {error}
            </div>
          )}

          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Basic Facility Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Facility Name <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Oakridge Family Medical Clinic"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Facility Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                  style={{ color: '#0F172A' }}
                >
                  <option value="Hospital" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Hospital</option>
                  <option value="Clinic" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Clinic</option>
                  <option value="Dental" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Dental</option>
                  <option value="Pharmacy" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Pharmacy</option>
                  <option value="Urgent Care" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Urgent Care</option>
                  <option value="Therapy" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Therapy</option>
                  <option value="Other" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Short Description</label>
              <textarea
                rows={2}
                placeholder="Briefly describe the health center services, mission, or specialization..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500 resize-none"
              />
            </div>
          </div>

          {/* Section 2: Contact & Location */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Contact Details & Geographics</h3>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Street Address <span className="text-rose-500">*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. 100 Medical Way, Suite 400, Greenfield, GF 12345"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Phone <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="(555) 000-0000"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Email Address</label>
                <input
                  type="email"
                  placeholder="info@facility.org"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Website URL</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={e => setLatitude(Number(e.target.value))}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={e => setLongitude(Number(e.target.value))}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Rating (1.0 - 5.0)</label>
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="5.0"
                  value={rating}
                  onChange={e => setRating(Number(e.target.value))}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as HealthCenter['status'])}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                  style={{ color: '#0F172A' }}
                >
                  <option value="Active" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Active</option>
                  <option value="Emergency Only" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Emergency Only</option>
                  <option value="Inactive" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Operating Hours */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Operating Hours</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Weekdays (Mon-Fri)</label>
                <input
                  type="text"
                  placeholder="e.g. 8:00 AM - 5:00 PM, or 24/7"
                  value={weekdayHours}
                  onChange={e => setWeekdayHours(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Weekends (Sat-Sun)</label>
                <input
                  type="text"
                  placeholder="e.g. 9:00 AM - 1:00 PM, or Closed"
                  value={weekendHours}
                  onChange={e => setWeekendHours(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Smart Health Resource Levels */}
          {(() => {
            const currentConfig = typeConfigs[type] || typeConfigs['Clinic'];
            const isClinicalType = ['Clinic', 'Hospital', 'Urgent Care', 'Other'].includes(type);

            return (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Smart Health Resource Levels</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                      {currentConfig.label1} Stock (units)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={paracetamolStock}
                      onChange={e => setParacetamolStock(Number(e.target.value))}
                      className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                      {currentConfig.label2 === 'Vaccine Vials' ? 'Vaccine Vials Stock' : currentConfig.label2}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={availableBeds}
                      onChange={e => setAvailableBeds(Number(e.target.value))}
                      className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                      {currentConfig.label4} (patients/day)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={dailyFootfall}
                      onChange={e => setDailyFootfall(Number(e.target.value))}
                      className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                    />
                  </div>

                  {isClinicalType && (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Vaccine Vials Stock</label>
                        <input
                          type="number"
                          min="0"
                          value={vaccineVials}
                          onChange={e => setVaccineVials(Number(e.target.value))}
                          className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Anti-Venom Stock</label>
                        <input
                          type="number"
                          min="0"
                          value={antiVenom}
                          onChange={e => setAntiVenom(Number(e.target.value))}
                          className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Staff Attendance Ratio</label>
                    <input
                      type="text"
                      placeholder="e.g. 95%"
                      value={staffAttendance}
                      onChange={e => setStaffAttendance(e.target.value)}
                      className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Daily Operational Remarks</label>
                    <textarea
                      placeholder="Operational notes, feedback or dynamic remarks..."
                      value={remarks}
                      onChange={e => setRemarks(e.target.value)}
                      rows={2}
                      className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-2 flex flex-col justify-center">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-2 cursor-pointer mt-3">
                      <input
                        type="checkbox"
                        checked={doctorPresent}
                        onChange={e => setDoctorPresent(e.target.checked)}
                        className="w-4 h-4 rounded text-sky-600 dark:text-sky-500 border-slate-300 dark:border-slate-700 focus:ring-sky-500"
                      />
                      <span>{currentConfig.label3 === 'Pharmacist' ? 'Pharmacist On Duty' : `${currentConfig.label3} Present on Site`}</span>
                    </label>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 ml-6">
                      Displays an active green beacon indicating {currentConfig.label3.toLowerCase()} presence.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Section 5: Services Tag Manager */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Services & Specialty Tags <span className="text-rose-500">*</span></h3>
            
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Type a service and press 'Add'"
                  value={newService}
                  onChange={e => setNewService(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const cleanService = newService.trim();
                      if (cleanService && !services.includes(cleanService)) {
                        setServices([...services, cleanService]);
                        setNewService('');
                      }
                    }
                  }}
                  className="w-full text-sm pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-sky-500 dark:focus:border-sky-500"
                />
              </div>
              <button
                type="button"
                onClick={e => {
                  const cleanService = newService.trim();
                  if (cleanService && !services.includes(cleanService)) {
                    setServices([...services, cleanService]);
                    setNewService('');
                  }
                }}
                className="px-4 py-2 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/40 transition-colors font-semibold text-sm rounded-xl flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {/* Popular quick-add services */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block">Popular Quick-Add Services:</span>
              <div className="flex flex-wrap gap-1.5">
                {popularServices.map((service, idx) => {
                  const isAdded = services.includes(service);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAdded}
                      onClick={() => setServices([...services, service])}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-800 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50/50 dark:hover:bg-sky-950/20'
                      }`}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tag container */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block">Currently Added Tags ({services.length}):</span>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/20 min-h-[50px]">
                {services.length === 0 ? (
                  <span className="text-xs text-slate-400 dark:text-slate-500 italic">No services added yet. Add some tags above.</span>
                ) : (
                  services.map((service, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-900/40 pl-3 pr-1.5 py-1 rounded-full shadow-2xs"
                    >
                      {service}
                      <button
                        type="button"
                        onClick={() => handleRemoveService(service)}
                        className="p-0.5 rounded-full hover:bg-slate-150 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 transition-colors rounded-xl font-bold text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            id="save-form-btn"
            className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white transition-colors rounded-xl font-bold text-sm shadow-md cursor-pointer"
          >
            {centerToEdit ? 'Save Changes' : 'Create Facility'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
