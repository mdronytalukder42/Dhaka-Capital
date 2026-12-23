import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { db, pool } from '../src/db/index.ts';
import {
  clients,
  companySettings,
  jobApplications,
  mediaLibrary,
  projects,
  services,
  teamMembers,
} from '../src/db/schema.ts';
import {
  detectImageMime,
  isValidPdfBuffer,
  saveStoredFile,
} from '../src/lib/storage.ts';

const uploadRoot = path.resolve(process.cwd(), 'uploads');
const localMediaDir = path.join(uploadRoot, 'media');
const localCvDir = path.join(uploadRoot, 'cvs');

function rewriteUrl(url: string | null | undefined, map: Map<string, string>): string {
  if (!url) return '';
  return map.get(url) ?? url;
}

async function migrateLocalDiskFiles() {
  const urlRewriteMap = new Map<string, string>();
  let migratedMedia = 0;
  let migratedCvs = 0;

  if (fs.existsSync(localMediaDir)) {
    const files = fs.readdirSync(localMediaDir).filter((f) => !f.startsWith('.'));
    for (const filename of files) {
      const fullPath = path.resolve(localMediaDir, filename);
      if (!fullPath.startsWith(localMediaDir + path.sep) || !fs.statSync(fullPath).isFile()) {
        continue;
      }
      const buffer = fs.readFileSync(fullPath);
      const mimeType = detectImageMime(buffer);
      if (!mimeType) {
        console.warn(`Skipping non-image local media file: ${filename}`);
        continue;
      }
      await saveStoredFile({
        visibility: 'public',
        folder: 'media',
        filename,
        buffer,
        mimeType,
        category: 'media',
        uploadedBy: 'migration-script',
      });
      urlRewriteMap.set(`/uploads/media/${filename}`, `/api/storage/media/${filename}`);
      migratedMedia += 1;
    }
  }

  if (fs.existsSync(localCvDir)) {
    const files = fs
      .readdirSync(localCvDir)
      .filter((f) => !f.startsWith('.') && f.toLowerCase().endsWith('.pdf'));
    for (const filename of files) {
      const fullPath = path.resolve(localCvDir, filename);
      if (!fullPath.startsWith(localCvDir + path.sep) || !fs.statSync(fullPath).isFile()) {
        continue;
      }
      const buffer = fs.readFileSync(fullPath);
      if (!isValidPdfBuffer(buffer)) {
        console.warn(`Skipping invalid PDF local CV file: ${filename}`);
        continue;
      }
      await saveStoredFile({
        visibility: 'private',
        folder: 'cvs',
        filename,
        buffer,
        mimeType: 'application/pdf',
        category: 'cv',
        uploadedBy: 'migration-script',
      });
      migratedCvs += 1;
    }
  }

  let updatedRefs = 0;
  if (urlRewriteMap.size > 0) {
    for (const row of await db.select().from(mediaLibrary)) {
      const next = rewriteUrl(row.url, urlRewriteMap);
      if (next !== row.url) {
        await db.update(mediaLibrary).set({ url: next }).where(eq(mediaLibrary.id, row.id));
        updatedRefs += 1;
      }
    }
    for (const row of await db.select().from(projects)) {
      const nextCover = rewriteUrl(row.coverImage, urlRewriteMap);
      const nextGallery = (row.galleryImages || []).map((u) => rewriteUrl(u, urlRewriteMap));
      const changed =
        nextCover !== (row.coverImage || '') ||
        JSON.stringify(nextGallery) !== JSON.stringify(row.galleryImages || []);
      if (changed) {
        await db
          .update(projects)
          .set({ coverImage: nextCover, galleryImages: nextGallery, updatedAt: new Date() })
          .where(eq(projects.id, row.id));
        updatedRefs += 1;
      }
    }
    for (const row of await db.select().from(services)) {
      const nextImg = rewriteUrl(row.imageUrl, urlRewriteMap);
      const nextGallery = (row.galleryImages || []).map((u) => rewriteUrl(u, urlRewriteMap));
      const changed =
        nextImg !== (row.imageUrl || '') ||
        JSON.stringify(nextGallery) !== JSON.stringify(row.galleryImages || []);
      if (changed) {
        await db
          .update(services)
          .set({ imageUrl: nextImg, galleryImages: nextGallery, updatedAt: new Date() })
          .where(eq(services.id, row.id));
        updatedRefs += 1;
      }
    }
    for (const row of await db.select().from(clients)) {
      const nextLogo = rewriteUrl(row.logoUrl, urlRewriteMap);
      if (nextLogo !== (row.logoUrl || '')) {
        await db
          .update(clients)
          .set({ logoUrl: nextLogo, updatedAt: new Date() })
          .where(eq(clients.id, row.id));
        updatedRefs += 1;
      }
    }
    for (const row of await db.select().from(teamMembers)) {
      const nextPhoto = rewriteUrl(row.photoUrl, urlRewriteMap);
      if (nextPhoto !== (row.photoUrl || '')) {
        await db
          .update(teamMembers)
          .set({ photoUrl: nextPhoto, updatedAt: new Date() })
          .where(eq(teamMembers.id, row.id));
        updatedRefs += 1;
      }
    }
    for (const row of await db.select().from(companySettings)) {
      const nextLogo = rewriteUrl(row.logoUrl, urlRewriteMap);
      const nextFav = rewriteUrl(row.faviconUrl, urlRewriteMap);
      const nextHero = rewriteUrl(row.heroImageUrl, urlRewriteMap);
      const nextAbout = rewriteUrl(row.aboutImageUrl, urlRewriteMap);
      const nextOg = rewriteUrl(row.ogImageUrl, urlRewriteMap);
      if (
        nextLogo !== (row.logoUrl || '') ||
        nextFav !== (row.faviconUrl || '') ||
        nextHero !== (row.heroImageUrl || '') ||
        nextAbout !== (row.aboutImageUrl || '') ||
        nextOg !== (row.ogImageUrl || '')
      ) {
        await db
          .update(companySettings)
          .set({
            logoUrl: nextLogo,
            faviconUrl: nextFav,
            heroImageUrl: nextHero,
            aboutImageUrl: nextAbout,
            ogImageUrl: nextOg,
            updatedAt: new Date(),
          })
          .where(eq(companySettings.id, row.id));
        updatedRefs += 1;
      }
    }
  }

  console.log('Local disk -> PostgreSQL migration summary:', {
    migratedMedia,
    migratedCvs,
    updatedDatabaseReferences: updatedRefs,
    existingApplicationsChecked: (await db.select({ id: jobApplications.id }).from(jobApplications)).length,
  });
}

migrateLocalDiskFiles()
  .catch((err) => {
    console.error('Storage migration failed:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
