import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, MapPin, X } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface ProjectDetailPageProps {
  slug: string;
  data: PublicSiteData;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({ slug, data }) => {
  const project = data.projects.find((p) => p.slug === slug);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-[#064E3B]">Project Not Found</h1>
        <p className="mt-2 text-sm text-[#1F2937]/70">
          This project may have been removed or is currently saved as a draft.
        </p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] text-white text-sm font-semibold hover:bg-[#064E3B]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const gallery = Array.from(
    new Set([project.coverImage, ...(project.galleryImages || [])].filter(Boolean) as string[]),
  );
  const related = data.projects.filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-[#E7C875] hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </Link>
          <div className="text-xs text-white/75 flex flex-wrap items-center gap-2 mb-2">
            <span className="capitalize text-[#E7C875] font-medium">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.sector}</span>
            <span aria-hidden="true">·</span>
            <span>{project.serviceType}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-4xl">
            {project.name}
          </h1>
          <p className="mt-3 text-base text-white/85 max-w-2xl">
            {project.shortDescription}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
              <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6] cursor-zoom-in" onClick={() => gallery[0] && setLightboxImage(gallery[0])}>
                <SafeImage
                  src={project.coverImage}
                  alt={project.name}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#064E3B] mb-3">Project Overview</h2>
                <p className="text-[15px] text-[#1F2937]/82 leading-relaxed whitespace-pre-line">
                  {project.description || project.shortDescription}
                </p>
              </div>

              {project.scopeDetails && (
                <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-6">
                  <h2 className="text-lg font-bold text-[#064E3B] mb-2">Scope of Work</h2>
                  <p className="text-sm sm:text-[15px] text-[#1F2937]/82 leading-relaxed whitespace-pre-line">
                    {project.scopeDetails}
                  </p>
                </div>
              )}

              {gallery.length > 1 && (
                <div>
                  <h2 className="text-xl font-bold text-[#064E3B] mb-4">Project Gallery</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setLightboxImage(imgUrl)}
                        className="aspect-[4/3] rounded-md overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6] hover:border-[#087A55] transition-colors cursor-zoom-in"
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${project.name} photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-6 space-y-4">
                <h2 className="text-base font-bold text-[#064E3B] pb-3 border-b border-[#064E3B]/10">
                  Project Details
                </h2>
                <dl className="space-y-3.5 text-sm">
                  <div>
                    <dt className="text-xs text-[#1F2937]/60">Client</dt>
                    <dd className="font-semibold text-[#1F2937] mt-0.5">{project.clientName || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1F2937]/60">Location</dt>
                    <dd className="font-medium text-[#1F2937] mt-0.5 inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#087A55]" />
                      {project.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1F2937]/60">Category</dt>
                    <dd className="font-medium text-[#087A55] capitalize mt-0.5">{project.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1F2937]/60">Service Discipline</dt>
                    <dd className="font-medium text-[#1F2937] mt-0.5">{project.serviceType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#1F2937]/60">Sector</dt>
                    <dd className="font-medium text-[#1F2937] mt-0.5">{project.sector}</dd>
                  </div>
                  {(project.startDate || project.completionDate) && (
                    <div>
                      <dt className="text-xs text-[#1F2937]/60">Timeline</dt>
                      <dd className="font-mono text-xs font-medium text-[#1F2937] mt-0.5 inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#087A55]" />
                        {project.startDate || 'TBD'} — {project.completionDate || 'Present'}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="bg-[#064E3B] text-white rounded-lg p-6">
                <h3 className="text-base font-bold">Planning a similar project?</h3>
                <p className="mt-2 text-sm text-white/80">
                  Contact DCTC in Doha for technical proposals and workforce deployment schedules.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#087A55] hover:bg-[#099164] text-white text-sm font-semibold transition-colors"
                >
                  Request Proposal
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[#064E3B]/10">
              <h2 className="text-xl font-bold text-[#064E3B] mb-6">More Projects</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/projects/${item.slug}`}
                    className="group bg-white border border-[#064E3B]/10 rounded-lg overflow-hidden hover:border-[#087A55]/45 transition-colors"
                  >
                    <div className="aspect-[16/10] bg-[#F4F8F6] overflow-hidden">
                      <SafeImage src={item.coverImage} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#C69B36] font-medium truncate">{item.clientName}</div>
                      <h3 className="mt-1 text-base font-semibold text-[#1F2937] group-hover:text-[#087A55] truncate">
                        {item.name}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Project image preview"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Expanded project photograph"
            className="max-w-full max-h-[85vh] object-contain rounded-md"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
