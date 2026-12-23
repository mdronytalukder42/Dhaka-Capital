import { relations } from 'drizzle-orm';
import {
  boolean,
  customType,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: text('role').notNull().default('admin'), // 'super_admin' | 'admin' | 'editor'
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  logoUrl: text('logo_url').default(''),
  description: text('description').default(''),
  website: text('website').default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  clientId: integer('client_id').references(() => clients.id, { onDelete: 'set null' }),
  clientName: text('client_name').notNull().default(''),
  location: text('location').notNull().default('Doha, Qatar'),
  category: text('category').notNull().default('completed'), // 'completed' | 'ongoing' | 'upcoming'
  status: text('status').notNull().default('published'), // 'published' | 'draft'
  sector: text('sector').notNull().default('Commercial'),
  serviceType: text('service_type').notNull().default('MEP Contracting'),
  shortDescription: text('short_description').notNull().default(''),
  description: text('description').notNull().default(''),
  scopeDetails: text('scope_details').notNull().default(''),
  startDate: text('start_date').default(''),
  completionDate: text('completion_date').default(''),
  coverImage: text('cover_image').default(''),
  galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
  isFeatured: boolean('is_featured').notNull().default(false),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  iconName: text('icon_name').notNull().default('Wrench'),
  imageUrl: text('image_url').default(''),
  shortDescription: text('short_description').notNull().default(''),
  detailedDescription: text('detailed_description').notNull().default(''),
  capabilities: jsonb('capabilities').$type<string[]>().notNull().default([]),
  galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
  displayOrder: integer('display_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  designation: text('designation').notNull(),
  department: text('department').notNull().default('Leadership'),
  bio: text('bio').notNull().default(''),
  photoUrl: text('photo_url').default(''),
  email: text('email').default(''),
  phone: text('phone').default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull().default(''),
  companyName: text('company_name').notNull().default(''),
  quote: text('quote').notNull(),
  rating: integer('rating').notNull().default(5),
  isPublished: boolean('is_published').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const jobPosts = pgTable('job_posts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  department: text('department').notNull(),
  location: text('location').notNull().default('Doha, Qatar'),
  employmentType: text('employment_type').notNull().default('Full-time'),
  description: text('description').notNull(),
  requirements: text('requirements').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const jobApplications = pgTable('job_applications', {
  id: serial('id').primaryKey(),
  jobPostId: integer('job_post_id').references(() => jobPosts.id, { onDelete: 'set null' }),
  positionApplied: text('position_applied').notNull(),
  applicantName: text('applicant_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  cvUrl: text('cv_url').default(''),
  cvFilename: text('cv_filename').default(''),
  coverMessage: text('cover_message').default(''),
  status: text('status').notNull().default('new'), // 'new' | 'reviewed' | 'shortlisted' | 'rejected'
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactInquiries = pgTable('contact_inquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').default(''),
  company: text('company').default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'read' | 'replied' | 'archived'
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export interface SocialLinks {
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
}

export interface CompanyStats {
  established: string;
  employees: string;
  clients: string;
  projects: string;
}

export const companySettings = pgTable('company_settings', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull().default('Dhaka Capital Trading Contracting'),
  shortName: text('short_name').notNull().default('DCTC'),
  tagline: text('tagline').notNull().default('Building Excellence... Delivering Trust.'),
  logoUrl: text('logo_url').default(''),
  faviconUrl: text('favicon_url').default(''),
  establishedDate: text('established_date').notNull().default('29 April 2025'),
  crNumber: text('cr_number').notNull().default('216081'),
  poBox: text('po_box').notNull().default('12929'),
  location: text('location').notNull().default('Doha, Qatar'),
  address: text('address').notNull().default('Doha, Qatar · P.O. Box: 12929'),
  phonePrimary: text('phone_primary').notNull().default('+974 70067858'),
  phoneSecondary: text('phone_secondary').notNull().default('+974 33895115'),
  whatsappNumber: text('whatsapp_number').notNull().default('97470067858'),
  email: text('email').notNull().default('dhakacapitaltc@gmail.com'),
  workingHours: text('working_hours').notNull().default('Saturday – Thursday, 8:00 AM – 6:00 PM'),
  mapEmbedUrl: text('map_embed_url').default('https://maps.google.com/maps?q=Doha,Qatar&t=&z=12&ie=UTF8&iwloc=&output=embed'),
  heroTitle: text('hero_title').notNull().default('Building Excellence... Delivering Trust.'),
  heroSubtitle: text('hero_subtitle').notNull().default('Dhaka Capital Trading Contracting (DCTC) is a professionally managed contracting, MEP engineering, and manpower solutions provider serving commercial, residential, and industrial projects across Doha, Qatar.'),
  heroImageUrl: text('hero_image_url').default('/assets/dctc/hero-hvac-engineers.jpg'),
  aboutImageUrl: text('about_image_url').default('/assets/dctc/doha-skyline-site.jpg'),
  footerText: text('footer_text').notNull().default('Dhaka Capital Trading Contracting (DCTC) · CR No: 216081 · P.O. Box: 12929, Doha, Qatar.'),
  socialLinks: jsonb('social_links').$type<SocialLinks>().notNull().default({}),
  stats: jsonb('stats').$type<CompanyStats>().notNull().default({
    established: '2025',
    employees: '40+',
    clients: '7+',
    projects: '7+',
  }),
  seoTitle: text('seo_title').notNull().default('DCTC – Dhaka Capital Trading Contracting | Doha, Qatar'),
  seoDescription: text('seo_description').notNull().default('Dhaka Capital Trading Contracting (DCTC) delivers HVAC ducting, fire fighting, CHW piping, cladding, plumbing, and skilled manpower solutions across Qatar. CR No: 216081.'),
  seoKeywords: text('seo_keywords').notNull().default('DCTC, Dhaka Capital Trading Contracting, Doha Qatar, HVAC Ducting, Fire Fighting Installation, CHW Pipe Installation, Cladding, Plumbing, Manpower Supply, MEP Contracting Qatar'),
  ogImageUrl: text('og_image_url').default('/assets/dctc/hero-hvac-engineers.jpg'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const websiteSections = pgTable('website_sections', {
  id: serial('id').primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').default(''),
  content: text('content').default(''),
  items: jsonb('items').$type<Array<Record<string, unknown>>>().notNull().default([]),
  imageUrl: text('image_url').default(''),
  isVisible: boolean('is_visible').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaLibrary = pgTable('media_library', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  filename: text('filename').notNull(),
  url: text('url').notNull(),
  mimeType: text('mime_type').notNull().default('image/jpeg'),
  sizeBytes: integer('size_bytes').notNull().default(0),
  category: text('category').notNull().default('general'), // 'project' | 'service' | 'client' | 'team' | 'general' | 'cv'
  altText: text('alt_text').default(''),
  uploadedBy: text('uploaded_by').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const storedFiles = pgTable('stored_files', {
  id: serial('id').primaryKey(),
  objectKey: text('object_key').notNull().unique(), // 'public/media/<file>' or 'private/cvs/<file>'
  filename: text('filename').notNull(),
  visibility: text('visibility').notNull().default('private'), // 'public' | 'private'
  category: text('category').notNull().default('general'),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull().default(0),
  sha256: text('sha256').notNull(),
  content: bytea('content').notNull(),
  storageBackend: text('storage_backend').notNull().default('postgres'), // 'postgres' | 'gcs'
  uploadedBy: text('uploaded_by').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  client: one(clients, {
    fields: [projects.clientId],
    references: [clients.id],
  }),
}));

export const jobPostsRelations = relations(jobPosts, ({ many }) => ({
  applications: many(jobApplications),
}));

export const jobApplicationsRelations = relations(jobApplications, ({ one }) => ({
  jobPost: one(jobPosts, {
    fields: [jobApplications.jobPostId],
    references: [jobPosts.id],
  }),
}));
