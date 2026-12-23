import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import { asc, count, desc, eq } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  adminUsers,
  clients,
  companySettings,
  contactInquiries,
  jobApplications,
  jobPosts,
  mediaLibrary,
  projects,
  services,
  teamMembers,
  testimonials,
  websiteSections,
} from './src/db/schema.ts';
import { seedDatabase } from './src/db/seed.ts';
import { requireAdmin, type AuthRequest } from './src/middleware/auth.ts';
import {
  adminUserCreateSchema,
  adminUserUpdateSchema,
  applicationUpdateSchema,
  clientSchema,
  inquiryPublicSchema,
  inquiryUpdateSchema,
  jobPostSchema,
  projectSchema,
  sanitizeUrl,
  sectionUpdateSchema,
  serviceSchema,
  settingsSchema,
  slugify,
  teamMemberSchema,
  testimonialSchema,
} from './src/lib/validation.ts';
import {
  deleteStoredFile,
  detectImageMime,
  getStorageStatus,
  isValidPdfBuffer,
  readStoredFile,
  saveStoredFile,
} from './src/lib/storage.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

// Trust reverse proxy headers in Cloud Run / AI Studio preview
app.set('trust proxy', 1);

// Secure headers & JSON body parsing
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '2mb' }));

// Upload directories (confined strictly inside project uploads folder)
const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');
const MEDIA_DIR = path.join(UPLOAD_ROOT, 'media');
const CV_DIR = path.join(UPLOAD_ROOT, 'cvs');
fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(CV_DIR, { recursive: true });

// Never allow direct public access to candidate CVs (must go through authenticated /api/admin/applications/cv/:filename)
app.use('/uploads/cvs', (_req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

// Serve uploaded media images with nosniff
app.use(
  '/uploads/media',
  express.static(MEDIA_DIR, {
    fallthrough: true,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  }),
);

// Lazy idempotent seed runner (never executes an eager DB probe on boot)
let seedPromise: Promise<{ seeded: boolean }> | null = null;
async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedDatabase(false).catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

// Parse positive integer IDs safely
function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number.parseInt(raw, 10);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// Multer configuration for admin media uploads (in-memory, images only, 8 MB limit)
// Stored permanently inside Cloud SQL PostgreSQL (stored_files table).
const allowedImageMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const mimeToExt: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedImageMimes.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, WebP, or GIF image files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

// Multer configuration for public job application CV uploads (in-memory, PDF only, 5 MB limit)
const cvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
      cb(new Error('CV must be uploaded as a PDF document (.pdf).'));
      return;
    }
    cb(null, true);
  },
});

// ============================================================
// PUBLIC API ROUTES (published/active content & form submits)
// ============================================================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Public image delivery from permanent storage (strictly visibility='public', never serves CVs)
app.get('/api/storage/media/:filename', async (req, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,180}$/.test(safeName) || safeName.includes('..')) {
    res.status(400).json({ error: 'Invalid media filename.' });
    return;
  }
  try {
    const stored = await readStoredFile({
      visibility: 'public',
      folder: 'media',
      filename: safeName,
    });
    if (!stored) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }
    const etag = `"${stored.sha256}"`;
    res.setHeader('Content-Type', stored.mimeType);
    res.setHeader('Content-Length', String(stored.sizeBytes));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }
    res.status(200).send(stored.buffer);
  } catch (error) {
    console.error('Failed to stream media file:', error);
    res.status(500).json({ error: 'Unable to retrieve media file.' });
  }
});

app.get('/api/public/site-data', async (_req, res) => {
  try {
    await ensureSeeded();
    const [
      settingsRows,
      serviceRows,
      projectRows,
      clientRows,
      teamRows,
      testimonialRows,
      jobRows,
      sectionRows,
    ] = await Promise.all([
      db.select().from(companySettings).orderBy(asc(companySettings.id)).limit(1),
      db
        .select()
        .from(services)
        .where(eq(services.isPublished, true))
        .orderBy(asc(services.displayOrder), asc(services.id)),
      db
        .select()
        .from(projects)
        .where(eq(projects.status, 'published'))
        .orderBy(asc(projects.displayOrder), desc(projects.id)),
      db
        .select()
        .from(clients)
        .where(eq(clients.isActive, true))
        .orderBy(asc(clients.displayOrder), asc(clients.id)),
      db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.isActive, true))
        .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(asc(testimonials.displayOrder), desc(testimonials.id)),
      db
        .select()
        .from(jobPosts)
        .where(eq(jobPosts.isActive, true))
        .orderBy(asc(jobPosts.displayOrder), desc(jobPosts.id)),
      db
        .select()
        .from(websiteSections)
        .where(eq(websiteSections.isVisible, true))
        .orderBy(asc(websiteSections.displayOrder), asc(websiteSections.id)),
    ]);

    res.json({
      settings: settingsRows[0] ?? null,
      services: serviceRows,
      projects: projectRows,
      clients: clientRows,
      team: teamRows,
      testimonials: testimonialRows,
      jobs: jobRows,
      sections: sectionRows,
    });
  } catch (error) {
    console.error('Failed to load public site data:', error);
    res.status(500).json({ error: 'Unable to load website content. Please try again later.' });
  }
});

app.get('/api/public/projects/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    const project = rows[0];
    if (!project || project.status !== 'published') {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json({ project });
  } catch (error) {
    console.error('Failed to load project detail:', error);
    res.status(500).json({ error: 'Unable to load project details.' });
  }
});

app.post('/api/public/inquiries', async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = inquiryPublicSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid inquiry data.' });
      return;
    }
    const [created] = await db
      .insert(contactInquiries)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        company: parsed.data.company,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: 'new',
      })
      .returning({ id: contactInquiries.id, createdAt: contactInquiries.createdAt });

    res.status(201).json({
      message: 'Your inquiry has been submitted. Our team in Doha will respond shortly.',
      inquiry: created,
    });
  } catch (error) {
    console.error('Failed to save inquiry:', error);
    res.status(500).json({ error: 'Unable to submit your inquiry right now. Please try again.' });
  }
});

app.post('/api/public/applications', cvUpload.single('cv'), async (req, res) => {
  try {
    await ensureSeeded();
    const applicantName = String(req.body?.applicantName || '').trim();
    const email = String(req.body?.email || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const positionApplied = String(req.body?.positionApplied || '').trim();
    const coverMessage = String(req.body?.coverMessage || '').trim();
    const rawJobId = String(req.body?.jobPostId || '').trim();
    const jobPostId = rawJobId ? parseId(rawJobId) : null;

    if (applicantName.length < 2) {
      res.status(400).json({ error: 'Applicant name is required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (phone.length < 5) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (positionApplied.length < 2) {
      res.status(400).json({ error: 'Please select or enter the position applied for.' });
      return;
    }

    const file = req.file;
    let savedCvName = '';
    if (file) {
      if (!file.buffer || !isValidPdfBuffer(file.buffer)) {
        res.status(400).json({ error: 'Uploaded file is not a valid PDF document.' });
        return;
      }
      savedCvName = `cv-${Date.now()}-${crypto.randomUUID()}.pdf`;
      await saveStoredFile({
        visibility: 'private',
        folder: 'cvs',
        filename: savedCvName,
        buffer: file.buffer,
        mimeType: 'application/pdf',
        category: 'cv',
        uploadedBy: email.slice(0, 160),
      });
    }

    let created;
    try {
      [created] = await db
        .insert(jobApplications)
        .values({
          jobPostId,
          positionApplied: positionApplied.slice(0, 180),
          applicantName: applicantName.slice(0, 150),
          email: email.slice(0, 160),
          phone: phone.slice(0, 60),
          cvUrl: savedCvName ? `/api/admin/applications/cv/${savedCvName}` : '',
          cvFilename: file ? path.basename(file.originalname).slice(0, 180) : '',
          coverMessage: coverMessage.slice(0, 3000),
          status: 'new',
        })
        .returning({ id: jobApplications.id, createdAt: jobApplications.createdAt });
    } catch (dbErr) {
      if (savedCvName) {
        await deleteStoredFile({ visibility: 'private', folder: 'cvs', filename: savedCvName }).catch(() => {});
      }
      throw dbErr;
    }

    res.status(201).json({
      message: 'Your job application has been received by DCTC HR Administration.',
      application: created,
    });
  } catch (error) {
    console.error('Failed to submit job application:', error);
    res.status(500).json({ error: 'Unable to submit your application right now.' });
  }
});

// ============================================================
// PROTECTED ADMIN API ROUTES (verified Firebase ID token + RBAC)
// ============================================================

app.get('/api/admin/me', requireAdmin, (req: AuthRequest, res) => {
  res.json({ admin: req.adminUser });
});

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const [
      allProjects,
      allClients,
      allServices,
      allTeam,
      allInquiries,
      allApplications,
      allJobs,
    ] = await Promise.all([
      db.select().from(projects).orderBy(desc(projects.createdAt)),
      db.select({ value: count() }).from(clients),
      db.select({ value: count() }).from(services),
      db.select({ value: count() }).from(teamMembers),
      db.select().from(contactInquiries).orderBy(desc(contactInquiries.createdAt)),
      db.select().from(jobApplications).orderBy(desc(jobApplications.createdAt)),
      db.select().from(jobPosts).where(eq(jobPosts.isActive, true)),
    ]);

    const completedProjects = allProjects.filter((p) => p.category === 'completed').length;
    const ongoingProjects = allProjects.filter((p) => p.category === 'ongoing').length;
    const upcomingProjects = allProjects.filter((p) => p.category === 'upcoming').length;
    const newInquiries = allInquiries.filter((i) => i.status === 'new').length;
    const newApplications = allApplications.filter((a) => a.status === 'new').length;

    res.json({
      counts: {
        totalProjects: allProjects.length,
        completedProjects,
        ongoingProjects,
        upcomingProjects,
        totalClients: allClients[0]?.value ?? 0,
        totalServices: allServices[0]?.value ?? 0,
        totalTeam: allTeam[0]?.value ?? 0,
        newInquiries,
        totalInquiries: allInquiries.length,
        newApplications,
        totalApplications: allApplications.length,
        activeJobs: allJobs.length,
      },
      recentProjects: allProjects.slice(0, 6),
      recentInquiries: allInquiries.slice(0, 5),
      recentApplications: allApplications.slice(0, 5),
    });
  } catch (error) {
    console.error('Failed to fetch dashboard overview:', error);
    res.status(500).json({ error: 'Unable to load dashboard statistics.' });
  }
});

// Persistent storage health status (admin only, exposes no secrets)
app.get('/api/admin/storage-status', requireAdmin, async (_req, res) => {
  try {
    const status = await getStorageStatus();
    res.json({ storage: status });
  } catch (error) {
    console.error('Failed to inspect storage status:', error);
    res.status(500).json({ error: 'Unable to check storage status.' });
  }
});

// Download CV securely (admin only, private persistent storage only)
app.get('/api/admin/applications/cv/:filename', requireAdmin, async (req, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  if (!/^cv-\d+-[a-f0-9-]+\.pdf$/i.test(safeName)) {
    res.status(400).json({ error: 'Invalid CV filename.' });
    return;
  }
  try {
    const stored = await readStoredFile({
      visibility: 'private',
      folder: 'cvs',
      filename: safeName,
    });
    if (!stored) {
      res.status(404).json({ error: 'CV file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(stored.sizeBytes));
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).send(stored.buffer);
  } catch (error) {
    console.error('Failed to stream private CV:', error);
    res.status(500).json({ error: 'Unable to download CV right now.' });
  }
});

// ---- PROJECTS CRUD ----
app.get('/api/admin/projects', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.displayOrder), desc(projects.id));
    res.json({ projects: rows });
  } catch (error) {
    console.error('Admin fetch projects error:', error);
    res.status(500).json({ error: 'Failed to load projects.' });
  }
});

app.post('/api/admin/projects', requireAdmin, async (req, res) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project input.' });
      return;
    }
    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.name);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    let clientName = data.clientName;
    if (data.clientId) {
      const found = await db.select().from(clients).where(eq(clients.id, data.clientId)).limit(1);
      if (found[0]) clientName = found[0].name;
    }

    const sanitizedGallery = (data.galleryImages || [])
      .map((u) => sanitizeUrl(u))
      .filter(Boolean);

    const [created] = await db
      .insert(projects)
      .values({
        name: data.name,
        slug: uniqueSlug,
        clientId: data.clientId ?? null,
        clientName,
        location: data.location,
        category: data.category,
        status: data.status,
        sector: data.sector,
        serviceType: data.serviceType,
        shortDescription: data.shortDescription,
        description: data.description,
        scopeDetails: data.scopeDetails,
        startDate: data.startDate ?? '',
        completionDate: data.completionDate ?? '',
        coverImage: data.coverImage,
        galleryImages: sanitizedGallery,
        isFeatured: data.isFeatured,
        displayOrder: data.displayOrder,
      })
      .returning();

    res.status(201).json({ project: created });
  } catch (error) {
    console.error('Admin create project error:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project input.' });
      return;
    }
    const data = parsed.data;
    let clientName = data.clientName;
    if (data.clientId) {
      const found = await db.select().from(clients).where(eq(clients.id, data.clientId)).limit(1);
      if (found[0]) clientName = found[0].name;
    }

    const sanitizedGallery = (data.galleryImages || [])
      .map((u) => sanitizeUrl(u))
      .filter(Boolean);

    const [updated] = await db
      .update(projects)
      .set({
        name: data.name,
        clientId: data.clientId ?? null,
        clientName,
        location: data.location,
        category: data.category,
        status: data.status,
        sector: data.sector,
        serviceType: data.serviceType,
        shortDescription: data.shortDescription,
        description: data.description,
        scopeDetails: data.scopeDetails,
        startDate: data.startDate ?? '',
        completionDate: data.completionDate ?? '',
        coverImage: data.coverImage,
        galleryImages: sanitizedGallery,
        isFeatured: data.isFeatured,
        displayOrder: data.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project: updated });
  } catch (error) {
    console.error('Admin update project error:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
    if (!deleted) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete project error:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// ---- CLIENTS CRUD ----
app.get('/api/admin/clients', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(clients)
      .orderBy(asc(clients.displayOrder), asc(clients.id));
    res.json({ clients: rows });
  } catch (error) {
    console.error('Admin fetch clients error:', error);
    res.status(500).json({ error: 'Failed to load clients.' });
  }
});

app.post('/api/admin/clients', requireAdmin, async (req, res) => {
  try {
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid client input.' });
      return;
    }
    const [created] = await db
      .insert(clients)
      .values({
        name: parsed.data.name,
        logoUrl: parsed.data.logoUrl,
        description: parsed.data.description ?? '',
        website: parsed.data.website,
        displayOrder: parsed.data.displayOrder,
        isActive: parsed.data.isActive,
      })
      .returning();
    res.status(201).json({ client: created });
  } catch (error) {
    console.error('Admin create client error:', error);
    res.status(500).json({ error: 'Failed to create client.' });
  }
});

app.put('/api/admin/clients/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid client ID.' });
    return;
  }
  try {
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid client input.' });
      return;
    }
    const [updated] = await db
      .update(clients)
      .set({
        name: parsed.data.name,
        logoUrl: parsed.data.logoUrl,
        description: parsed.data.description ?? '',
        website: parsed.data.website,
        displayOrder: parsed.data.displayOrder,
        isActive: parsed.data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(clients.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    res.json({ client: updated });
  } catch (error) {
    console.error('Admin update client error:', error);
    res.status(500).json({ error: 'Failed to update client.' });
  }
});

app.delete('/api/admin/clients/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid client ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(clients).where(eq(clients.id, id)).returning({ id: clients.id });
    if (!deleted) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete client error:', error);
    res.status(500).json({ error: 'Failed to delete client.' });
  }
});

// ---- SERVICES CRUD ----
app.get('/api/admin/services', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.displayOrder), asc(services.id));
    res.json({ services: rows });
  } catch (error) {
    console.error('Admin fetch services error:', error);
    res.status(500).json({ error: 'Failed to load services.' });
  }
});

app.post('/api/admin/services', requireAdmin, async (req, res) => {
  try {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service input.' });
      return;
    }
    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(services)
      .values({
        title: parsed.data.title,
        slug: uniqueSlug,
        iconName: parsed.data.iconName,
        imageUrl: parsed.data.imageUrl,
        shortDescription: parsed.data.shortDescription,
        detailedDescription: parsed.data.detailedDescription,
        capabilities: parsed.data.capabilities,
        galleryImages: parsed.data.galleryImages.map((u) => sanitizeUrl(u)).filter(Boolean),
        displayOrder: parsed.data.displayOrder,
        isPublished: parsed.data.isPublished,
      })
      .returning();
    res.status(201).json({ service: created });
  } catch (error) {
    console.error('Admin create service error:', error);
    res.status(500).json({ error: 'Failed to create service.' });
  }
});

app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  try {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service input.' });
      return;
    }
    const [updated] = await db
      .update(services)
      .set({
        title: parsed.data.title,
        iconName: parsed.data.iconName,
        imageUrl: parsed.data.imageUrl,
        shortDescription: parsed.data.shortDescription,
        detailedDescription: parsed.data.detailedDescription,
        capabilities: parsed.data.capabilities,
        galleryImages: parsed.data.galleryImages.map((u) => sanitizeUrl(u)).filter(Boolean),
        displayOrder: parsed.data.displayOrder,
        isPublished: parsed.data.isPublished,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: updated });
  } catch (error) {
    console.error('Admin update service error:', error);
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(services).where(eq(services.id, id)).returning({ id: services.id });
    if (!deleted) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete service error:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

// ---- TEAM MEMBERS CRUD ----
app.get('/api/admin/team', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));
    res.json({ team: rows });
  } catch (error) {
    console.error('Admin fetch team error:', error);
    res.status(500).json({ error: 'Failed to load team members.' });
  }
});

app.post('/api/admin/team', requireAdmin, async (req, res) => {
  try {
    const parsed = teamMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid team member input.' });
      return;
    }
    const [created] = await db
      .insert(teamMembers)
      .values({
        fullName: parsed.data.fullName,
        designation: parsed.data.designation,
        department: parsed.data.department,
        bio: parsed.data.bio,
        photoUrl: parsed.data.photoUrl,
        email: parsed.data.email ?? '',
        phone: parsed.data.phone ?? '',
        displayOrder: parsed.data.displayOrder,
        isActive: parsed.data.isActive,
      })
      .returning();
    res.status(201).json({ member: created });
  } catch (error) {
    console.error('Admin create team error:', error);
    res.status(500).json({ error: 'Failed to add team member.' });
  }
});

app.put('/api/admin/team/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid team member ID.' });
    return;
  }
  try {
    const parsed = teamMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid team member input.' });
      return;
    }
    const [updated] = await db
      .update(teamMembers)
      .set({
        fullName: parsed.data.fullName,
        designation: parsed.data.designation,
        department: parsed.data.department,
        bio: parsed.data.bio,
        photoUrl: parsed.data.photoUrl,
        email: parsed.data.email ?? '',
        phone: parsed.data.phone ?? '',
        displayOrder: parsed.data.displayOrder,
        isActive: parsed.data.isActive,
        updatedAt: new Date(),
      })
      .where(eq(teamMembers.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }
    res.json({ member: updated });
  } catch (error) {
    console.error('Admin update team error:', error);
    res.status(500).json({ error: 'Failed to update team member.' });
  }
});

app.delete('/api/admin/team/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid team member ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(teamMembers).where(eq(teamMembers.id, id)).returning({ id: teamMembers.id });
    if (!deleted) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete team error:', error);
    res.status(500).json({ error: 'Failed to delete team member.' });
  }
});

// ---- TESTIMONIALS CRUD ----
app.get('/api/admin/testimonials', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(testimonials)
      .orderBy(asc(testimonials.displayOrder), desc(testimonials.id));
    res.json({ testimonials: rows });
  } catch (error) {
    console.error('Admin fetch testimonials error:', error);
    res.status(500).json({ error: 'Failed to load testimonials.' });
  }
});

app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial input.' });
      return;
    }
    const [created] = await db.insert(testimonials).values(parsed.data).returning();
    res.status(201).json({ testimonial: created });
  } catch (error) {
    console.error('Admin create testimonial error:', error);
    res.status(500).json({ error: 'Failed to create testimonial.' });
  }
});

app.put('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid testimonial ID.' });
    return;
  }
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial input.' });
      return;
    }
    const [updated] = await db
      .update(testimonials)
      .set(parsed.data)
      .where(eq(testimonials.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    res.json({ testimonial: updated });
  } catch (error) {
    console.error('Admin update testimonial error:', error);
    res.status(500).json({ error: 'Failed to update testimonial.' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid testimonial ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(testimonials).where(eq(testimonials.id, id)).returning({ id: testimonials.id });
    if (!deleted) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete testimonial error:', error);
    res.status(500).json({ error: 'Failed to delete testimonial.' });
  }
});

// ---- JOB POSTS CRUD ----
app.get('/api/admin/jobs', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(jobPosts)
      .orderBy(asc(jobPosts.displayOrder), desc(jobPosts.id));
    res.json({ jobs: rows });
  } catch (error) {
    console.error('Admin fetch jobs error:', error);
    res.status(500).json({ error: 'Failed to load job openings.' });
  }
});

app.post('/api/admin/jobs', requireAdmin, async (req, res) => {
  try {
    const parsed = jobPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job opening input.' });
      return;
    }
    const [created] = await db.insert(jobPosts).values(parsed.data).returning();
    res.status(201).json({ job: created });
  } catch (error) {
    console.error('Admin create job error:', error);
    res.status(500).json({ error: 'Failed to create job opening.' });
  }
});

app.put('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid job ID.' });
    return;
  }
  try {
    const parsed = jobPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job opening input.' });
      return;
    }
    const [updated] = await db
      .update(jobPosts)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(jobPosts.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Job opening not found.' });
      return;
    }
    res.json({ job: updated });
  } catch (error) {
    console.error('Admin update job error:', error);
    res.status(500).json({ error: 'Failed to update job opening.' });
  }
});

app.delete('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid job ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(jobPosts).where(eq(jobPosts.id, id)).returning({ id: jobPosts.id });
    if (!deleted) {
      res.status(404).json({ error: 'Job opening not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job opening.' });
  }
});

// ---- JOB APPLICATIONS ----
app.get('/api/admin/applications', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(jobApplications)
      .orderBy(desc(jobApplications.createdAt));
    res.json({ applications: rows });
  } catch (error) {
    console.error('Admin fetch applications error:', error);
    res.status(500).json({ error: 'Failed to load job applications.' });
  }
});

app.put('/api/admin/applications/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  try {
    const parsed = applicationUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status.' });
      return;
    }
    const [updated] = await db
      .update(jobApplications)
      .set(parsed.data)
      .where(eq(jobApplications.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: updated });
  } catch (error) {
    console.error('Admin update application error:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});

app.delete('/api/admin/applications/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  try {
    const [existing] = await db.select().from(jobApplications).where(eq(jobApplications.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (existing.cvUrl && existing.cvUrl.startsWith('/api/admin/applications/cv/')) {
      const safeName = path.basename(existing.cvUrl);
      if (/^cv-\d+-[a-f0-9-]+\.pdf$/i.test(safeName)) {
        await deleteStoredFile({ visibility: 'private', folder: 'cvs', filename: safeName });
      }
    }
    await db.delete(jobApplications).where(eq(jobApplications.id, id));
    res.json({ deleted: true, id });
  } catch (error) {
    console.error('Admin delete application error:', error);
    res.status(500).json({ error: 'Failed to delete application.' });
  }
});

// ---- CONTACT INQUIRIES ----
app.get('/api/admin/inquiries', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactInquiries)
      .orderBy(desc(contactInquiries.createdAt));
    res.json({ inquiries: rows });
  } catch (error) {
    console.error('Admin fetch inquiries error:', error);
    res.status(500).json({ error: 'Failed to load inquiries.' });
  }
});

app.put('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid inquiry ID.' });
    return;
  }
  try {
    const parsed = inquiryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status.' });
      return;
    }
    const [updated] = await db
      .update(contactInquiries)
      .set(parsed.data)
      .where(eq(contactInquiries.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ inquiry: updated });
  } catch (error) {
    console.error('Admin update inquiry error:', error);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

app.delete('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid inquiry ID.' });
    return;
  }
  try {
    const [deleted] = await db
      .delete(contactInquiries)
      .where(eq(contactInquiries.id, id))
      .returning({ id: contactInquiries.id });
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete inquiry error:', error);
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});

// ---- COMPANY SETTINGS & SEO ----
app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(companySettings).orderBy(asc(companySettings.id)).limit(1);
    res.json({ settings: rows[0] ?? null });
  } catch (error) {
    console.error('Admin fetch settings error:', error);
    res.status(500).json({ error: 'Failed to load company settings.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings data.' });
      return;
    }
    const existing = await db.select({ id: companySettings.id }).from(companySettings).limit(1);
    const current = existing[0];
    if (!current) {
      const [created] = await db.insert(companySettings).values(parsed.data).returning();
      res.json({ settings: created });
      return;
    }
    const [updated] = await db
      .update(companySettings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(companySettings.id, current.id))
      .returning();
    res.json({ settings: updated });
  } catch (error) {
    console.error('Admin update settings error:', error);
    res.status(500).json({ error: 'Failed to save settings.' });
  }
});

// ---- WEBSITE SECTIONS (Company Profile / HSE / Vision / Values / Org) ----
app.get('/api/admin/sections', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(websiteSections)
      .orderBy(asc(websiteSections.displayOrder), asc(websiteSections.id));
    res.json({ sections: rows });
  } catch (error) {
    console.error('Admin fetch sections error:', error);
    res.status(500).json({ error: 'Failed to load website sections.' });
  }
});

app.put('/api/admin/sections/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid section ID.' });
    return;
  }
  try {
    const parsed = sectionUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid section data.' });
      return;
    }
    const [updated] = await db
      .update(websiteSections)
      .set({
        title: parsed.data.title,
        subtitle: parsed.data.subtitle ?? '',
        content: parsed.data.content ?? '',
        items: parsed.data.items,
        imageUrl: parsed.data.imageUrl,
        isVisible: parsed.data.isVisible,
        displayOrder: parsed.data.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(websiteSections.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Section not found.' });
      return;
    }
    res.json({ section: updated });
  } catch (error) {
    console.error('Admin update section error:', error);
    res.status(500).json({ error: 'Failed to update section.' });
  }
});

// ---- MEDIA LIBRARY ----
app.get('/api/admin/media', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(mediaLibrary).orderBy(desc(mediaLibrary.createdAt));
    res.json({ media: rows });
  } catch (error) {
    console.error('Admin fetch media error:', error);
    res.status(500).json({ error: 'Failed to load media library.' });
  }
});

app.post('/api/admin/media/upload', requireAdmin, mediaUpload.single('file'), async (req: AuthRequest, res) => {
  try {
    const file = req.file;
    if (!file || !file.buffer) {
      res.status(400).json({ error: 'Please select an image file to upload.' });
      return;
    }
    const detectedMime = detectImageMime(file.buffer);
    if (!detectedMime) {
      res.status(400).json({ error: 'File content is not a valid JPG, PNG, WebP, or GIF image.' });
      return;
    }
    const ext = mimeToExt[detectedMime] || '.jpg';
    const storedFilename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const title = String(req.body?.title || file.originalname.replace(/\.[^.]+$/, '')).trim().slice(0, 180);
    const categoryRaw = String(req.body?.category || 'general').trim().toLowerCase();
    const validCategories = new Set(['project', 'service', 'client', 'team', 'general']);
    const category = validCategories.has(categoryRaw) ? categoryRaw : 'general';
    const altText = String(req.body?.altText || title).trim().slice(0, 200);

    const saved = await saveStoredFile({
      visibility: 'public',
      folder: 'media',
      filename: storedFilename,
      buffer: file.buffer,
      mimeType: detectedMime,
      category,
      uploadedBy: req.adminUser?.email ?? '',
    });

    let created;
    try {
      [created] = await db
        .insert(mediaLibrary)
        .values({
          title: title || 'Uploaded Image',
          filename: saved.filename,
          url: `/api/storage/media/${saved.filename}`,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
          category,
          altText,
          uploadedBy: req.adminUser?.email ?? '',
        })
        .returning();
    } catch (dbErr) {
      await deleteStoredFile({ visibility: 'public', folder: 'media', filename: saved.filename }).catch(() => {});
      throw dbErr;
    }

    res.status(201).json({ item: created, storageBackend: saved.backend });
  } catch (error) {
    console.error('Admin media upload error:', error);
    res.status(500).json({ error: 'Failed to upload image.' });
  }
});

app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid media ID.' });
    return;
  }
  try {
    const [item] = await db.select().from(mediaLibrary).where(eq(mediaLibrary.id, id)).limit(1);
    if (!item) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    // Only delete uploaded media objects (never remove bundled /assets/dctc/ files)
    if (item.url.startsWith('/api/storage/media/') || item.url.startsWith('/uploads/media/')) {
      const safeName = path.basename(item.url);
      if (/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,180}$/.test(safeName) && !safeName.includes('..')) {
        await deleteStoredFile({ visibility: 'public', folder: 'media', filename: safeName });
      }
    }
    await db.delete(mediaLibrary).where(eq(mediaLibrary.id, id));
    res.json({ deleted: true, id });
  } catch (error) {
    console.error('Admin delete media error:', error);
    res.status(500).json({ error: 'Failed to delete media item.' });
  }
});

// ---- ADMIN USERS ----
app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: adminUsers.id,
        uid: adminUsers.uid,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      })
      .from(adminUsers)
      .orderBy(asc(adminUsers.id));
    res.json({ users: rows });
  } catch (error) {
    console.error('Admin fetch users error:', error);
    res.status(500).json({ error: 'Failed to load admin users.' });
  }
});

app.post('/api/admin/users', requireAdmin, async (req: AuthRequest, res) => {
  if (req.adminUser?.role !== 'super_admin' && req.adminUser?.role !== 'admin') {
    res.status(403).json({ error: 'Only administrators can add admin users.' });
    return;
  }
  try {
    const parsed = adminUserCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user data.' });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const [created] = await db
      .insert(adminUsers)
      .values({
        email,
        name: parsed.data.name,
        role: parsed.data.role,
        isActive: parsed.data.isActive,
      })
      .returning({
        id: adminUsers.id,
        uid: adminUsers.uid,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      });
    res.status(201).json({ user: created });
  } catch (error: unknown) {
    const pgCode = (error as { code?: string; cause?: { code?: string } })?.code ||
      (error as { cause?: { code?: string } })?.cause?.code;
    if (pgCode === '23505') {
      res.status(409).json({ error: 'An admin user with this email already exists.' });
      return;
    }
    console.error('Admin create user error:', error);
    res.status(500).json({ error: 'Failed to add admin user.' });
  }
});

app.put('/api/admin/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }
  try {
    const parsed = adminUserUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user data.' });
      return;
    }
    if (req.adminUser?.id === id && parsed.data.isActive === false) {
      res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
      return;
    }
    const [updated] = await db
      .update(adminUsers)
      .set(parsed.data)
      .where(eq(adminUsers.id, id))
      .returning({
        id: adminUsers.id,
        uid: adminUsers.uid,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      });
    if (!updated) {
      res.status(404).json({ error: 'Admin user not found.' });
      return;
    }
    res.json({ user: updated });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({ error: 'Failed to update admin user.' });
  }
});

app.delete('/api/admin/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }
  if (req.adminUser?.id === id) {
    res.status(400).json({ error: 'You cannot delete your own active admin account.' });
    return;
  }
  try {
    const [deleted] = await db
      .delete(adminUsers)
      .where(eq(adminUsers.id, id))
      .returning({ id: adminUsers.id });
    if (!deleted) {
      res.status(404).json({ error: 'Admin user not found.' });
      return;
    }
    res.json({ deleted: true, id: deleted.id });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ error: 'Failed to delete admin user.' });
  }
});

// Handle multer / upload errors cleanly as JSON
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/')) {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (err) {
      res.status(400).json({ error: err.message || 'Invalid request.' });
      return;
    }
  }
  next(err);
});

// Unknown API route fallback
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DCTC server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
