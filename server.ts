import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

interface LeadRecord {
  id: string;
  type: 'residential' | 'property-management';
  name: string;
  companyName?: string;
  phone: string;
  email: string;
  propertyAddress?: string;
  zipCode?: string;
  serviceId: string;
  serviceName: string;
  numberOfUnits?: string;
  preferredDate?: string;
  details: string;
  estimatedPrice?: string;
  status: 'New' | 'Contacted' | 'Quote Sent' | 'Scheduled' | 'Completed' | 'Archived';
  notes: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

const SEED_LEADS: LeadRecord[] = [
  {
    id: 'lead-pm-1',
    type: 'property-management',
    name: 'Marcus Vance',
    companyName: 'Apex Capital Property Management',
    phone: '512-441-2980',
    email: 'm.vance@apexcapitaltx.com',
    propertyAddress: '2400 S Congress Ave, Austin, TX 78704',
    zipCode: '78704',
    serviceId: 'bathtub-refinishing',
    serviceName: 'Bathtub Refinishing',
    numberOfUnits: '6 Units (Tenant Turnover)',
    preferredDate: 'Next Tuesday',
    details: 'Need 6 cast-iron bathtubs refinished during unit turns before November leases start. Looking for affordable alternative to replacing tubs.',
    estimatedPrice: '$1,800 total estimate',
    status: 'New',
    notes: 'Urgent turnaround requested. Prefers morning site walk.',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'lead-res-1',
    type: 'residential',
    name: 'Emily Thornton',
    phone: '512-820-9143',
    email: 'emily.thornton.atx@gmail.com',
    zipCode: '78759',
    serviceId: 'bathtub-refinishing',
    serviceName: 'Bathtub & Tile Surround Refinishing',
    details: 'Have a discolored yellowed porcelain tub with chipped enamel near the drain. Looking for a fresh glossy white look.',
    estimatedPrice: '$350',
    status: 'Quote Sent',
    notes: 'Sent quote via text. Customer sent photos.',
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
  },
  {
    id: 'lead-res-2',
    type: 'residential',
    name: 'Carlos Mendez',
    phone: '737-550-1842',
    email: 'cmendez88@outlook.com',
    zipCode: '78745',
    serviceId: 'countertop-refinishing',
    serviceName: 'Countertop Refinishing',
    details: 'Cultured marble double-sink vanity countertop with stains and scratches in master bath. Want modern stone fleck finish.',
    estimatedPrice: '$280',
    status: 'Scheduled',
    notes: 'Confirmed for Friday 9:00 AM. Assigned to Akbar.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

let cachedLeads: LeadRecord[] | null = null;

async function readLeads(): Promise<LeadRecord[]> {
  if (cachedLeads) return cachedLeads;
  try {
    const raw = await fs.readFile(LEADS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedLeads = parsed;
      return cachedLeads;
    }
  } catch {
    // Initialize with seed leads on first run
  }
  cachedLeads = [...SEED_LEADS];
  await writeLeads(cachedLeads);
  return cachedLeads;
}

async function writeLeads(leads: LeadRecord[]): Promise<void> {
  cachedLeads = leads;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
  } catch {
    // Keep in-memory state if filesystem write fails
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/leads', async (_req, res) => {
    const leads = await readLeads();
    res.json({ leads });
  });

  app.post('/api/leads', async (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const serviceName = typeof body.serviceName === 'string' ? body.serviceName.trim() : '';

    if (!name || !phone || !serviceName) {
      res.status(400).json({ error: 'Name, phone, and service are required.' });
      return;
    }

    const leads = await readLeads();
    const id =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const existing = leads.find((item) => item.id === id);
    if (existing) {
      res.status(200).json({ lead: existing });
      return;
    }

    const newLead: LeadRecord = {
      id,
      type: body.type === 'property-management' ? 'property-management' : 'residential',
      name,
      companyName: typeof body.companyName === 'string' ? body.companyName.trim() : undefined,
      phone,
      email: typeof body.email === 'string' && body.email.trim() ? body.email.trim() : 'Not provided',
      propertyAddress: typeof body.propertyAddress === 'string' ? body.propertyAddress.trim() : undefined,
      zipCode: typeof body.zipCode === 'string' ? body.zipCode.trim() : undefined,
      serviceId: typeof body.serviceId === 'string' ? body.serviceId.trim() : 'bathtub-refinishing',
      serviceName,
      numberOfUnits: typeof body.numberOfUnits === 'string' ? body.numberOfUnits.trim() : undefined,
      preferredDate: typeof body.preferredDate === 'string' ? body.preferredDate.trim() : undefined,
      details: typeof body.details === 'string' ? body.details.trim() : `Requested quote for ${serviceName}`,
      estimatedPrice: typeof body.estimatedPrice === 'string' ? body.estimatedPrice.trim() : undefined,
      status: body.status || 'New',
      notes: typeof body.notes === 'string' ? body.notes : '',
      createdAt:
        typeof body.createdAt === 'string' && body.createdAt.trim()
          ? body.createdAt.trim()
          : new Date().toISOString(),
    };

    const next = [newLead, ...leads];
    await writeLeads(next);
    res.status(201).json({ lead: newLead });
  });

  app.patch('/api/leads/:id', async (req, res) => {
    const { id } = req.params;
    const body = req.body ?? {};
    const leads = await readLeads();
    const index = leads.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Lead not found' });
      return;
    }

    const updated: LeadRecord = {
      ...leads[index],
      ...(typeof body.status === 'string' ? { status: body.status } : {}),
      ...(typeof body.notes === 'string' ? { notes: body.notes } : {}),
    };
    const next = [...leads];
    next[index] = updated;
    await writeLeads(next);
    res.json({ lead: updated });
  });

  app.delete('/api/leads/:id', async (req, res) => {
    const { id } = req.params;
    const leads = await readLeads();
    const next = leads.filter((item) => item.id !== id);
    await writeLeads(next);
    res.json({ deleted: id });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
