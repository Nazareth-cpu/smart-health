export interface OperatingHours {
  weekday: string;
  weekend: string;
}

export interface HealthCenter {
  id?: string;
  name: string;
  type: string;
  description: string;
  address: string;
  phone: string;
  location?: string;
  contact?: string;
  email: string;
  website: string;
  rating: number;
  services: string[];
  operatingHours: OperatingHours;
  status: 'Active' | 'Inactive' | 'Emergency Only';
  latitude: number;
  longitude: number;
  createdAt?: string;
  
  // Custom smart health fields
  paracetamol_stock: number;
  available_beds: number;
  doctor_present: boolean;
  daily_footfall: number;
  vaccine_vials?: number;
  anti_venom?: number;
  remarks?: string;
  staff_attendance?: string;
}

export interface FilterOptions {
  search: string;
  type: string;
  status: string;
  minRating: number;
}

export interface TypeConfig {
  label1: string;
  label2: string;
  label3: string;
  label4: string;
}

export const typeConfigs: Record<string, TypeConfig> = {
  Pharmacy: { label1: "Paracetamol", label2: "Vaccine Vials", label3: "Pharmacist", label4: "Daily Footfall" },
  Dental: { label1: "Dental Kits", label2: "Operatory Chairs", label3: "Dentist", label4: "Daily Footfall" },
  Clinic: { label1: "Paracetamol", label2: "Available Beds", label3: "Doctor", label4: "Daily Footfall" },
  Hospital: { label1: "Paracetamol", label2: "Available Beds", label3: "Doctor", label4: "Daily Footfall" },
  'Urgent Care': { label1: "Paracetamol", label2: "Available Beds", label3: "Doctor", label4: "Daily Footfall" },
  Therapy: { label1: "Therapy Kits", label2: "Therapy Mats", label3: "Therapist", label4: "Daily Footfall" },
  Other: { label1: "Paracetamol", label2: "Available Beds", label3: "Doctor", label4: "Daily Footfall" }
};

