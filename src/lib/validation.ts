import { z } from 'zod';

export function sanitizeUrl(url: string | null | undefined): string {
  const raw = (url ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || `item-${Date.now()}`;
}

export const urlField = z
  .string()
  .max(1000)
  .optional()
  .nullable()
  .transform((val) => sanitizeUrl(val));

export const projectSchema = z.object({
  name: z.string().trim().min(2, 'Project name is required').max(200),
  slug: z.string().trim().max(220).optional(),
  clientId: z.number().int().positive().nullable().optional(),
  clientName: z.string().trim().max(200).optional().default(''),
  location: z.string().trim().min(2).max(200).default('Doha, Qatar'),
  category: z.enum(['completed', 'ongoing', 'upcoming']).default('completed'),
  status: z.enum(['published', 'draft']).default('published'),
  sector: z.string().trim().max(100).default('Commercial'),
  serviceType: z.string().trim().max(120).default('MEP Contracting'),
  shortDescription: z.string().trim().max(600).default(''),
  description: z.string().trim().max(5000).default(''),
  scopeDetails: z.string().trim().max(3000).default(''),
  startDate: z.string().trim().max(40).optional().nullable().default(''),
  completionDate: z.string().trim().max(40).optional().nullable().default(''),
  coverImage: urlField,
  galleryImages: z.array(z.string().max(1000)).max(30).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const clientSchema = z.object({
  name: z.string().trim().min(2, 'Client name is required').max(200),
  logoUrl: urlField,
  description: z.string().trim().max(1000).optional().nullable().default(''),
  website: urlField,
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required').max(200),
  slug: z.string().trim().max(220).optional(),
  iconName: z.string().trim().max(60).optional().default('Wrench'),
  imageUrl: urlField,
  shortDescription: z.string().trim().max(600).default(''),
  detailedDescription: z.string().trim().max(5000).default(''),
  capabilities: z.array(z.string().trim().max(300)).max(20).optional().default([]),
  galleryImages: z.array(z.string().max(1000)).max(20).optional().default([]),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const teamMemberSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  designation: z.string().trim().min(2, 'Designation is required').max(150),
  department: z.string().trim().max(120).optional().default('Operations'),
  bio: z.string().trim().max(2000).optional().default(''),
  photoUrl: urlField,
  email: z.string().trim().max(160).optional().nullable().default(''),
  phone: z.string().trim().max(60).optional().nullable().default(''),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2, 'Author name is required').max(150),
  authorRole: z.string().trim().max(150).optional().default(''),
  companyName: z.string().trim().max(150).optional().default(''),
  quote: z.string().trim().min(5, 'Quote is required').max(2000),
  rating: z.number().int().min(1).max(5).optional().default(5),
  isPublished: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const jobPostSchema = z.object({
  title: z.string().trim().min(2, 'Job title is required').max(180),
  department: z.string().trim().min(2, 'Department is required').max(120),
  location: z.string().trim().max(150).optional().default('Doha, Qatar'),
  employmentType: z.string().trim().max(80).optional().default('Full-time'),
  description: z.string().trim().min(5, 'Job description is required').max(4000),
  requirements: z.string().trim().max(4000).optional().default(''),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const inquiryPublicSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(150),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().max(60).optional().default(''),
  company: z.string().trim().max(160).optional().default(''),
  subject: z.string().trim().min(2, 'Please enter a subject').max(200),
  message: z.string().trim().min(5, 'Please enter your message').max(4000),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'read', 'replied', 'archived']),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const applicationUpdateSchema = z.object({
  status: z.enum(['new', 'reviewed', 'shortlisted', 'rejected']),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(200),
  shortName: z.string().trim().min(1).max(30),
  tagline: z.string().trim().min(2).max(200),
  logoUrl: urlField,
  faviconUrl: urlField,
  establishedDate: z.string().trim().max(80),
  crNumber: z.string().trim().max(60),
  poBox: z.string().trim().max(60),
  location: z.string().trim().max(160),
  address: z.string().trim().max(300),
  phonePrimary: z.string().trim().max(60),
  phoneSecondary: z.string().trim().max(60).default(''),
  whatsappNumber: z.string().trim().max(40).default(''),
  email: z.string().trim().email().max(160),
  workingHours: z.string().trim().max(200).default(''),
  mapEmbedUrl: urlField,
  heroTitle: z.string().trim().min(2).max(220),
  heroSubtitle: z.string().trim().max(1000),
  heroImageUrl: urlField,
  aboutImageUrl: urlField,
  footerText: z.string().trim().max(500),
  socialLinks: z
    .object({
      linkedin: urlField,
      facebook: urlField,
      instagram: urlField,
      twitter: urlField,
    })
    .optional()
    .default({ linkedin: '', facebook: '', instagram: '', twitter: '' }),
  stats: z
    .object({
      established: z.string().trim().max(20),
      employees: z.string().trim().max(20),
      clients: z.string().trim().max(20),
      projects: z.string().trim().max(20),
    })
    .optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(400).optional(),
  seoKeywords: z.string().trim().max(600).optional(),
  ogImageUrl: urlField,
});

export const sectionUpdateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(200).optional().nullable().default(''),
  content: z.string().trim().max(8000).optional().nullable().default(''),
  items: z.array(z.record(z.string(), z.unknown())).max(30).optional().default([]),
  imageUrl: urlField,
  isVisible: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const adminUserCreateSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(160),
  name: z.string().trim().min(2, 'Name is required').max(150),
  role: z.enum(['super_admin', 'admin', 'editor']).default('admin'),
  isActive: z.boolean().optional().default(true),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  isActive: z.boolean().optional(),
});
