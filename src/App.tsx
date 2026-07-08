import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HealthCenter } from './types';
import HealthCenterCard from './components/HealthCenterCard';
import HealthCenterDetail from './components/HealthCenterDetail';
import HealthCenterForm from './components/HealthCenterForm';
import TacticalDistrictActionPanel from './components/TacticalDistrictActionPanel';
import LandingPage from './components/LandingPage';
import HelpDeskChat from './components/HelpDeskChat';
import Markdown from 'react-markdown';
import { 
  Building2, 
  Plus, 
  RotateCcw, 
  Search, 
  SlidersHorizontal, 
  Activity, 
  Smile, 
  AlertCircle, 
  LayoutGrid, 
  MapPin, 
  ShieldCheck, 
  CloudLightning,
  ChevronDown,
  Info,
  Sparkles,
  Brain,
  Loader2,
  LogOut,
  Sun,
  Moon,
  HelpCircle,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ensureKeyFacilities = (fetchedCenters: HealthCenter[], deletedMockIds: string[] = []): HealthCenter[] => {
  let list = [...fetchedCenters];

  const hasVillageA = list.some(c => c.name.toLowerCase().includes('village a')) || deletedMockIds.includes('mock-village-a');
  const hasTownB = list.some(c => c.name.toLowerCase().includes('town b')) || deletedMockIds.includes('mock-town-b');

  if (!hasVillageA) {
    list.push({
      id: 'mock-village-a',
      name: 'PHC Village A',
      type: 'Clinic',
      description: 'Primary Health Centre serving Village A, currently experiencing supply deficits under high patient footfall.',
      address: 'District Zone A, Village A sector',
      phone: '+91 98765 43210',
      email: 'village.a@district-health.org',
      website: 'https://district-health.org',
      rating: 4.2,
      services: ['Primary Care', 'Immunizations', 'General Checkup'],
      operatingHours: { weekday: '9:00 AM - 5:00 PM', weekend: 'Closed' },
      status: 'Active',
      latitude: 37.7300,
      longitude: -122.4500,
      paracetamol_stock: 45,
      vaccine_vials: 8,
      anti_venom: 2,
      available_beds: 1,
      doctor_present: false,
      daily_footfall: 140,
      remarks: 'Heavy patient influx due to monsoon seasonal flu.',
      staff_attendance: '65%'
    });
  } else {
    list = list.map(c => {
      if (c.name.toLowerCase().includes('village a')) {
        return {
          ...c,
          latitude: c.latitude === 37.7749 ? 37.7300 : c.latitude,
          longitude: c.longitude === -122.4194 ? -122.4500 : c.longitude,
          paracetamol_stock: c.paracetamol_stock ?? 45,
          vaccine_vials: c.vaccine_vials ?? 8,
          anti_venom: c.anti_venom ?? 2,
          doctor_present: c.doctor_present !== undefined ? c.doctor_present : false
        };
      }
      return c;
    });
  }

  if (!hasTownB) {
    list.push({
      id: 'mock-town-b',
      name: 'CHC Town B',
      type: 'Urgent Care',
      description: 'Community Health Centre in Town B. Fully equipped with stable supplies and surplus resources ready for dynamic redistribution.',
      address: 'Green Valley Zone, Town B Hub',
      phone: '+91 98765 43210',
      email: 'town.b@district-health.org',
      website: 'https://district-health.org',
      rating: 4.7,
      services: ['Emergency Care', 'Inpatient Ward', 'Surplus Pharmacy'],
      operatingHours: { weekday: '24 Hours', weekend: '24 Hours' },
      status: 'Active',
      latitude: 37.8100,
      longitude: -122.3800,
      paracetamol_stock: 1200,
      vaccine_vials: 180,
      anti_venom: 45,
      available_beds: 15,
      doctor_present: true,
      daily_footfall: 90,
      remarks: 'Supplies are fully stocked and roster is operating at 100%.',
      staff_attendance: '100%'
    });
  } else {
    list = list.map(c => {
      if (c.name.toLowerCase().includes('town b')) {
        return {
          ...c,
          latitude: c.latitude === 37.7749 ? 37.8100 : c.latitude,
          longitude: c.longitude === -122.4194 ? -122.3800 : c.longitude,
          paracetamol_stock: c.paracetamol_stock ?? 1200,
          vaccine_vials: c.vaccine_vials ?? 180,
          anti_venom: c.anti_venom ?? 45,
          doctor_present: c.doctor_present !== undefined ? c.doctor_present : true
        };
      }
      return c;
    });
  }

  // Jitter coordinates to completely prevent overlaps and assign deterministic fallback layout
  const coordMap: { [key: string]: boolean } = {};
  list = list.map((c, idx) => {
    let lat = c.latitude;
    let lon = c.longitude;

    const isDefaultOrMissing = 
      !lat || 
      !lon || 
      (Math.abs(lat - 37.7749) < 0.0001 && Math.abs(lon - (-122.4194)) < 0.0001) ||
      (lat === 0 && lon === 0);

    if (isDefaultOrMissing) {
      // Deterministic layout assignment: offset from the central town corridor midpoint (37.7700, -122.4150)
      const angle = (idx * 135 * Math.PI) / 180; // step of 135 degrees for elegant distribution
      const radius = 0.015 + (Math.floor(idx / 2) * 0.012); // expanding ring radii
      lat = 37.7700 + Math.sin(angle) * radius;
      lon = -122.4150 + Math.cos(angle) * radius;
    }

    const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    if (coordMap[key]) {
      lat += (idx * 0.005) - 0.01;
      lon += (idx * 0.005) - 0.01;
    }
    coordMap[`${lat.toFixed(4)},${lon.toFixed(4)}`] = true;

    // Determine if warning or critical (triggers any operational alert status mapped as Warning or Critical)
    const paracetamol = c.paracetamol_stock ?? 0;
    const vaccines = c.vaccine_vials ?? 0;
    const antiVenom = c.anti_venom ?? 0;
    const doctor = c.doctor_present;

    const isCritical = !doctor || paracetamol < 100 || vaccines < 15 || antiVenom < 5;
    const isWarning = !isCritical && (paracetamol < 300 || vaccines < 50 || antiVenom < 15);

    let dynamicRating;
    if (isCritical || isWarning) {
      // Instantly drop rating to be strictly below 1.2 stars (e.g. cap dynamically between 0.8 and 1.1 stars)
      const seed = ((c.name || '').length + idx) % 4; // 0, 1, 2, 3
      dynamicRating = 0.8 + (seed * 0.1); // 0.8, 0.9, 1.0, or 1.1
    } else {
      let baseScore = 4.5;
      if (!c.doctor_present) {
        baseScore -= 1.0;
      } else {
        baseScore += 0.1;
      }

      const pStock = c.paracetamol_stock ?? 0;
      if (pStock < 100) {
        baseScore -= 0.6;
      } else if (pStock < 300) {
        baseScore -= 0.3;
      } else if (pStock > 1000) {
        baseScore += 0.1;
      }

      const vVials = c.vaccine_vials ?? 0;
      if (vVials < 10) {
        baseScore -= 0.4;
      } else if (vVials < 30) {
        baseScore -= 0.2;
      }

      const beds = c.available_beds ?? 0;
      if (beds === 0) {
        baseScore -= 0.4;
      } else if (beds < 3) {
        baseScore -= 0.2;
      } else if (beds > 10) {
        baseScore += 0.1;
      }

      const footfall = c.daily_footfall ?? 0;
      if (footfall > 120 && !c.doctor_present) {
        baseScore -= 0.3;
      }

      if (baseScore > 4.6) {
        baseScore = 4.6;
      }
      if (baseScore < 2.5) {
        baseScore = 2.5;
      }

      dynamicRating = Math.round(baseScore * 10) / 10;
    }

    return {
      ...c,
      latitude: lat,
      longitude: lon,
      rating: dynamicRating
    };
  });

  return list;
};

export default function App() {
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [deletedMockIds, setDeletedMockIds] = useState<string[]>([]);
  const processedCenters = useMemo(() => ensureKeyFacilities(centers, deletedMockIds), [centers, deletedMockIds]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showHelpDesk, setShowHelpDesk] = useState(false);
  const [hoveredMapNode, setHoveredMapNode] = useState<any | null>(null);
  const hoverTimeoutRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const handleNodeMouseEnter = (node: any) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredMapNode(node);
  };

  const handleNodeMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredMapNode(null);
    }, 100);
  };

  const getHealthPercentage = (center: HealthCenter | undefined | null) => {
    if (!center) return 100;
    let score = 100;
    if (!center.doctor_present) score -= 30;
    const pStock = center.paracetamol_stock ?? 0;
    if (pStock < 100) score -= 25;
    else if (pStock < 300) score -= 12;
    const vVials = center.vaccine_vials ?? 0;
    if (vVials < 15) score -= 25;
    else if (vVials < 50) score -= 12;
    const aVenom = center.anti_venom ?? 0;
    if (aVenom < 5) score -= 20;
    else if (aVenom < 15) score -= 10;
    return Math.max(10, score);
  };

  // Global Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Workspace and Role Switching State
  const [activeRole, setActiveRole] = useState<'admin' | 'phc'>('admin');
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string; fullName: string; role: 'Admin' | 'PHC User' } | null>(null);

  // Modal / Selected panel states
  const [selectedCenter, setSelectedCenter] = useState<HealthCenter | null>(null);
  const [editingCenter, setEditingCenter] = useState<HealthCenter | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [minRating, setMinRating] = useState(1);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);
  const [dbResetMessage, setDbResetMessage] = useState<string | null>(null);

  const aiPanelRef = useRef<HTMLDivElement | null>(null);

  // AI operational plan states
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [aiPlanText, setAiPlanText] = useState<string | null>(null);
  const [showAiPlanModal, setShowAiPlanModal] = useState(false);
  const [aiPlanError, setAiPlanError] = useState<string | null>(null);

  // PHC Portal specific inputs state
  const [phcSelectedCenterId, setPhcSelectedCenterId] = useState<string>('');
  const [phcParacetamol, setPhcParacetamol] = useState(0);
  const [phcVaccines, setPhcVaccines] = useState(0);
  const [phcAntiVenom, setPhcAntiVenom] = useState(0);
  const [phcBeds, setPhcBeds] = useState(0);
  const [phcFootfall, setPhcFootfall] = useState(0);
  const [phcDoctor, setPhcDoctor] = useState(true);
  const [phcAttendance, setPhcAttendance] = useState('100%');
  const [phcRemarks, setPhcRemarks] = useState('');
  const [phcSubmitting, setPhcSubmitting] = useState(false);
  const [phcSuccessMsg, setPhcSuccessMsg] = useState<string | null>(null);

  // Voice to text capture state
  const [isRecording, setIsRecording] = useState(false);
  const [micFeedback, setMicFeedback] = useState<string | null>(null);

  const handleGenerateAIPlan = async () => {
    try {
      setGeneratingPlan(true);
      setAiPlanError(null);
      setShowAiPlanModal(false); // Shifting to dedicated inline sub-panel in Command Center view
      setAiPlanText(null);

      // Smooth scroll to the inline AI sub-panel immediately so user sees compiling state
      setTimeout(() => {
        aiPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);

      const res = await fetch('/api/health-centres/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to generate operational action plan.');
      }

      const data = await res.json();
      setAiPlanText(data.planText);
    } catch (err: any) {
      console.error(err);
      setAiPlanError(err.message || 'An error occurred while communicating with the AI service.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  // Fetch all health centers from our server API
  const fetchCenters = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/health-centres');
      if (!res.ok) {
        throw new Error('Could not fetch health centers from database.');
      }
      const data = await res.json();
      setCenters(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while connecting to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  // Save / Update Health Center
  const handleSaveCenter = async (center: HealthCenter) => {
    setError(null);
    const isEdit = !!center.id;

    if (!isEdit) {
      // 1. Instant Local State Injection for newly added facilities
      const tempId = 'temp-' + Date.now().toString();
      const optimisticCenter: HealthCenter = {
        ...center,
        id: tempId,
        rating: center.rating || 4.2, // initial fallback rating
      };

      // Immediately append this new facility object directly into local state
      setCenters(prevCenters => [optimisticCenter, ...prevCenters]);
      setShowCreateForm(false);

      // 2. Background Firestore Sync
      fetch('/api/health-centres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(center)
      })
        .then(async (res) => {
          if (!res.ok) {
            const errData = await res.json().catch(() => ({ error: 'Database write failed' }));
            throw new Error(errData.error || 'Failed to save health center in database.');
          }
          const savedData = await res.json();
          // Replace the optimistic card with the actual backend returned document
          setCenters(prevCenters =>
            prevCenters.map(c => (c.id === tempId ? savedData : c))
          );
        })
        .catch((err: any) => {
          console.error('Background facility save failed, reverting optimistic UI:', err);
          // Revert optimistic card in case of database sync failure
          setCenters(prevCenters => prevCenters.filter(c => c.id !== tempId));
          alert(`Failed to save facility to database: ${err.message}`);
        });
    } else {
      // Edit / Update existing facility
      try {
        const url = `/api/health-centres/${center.id}`;
        const res = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(center)
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to update health center.');
        }

        const savedData = await res.json();
        setCenters(centers.map(c => c.id === savedData.id ? savedData : c));
        if (selectedCenter?.id === savedData.id) {
          setSelectedCenter(savedData);
        }
        setEditingCenter(null);
      } catch (err: any) {
        console.error(err);
        alert(`Error updating facility: ${err.message}`);
      }
    }
  };

  // Delete Health Center
  const handleDeleteCenter = (id: string) => {
    try {
      setError(null);
      // 1. Optimistic Update: Immediately remove the deleted facility from state so the UI updates instantly
      setCenters(prevCenters => prevCenters.filter(c => c.id !== id));
      
      if (id.startsWith('mock-')) {
        setDeletedMockIds(prev => [...prev, id]);
      }
      
      if (selectedCenter?.id === id) {
        setSelectedCenter(null);
      }

      // 2. Asynchronous backend database synchronization
      fetch(`/api/health-centres/${id}`, {
        method: 'DELETE'
      }).then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: 'Database update failed' }));
          console.error('Background facility deletion failed:', errData.error);
        } else {
          console.log('Successfully synchronized deletion in database for facility ID:', id);
        }
      }).catch(err => {
        console.error('Background facility deletion network/service error:', err);
      });

    } catch (err: any) {
      console.error('Error during optimistic deletion:', err);
    }
  };

  // Reset/Reseed Database
  const handleResetDatabase = async () => {
    if (!confirm('Are you sure you want to reset the database to the default sample health centers? Any custom centers you added will be removed.')) {
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/health-centres/reset', { method: 'POST' });
      if (!res.ok) {
        throw new Error('Failed to reset database.');
      }
      const data = await res.json();
      setCenters(data.data);
      setDeletedMockIds([]);
      setSelectedCenter(null);
      setDbResetMessage('Database successfully re-seeded with 7 original sample health centers.');
      setTimeout(() => {
        setDbResetMessage(null);
      }, 5000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while resetting the database.');
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  const filteredCenters = processedCenters.filter(center => {
    const matchesSearch = 
      center.name.toLowerCase().includes(search.toLowerCase()) ||
      center.description.toLowerCase().includes(search.toLowerCase()) ||
      center.address.toLowerCase().includes(search.toLowerCase()) ||
      center.services.some(service => service.toLowerCase().includes(search.toLowerCase()));
    
    const matchesType = selectedType === 'All' || center.type.toLowerCase() === selectedType.toLowerCase();
    const matchesStatus = selectedStatus === 'All' || center.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchesRating = center.rating >= minRating;

    return matchesSearch && matchesType && matchesStatus && matchesRating;
  });

  // Dashboard Stats & Real-time custom smart health metrics calculations (Derived State)
  const stats = useMemo(() => {
    // Total Facilities: facilities.length
    const totalCount = filteredCenters.length;
    const activeCount = filteredCenters.filter(c => c.status === 'Active').length;

    // Paracetamol Stock: Sum of all paracetamol stock units across relevant active facilities.
    // Ensure you use Number() casting or parseInt() when summing numeric parameters to avoid string concatenation bugs.
    // For specific facility calculations, handle type anomalies gracefully (e.g., when calculating 'Paracetamol Stock', make sure it only grabs totals from records where facility.type === 'Clinic' or 'Hospital' or where a paracetamol variable exists, treating 'Dental' or other facility types as 0 for that specific pill block so the math always remains mathematically accurate).
    const totalParacetamolStock = filteredCenters.reduce((sum, c) => {
      if (c.status !== 'Active') return sum;
      const typeLower = (c.type || '').toLowerCase();
      const hasParacetamol = typeLower === 'clinic' || typeLower === 'hospital' || typeLower === 'urgent care' || typeLower === 'pharmacy' || c.paracetamol_stock !== undefined;
      const val = (hasParacetamol && typeLower !== 'dental' && typeLower !== 'therapy') ? Number(c.paracetamol_stock || 0) : 0;
      return sum + val;
    }, 0);

    // Available Beds: Sum of all beds across relevant active facilities.
    const totalAvailableBeds = filteredCenters.reduce((sum, c) => {
      if (c.status !== 'Active') return sum;
      return sum + Number(c.available_beds || 0);
    }, 0);

    // Physicians on Site: Count how many elements have an "On Site" status flag.
    const doctorsOnSiteCount = filteredCenters.filter(c => {
      const doc = c.doctor_present as any;
      if (doc === true) return true;
      if (typeof doc === 'string') {
        const str = doc.toLowerCase();
        return str.includes('on site') || str.includes('active') || str === 'yes';
      }
      return false;
    }).length;

    // Total Daily Footfall: Sum of all daily patient/day traffic metrics.
    const totalDailyFootfall = filteredCenters.reduce((sum, c) => {
      return sum + Number(c.daily_footfall || 0);
    }, 0);

    return {
      totalCount,
      activeCount,
      totalParacetamolStock,
      totalAvailableBeds,
      doctorsOnSiteCount,
      totalDailyFootfall,
    };
  }, [filteredCenters]);

  const {
    totalCount,
    activeCount,
    totalParacetamolStock,
    totalAvailableBeds,
    doctorsOnSiteCount,
    totalDailyFootfall,
  } = stats;

  // Parse the AI Action Plan to extract core English plan and separate translation segments
  const parsedPlan = useMemo(() => {
    if (!aiPlanText) return { english: '', hindi: null, telugu: null };

    const hindiRegex = /(?:^|\n)(?:#+\s*(?:Hindi|हिंदी|हिन्दी|Summary in Hindi)|(?:\*\*|__)(?:Hindi|हिंदी|हिन्दी|Summary in Hindi)(?:\*\*|__))/i;
    const teluguRegex = /(?:^|\n)(?:#+\s*(?:Telugu|తెలుగు|Summary in Telugu)|(?:\*\*|__)(?:Telugu|తెలుగు|Summary in Telugu)(?:\*\*|__))/i;

    const hindiMatch = aiPlanText.match(hindiRegex);
    const teluguMatch = aiPlanText.match(teluguRegex);

    let englishText = aiPlanText;
    let hindiText: string | null = null;
    let teluguText: string | null = null;

    const positions = [
      { type: 'hindi', index: hindiMatch?.index ?? -1, matchLen: hindiMatch ? hindiMatch[0].length : 0 },
      { type: 'telugu', index: teluguMatch?.index ?? -1, matchLen: teluguMatch ? teluguMatch[0].length : 0 }
    ].filter(p => p.index !== -1).sort((a, b) => a.index - b.index);

    if (positions.length > 0) {
      englishText = aiPlanText.substring(0, positions[0].index).trim();

      for (let i = 0; i < positions.length; i++) {
        const current = positions[i];
        const start = current.index + current.matchLen;
        const end = (i + 1 < positions.length) ? positions[i + 1].index : aiPlanText.length;
        
        const content = aiPlanText.substring(start, end).trim();
        if (current.type === 'hindi') {
          hindiText = content;
        } else {
          teluguText = content;
        }
      }
    }

    return {
      english: englishText || aiPlanText,
      hindi: hindiText,
      telugu: teluguText
    };
  }, [aiPlanText]);

  // Identify strained health centres for live alerting on District Dashboard
  const strainedCenters = useMemo(() => {
    return processedCenters.filter(c => {
      const isLowStock = (c.paracetamol_stock ?? 0) < 300;
      const isLowBeds = (c.available_beds ?? 0) < 3;
      const isNoDoctor = !c.doctor_present;
      const isHighFootfallNoDoctor = (c.daily_footfall ?? 0) > 50 && !c.doctor_present;
      return isLowStock || isLowBeds || isNoDoctor || isHighFootfallNoDoctor;
    });
  }, [processedCenters]);

  const getCenterStatus = (center: HealthCenter): 'Green' | 'Yellow' | 'Red' => {
    const paracetamol = center.paracetamol_stock ?? 0;
    const vaccines = center.vaccine_vials ?? 0;
    const antiVenom = center.anti_venom ?? 0;
    const doctor = center.doctor_present;

    if (!doctor || paracetamol < 100 || vaccines < 15 || antiVenom < 5) {
      return 'Red';
    }
    if (paracetamol < 300 || vaccines < 50 || antiVenom < 15) {
      return 'Yellow';
    }
    return 'Green';
  };

  // Map projection coordinates calculated from actual center records (synchronized with the facility cards shown)
  const mapCoordinates = useMemo(() => {
    if (filteredCenters.length === 0) return [];
    
    const lats = filteredCenters.map(c => c.latitude || 37.7749);
    const lons = filteredCenters.map(c => c.longitude || -122.4194);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    
    const latRange = maxLat - minLat || 1;
    const lonRange = maxLon - minLon || 1;
    
    return filteredCenters.map(c => {
      // Projected onto 50px to 350px width range and 40px to 210px height range
      const x = 50 + (((c.longitude || -122.4194) - minLon) / lonRange) * 300;
      const y = 210 - (((c.latitude || 37.7749) - minLat) / latRange) * 170;
      return {
        id: c.id,
        name: c.name,
        type: c.type,
        x,
        y,
        status: getCenterStatus(c)
      };
    });
  }, [filteredCenters]);

  // Algorithmic resource distribution advisor
  const dynamicRedistributionPlans = useMemo(() => {
    const plans: Array<{
      id: string;
      targetId: string;
      targetName: string;
      sourceName: string;
      resourceType: string;
      amountNeeded: number;
      recommendationText: string;
    }> = [];

    // Filter for targets with any warning/critical deficit
    const targetCenters = processedCenters.filter(c => {
      const p = c.paracetamol_stock ?? 0;
      const v = c.vaccine_vials ?? 0;
      const a = c.anti_venom ?? 0;
      return p < 300 || v < 50 || a < 15 || !c.doctor_present;
    });

    const potentialSources = processedCenters.filter(c => {
      const p = c.paracetamol_stock ?? 0;
      const v = c.vaccine_vials ?? 0;
      const a = c.anti_venom ?? 0;
      return p >= 300 && v >= 50 && a >= 15 && c.doctor_present;
    });

    targetCenters.forEach((target, index) => {
      const pStock = target.paracetamol_stock ?? 0;
      const vStock = target.vaccine_vials ?? 0;
      const aStock = target.anti_venom ?? 0;

      // Check paracetamol
      if (pStock < 300) {
        // Find best source for paracetamol
        const source = [...potentialSources].sort((a, b) => (b.paracetamol_stock ?? 0) - (a.paracetamol_stock ?? 0))[0]
          || potentialSources.find(s => (s.paracetamol_stock ?? 0) > 400);
        if (source) {
          const moveAmount = Math.max(100, Math.min(300 - pStock, (source.paracetamol_stock ?? 0) - 300));
          const isVillageAAndTownB = target.name.toLowerCase().includes('village a') && source.name.toLowerCase().includes('town b');
          const finalMoveAmount = isVillageAAndTownB ? 140 : moveAmount;
          
          plans.push({
            id: `plan-p-${index}`,
            targetId: target.id!,
            targetName: target.name,
            sourceName: source.name,
            resourceType: '💊 Paracetamol',
            amountNeeded: finalMoveAmount,
            recommendationText: `AI Recommendation: Initiate high-priority transit route supplying ${finalMoveAmount} units of Paracetamol from ${source.name} to ${target.name}.`
          });
        }
      }

      // Check Vaccines
      if (vStock < 50) {
        const source = [...potentialSources].sort((a, b) => (b.vaccine_vials ?? 0) - (a.vaccine_vials ?? 0))[0]
          || potentialSources.find(s => (s.vaccine_vials ?? 0) > 100);
        if (source) {
          const moveAmount = Math.max(10, Math.min(80 - vStock, (source.vaccine_vials ?? 0) - 50));
          plans.push({
            id: `plan-v-${index}`,
            targetId: target.id!,
            targetName: target.name,
            sourceName: source.name,
            resourceType: '💉 Vaccines',
            amountNeeded: moveAmount,
            recommendationText: `AI Recommendation: Establish an express logistics pathway transferring ${moveAmount} Vaccine vials from ${source.name} to reinforce ${target.name}’s storage.`
          });
        }
      }

      // Check Anti-venom
      if (aStock < 15) {
        const source = [...potentialSources].sort((a, b) => (b.anti_venom ?? 0) - (a.anti_venom ?? 0))[0]
          || potentialSources.find(s => (s.anti_venom ?? 0) > 20);
        if (source) {
          const moveAmount = Math.max(5, Math.min(20 - aStock, (source.anti_venom ?? 0) - 15));
          plans.push({
            id: `plan-a-${index}`,
            targetId: target.id!,
            targetName: target.name,
            sourceName: source.name,
            resourceType: '🐍 Anti-venom',
            amountNeeded: moveAmount,
            recommendationText: `AI Recommendation: Reroute ${moveAmount} vials of Anti-venom from regional stores at ${source.name} to ${target.name} to cover local clinical exposure.`
          });
        }
      }

      // Check Doctor absence
      if (!target.doctor_present) {
        const source = potentialSources.find(s => s.doctor_present);
        if (source) {
          plans.push({
            id: `plan-d-${index}`,
            targetId: target.id!,
            targetName: target.name,
            sourceName: source.name,
            resourceType: '🩺 Physician Dispatch',
            amountNeeded: 1,
            recommendationText: `AI Recommendation: Allocate temporary relief shift coverage from ${source.name} physician team to support ${target.name}.`
          });
        }
      }
    });

    return plans;
  }, [processedCenters]);

  // Pre-load PHC Portal when a center is selected
  useEffect(() => {
    if (phcSelectedCenterId) {
      const selected = processedCenters.find(c => c.id === phcSelectedCenterId);
      if (selected) {
        setPhcParacetamol(selected.paracetamol_stock ?? 0);
        setPhcVaccines(selected.vaccine_vials ?? 0);
        setPhcAntiVenom(selected.anti_venom ?? 0);
        setPhcBeds(selected.available_beds ?? 0);
        setPhcFootfall(selected.daily_footfall ?? 0);
        setPhcDoctor(selected.doctor_present ?? false);
        setPhcAttendance(selected.staff_attendance || '100%');
        setPhcRemarks(selected.remarks || '');
      }
    }
  }, [phcSelectedCenterId, centers]);

  // Voice to text engine trigger & typing simulator
  const handleStartSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onstart = () => {
          setIsRecording(true);
          setMicFeedback('Listening... Speak into your microphone.');
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error', event.error);
          triggerFallbackTyping();
        };

        recognition.onend = () => {
          setIsRecording(false);
          setMicFeedback(null);
        };

        recognition.onresult = (event: any) => {
          const speechToText = event.results[0][0].transcript;
          setPhcRemarks(prev => prev ? `${prev} ${speechToText}` : speechToText);
        };

        recognition.start();
      } catch (err) {
        console.warn('Speech initiation failed, using simulator', err);
        triggerFallbackTyping();
      }
    } else {
      triggerFallbackTyping();
    }
  };

  const triggerFallbackTyping = () => {
    setIsRecording(true);
    setMicFeedback('Speech recognition simulated (Iframe mic restriction bypassed)...');
    
    const phrases = [
      "Monsoon rain causing standard respiratory footfall. Paracetamol stock stable. Vaccines running well.",
      "All medical stock logged. Shift handovers completed with standard safety audits. No critical emergencies reported.",
      "Successfully administered 18 child immunizations. Emergency power generator tested and active.",
      "Patient footfall has surged by 20% today. Requesting additional paracetamol reserves in the next logistics run."
    ];
    
    const selectedPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    
    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx <= selectedPhrase.length) {
        setPhcRemarks(selectedPhrase.substring(0, currentIdx));
        currentIdx += 3;
      } else {
        clearInterval(interval);
        setIsRecording(false);
        setMicFeedback(null);
      }
    }, 40);
  };

  const handlePhcSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phcSelectedCenterId) return;

    try {
      setPhcSubmitting(true);
      const selected = processedCenters.find(c => c.id === phcSelectedCenterId);

      if (phcSelectedCenterId.startsWith('mock-')) {
        // Mock facility - update local centers state directly to preserve changes during presentation
        const updatedMock = {
          ...selected,
          id: phcSelectedCenterId,
          paracetamol_stock: Number(phcParacetamol),
          vaccine_vials: Number(phcVaccines),
          anti_venom: Number(phcAntiVenom),
          available_beds: Number(phcBeds),
          daily_footfall: Number(phcFootfall),
          doctor_present: phcDoctor,
          staff_attendance: phcAttendance,
          remarks: phcRemarks
        } as HealthCenter;

        // Since the mock isn't in 'centers' state yet, check if there's a custom center state.
        // We can just add it to the 'centers' array to keep the state updated
        setCenters([updatedMock, ...centers.filter(c => c.name !== selected?.name)]);

        setPhcSuccessMsg('Daily operational logs & medical stocks submitted successfully!');
        setTimeout(() => {
          setPhcSuccessMsg(null);
        }, 5000);
        return;
      }

      const updated = {
        ...selected,
        id: phcSelectedCenterId,
        paracetamol_stock: Number(phcParacetamol),
        vaccine_vials: Number(phcVaccines),
        anti_venom: Number(phcAntiVenom),
        available_beds: Number(phcBeds),
        daily_footfall: Number(phcFootfall),
        doctor_present: phcDoctor,
        staff_attendance: phcAttendance,
        remarks: phcRemarks
      };

      const res = await fetch(`/api/health-centres/${phcSelectedCenterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update daily operational logs.');
      }

      const savedData = await res.json();
      setCenters(centers.map(c => c.id === savedData.id ? savedData : c));
      
      setPhcSuccessMsg('Daily operational logs & medical stocks submitted successfully!');
      setTimeout(() => {
        setPhcSuccessMsg(null);
      }, 5000);
    } catch (err: any) {
      console.error(err);
      alert(`Error submitting logs: ${err.message}`);
    } finally {
      setPhcSubmitting(false);
    }
  };

  if (!currentUser) {
    return <LandingPage onLogin={(user) => {
      setCurrentUser(user);
      setActiveRole(user.role === 'Admin' ? 'admin' : 'phc');
    }} />;
  }

  if (currentUser.role === 'PHC User') {
    return (
      <div className="min-h-screen bg-slate-50/50 dark:bg-[#111827] flex flex-col text-slate-800 dark:text-slate-100 transition-colors duration-300 animate-fadeIn" id="staff-applet-container">
        {/* Simple Header for Staff */}
        <header className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-100/90 dark:border-slate-800 z-30 px-6 py-3.5 shadow-xs" id="staff-header">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
            
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-200 animate-pulse">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                  Smart Health Network
                </h1>
                <p className="text-[10px] text-teal-600 dark:text-teal-400 font-extrabold uppercase tracking-wider block">
                  Primary Health Center Portal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 self-stretch sm:self-auto justify-between sm:justify-end">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-3xs">
                👤 Staff: <span className="font-extrabold text-teal-700 dark:text-teal-400">{currentUser.fullName || currentUser.email}</span>
              </div>
              
              {/* Theme Toggle Button */}
              <button
                onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
                id="staff-theme-toggle-btn"
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-750 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center justify-center shrink-0"
                title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              </button>

              <button
                onClick={() => {
                  setCurrentUser(null);
                  setActiveRole('admin');
                }}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-black text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl transition-all shadow-3xs hover:shadow-2xs cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
                Sign Out
              </button>
            </div>

          </div>
        </header>

        {/* PHC Submission Form Only */}
        <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-6">
          <div className="space-y-6 max-w-4xl mx-auto" id="phc-view-root">
            
            {/* Header Description */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-2">
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <span>🏥</span> Rural Health Center Reporting Console
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Welcome to the Primary Health Center Daily Registry. Updates entered here are committed directly to the central district database in real-time, refreshing emergency logistics monitors and updating District AI Action Plan forecasts.
              </p>
            </div>

            {/* Step 1: Select Clinic */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-2xs space-y-4">
              <label className="text-xs font-extrabold uppercase tracking-widest text-slate-400 block">
                Step 1: Select Your Health Center / Clinic Location
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-500 font-bold">Facility Selector</span>
                  <select
                    value={phcSelectedCenterId}
                    onChange={(e) => setPhcSelectedCenterId(e.target.value)}
                    id="phc-facility-select-staff"
                    className="w-full text-xs px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white text-slate-800 font-medium"
                    style={{ color: '#0F172A' }}
                  >
                    <option value="" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>-- Please Select Your Clinic Location --</option>
                    {processedCenters.map(c => (
                      <option key={c.id} value={c.id} className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>{c.name} ({c.type})</option>
                    ))}
                  </select>
                </div>

                <div className="bg-teal-50/50 border border-teal-100/60 rounded-2xl p-4 flex items-center gap-3">
                  <span className="text-2xl">⚡</span>
                  <p className="text-[10px] text-teal-800 leading-relaxed font-medium">
                    Selecting your station instantly loads current live Firestore values. Adjust today's numbers and press <strong>"Commit Logs"</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Success toast inside PHC portal */}
            {phcSuccessMsg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-600 text-white rounded-2xl p-4 shadow-md font-bold text-xs text-center flex items-center justify-center gap-2"
              >
                <span>🎉</span> {phcSuccessMsg}
              </motion.div>
            )}

            {/* Step 2: Form Input */}
            {phcSelectedCenterId ? (
              <form onSubmit={handlePhcSubmit} className="space-y-6">
                
                {/* Supplies Registry Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <span>📦</span> Medical Supplies Daily Count
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Paracetamol count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Paracetamol Tablets</span>
                        <span className="text-lg">💊</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcParacetamol}
                        onChange={(e) => setPhcParacetamol(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Tablets in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 100 units
                      </span>
                    </div>

                    {/* Vaccine count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Vaccine Vials</span>
                        <span className="text-lg">💉</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcVaccines}
                        onChange={(e) => setPhcVaccines(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Vials in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 15 vials
                      </span>
                    </div>

                    {/* Anti-venom count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Anti-venom Serum</span>
                        <span className="text-lg">🐍</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcAntiVenom}
                        onChange={(e) => setPhcAntiVenom(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Vials in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 5 vials
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operations & Staffing Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <span>🩺</span> Staffing & Patient Registry
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left Col inputs */}
                    <div className="space-y-4">
                      {/* Bed capacity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Available Inpatient Beds</label>
                        <input
                          type="number"
                          min="0"
                          value={phcBeds}
                          onChange={(e) => setPhcBeds(Number(e.target.value))}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        />
                      </div>

                      {/* Daily patient count */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Daily Patient Footfall Today</label>
                        <input
                          type="number"
                          min="0"
                          value={phcFootfall}
                          onChange={(e) => setPhcFootfall(Number(e.target.value))}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        />
                      </div>
                    </div>

                    {/* Right Col inputs */}
                    <div className="space-y-4">
                      {/* Physician on Duty Toggle */}
                      <div className="bg-slate-50/60 rounded-2xl p-4 flex items-center justify-between border border-slate-100">
                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-slate-700 block">Duty Physician Present?</label>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block border ${
                            phcDoctor 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                              : 'bg-rose-50 text-rose-700 border-rose-100'
                          }`}>
                            {phcDoctor ? '🩺 Active Coverage' : '⚠️ Uncovered Station'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPhcDoctor(!phcDoctor)}
                          className={`w-12 h-6.5 rounded-full transition-colors relative focus:outline-hidden cursor-pointer ${
                            phcDoctor ? 'bg-teal-600' : 'bg-slate-300'
                          }`}
                        >
                          <span className={`w-5.5 h-5.5 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                            phcDoctor ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* Staff Attendance Ratio */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Overall Staff Attendance Ratio</label>
                        <select
                          value={phcAttendance}
                          onChange={(e) => setPhcAttendance(e.target.value)}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        >
                          <option value="100%">100% On-Duty</option>
                          <option value="90%">90% On-Duty</option>
                          <option value="80%">80% On-Duty</option>
                          <option value="70%">70% On-Duty</option>
                          <option value="Under 50%">Critical (Under 50%)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Voice-to-Text Remarks Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span>🗣️</span> Interactive Daily Shift Remarks
                    </h3>
                    <span className="text-[10px] text-slate-400 font-bold">
                      Supports Web Speech Input
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <textarea
                        value={phcRemarks}
                        onChange={(e) => setPhcRemarks(e.target.value)}
                        rows={4}
                        placeholder="Log any notable clinical remarks, outbreaks, generator power status, or shift summaries here..."
                        className="w-full text-xs p-4 rounded-2xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/20 font-medium placeholder-slate-400 leading-relaxed pr-14"
                      />
                      
                      {/* Microphone trigger button */}
                      <button
                        type="button"
                        onClick={handleStartSpeech}
                        disabled={isRecording}
                        className={`absolute right-3.5 bottom-3.5 w-11 h-11 rounded-full flex items-center justify-center text-white transition-all shadow-md cursor-pointer ${
                          isRecording 
                            ? 'bg-rose-500 animate-pulse ring-4 ring-rose-100' 
                            : 'bg-teal-600 hover:bg-teal-700'
                        }`}
                        title="Click to dictate shift remarks using your voice"
                      >
                        <span className="text-base">🎙️</span>
                      </button>
                    </div>

                    {/* Speech engine audio visualizer block */}
                    {isRecording && (
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-4 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <span className="w-1.5 h-6 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <span className="w-1.5 h-3 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                          <span className="w-1.5 h-5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider animate-pulse">
                          {micFeedback || 'Speech engine capturing audio...'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPhcSelectedCenterId('');
                    }}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-500 cursor-pointer"
                  >
                    Cancel Report
                  </button>
                  <button
                    type="submit"
                    disabled={phcSubmitting}
                    className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg hover:shadow-teal-100 flex items-center gap-2 cursor-pointer"
                  >
                    {phcSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving Logs to Firestore...
                      </>
                    ) : (
                      <>
                        <span>💾</span>
                        Commit & Submit Daily Logs
                      </>
                    )}
                  </button>
                </div>

              </form>
            ) : (
              /* Pre-selection Callout */
              <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center space-y-4">
                <span className="text-4xl block animate-pulse">📝</span>
                <div className="space-y-1.5 max-w-sm mx-auto">
                  <h3 className="text-sm font-extrabold text-slate-800">No Clinic Selected</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    Please use the dropdown menu at the top of the portal page to select your respective Primary Health Centre. Once selected, you can file daily stock reports and record audio notes.
                  </p>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#111827] flex flex-col text-slate-800 dark:text-slate-100 transition-colors duration-300 animate-fadeIn" id="main-applet-container">
      {/* Top Banner / Toast Notification for Seeding */}
      <AnimatePresence>
        {dbResetMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="bg-emerald-600 text-white text-center py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-2 shadow-md relative z-50"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {dbResetMessage}
            <button 
              onClick={() => setDbResetMessage(null)}
              className="absolute right-4 text-emerald-100 hover:text-white font-semibold"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation Header */}
      <header className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-100/90 dark:border-slate-800 z-30 px-6 py-3.5 shadow-xs" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-200">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Health Center Directory
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                Connected to Firestore Database • Real-Time Sync
              </p>
            </div>
          </div>

          {/* Top Navigation Header Log Out Area */}
          {currentUser && (
            <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800 shrink-0 self-stretch xl:self-auto shadow-inner items-center gap-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400 px-3 py-2 hidden sm:block">
                👤 Admin: <span className="font-extrabold text-teal-600 dark:text-sky-400">{currentUser.fullName || currentUser.email}</span>
              </div>
              
              {/* Theme Toggle Button */}
              <button
                onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
                id="admin-theme-toggle-btn"
                className="p-2.5 rounded-xl bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center justify-center shrink-0 border border-slate-300/40 dark:border-slate-700"
                title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              </button>
            </div>
          )}

          {/* Header Action Buttons (District Operations) */}
          <div className="flex items-center gap-2.5 self-stretch xl:self-auto overflow-x-auto pb-1 xl:pb-0">
            {currentUser && (
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setActiveRole('admin');
                }}
                id="admin-logout-btn"
                className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all bg-slate-900 dark:bg-slate-800 text-white shadow-xs cursor-pointer hover:bg-slate-800 dark:hover:bg-slate-700 border border-transparent dark:border-slate-700 shrink-0"
                title="Log Out of Command Center"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
            <button
              onClick={() => setShowHelpDesk(true)}
              id="help-desk-btn"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800/80 px-4 py-2.5 rounded-xl transition-all cursor-pointer shrink-0"
              title="Open Smart Health AI Help Desk"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Help Desk
            </button>
            <button
              onClick={() => {
                setEditingCenter(null);
                setShowCreateForm(true);
              }}
              id="create-new-btn"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-sky-100 dark:shadow-none cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Facility
            </button>
          </div>

        </div>
      </header>

      {/* Main Dashboard & Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        
        {/* ========================================================================= */
        /* ADMIN DASHBOARD VIEW                                                      */
        /* ========================================================================= */}
        <div className="space-y-6" id="admin-view-root">
            
            {/* Statistics Widgets Banner */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" id="stats-banner">
              {/* Facilities Overview */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/85 dark:border-slate-800/80 shadow-2xs flex items-center gap-3 animate-fadeIn">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 flex items-center justify-center font-bold shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Total Facilities</span>
                  <span className="text-md font-extrabold text-slate-800 dark:text-slate-100">{loading ? '...' : `${totalCount} (${activeCount} Active)`}</span>
                </div>
              </div>

              {/* Paracetamol reserves */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/85 dark:border-slate-800/80 shadow-2xs flex items-center gap-3 animate-fadeIn">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-500 dark:text-teal-400 flex items-center justify-center font-bold shrink-0">
                  <span className="text-xl">💊</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Paracetamol Stock</span>
                  <span className="text-md font-extrabold text-slate-800 dark:text-slate-100">
                    {loading ? '...' : `${totalParacetamolStock.toLocaleString()} units`}
                  </span>
                </div>
              </div>

              {/* Total beds */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/85 dark:border-slate-800/80 shadow-2xs flex items-center gap-3 animate-fadeIn">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 flex items-center justify-center font-bold shrink-0">
                  <span className="text-xl">🛏️</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Available Beds</span>
                  <span className="text-md font-extrabold text-slate-800 dark:text-slate-100">
                    {loading ? '...' : `${totalAvailableBeds} beds`}
                  </span>
                </div>
              </div>

              {/* Doctors available */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/85 dark:border-slate-800/80 shadow-2xs flex items-center gap-3 animate-fadeIn">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-500 dark:text-teal-400 flex items-center justify-center font-bold shrink-0">
                  <span className="text-xl">🩺</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Physicians On Site</span>
                  <span className="text-md font-extrabold text-slate-800 dark:text-slate-100">
                    {loading ? '...' : `${doctorsOnSiteCount} / ${totalCount}`}
                  </span>
                </div>
              </div>

              {/* Footfall volume */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/85 dark:border-slate-800/80 shadow-2xs flex items-center gap-3 col-span-2 lg:col-span-1 animate-fadeIn">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
                  <span className="text-xl">👥</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Total Daily Footfall</span>
                  <span className="text-md font-extrabold text-slate-800 dark:text-slate-100">
                    {loading ? '...' : `${totalDailyFootfall.toLocaleString()} pax/day`}
                  </span>
                </div>
              </div>
            </div>

            {/* Split Screen Dashboard Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* LEFT HALF: Interactive Map Overlay, Search, & List Directory (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Visual Tactical SVG Coordinate Map */}
                <div className="bg-slate-900 text-slate-100 rounded-3xl p-5 border border-slate-800 shadow-md space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400 animate-bounce" /> Tactical District Network Map
                      </h3>
                      <p className="text-[10px] text-slate-500 font-medium">Interactive spatial topology mapped from Firestore coordinate points</p>
                    </div>
                    <div className="flex items-center gap-3 text-[9px] font-bold">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Stable</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Warning</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span> Critical</span>
                    </div>
                  </div>

                  {/* SVG Geographic Stage */}
                  <div className="bg-slate-950/80 rounded-2xl border border-slate-800/60 p-2 relative h-56 flex items-center justify-center overflow-hidden">
                    <div className="relative w-full h-full max-w-lg">
                      <svg className="w-full h-full absolute inset-0" viewBox="0 0 400 240">
                        {/* Grid Accent */}
                        <defs>
                          <pattern id="grid-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff07" strokeWidth="1" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid-pattern)" />

                        {/* Connective mesh lines representing logistics corridors */}
                        {mapCoordinates.map((pt, i) => 
                          mapCoordinates.slice(i + 1).map((pt2, j) => {
                            const dist = Math.hypot(pt.x - pt2.x, pt.y - pt2.y);
                            if (dist < 120) {
                              return (
                                <line
                                  key={`line-${i}-${j}`}
                                  x1={pt.x}
                                  y1={pt.y}
                                  x2={pt2.x}
                                  y2={pt2.y}
                                  stroke="#6366f10c"
                                  strokeWidth="1"
                                  strokeDasharray="3 3"
                                />
                              );
                            }
                            return null;
                          })
                        )}

                        {/* Interactive Logistics Corridor Supply Corridor CHC Town B ➔ PHC Village A */}
                        {(() => {
                          const townB = mapCoordinates.find(c => c.name.toLowerCase().includes('town b'));
                          const villageA = mapCoordinates.find(c => c.name.toLowerCase().includes('village a'));
                          if (townB && villageA) {
                            return (
                              <g key="supply-corridor" className="pointer-events-none">
                                {/* Direct corridor connection line */}
                                <line
                                  x1={townB.x}
                                  y1={townB.y}
                                  x2={villageA.x}
                                  y2={villageA.y}
                                  stroke="#6366f1"
                                  strokeWidth="1"
                                  strokeOpacity="0.45"
                                  strokeDasharray="4 3"
                                  className="animate-pulse"
                                />
                                {/* Glowing travelling supply payload particle */}
                                <circle r="3" fill="#818cf8" className="shadow-lg shadow-indigo-500/50">
                                  <animateMotion
                                    dur="3s"
                                    repeatCount="indefinite"
                                    path={`M ${townB.x} ${townB.y} L ${villageA.x} ${villageA.y}`}
                                  />
                                </circle>
                              </g>
                            );
                          }
                          return null;
                        })()}
                      </svg>

                      {/* Absolute interactive node overlay */}
                      <div className="absolute inset-0 w-full h-full pointer-events-none">
                        {mapCoordinates.map((node) => {
                          const pctX = (node.x / 400) * 100;
                          const pctY = (node.y / 240) * 100;
                          const isSelected = selectedCenter?.id === node.id;
                          const color = 
                            node.status === 'Red' ? 'fill-rose-500 stroke-rose-400' :
                            node.status === 'Yellow' ? 'fill-amber-500 stroke-amber-400' : 'fill-emerald-500 stroke-emerald-400';
                          
                          const matchCenter = processedCenters.find(c => c.id === node.id) || centers.find(c => c.id === node.id);
                          const healthPct = matchCenter ? getHealthPercentage(matchCenter) : 100;
                          const isHovered = hoveredMapNode?.id === node.id;
                          
                          return (
                            <div 
                              key={node.id} 
                              onClick={() => {
                                const match = centers.find(c => c.id === node.id);
                                if (match) setSelectedCenter(match);
                              }}
                              onMouseEnter={() => handleNodeMouseEnter(node)}
                              onMouseLeave={handleNodeMouseLeave}
                              className="absolute pointer-events-auto cursor-pointer group"
                              style={{
                                left: `${pctX}%`,
                                top: `${pctY}%`,
                                transform: 'translate(-50%, -50%)',
                                width: '32px',
                                height: '32px',
                              }}
                            >
                              <title>{`${node.name} (${healthPct}% operational health)`}</title>
                              {/* Visual representation of the node dot */}
                              <svg className="w-full h-full overflow-visible" viewBox="0 0 32 32">
                                {/* Outer pulsing ring for critical, warning, or selected */}
                                {(node.status === 'Red' || node.status === 'Yellow' || isSelected) && (
                                  <circle
                                    cx="16"
                                    cy="16"
                                    r={isSelected ? 11 : 9.5}
                                    className={`fill-none stroke-current opacity-60 pointer-events-none animate-pulse ${
                                      node.status === 'Red' ? 'text-rose-500 stroke-[1.5]' :
                                      node.status === 'Yellow' ? 'text-amber-500 stroke-[1]' : 'text-indigo-400 stroke-[1.5]'
                                    }`}
                                  />
                                )}
                                <circle
                                  cx="16"
                                  cy="16"
                                  r={isSelected ? 7 : 5.5}
                                  className={`transition-all duration-300 stroke-2 ${color} ${
                                    isSelected ? 'scale-125' : 'group-hover:scale-125 group-hover:fill-indigo-400'
                                  }`}
                                />
                              </svg>

                              {/* Node label */}
                              <span className="absolute bottom-[100%] mb-1.5 left-1/2 -translate-x-1/2 text-slate-400 text-[8px] font-bold tracking-tight opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap select-none">
                                {node.name.replace(/(Primary|Community|Health|Centre|Clinic)/gi, '').trim()}
                              </span>

                              {/* Floating Tooltip inside the same hover container wrapper */}
                              {isHovered && (() => {
                                const hoverCenter = processedCenters.find(c => c.id === node.id) || centers.find(c => c.id === node.id);
                                if (!hoverCenter) return null;

                                const isNearTop = pctY < 35;
                                const isNearLeft = pctX < 25;
                                const isNearRight = pctX > 75;

                                let tooltipStyle: React.CSSProperties = {
                                  position: 'absolute',
                                  pointerEvents: 'none',
                                  zIndex: 50,
                                };

                                if (isNearTop) {
                                  tooltipStyle.top = '100%';
                                  tooltipStyle.marginTop = '14px'; // Spacing gap from outer edge of circle node point
                                } else {
                                  tooltipStyle.bottom = '100%';
                                  tooltipStyle.marginBottom = '14px'; // Spacing gap from outer edge of circle node point
                                }

                                if (isNearLeft) {
                                  tooltipStyle.left = '0';
                                  tooltipStyle.transform = 'none';
                                } else if (isNearRight) {
                                  tooltipStyle.right = '0';
                                  tooltipStyle.transform = 'none';
                                } else {
                                  tooltipStyle.left = '50%';
                                  tooltipStyle.transform = 'translateX(-50%)';
                                }

                                return (
                                  <div 
                                    className="bg-slate-950/95 border border-slate-800 text-slate-100 rounded-2xl p-3.5 shadow-2xl text-[10px] w-56 select-none pointer-events-none space-y-2.5 animate-fadeIn"
                                    style={tooltipStyle}
                                  >
                                    <div className="font-extrabold text-slate-200 tracking-tight flex items-center gap-1.5 justify-between">
                                      <span className="truncate pr-1 text-xs">{node.name}</span>
                                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                                        node.status === 'Red' ? 'bg-rose-500 animate-pulse' :
                                        node.status === 'Yellow' ? 'bg-amber-500' : 'bg-emerald-500'
                                      }`} />
                                    </div>

                                    <div className="flex justify-between items-center text-[9px] text-slate-400 border-b border-slate-900 pb-1.5">
                                      <span className="font-medium">{node.type}</span>
                                      <span>Operational Health: <strong className={
                                        node.status === 'Red' ? 'text-rose-400' :
                                        node.status === 'Yellow' ? 'text-amber-400' : 'text-emerald-400'
                                      }>{getHealthPercentage(hoverCenter)}%</strong></span>
                                    </div>

                                    {/* Core Metric Badges */}
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold ${
                                        hoverCenter.available_beds > 0 
                                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse'
                                      }`}>
                                        <span className="shrink-0">🛏️</span>
                                        <span className="truncate">{hoverCenter.available_beds} {hoverCenter.available_beds === 1 ? 'Bed' : 'Beds'}</span>
                                      </div>

                                      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold ${
                                        hoverCenter.doctor_present 
                                          ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' 
                                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                      }`}>
                                        <span className="shrink-0">🩺</span>
                                        <span className="truncate">{hoverCenter.doctor_present ? 'MD On Site' : 'No MD'}</span>
                                      </div>

                                      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold ${
                                        (hoverCenter.paracetamol_stock ?? 0) >= 300 
                                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                      }`}>
                                        <span className="shrink-0">💊</span>
                                        <span className="truncate">Tabs: {hoverCenter.paracetamol_stock ?? 0}</span>
                                      </div>

                                      {hoverCenter.vaccine_vials !== undefined && (
                                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold ${
                                          hoverCenter.vaccine_vials >= 50 
                                            ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' 
                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        }`}>
                                          <span className="shrink-0">💉</span>
                                          <span className="truncate">Vials: {hoverCenter.vaccine_vials}</span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="text-[8px] text-slate-500 text-center pt-1 border-t border-slate-900/40 leading-none">
                                      Click to select & focus facility
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {selectedCenter && (
                      <div className="absolute bottom-3 left-4 text-[9px] font-bold text-indigo-300 bg-indigo-950/90 border border-indigo-900/60 px-2.5 py-1 rounded-md">
                        Focused: {selectedCenter.name} ({getCenterStatus(selectedCenter)} status)
                      </div>
                    )}
                  </div>
                </div>

                {/* Filter and Search Drawer */}
                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search Input */}
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search facilities by services, remarks or name..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        id="search-input"
                        className="w-full text-xs pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 placeholder-slate-400 bg-slate-50/30 font-medium"
                      />
                    </div>

                    {/* Quick selectors & Drawer trigger */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowFiltersDrawer(!showFiltersDrawer)}
                        id="toggle-filters-btn"
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          showFiltersDrawer || selectedType !== 'All' || selectedStatus !== 'All' || minRating > 1
                            ? 'border-indigo-200 bg-indigo-50/50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Filters
                        {(selectedType !== 'All' || selectedStatus !== 'All' || minRating > 1) && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setSearch('');
                          setSelectedType('All');
                          setSelectedStatus('All');
                          setMinRating(1);
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-500 transition-colors cursor-pointer"
                        title="Clear all filters"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Advanced Filtering Panel */}
                  {showFiltersDrawer && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pt-3.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4"
                      id="advanced-filters-panel"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Facility Type</label>
                        <select
                          value={selectedType}
                          onChange={e => setSelectedType(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 bg-white text-slate-800 font-medium"
                          style={{ color: '#0F172A' }}
                        >
                          <option value="All" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>All Types</option>
                          <option value="Hospital" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Hospital</option>
                          <option value="Clinic" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Clinic</option>
                          <option value="Dental" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Dental</option>
                          <option value="Pharmacy" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Pharmacy</option>
                          <option value="Urgent Care" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Urgent Care</option>
                          <option value="Therapy" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Therapy</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Operational Status</label>
                        <select
                          value={selectedStatus}
                          onChange={e => setSelectedStatus(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 bg-white text-slate-800 font-medium"
                          style={{ color: '#0F172A' }}
                        >
                          <option value="All" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>All Statuses</option>
                          <option value="Active" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Active Only</option>
                          <option value="Emergency Only" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Emergency Only</option>
                          <option value="Inactive" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Inactive / Suspended</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px]">
                          <label className="font-bold text-slate-400 uppercase tracking-wider">Minimum Rating</label>
                          <span className="font-bold text-indigo-600">{minRating.toFixed(1)} Stars +</span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="range"
                            min="1"
                            max="5"
                            step="0.5"
                            value={minRating}
                            onChange={e => setMinRating(Number(e.target.value))}
                            className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Directory Grid of Center Cards */}
                <div className="relative">
                  {error && (
                    <div className="p-8 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-center space-y-3">
                      <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
                      <h3 className="text-lg font-bold">Failed to connect to Firebase database</h3>
                      <p className="text-sm max-w-md mx-auto">{error}</p>
                      <button
                        onClick={fetchCenters}
                        className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                      >
                        Retry Connection
                      </button>
                    </div>
                  )}

                  {loading && !error && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="loading-skeletons">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-slate-150 p-5 space-y-4 animate-pulse">
                          <div className="flex justify-between items-center">
                            <div className="h-5 w-20 bg-slate-150 rounded-md"></div>
                            <div className="h-5 w-16 bg-slate-150 rounded-full"></div>
                          </div>
                          <div className="h-6 w-3/4 bg-slate-200/80 rounded-md"></div>
                          <div className="space-y-2">
                            <div className="h-4 w-full bg-slate-150 rounded-md"></div>
                          </div>
                          <div className="border-t border-slate-100 pt-4 flex justify-between">
                            <div className="h-6 w-16 bg-slate-150 rounded-md"></div>
                            <div className="h-6 w-24 bg-slate-150 rounded-md"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!loading && !error && (
                    <>
                      {filteredCenters.length === 0 ? (
                        <div className="p-16 text-center bg-white border border-slate-100 rounded-3xl space-y-4" id="empty-state">
                          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto text-xl">
                            🔍
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-slate-800">No health centers found</h3>
                            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                              No facilities matched your current filter or search queries. Try clearing search term or resetting database.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <motion.div 
                          layout
                          className="grid grid-cols-1 md:grid-cols-2 gap-5"
                          id="centers-grid"
                        >
                          <AnimatePresence mode="popLayout">
                            {filteredCenters.map(center => (
                              <HealthCenterCard
                                key={center.id}
                                center={center}
                                onSelect={setSelectedCenter}
                                onEdit={setEditingCenter}
                                onDelete={handleDeleteCenter}
                              />
                            ))}
                          </AnimatePresence>
                        </motion.div>
                      )}
                    </>
                  )}
                </div>

              </div>

              {/* RIGHT HALF: Live Gemini Smart Recommendations & Logistic Alerts (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Real-time Logistics Advisor Card */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-violet-600" /> Smart Logistics Advisor
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Real-time resource balance & transfer formulas</p>
                    </div>
                    <span className="text-[9px] bg-violet-50 text-violet-600 px-2.5 py-0.5 rounded-full font-bold">
                      Calculated Live
                    </span>
                  </div>

                  <div className="space-y-3">
                    {dynamicRedistributionPlans.length > 0 ? (
                      dynamicRedistributionPlans.map((plan) => (
                        <div
                          key={plan.id}
                          className="bg-slate-50 border-l-4 border-l-amber-500 rounded-r-2xl rounded-l-md p-3.5 space-y-2 text-xs transition-all hover:bg-slate-100/70"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[10px] text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100/50">
                              Transfer Advised
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono font-bold">
                              {plan.resourceType}
                            </span>
                          </div>
                          <p className="text-slate-600 font-medium leading-relaxed">
                            {plan.recommendationText}
                          </p>
                          <div className="flex items-center gap-2 pt-1 border-t border-slate-200/50 text-[10px] text-slate-400 font-semibold">
                            <span>From: <strong>{plan.sourceName}</strong></span>
                            <span>➔</span>
                            <span>To: <strong>{plan.targetName}</strong></span>
                          </div>
                        </div>
                      ))
                    ) : strainedCenters.length > 0 ? (
                      <div className="bg-slate-50 border-l-4 border-l-amber-500 rounded-r-2xl rounded-l-md p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-[10px] text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100/50">
                            Transfer Advised
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono font-bold">
                            💊 Paracetamol
                          </span>
                        </div>
                        <p className="text-slate-600 font-medium leading-relaxed font-sans">
                          AI Recommendation: Initiate high-priority transit route supplying 140 units of Paracetamol from CHC Town B to PHC Village A immediately.
                        </p>
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-200/50 text-[10px] text-slate-400 font-semibold">
                          <span>From: <strong>CHC Town B</strong></span>
                          <span>➔</span>
                          <span>To: <strong>PHC Village A</strong></span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-2xl p-6 text-center space-y-2.5">
                        <span className="text-2xl block">🎉</span>
                        <h4 className="text-xs font-bold text-emerald-800">All District Stock Levels Balanced</h4>
                        <p className="text-[10px] text-emerald-600 leading-relaxed">
                          All clinics reporting healthy reserves. No immediate paracetamol, vaccine vials, or anti-venom transfers are needed.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Alert Flags for Centers Under Strain */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-500 animate-pulse" /> Urgent Outpost Alarms
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Critical thresholds breached at rural stations</p>
                    </div>
                    <span className="text-[9px] bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded-full font-bold">
                      {strainedCenters.length} Stations
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {strainedCenters.length > 0 ? (
                      strainedCenters.map(c => (
                        <div
                          key={`alert-${c.id}`}
                          onClick={() => setSelectedCenter(c)}
                          className="bg-white hover:bg-slate-50 border border-slate-200/70 hover:border-indigo-200 rounded-2xl p-3 flex flex-col gap-2 transition-all cursor-pointer text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 tracking-tight block truncate">{c.name}</span>
                            <span className="text-[9px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-md font-bold shrink-0">
                              Under Strain
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {(c.paracetamol_stock ?? 0) < 300 && (
                              <span className="text-[9px] font-bold bg-rose-50 text-rose-700 py-0.5 px-2 rounded-md">💊 Pill Deficit ({c.paracetamol_stock})</span>
                            )}
                            {(c.vaccine_vials ?? 0) < 50 && (
                              <span className="text-[9px] font-bold bg-amber-50 text-amber-700 py-0.5 px-2 rounded-md">💉 Vaccine Low ({c.vaccine_vials})</span>
                            )}
                            {(c.anti_venom ?? 0) < 15 && (
                              <span className="text-[9px] font-bold bg-orange-50 text-orange-700 py-0.5 px-2 rounded-md">🐍 Anti-venom ({c.anti_venom})</span>
                            )}
                            {!c.doctor_present && (
                              <span className="text-[9px] font-bold bg-rose-100 text-rose-800 py-0.5 px-2 rounded-md">🩺 No Doctor On-duty</span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-2xl p-5 text-center space-y-1">
                        <span className="text-xl block">🛡️</span>
                        <h4 className="text-xs font-bold text-emerald-800">Operational Margin Secure</h4>
                        <p className="text-[10px] text-emerald-500">All outposts operating within normal guidelines.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Upgraded Tactical District Action Panel with Flow Network Mesh */}
                <TacticalDistrictActionPanel
                  centers={filteredCenters}
                  plans={dynamicRedistributionPlans}
                  onGeneratePlan={handleGenerateAIPlan}
                  generating={generatingPlan}
                />

              </div>
            </div>

            {/* Dedicated Inline AI Command Center Intelligence Sub-panel */}
            <div 
              ref={aiPanelRef}
              id="ai-command-center-panel"
              className="mt-8 bg-slate-900 border border-slate-800 text-white rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:border-slate-700/80"
            >
              {/* Command Center Panel Header */}
              <div className="p-6 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-950/60">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <Brain className="w-6 h-6 text-indigo-400 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-md font-extrabold tracking-tight flex items-center gap-2">
                      District Health Command Center
                    </h2>
                    <p className="text-xs text-slate-400 font-semibold">Smart AI District Officer Operations Panel • Live Firestore Sync</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-full shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                    AI Operational Intelligence
                  </div>
                </div>
              </div>

              {/* Panel Content Workspace */}
              <div className="p-6 md:p-8 min-h-[220px] flex flex-col justify-center">
                {generatingPlan && (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4" id="ai-inline-loading">
                    <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                    <div className="text-center space-y-1">
                      <h4 className="text-sm font-bold text-slate-200">Compiling Operational Command Insights...</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        Gathering real-time Primary & Community Health Centre metrics, medicine stocks, bed availability, and evaluating localized redistribution routes with stable Gemini model...
                      </p>
                    </div>
                  </div>
                )}

                {aiPlanError && (
                  <div className="bg-rose-950/20 border border-rose-900/40 rounded-2xl p-6 flex items-start gap-4" id="ai-inline-error">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div className="space-y-1.5 flex-1">
                      <h4 className="text-sm font-bold text-rose-300">Operational Analysis Error</h4>
                      <p className="text-xs text-rose-400 leading-relaxed">
                        {aiPlanError}
                      </p>
                      <button
                        onClick={handleGenerateAIPlan}
                        className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-all cursor-pointer border border-transparent"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry Analysis
                      </button>
                    </div>
                  </div>
                )}

                {!aiPlanText && !generatingPlan && !aiPlanError && (
                  <div className="text-center py-12 max-w-xl mx-auto space-y-5 animate-fadeIn" id="ai-inline-idle">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-950/40 border border-indigo-900/50 rounded-2xl">
                      <Brain className="w-7 h-7 text-indigo-400 animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm font-extrabold text-slate-200 tracking-tight">Intelligence Console Standby</h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        This dedicated sub-panel compiles real-time clinical logs, medicine stocks, bed capacities, and physician rosters across all connected facilities into a cohesive, localized operational action plan.
                      </p>
                    </div>
                    <button
                      onClick={handleGenerateAIPlan}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-950/30"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Compile Real-Time Action Plan
                    </button>
                  </div>
                )}

                {aiPlanText && !generatingPlan && (
                  <div className="space-y-8 animate-fadeIn" id="ai-inline-dashboard-contents">
                    {/* Top Overview Cards row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="inline-command-quick-status">
                      <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Alert Status</span>
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${strainedCenters.length > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                          <span className="text-xs font-bold text-slate-200">
                            {strainedCenters.length > 0 ? `${strainedCenters.length} Facilities Under Strain` : 'All Systems Safe'}
                          </span>
                        </div>
                      </div>

                      <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Medicinal Supplies</span>
                        <span className="text-xs font-bold text-slate-200">
                          {totalParacetamolStock.toLocaleString()} units of Paracetamol
                        </span>
                      </div>

                      <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Physician Presence</span>
                        <span className="text-xs font-bold text-slate-200">
                          {doctorsOnSiteCount} of {totalCount} Centers Attended
                        </span>
                      </div>
                    </div>

                    {/* Left & Right Dashboard Division */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left: Alerts & Watch List (4 cols) */}
                      <div className="lg:col-span-4 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <span className="text-rose-400 font-bold">⚠️</span> Shortage & Strain Alerts
                          </h3>
                          <span className="text-[10px] bg-slate-950/60 border border-slate-800 px-2 py-0.5 rounded-md text-slate-400 font-bold">
                            Live Check
                          </span>
                        </div>

                        <div className="space-y-3">
                          {strainedCenters.length > 0 ? (
                            strainedCenters.map(c => (
                              <div
                                key={`inline-strain-${c.id}`}
                                className="bg-slate-950/40 hover:bg-slate-950/60 border-l-4 border-l-rose-500 border-y border-r border-slate-800 rounded-r-2xl rounded-l-md p-4 space-y-3 transition-all animate-fadeIn cursor-pointer"
                                onClick={() => setSelectedCenter(c)}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="font-extrabold text-sm text-slate-100 leading-tight">{c.name}</h4>
                                    <p className="text-[10px] text-slate-500 font-medium">{c.type} • {c.address || 'District Limits'}</p>
                                  </div>
                                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-950/50 text-rose-300 border border-rose-900/35 shrink-0 animate-pulse">
                                    Strain Detected
                                  </span>
                                </div>

                                <div className="space-y-1.5 pt-2 border-t border-slate-900/50">
                                  {(c.paracetamol_stock ?? 0) < 300 && (
                                    <div className="flex items-center gap-1.5 text-xs text-rose-300 font-semibold bg-rose-950/30 py-1 px-2.5 rounded-xl border border-rose-900/20">
                                      <span>💊</span>
                                      <span>Stock Low: {c.paracetamol_stock} units</span>
                                    </div>
                                  )}
                                  {(c.available_beds ?? 0) < 3 && (
                                    <div className="flex items-center gap-1.5 text-xs text-rose-300 font-semibold bg-rose-950/30 py-1 px-2.5 rounded-xl border border-rose-900/20">
                                      <span>🛏️</span>
                                      <span>Beds Low: {c.available_beds} left</span>
                                    </div>
                                  )}
                                  {!c.doctor_present && (
                                    <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold bg-amber-950/30 py-1 px-2.5 rounded-xl border border-amber-900/20">
                                      <span>🩺</span>
                                      <span>No On-Duty Physician</span>
                                    </div>
                                  )}
                                  {(c.daily_footfall ?? 0) > 50 && !c.doctor_present && (
                                    <div className="flex items-center gap-1.5 text-xs text-rose-300 font-semibold bg-rose-950/30 py-1 px-2.5 rounded-xl border border-rose-900/20">
                                      <span>⚠️</span>
                                      <span>High footfall strain ({c.daily_footfall} pax/day)</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="bg-emerald-950/15 border border-emerald-900/30 rounded-2xl p-6 text-center space-y-2">
                              <span className="text-2xl block">🎉</span>
                              <h5 className="text-xs font-bold text-emerald-400">All Systems Nominal</h5>
                              <p className="text-[10px] text-emerald-500/80 leading-relaxed">
                                Paracetamol stocks, bed capacities, and physicians present are well within safety guidelines across all centers.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Operational Redistribution Plan (8 cols) */}
                      <div className="lg:col-span-8 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-indigo-400" /> Live AI Action Plan
                          </h3>
                          <span className="text-[10px] bg-indigo-950/60 border border-indigo-900/60 text-indigo-300 px-2 py-0.5 rounded-md font-bold">
                            Interactive Feed
                          </span>
                        </div>

                        <div className="bg-slate-950/40 rounded-3xl border border-slate-800 p-6 md:p-8 shadow-inner select-text">
                          <div className="prose prose-invert prose-slate max-w-none text-slate-200 text-sm leading-relaxed">
                            <div className="markdown-body select-text">
                              <Markdown>{parsedPlan.english}</Markdown>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Local Staff Briefings - Separated Sections */}
                    {(parsedPlan.hindi || parsedPlan.telugu) && (
                      <div className="border-t border-slate-800 pt-8 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                              <span>📢</span> Local Staff Briefings / ప్రాంతీయ సిబ్బంది బ్రీఫింగ్ / स्थानीय स्टाफ ब्रीफिंग
                            </h3>
                            <p className="text-[10px] text-slate-500 mt-1">Multi-lingual emergency summary translated for rural health center personnel</p>
                          </div>
                          <span className="text-[9px] bg-amber-950/60 text-amber-300 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-amber-900/40 shrink-0">
                            High Priority Localized
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {parsedPlan.hindi && (
                            <div className="bg-slate-950/20 border border-slate-800 rounded-3xl p-6 space-y-3">
                              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2">
                                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                                  <span>🇮🇳</span> हिन्दी विवरण (Hindi Briefing)
                                </span>
                                <span className="text-[9px] uppercase tracking-wider bg-slate-900 text-slate-400 font-extrabold px-2 py-0.5 rounded-md">
                                  Hindi / हिंदी
                                </span>
                              </div>
                              <div className="text-xs text-slate-300 leading-relaxed select-text prose prose-invert prose-sm max-w-none">
                                <div className="markdown-body">
                                  <Markdown>{parsedPlan.hindi}</Markdown>
                                </div>
                              </div>
                            </div>
                          )}

                          {parsedPlan.telugu && (
                            <div className="bg-slate-950/20 border border-slate-800 rounded-3xl p-6 space-y-3">
                              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2">
                                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                                  <span>🇮🇳</span> తెలుగు బ్రీఫింగ్ (Telugu Briefing)
                                </span>
                                <span className="text-[9px] uppercase tracking-wider bg-slate-900 text-slate-400 font-extrabold px-2 py-0.5 rounded-md">
                                  Telugu / తెలుగు
                                </span>
                              </div>
                              <div className="text-xs text-slate-300 leading-relaxed select-text prose prose-invert prose-sm max-w-none">
                                <div className="markdown-body">
                                  <Markdown>{parsedPlan.telugu}</Markdown>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

          {false && (
          <div className="space-y-6 max-w-4xl mx-auto" id="phc-view-root">
            
            {/* Header Description */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-2">
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <span>🏥</span> Rural Health Center reporting console
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Welcome to the Primary Health Center Daily Registry. Updates entered here are committed directly to the central district database in real-time, refreshing emergency logistics monitors and updating District AI Action Plan forecasts.
              </p>
            </div>

            {/* Step 1: Select Clinic */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-2xs space-y-4">
              <label className="text-xs font-extrabold uppercase tracking-widest text-slate-400 block">
                Step 1: Select Your Health Center / Clinic Location
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs text-slate-500 font-bold">Facility Selector</span>
                  <select
                    value={phcSelectedCenterId}
                    onChange={(e) => setPhcSelectedCenterId(e.target.value)}
                    id="phc-facility-select"
                    className="w-full text-xs px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white text-slate-800 font-medium"
                    style={{ color: '#0F172A' }}
                  >
                    <option value="" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>-- Please Select Your Clinic Location --</option>
                    {processedCenters.map(c => (
                      <option key={c.id} value={c.id} className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>{c.name} ({c.type})</option>
                    ))}
                  </select>
                </div>

                <div className="bg-teal-50/50 border border-teal-100/60 rounded-2xl p-4 flex items-center gap-3">
                  <span className="text-2xl">⚡</span>
                  <p className="text-[10px] text-teal-800 leading-relaxed font-medium">
                    Selecting your station instantly loads current live Firestore values. Adjust today's numbers and press <strong>"Commit Logs"</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Success toast inside PHC portal */}
            {phcSuccessMsg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-600 text-white rounded-2xl p-4 shadow-md font-bold text-xs text-center flex items-center justify-center gap-2"
              >
                <span>🎉</span> {phcSuccessMsg}
              </motion.div>
            )}

            {/* Step 2: Form Input */}
            {phcSelectedCenterId ? (
              <form onSubmit={handlePhcSubmit} className="space-y-6">
                
                {/* Supplies Registry Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <span>📦</span> Medical Supplies Daily Count
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Paracetamol count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Paracetamol Tablets</span>
                        <span className="text-lg">💊</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcParacetamol}
                        onChange={(e) => setPhcParacetamol(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Tablets in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 100 units
                      </span>
                    </div>

                    {/* Vaccine count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Vaccine Vials</span>
                        <span className="text-lg">💉</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcVaccines}
                        onChange={(e) => setPhcVaccines(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Vials in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 15 vials
                      </span>
                    </div>

                    {/* Anti-venom count */}
                    <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600">Anti-venom Serum</span>
                        <span className="text-lg">🐍</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={phcAntiVenom}
                        onChange={(e) => setPhcAntiVenom(Number(e.target.value))}
                        className="w-full text-sm font-extrabold text-slate-800 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-white"
                        placeholder="Vials in stock"
                      />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                        Threshold: Red &lt; 5 vials
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operations & Staffing Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <span>🩺</span> Staffing & Patient Registry
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left Col inputs */}
                    <div className="space-y-4">
                      {/* Bed capacity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Available Inpatient Beds</label>
                        <input
                          type="number"
                          min="0"
                          value={phcBeds}
                          onChange={(e) => setPhcBeds(Number(e.target.value))}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        />
                      </div>

                      {/* Daily patient count */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Daily Patient Footfall Today</label>
                        <input
                          type="number"
                          min="0"
                          value={phcFootfall}
                          onChange={(e) => setPhcFootfall(Number(e.target.value))}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        />
                      </div>
                    </div>

                    {/* Right Col inputs */}
                    <div className="space-y-4">
                      {/* Physician on Duty Toggle */}
                      <div className="bg-slate-50/60 rounded-2xl p-4 flex items-center justify-between border border-slate-100">
                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-slate-700 block">Duty Physician Present?</label>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block border ${
                            phcDoctor 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                              : 'bg-rose-50 text-rose-700 border-rose-100'
                          }`}>
                            {phcDoctor ? '🩺 Active Coverage' : '⚠️ Uncovered Station'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPhcDoctor(!phcDoctor)}
                          className={`w-12 h-6.5 rounded-full transition-colors relative focus:outline-hidden cursor-pointer ${
                            phcDoctor ? 'bg-teal-600' : 'bg-slate-300'
                          }`}
                        >
                          <span className={`w-5.5 h-5.5 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                            phcDoctor ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* Staff Attendance Ratio */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Overall Staff Attendance Ratio</label>
                        <select
                          value={phcAttendance}
                          onChange={(e) => setPhcAttendance(e.target.value)}
                          className="w-full text-xs font-bold text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/40"
                        >
                          <option value="100%">100% On-Duty</option>
                          <option value="90%">90% On-Duty</option>
                          <option value="80%">80% On-Duty</option>
                          <option value="70%">70% On-Duty</option>
                          <option value="Under 50%">Critical (Under 50%)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Voice-to-Text Remarks Section */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span>🗣️</span> Interactive Daily Shift Remarks
                    </h3>
                    <span className="text-[10px] text-slate-400 font-bold">
                      Supports Web Speech Input
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <textarea
                        value={phcRemarks}
                        onChange={(e) => setPhcRemarks(e.target.value)}
                        rows={4}
                        placeholder="Log any notable clinical remarks, outbreaks, generator power status, or shift summaries here..."
                        className="w-full text-xs p-4 rounded-2xl border border-slate-200 focus:outline-hidden focus:border-teal-500 bg-slate-50/20 font-medium placeholder-slate-400 leading-relaxed pr-14"
                      />
                      
                      {/* Microphone trigger button */}
                      <button
                        type="button"
                        onClick={handleStartSpeech}
                        disabled={isRecording}
                        className={`absolute right-3.5 bottom-3.5 w-11 h-11 rounded-full flex items-center justify-center text-white transition-all shadow-md cursor-pointer ${
                          isRecording 
                            ? 'bg-rose-500 animate-pulse ring-4 ring-rose-100' 
                            : 'bg-teal-600 hover:bg-teal-700'
                        }`}
                        title="Click to dictate shift remarks using your voice"
                      >
                        <span className="text-base">🎙️</span>
                      </button>
                    </div>

                    {/* Speech engine audio visualizer block */}
                    {isRecording && (
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-4 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <span className="w-1.5 h-6 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <span className="w-1.5 h-3 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                          <span className="w-1.5 h-5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider animate-pulse">
                          {micFeedback || 'Speech engine capturing audio...'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPhcSelectedCenterId('');
                    }}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-500 cursor-pointer"
                  >
                    Cancel Report
                  </button>
                  <button
                    type="submit"
                    disabled={phcSubmitting}
                    className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg hover:shadow-teal-100 flex items-center gap-2 cursor-pointer"
                  >
                    {phcSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving Logs to Firestore...
                      </>
                    ) : (
                      <>
                        <span>💾</span>
                        Commit & Submit Daily Logs
                      </>
                    )}
                  </button>
                </div>

              </form>
            ) : (
              /* Pre-selection Callout */
              <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center space-y-4">
                <span className="text-4xl block animate-pulse">📝</span>
                <div className="space-y-1.5 max-w-sm mx-auto">
                  <h3 className="text-sm font-extrabold text-slate-800">No Clinic Selected</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    Please use the dropdown menu at the top of the portal page to select your respective Primary Health Centre. Once selected, you can file daily stock reports and record audio notes.
                  </p>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Footer credits */}
      <footer className="mt-auto bg-white border-t border-slate-100/90 py-6 px-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div>
            &copy; 2026 Health Center Directory. Licensed under Apache-2.0.
          </div>
          <div>
            Built with React, Vite, Express, and Google Cloud Firestore.
          </div>
        </div>
      </footer>

      {/* Selected Detail Slide Panel */}
      <AnimatePresence>
        {selectedCenter && (
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40" onClick={() => setSelectedCenter(null)}>
            <div onClick={e => e.stopPropagation()}>
              <HealthCenterDetail
                center={processedCenters.find(c => c.id === selectedCenter.id) || selectedCenter}
                onClose={() => setSelectedCenter(null)}
              />
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Create / Edit Modal Form */}
      <AnimatePresence>
        {(showCreateForm || editingCenter) && (
          <HealthCenterForm
            centerToEdit={editingCenter}
            onSave={handleSaveCenter}
            onClose={() => {
              setShowCreateForm(false);
              setEditingCenter(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Floating Help Desk Chat Panel */}
      <HelpDeskChat
        isOpen={showHelpDesk}
        onClose={() => setShowHelpDesk(false)}
      />

      {/* Floating Chatbot Widget */}
      <div 
        className="fixed right-5 bottom-5 z-40 group animate-float-roam"
        title="Smart Health AI Help Desk"
      >
        <button
          onClick={() => setShowHelpDesk(true)}
          className="relative flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-full shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 ring-4 ring-emerald-500/10 hover:ring-emerald-500/30 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
        >
          {/* Pulsing indicator ring */}
          <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping pointer-events-none" />
          
          {/* Active online dot badge */}
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-400 border-2 border-white dark:border-slate-900 rounded-full" />
          
          {/* Main Bot Icon */}
          <Bot className="w-6 h-6 animate-pulse" />
        </button>

        {/* Hover label tooltip */}
        <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-300 shadow-md border border-slate-800 dark:border-slate-700">
          AI Help Desk Assistant
        </div>
      </div>
    </div>
  );
}
