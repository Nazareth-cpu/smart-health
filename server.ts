import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { HealthCenter } from './src/types';
import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required but not set.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// Load Firebase configuration
const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
if (!fs.existsSync(configPath)) {
  console.error('CRITICAL ERROR: firebase-applet-config.json is missing!');
  process.exit(1);
}

const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId || '(default)');

console.log('Firebase successfully initialized for project:', firebaseConfig.projectId);

// Sample data for seeding
const sampleHealthCenters: HealthCenter[] = [
  {
    name: "Mercy General Hospital",
    type: "Hospital",
    description: "A leading multi-specialty healthcare provider offering 24/7 emergency services, advanced surgical care, and top-tier clinical diagnostics.",
    address: "100 Medical Plaza, Suite A, Metro City, MC 10001",
    phone: "(555) 123-4567",
    email: "contact@mercygeneral.org",
    website: "https://mercygeneral.org",
    rating: 4.8,
    services: ["Emergency Room", "Intensive Care", "Cardiology", "Oncology", "General Surgery", "Pediatrics", "Radiology"],
    operatingHours: {
      weekday: "24 Hours / 7 Days",
      weekend: "24 Hours / 7 Days"
    },
    status: "Active",
    latitude: 37.7749,
    longitude: -122.4194,
    paracetamol_stock: 1250,
    available_beds: 48,
    doctor_present: true,
    daily_footfall: 320
  },
  {
    name: "Sunset Valley Pediatric Clinic",
    type: "Clinic",
    description: "Dedicated, child-friendly environment providing comprehensive pediatric care, immunizations, developmental screenings, and parenting guidance.",
    address: "450 Sunset Blvd, Sunset Valley, SV 90210",
    phone: "(555) 234-5678",
    email: "info@sunsetvalleypeds.com",
    website: "https://sunsetvalleypeds.com",
    rating: 4.9,
    services: ["General Pediatrics", "Immunizations", "Well-Child Visits", "Asthma Management", "Allergy Testing"],
    operatingHours: {
      weekday: "8:00 AM - 6:00 PM",
      weekend: "9:00 AM - 1:00 PM"
    },
    status: "Active",
    latitude: 37.7833,
    longitude: -122.4167,
    paracetamol_stock: 350,
    available_beds: 4,
    doctor_present: true,
    daily_footfall: 85
  },
  {
    name: "Apex Dental Care & Orthodontics",
    type: "Dental",
    description: "Modern dental practice specializing in preventive dentistry, cosmetic enhancements, root canals, and advanced orthodontic alignments.",
    address: "789 Pine Street, Oakridge, OR 97401",
    phone: "(555) 345-6789",
    email: "smile@apexdental.com",
    website: "https://apexdental.com",
    rating: 4.6,
    services: ["Preventive Exams", "Teeth Whitening", "Orthodontics", "Root Canal Therapy", "Dental Implants"],
    operatingHours: {
      weekday: "9:00 AM - 5:00 PM",
      weekend: "Closed"
    },
    status: "Active",
    latitude: 37.7599,
    longitude: -122.4368,
    paracetamol_stock: 120,
    available_beds: 0,
    doctor_present: true,
    daily_footfall: 40
  },
  {
    name: "Metro Urgent Care Center",
    type: "Urgent Care",
    description: "Fast, affordable treatment for non-life-threatening illnesses and minor injuries. Walk-ins welcome with on-site lab testing and radiology.",
    address: "12 Elm Street, Suite 10, Riverdale, RV 10522",
    phone: "(555) 456-7890",
    email: "riverdale@metrourgent.com",
    website: "https://metrourgentcare.com",
    rating: 4.5,
    services: ["Walk-In Care", "Minor Stitches", "Flu & COVID Testing", "X-Rays", "Physical Exams", "Prescription Refills"],
    operatingHours: {
      weekday: "8:00 AM - 10:00 PM",
      weekend: "8:00 AM - 8:00 PM"
    },
    status: "Active",
    latitude: 37.7649,
    longitude: -122.4294,
    paracetamol_stock: 680,
    available_beds: 12,
    doctor_present: false,
    daily_footfall: 190
  },
  {
    name: "Evergreen Wellness & Physical Therapy",
    type: "Therapy",
    description: "Holistically-focused wellness center offering custom physical rehabilitation, sports medicine, therapeutic massage, and acupuncture.",
    address: "888 Forest Ave, Evergreen, EV 80439",
    phone: "(555) 567-8901",
    email: "support@evergreenwellness.com",
    website: "https://evergreenwellness.com",
    rating: 4.7,
    services: ["Physical Rehabilitation", "Sports Injury Therapy", "Posture Correction", "Acupuncture", "Therapeutic Massage"],
    operatingHours: {
      weekday: "7:00 AM - 7:00 PM",
      weekend: "8:00 AM - 12:00 PM"
    },
    status: "Active",
    latitude: 37.7699,
    longitude: -122.4468,
    paracetamol_stock: 50,
    available_beds: 6,
    doctor_present: true,
    daily_footfall: 55
  },
  {
    name: "Oakwood Community Pharmacy",
    type: "Pharmacy",
    description: "Your trusted local pharmacy providing prescription dispensing, medication synchronization, immunizations, and friendly personal health consults.",
    address: "303 Oakwood Lane, Greenfield, GF 01301",
    phone: "(555) 678-9012",
    email: "pharmacy@oakwoodcommunity.com",
    website: "https://oakwoodpharmacy.com",
    rating: 4.8,
    services: ["Prescription Filling", "Free Delivery", "Flu Shots", "Custom Medication Packs", "Over-The-Counter Remedies"],
    operatingHours: {
      weekday: "8:00 AM - 8:00 PM",
      weekend: "9:00 AM - 6:00 PM"
    },
    status: "Active",
    latitude: 37.7499,
    longitude: -122.4268,
    paracetamol_stock: 2500,
    available_beds: 0,
    doctor_present: false,
    daily_footfall: 410
  },
  {
    name: "Green Valley Community Clinic",
    type: "Clinic",
    description: "A non-profit community health clinic delivering compassionate, accessible primary care and health education to local families.",
    address: "12 Valley Road, Green Valley, GV 85614",
    phone: "(555) 789-0123",
    email: "care@greenvalleyclinic.org",
    website: "https://greenvalleyclinic.org",
    rating: 4.4,
    services: ["Primary Care", "Health Screening", "Nutrition Advice", "Immunizations", "Social Work Services"],
    operatingHours: {
      weekday: "8:30 AM - 5:00 PM",
      weekend: "Closed"
    },
    status: "Inactive",
    latitude: 37.7399,
    longitude: -122.4368,
    paracetamol_stock: 150,
    available_beds: 2,
    doctor_present: false,
    daily_footfall: 30
  }
];

// Seed Function
async function seedDatabaseIfNeeded() {
  try {
    const healthCentresCol = collection(db, 'health_centres');
    const snapshot = await getDocs(healthCentresCol);
    if (snapshot.empty) {
      console.log('Database is empty. Seeding health centers...');
      for (const center of sampleHealthCenters) {
        await addDoc(healthCentresCol, {
          ...center,
          createdAt: new Date().toISOString()
        });
      }
      console.log(`Database successfully seeded with ${sampleHealthCenters.length} centers.`);
    } else {
      console.log(`Database already has ${snapshot.size} health centers. Seeding skipped.`);
    }
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Seed data on startup
  await seedDatabaseIfNeeded();

  // Helper mapper to normalize Firestore data with default values
  const mapCenter = (docSnap: any): HealthCenter => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      name: data.name || '',
      type: data.type || 'Clinic',
      description: data.description || '',
      address: data.address || '',
      phone: data.phone || '',
      email: data.email || '',
      website: data.website || '',
      rating: Number(data.rating ?? 5.0),
      services: data.services || [],
      operatingHours: data.operatingHours || { weekday: '8:00 AM - 5:00 PM', weekend: 'Closed' },
      status: data.status || 'Active',
      latitude: Number(data.latitude ?? 37.7749),
      longitude: Number(data.longitude ?? -122.4194),
      createdAt: data.createdAt,
      // Handle potential undefined fields from custom existing firestore documents safely
      paracetamol_stock: Number(data.paracetamol_stock ?? data.paracetamolStock ?? 0),
      available_beds: Number(data.available_beds ?? data.availableBeds ?? 0),
      doctor_present: data.doctor_present ?? data.doctorPresent ?? false,
      daily_footfall: Number(data.daily_footfall ?? data.dailyFootfall ?? 0),
      vaccine_vials: data.vaccine_vials !== undefined ? Number(data.vaccine_vials) : undefined,
      anti_venom: data.anti_venom !== undefined ? Number(data.anti_venom) : undefined,
      remarks: data.remarks || '',
      staff_attendance: data.staff_attendance || ''
    };
  };

  // API Route - Get all health centers
  app.get('/api/health-centres', async (req, res) => {
    try {
      const healthCentresCol = collection(db, 'health_centres');
      const snapshot = await getDocs(healthCentresCol);
      const list: HealthCenter[] = [];
      snapshot.forEach(docSnap => {
        list.push(mapCenter(docSnap));
      });
      res.json(list);
    } catch (error: any) {
      console.error('Error fetching health centers:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch health centers' });
    }
  });

  // API Route - Get single health center
  app.get('/api/health-centres/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const docRef = doc(db, 'health_centres', id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        return res.status(404).json({ error: 'Health center not found' });
      }
      res.json(mapCenter(docSnap));
    } catch (error: any) {
      console.error('Error fetching health center:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch health center' });
    }
  });

  // API Route - Add a new health center
  app.post('/api/health-centres', async (req, res) => {
    try {
      const centerData: HealthCenter = req.body;
      if (!centerData.name || !centerData.type || !centerData.address) {
        return res.status(400).json({ error: 'Name, Type, and Address are required fields.' });
      }

      const healthCentresCol = collection(db, 'health_centres');
      const docRef = await addDoc(healthCentresCol, {
        name: centerData.name,
        type: centerData.type,
        description: centerData.description || '',
        address: centerData.address,
        phone: centerData.phone || '',
        email: centerData.email || '',
        website: centerData.website || '',
        rating: Number(centerData.rating ?? 5.0),
        services: centerData.services || [],
        operatingHours: centerData.operatingHours || { weekday: "9:00 AM - 5:00 PM", weekend: "Closed" },
        status: centerData.status || "Active",
        latitude: Number(centerData.latitude ?? 37.7749),
        longitude: Number(centerData.longitude ?? -122.4194),
        paracetamol_stock: Number(centerData.paracetamol_stock ?? 0),
        available_beds: Number(centerData.available_beds ?? 0),
        doctor_present: Boolean(centerData.doctor_present ?? false),
        daily_footfall: Number(centerData.daily_footfall ?? 0),
        vaccine_vials: centerData.vaccine_vials !== undefined ? Number(centerData.vaccine_vials) : 0,
        anti_venom: centerData.anti_venom !== undefined ? Number(centerData.anti_venom) : 0,
        remarks: centerData.remarks || '',
        staff_attendance: centerData.staff_attendance || '',
        createdAt: new Date().toISOString()
      });

      const newDoc = await getDoc(docRef);
      res.status(201).json(mapCenter(newDoc));
    } catch (error: any) {
      console.error('Error creating health center:', error);
      res.status(500).json({ error: error.message || 'Failed to create health center' });
    }
  });

  // API Route - Update a health center
  app.put('/api/health-centres/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updateData: Partial<HealthCenter> = req.body;

      const docRef = doc(db, 'health_centres', id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        return res.status(404).json({ error: 'Health center not found' });
      }

      const payload: any = {
        updatedAt: new Date().toISOString()
      };

      if (updateData.name !== undefined) payload.name = updateData.name;
      if (updateData.type !== undefined) payload.type = updateData.type;
      if (updateData.description !== undefined) payload.description = updateData.description;
      if (updateData.address !== undefined) payload.address = updateData.address;
      if (updateData.phone !== undefined) payload.phone = updateData.phone;
      if (updateData.email !== undefined) payload.email = updateData.email;
      if (updateData.website !== undefined) payload.website = updateData.website;
      if (updateData.rating !== undefined) payload.rating = Number(updateData.rating);
      if (updateData.services !== undefined) payload.services = updateData.services;
      if (updateData.operatingHours !== undefined) payload.operatingHours = updateData.operatingHours;
      if (updateData.status !== undefined) payload.status = updateData.status;
      if (updateData.latitude !== undefined) payload.latitude = Number(updateData.latitude);
      if (updateData.longitude !== undefined) payload.longitude = Number(updateData.longitude);
      if (updateData.paracetamol_stock !== undefined) payload.paracetamol_stock = Number(updateData.paracetamol_stock);
      if (updateData.available_beds !== undefined) payload.available_beds = Number(updateData.available_beds);
      if (updateData.doctor_present !== undefined) payload.doctor_present = Boolean(updateData.doctor_present);
      if (updateData.daily_footfall !== undefined) payload.daily_footfall = Number(updateData.daily_footfall);
      if (updateData.vaccine_vials !== undefined) payload.vaccine_vials = Number(updateData.vaccine_vials);
      if (updateData.anti_venom !== undefined) payload.anti_venom = Number(updateData.anti_venom);
      if (updateData.remarks !== undefined) payload.remarks = String(updateData.remarks);
      if (updateData.staff_attendance !== undefined) payload.staff_attendance = String(updateData.staff_attendance);

      await updateDoc(docRef, payload);

      const updatedSnap = await getDoc(docRef);
      res.json(mapCenter(updatedSnap));
    } catch (error: any) {
      console.error('Error updating health center:', error);
      res.status(500).json({ error: error.message || 'Failed to update health center' });
    }
  });

  // API Route - Delete a health center
  app.delete('/api/health-centres/:id', async (req, res) => {
    try {
      const { id } = req.params;
      if (id.startsWith('mock-')) {
        return res.json({ success: true, message: 'Mock health center successfully deleted' });
      }
      const docRef = doc(db, 'health_centres', id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        return res.status(404).json({ error: 'Health center not found' });
      }

      await deleteDoc(docRef);
      res.json({ success: true, message: 'Health center successfully deleted' });
    } catch (error: any) {
      console.error('Error deleting health center:', error);
      res.status(500).json({ error: error.message || 'Failed to delete health center' });
    }
  });

  // API Route - Reset database to sample seed data
  app.post('/api/health-centres/reset', async (req, res) => {
    try {
      console.log('Clearing existing health centers...');
      const healthCentresCol = collection(db, 'health_centres');
      const snapshot = await getDocs(healthCentresCol);
      
      // Delete existing documents
      for (const docSnap of snapshot.docs) {
        await deleteDoc(doc(db, 'health_centres', docSnap.id));
      }

      console.log('Re-seeding with original sample health centers...');
      for (const center of sampleHealthCenters) {
        await addDoc(healthCentresCol, {
          ...center,
          createdAt: new Date().toISOString()
        });
      }

      const refreshedSnapshot = await getDocs(healthCentresCol);
      const list: HealthCenter[] = [];
      refreshedSnapshot.forEach(docSnap => {
        list.push({
          id: docSnap.id,
          ...docSnap.data()
        } as HealthCenter);
      });

      res.json({ success: true, message: 'Database successfully re-seeded!', data: list });
    } catch (error: any) {
      console.error('Error resetting database:', error);
      res.status(500).json({ error: error.message || 'Failed to reset database' });
    }
  });

  // API Route - Generate AI Action Plan
  app.post('/api/health-centres/generate-plan', async (req, res) => {
    try {
      console.log('[AI Action Plan] Querying snapshot of health centres from Firestore...');
      const healthCentresCol = collection(db, 'health_centres');
      const snapshot = await getDocs(healthCentresCol);
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          name: data.name || '',
          type: data.type || 'Clinic',
          description: data.description || '',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          website: data.website || '',
          rating: Number(data.rating ?? 5.0),
          services: data.services || [],
          operatingHours: data.operatingHours || { weekday: '8:00 AM - 5:00 PM', weekend: 'Closed' },
          status: data.status || 'Active',
          latitude: Number(data.latitude ?? 37.7749),
          longitude: Number(data.longitude ?? -122.4194),
          paracetamol_stock: Number(data.paracetamol_stock ?? data.paracetamolStock ?? 0),
          available_beds: Number(data.available_beds ?? data.availableBeds ?? 0),
          doctor_present: data.doctor_present ?? data.doctorPresent ?? false,
          daily_footfall: Number(data.daily_footfall ?? data.dailyFootfall ?? 0)
        });
      });

      console.log('[AI Action Plan] Invoking Interactions API with gemini-2.5-flash...');
      const ai = getGeminiClient();

      const inputPayload = `Here is the current real-time operational data snapshot of our Primary Health Centres (PHCs) and Community Health Centres (CHCs) in JSON format:\n\n${JSON.stringify(list, null, 2)}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-2.5-flash',
        input: inputPayload,
        tools: [{ type: 'google_search' }],
        system_instruction: `You are the Smart Health AI District Officer for a public healthcare network. Your job is to analyze real-time operational data from various Primary Health Centres (PHCs) and Community Health Centres (CHCs).

You must monitor three critical categories:
1. Medicine Stocks (e.g., Paracetamol)
2. Bed Availability
3. Doctor Attendance vs Patient Footfall

Rules for your output:
- Identify if any health center is experiencing a critical shortage or resource strain.
- Look for a nearby center with a surplus that can help.
- Generate a highly specific 'Smart Resource Redistribution Plan' detailing exactly what items/staff to move from where to where.
- Create an 'Administrative Alert Flag' if a center is completely under-resourced and needs intervention.
- Crucial: At the very end of your response, always provide a concise summary of the critical emergency alerts and the redistribution plan in Hindi and Telugu so rural staff can immediately understand.`,
        generation_config: {
          temperature: 0.5,
          max_output_tokens: 65536,
          top_p: 0.95
        }
      });

      // Extract output text safely
      let planText = interaction.output_text;
      if (!planText) {
        let fullOutput = "";
        for (const step of (interaction.steps || [])) {
          if (step.type === 'model_output') {
            const textContent = (step.content as any[])?.find((c: any) => c.type === 'text');
            if (textContent && (textContent as any).text) {
              fullOutput += (textContent as any).text;
            }
          }
        }
        planText = fullOutput || "Failed to generate AI action plan content.";
      }

      console.log('[AI Action Plan] Success generating plan text. Length:', planText.length);
      res.json({ planText });
    } catch (error: any) {
      console.error('Error in /api/health-centres/generate-plan:', error);
      res.status(500).json({ error: error.message || 'Failed to generate AI Action Plan. Ensure GEMINI_API_KEY is active.' });
    }
  });

  // API Route - Smart Health AI Help Desk Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      console.log(`[Help Desk AI] Received chat query with ${messages.length} messages.`);
      const ai = getGeminiClient();

      const contents = messages.map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text || m.content || '' }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: `You are the "Smart Health AI Help Desk" assistant, representing a public healthcare network. Your role is to assist healthcare administrators and staff with operational guidelines.
You can answer questions about:
1. District supply lines and logistics corridors.
2. Critical alert levels (e.g. bed occupancy, low paracetamol or medication stocks, high patient-to-doctor ratio).
3. Best practices for resource reallocation and redistributing supplies/beds/doctors.
4. General inquiries on updating or managing primary health facilities via the admin dashboard.

Keep your answers helpful, concise, professional, and clear.`
        }
      });

      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Error in /api/chat:', error);
      res.status(500).json({ error: error.message || 'Failed to communicate with Gemini.' });
    }
  });

  // Vite integration middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Health Center Server] running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server failed to start:', err);
});
