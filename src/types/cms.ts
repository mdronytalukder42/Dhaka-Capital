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

export interface CompanySettings {
  id: number;
  companyName: string;
  shortName: string;
  tagline: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  establishedDate: string;
  crNumber: string;
  poBox: string;
  location: string;
  address: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  workingHours: string;
  mapEmbedUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string | null;
  aboutImageUrl: string | null;
  footerText: string;
  socialLinks: SocialLinks;
  stats: CompanyStats;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImageUrl: string | null;
  updatedAt?: string;
}

export interface ClientItem {
  id: number;
  name: string;
  logoUrl: string | null;
  description: string | null;
  website: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectItem {
  id: number;
  slug: string;
  name: string;
  clientId: number | null;
  clientName: string;
  location: string;
  category: 'completed' | 'ongoing' | 'upcoming' | string;
  status: 'published' | 'draft' | string;
  sector: string;
  serviceType: string;
  shortDescription: string;
  description: string;
  scopeDetails: string;
  startDate: string | null;
  completionDate: string | null;
  coverImage: string | null;
  galleryImages: string[];
  isFeatured: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  iconName: string;
  imageUrl: string | null;
  shortDescription: string;
  detailedDescription: string;
  capabilities: string[];
  galleryImages: string[];
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeamMemberItem {
  id: number;
  fullName: string;
  designation: string;
  department: string;
  bio: string;
  photoUrl: string | null;
  email: string | null;
  phone: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorRole: string;
  companyName: string;
  quote: string;
  rating: number;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface JobPostItem {
  id: number;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  description: string;
  requirements: string;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobApplicationItem {
  id: number;
  jobPostId: number | null;
  positionApplied: string;
  applicantName: string;
  email: string;
  phone: string;
  cvUrl: string | null;
  cvFilename: string | null;
  coverMessage: string | null;
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected' | string;
  notes: string | null;
  createdAt?: string;
}

export interface ContactInquiryItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived' | string;
  notes: string | null;
  createdAt?: string;
}

export interface WebsiteSectionItem {
  id: number;
  sectionKey: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  items: Array<Record<string, unknown>>;
  imageUrl: string | null;
  isVisible: boolean;
  displayOrder: number;
  updatedAt?: string;
}

export interface MediaLibraryItem {
  id: number;
  title: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  altText: string | null;
  uploadedBy: string | null;
  createdAt?: string;
}

export interface AdminUserItem {
  id: number;
  uid: string | null;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'editor' | string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt?: string;
}

export interface PublicSiteData {
  settings: CompanySettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  clients: ClientItem[];
  team: TeamMemberItem[];
  testimonials: TestimonialItem[];
  jobs: JobPostItem[];
  sections: WebsiteSectionItem[];
}

export interface DashboardOverviewData {
  counts: {
    totalProjects: number;
    completedProjects: number;
    ongoingProjects: number;
    upcomingProjects: number;
    totalClients: number;
    totalServices: number;
    totalTeam: number;
    newInquiries: number;
    totalInquiries: number;
    newApplications: number;
    totalApplications: number;
    activeJobs: number;
  };
  recentProjects: ProjectItem[];
  recentInquiries: ContactInquiryItem[];
  recentApplications: JobApplicationItem[];
}
