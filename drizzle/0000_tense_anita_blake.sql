CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT 'admin' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_login_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_uid_unique" UNIQUE("uid"),
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"logo_url" text DEFAULT '',
	"description" text DEFAULT '',
	"website" text DEFAULT '',
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "company_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_name" text DEFAULT 'Dhaka Capital Trading Contracting' NOT NULL,
	"short_name" text DEFAULT 'DCTC' NOT NULL,
	"tagline" text DEFAULT 'Building Excellence... Delivering Trust.' NOT NULL,
	"logo_url" text DEFAULT '',
	"favicon_url" text DEFAULT '',
	"established_date" text DEFAULT '29 April 2025' NOT NULL,
	"cr_number" text DEFAULT '216081' NOT NULL,
	"po_box" text DEFAULT '12929' NOT NULL,
	"location" text DEFAULT 'Doha, Qatar' NOT NULL,
	"address" text DEFAULT 'Doha, Qatar · P.O. Box: 12929' NOT NULL,
	"phone_primary" text DEFAULT '+974 70067858' NOT NULL,
	"phone_secondary" text DEFAULT '+974 33895115' NOT NULL,
	"whatsapp_number" text DEFAULT '97470067858' NOT NULL,
	"email" text DEFAULT 'dhakacapitaltc@gmail.com' NOT NULL,
	"working_hours" text DEFAULT 'Saturday – Thursday, 8:00 AM – 6:00 PM' NOT NULL,
	"map_embed_url" text DEFAULT 'https://maps.google.com/maps?q=Doha,Qatar&t=&z=12&ie=UTF8&iwloc=&output=embed',
	"hero_title" text DEFAULT 'Building Excellence... Delivering Trust.' NOT NULL,
	"hero_subtitle" text DEFAULT 'Dhaka Capital Trading Contracting (DCTC) is a professionally managed contracting, MEP engineering, and manpower solutions provider serving commercial, residential, and industrial projects across Doha, Qatar.' NOT NULL,
	"hero_image_url" text DEFAULT '/assets/dctc/hero-hvac-engineers.jpg',
	"about_image_url" text DEFAULT '/assets/dctc/doha-skyline-site.jpg',
	"footer_text" text DEFAULT 'Dhaka Capital Trading Contracting (DCTC) · CR No: 216081 · P.O. Box: 12929, Doha, Qatar.' NOT NULL,
	"social_links" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"stats" jsonb DEFAULT '{"established":"2025","employees":"40+","clients":"7+","projects":"7+"}'::jsonb NOT NULL,
	"seo_title" text DEFAULT 'DCTC – Dhaka Capital Trading Contracting | Doha, Qatar' NOT NULL,
	"seo_description" text DEFAULT 'Dhaka Capital Trading Contracting (DCTC) delivers HVAC ducting, fire fighting, CHW piping, cladding, plumbing, and skilled manpower solutions across Qatar. CR No: 216081.' NOT NULL,
	"seo_keywords" text DEFAULT 'DCTC, Dhaka Capital Trading Contracting, Doha Qatar, HVAC Ducting, Fire Fighting Installation, CHW Pipe Installation, Cladding, Plumbing, Manpower Supply, MEP Contracting Qatar' NOT NULL,
	"og_image_url" text DEFAULT '/assets/dctc/hero-hvac-engineers.jpg',
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '',
	"company" text DEFAULT '',
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"notes" text DEFAULT '',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_applications" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_post_id" integer,
	"position_applied" text NOT NULL,
	"applicant_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"cv_url" text DEFAULT '',
	"cv_filename" text DEFAULT '',
	"cover_message" text DEFAULT '',
	"status" text DEFAULT 'new' NOT NULL,
	"notes" text DEFAULT '',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"department" text NOT NULL,
	"location" text DEFAULT 'Doha, Qatar' NOT NULL,
	"employment_type" text DEFAULT 'Full-time' NOT NULL,
	"description" text NOT NULL,
	"requirements" text DEFAULT '' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_library" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"filename" text NOT NULL,
	"url" text NOT NULL,
	"mime_type" text DEFAULT 'image/jpeg' NOT NULL,
	"size_bytes" integer DEFAULT 0 NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"alt_text" text DEFAULT '',
	"uploaded_by" text DEFAULT '',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"client_id" integer,
	"client_name" text DEFAULT '' NOT NULL,
	"location" text DEFAULT 'Doha, Qatar' NOT NULL,
	"category" text DEFAULT 'completed' NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"sector" text DEFAULT 'Commercial' NOT NULL,
	"service_type" text DEFAULT 'MEP Contracting' NOT NULL,
	"short_description" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"scope_details" text DEFAULT '' NOT NULL,
	"start_date" text DEFAULT '',
	"completion_date" text DEFAULT '',
	"cover_image" text DEFAULT '',
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"icon_name" text DEFAULT 'Wrench' NOT NULL,
	"image_url" text DEFAULT '',
	"short_description" text DEFAULT '' NOT NULL,
	"detailed_description" text DEFAULT '' NOT NULL,
	"capabilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "stored_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"object_key" text NOT NULL,
	"filename" text NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer DEFAULT 0 NOT NULL,
	"sha256" text NOT NULL,
	"content" "bytea" NOT NULL,
	"storage_backend" text DEFAULT 'postgres' NOT NULL,
	"uploaded_by" text DEFAULT '',
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "stored_files_object_key_unique" UNIQUE("object_key")
);
--> statement-breakpoint
CREATE TABLE "team_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"designation" text NOT NULL,
	"department" text DEFAULT 'Leadership' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"photo_url" text DEFAULT '',
	"email" text DEFAULT '',
	"phone" text DEFAULT '',
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" serial PRIMARY KEY NOT NULL,
	"author_name" text NOT NULL,
	"author_role" text DEFAULT '' NOT NULL,
	"company_name" text DEFAULT '' NOT NULL,
	"quote" text NOT NULL,
	"rating" integer DEFAULT 5 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "website_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"section_key" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text DEFAULT '',
	"content" text DEFAULT '',
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"image_url" text DEFAULT '',
	"is_visible" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "website_sections_section_key_unique" UNIQUE("section_key")
);
--> statement-breakpoint
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_job_post_id_job_posts_id_fk" FOREIGN KEY ("job_post_id") REFERENCES "public"."job_posts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;