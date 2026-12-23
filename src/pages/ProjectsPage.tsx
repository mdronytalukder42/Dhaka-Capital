import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface ProjectsPageProps {
  data: PublicSiteData;
}

const CATEGORIES = [
  { key: 'all', label: 'All Projects' },
  { key: 'completed', label: 'Completed' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'upcoming', label: 'Upcoming' },
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ data }) => {
  const { projects, settings } = data;
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== 'all' && project.category !== category) return false;
      if (!q) return true;
      return (
        project.name.toLowerCase().includes(q) ||
        project.clientName.toLowerCase().includes(q) ||
        project.serviceType.toLowerCase().includes(q) ||
        project.location.toLowerCase().includes(q)
      );
    });
  }, [projects, category, search]);

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Portfolio · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Our Projects
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Selected HVAC ducting, fire fighting, CHW piping, cladding, plumbing, and manpower engagements delivered across commercial, residential, and industrial sectors in Qatar.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Interactive Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#064E3B]/10">
            <div className="inline-flex items-center gap-1 p-1 bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg overflow-x-auto max-w-full">
              {CATEGORIES.map((tab) => {
                const active = category === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setCategory(tab.key)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#087A55] text-white shadow-xs'
                        : 'text-[#1F2937]/75 hover:text-[#064E3B] hover:bg-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#1F2937]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search project, client, or service..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-[#064E3B]/15 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
              />
            </div>
          </div>

          <div className="mt-8">
            {filtered.length === 0 ? (
              <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-14 text-center">
                <p className="text-base font-semibold text-[#1F2937]">No matching projects found</p>
                <p className="mt-1 text-sm text-[#1F2937]/65">
                  Try clearing your search or choosing another category filter.
                </p>
                {(category !== 'all' || search) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setSearch('');
                    }}
                    className="mt-4 px-4 py-2 text-sm font-semibold text-[#087A55] border border-[#087A55]/30 rounded-md hover:bg-[#F4F8F6] transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.slug}`}
                    className="group flex flex-col bg-white border border-[#064E3B]/10 rounded-lg overflow-hidden hover:border-[#087A55]/45 transition-colors"
                  >
                    <div className="aspect-[16/10] bg-[#F4F8F6] overflow-hidden">
                      <SafeImage
                        src={project.coverImage}
                        alt={project.name}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#1F2937]/60 mb-2 truncate">
                        <span className="font-semibold text-[#087A55] capitalize">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.sector}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{project.serviceType}</span>
                      </div>
                      <h2 className="text-lg font-semibold text-[#1F2937] group-hover:text-[#087A55] transition-colors">
                        {project.name}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-[#C69B36] truncate">
                        {project.clientName}
                      </p>
                      <p className="mt-2.5 text-sm text-[#1F2937]/72 leading-relaxed line-clamp-3 flex-1">
                        {project.shortDescription}
                      </p>
                      <div className="mt-4 pt-4 border-t border-[#064E3B]/8 flex items-center justify-between text-xs text-[#1F2937]/65">
                        <span>{project.location}</span>
                        <span className="font-semibold text-[#087A55] inline-flex items-center gap-1">
                          View Details
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
