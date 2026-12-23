import React from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  FolderCheck,
  Handshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';

interface HomePageProps {
  data: PublicSiteData;
}

export const HomePage: React.FC<HomePageProps> = ({ data }) => {
  const { settings, services, projects, clients, team, testimonials, sections } = data;
  const findSection = (key: string) => sections.find((s) => s.sectionKey === key);

  const overview = findSection('company_overview');
  const whyChoose = findSection('why_choose_us');
  const hseSection = findSection('hse_policy');
  const qualitySection = findSection('quality_policy');

  const featuredProjects = projects.filter((p) => p.isFeatured).slice(0, 6);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  const statsList = [
    {
      label: 'Established',
      value: settings.stats?.established || '2025',
      icon: Calendar,
    },
    {
      label: 'Employees',
      value: settings.stats?.employees || '40+',
      icon: Users,
    },
    {
      label: 'Satisfied Clients',
      value: settings.stats?.clients || `${clients.length}+`,
      icon: Handshake,
    },
    {
      label: 'Completed Projects',
      value: settings.stats?.projects || `${projects.filter((p) => p.category === 'completed').length}+`,
      icon: FolderCheck,
    },
  ];

  const whyItems =
    (whyChoose?.items as Array<{ title?: string; description?: string; icon?: string }>) || [];

  return (
    <div className="bg-white">
      {/* 1. Hero Section */}
      <section className="relative bg-[#064E3B] overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl || '/assets/dctc/hero-hvac-engineers.jpg'}
            alt="DCTC MEP and HVAC engineering team in Doha, Qatar"
            loading="eager"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#064E3B] via-[#064E3B]/92 to-[#087A55]/45"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 sm:pt-24 sm:pb-36">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#E7C875] mb-3">
              {settings.companyName} · {settings.location}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12]">
              {settings.heroTitle || settings.tagline}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#087A55] hover:bg-[#099164] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C875]"
              >
                Explore Our Services
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/35 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                View Our Projects
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-[#E7C875] hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Statistics Strip (Overlapping Hero Base) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statsList.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white border border-[#064E3B]/10 rounded-lg px-5 py-5 shadow-sm flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl sm:text-3xl font-bold text-[#064E3B] font-mono tabular-nums leading-none">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm text-[#1F2937]/70 font-medium truncate">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Services */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-[#087A55] mb-1.5">What We Do</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                Our Core Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55] hover:text-[#064E3B] whitespace-nowrap shrink-0"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {services.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-12 text-center text-sm text-[#1F2937]/65">
              No published services available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.slice(0, 6).map((service, idx) => (
                <Link
                  key={service.id}
                  to={`/services#${service.slug}`}
                  className="group flex flex-col bg-white border border-[#064E3B]/10 rounded-lg overflow-hidden hover:border-[#087A55]/45 transition-colors"
                >
                  <div className="aspect-[16/10] bg-[#F4F8F6] overflow-hidden">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs font-mono text-[#C69B36] font-semibold tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="w-8 h-8 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center">
                        <ServiceIcon name={service.iconName} className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-[#1F2937] group-hover:text-[#087A55] transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#1F2937]/72 leading-relaxed flex-1">
                      {service.shortDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55]">
                      Learn More
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. About DCTC & Why Choose Us */}
      <section className="py-20 bg-[#F4F8F6] border-y border-[#064E3B]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#087A55] mb-1.5">
                {overview?.subtitle || 'About DCTC'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                {overview?.title || 'Company Overview'}
              </h2>
              <div className="mt-5 space-y-4 text-[15px] text-[#1F2937]/80 leading-relaxed">
                {(overview?.content || '')
                  .split('\n\n')
                  .filter(Boolean)
                  .slice(0, 3)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#064E3B] font-medium">
                <span>Established {settings.establishedDate}</span>
                <span aria-hidden="true" className="text-[#C69B36]">·</span>
                <span>CR No: {settings.crNumber}</span>
                <span aria-hidden="true" className="text-[#C69B36]">·</span>
                <span>Commercial · Residential · Industrial</span>
              </div>
              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#064E3B] hover:bg-[#087A55] text-white text-sm font-semibold transition-colors"
                >
                  Read Our Company Profile
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-white">
                <SafeImage
                  src={overview?.imageUrl || settings.aboutImageUrl || '/assets/dctc/doha-skyline-site.jpg'}
                  alt="DCTC project operations in Doha, Qatar"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {whyItems.length > 0 && (
            <div className="mt-16 pt-14 border-t border-[#064E3B]/10">
              <div className="mb-8">
                <p className="text-sm font-medium text-[#087A55] mb-1">
                  {whyChoose?.subtitle || 'Our Advantage'}
                </p>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight">
                  {whyChoose?.title || 'Why Choose Us'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {whyItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#064E3B]/10 rounded-lg p-6"
                  >
                    <div className="w-10 h-10 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center mb-4">
                      <ServiceIcon name={item.icon || 'CheckCircle2'} className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#1F2937]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#1F2937]/72 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Featured Projects */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-[#087A55] mb-1.5">Portfolio</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                Featured Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55] hover:text-[#064E3B] whitespace-nowrap shrink-0"
            >
              View All Projects
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {displayProjects.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-12 text-center text-sm text-[#1F2937]/65">
              Project portfolio entries will appear here once published from the Admin Dashboard.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayProjects.map((project) => (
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
                    <div className="text-xs text-[#1F2937]/60 flex items-center gap-2 mb-2 truncate">
                      <span className="capitalize font-medium text-[#087A55]">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{project.serviceType}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#1F2937] group-hover:text-[#087A55] transition-colors">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#C69B36] truncate">
                      Client: {project.clientName || 'Confidential'}
                    </p>
                    <p className="mt-2.5 text-sm text-[#1F2937]/72 leading-relaxed line-clamp-2 flex-1">
                      {project.shortDescription}
                    </p>
                    <div className="mt-4 pt-4 border-t border-[#064E3B]/8 flex items-center justify-between text-xs text-[#1F2937]/65">
                      <span>{project.location}</span>
                      <span className="font-semibold text-[#087A55] inline-flex items-center gap-1">
                        Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Our Clients & Leadership */}
      <section className="py-20 bg-[#F4F8F6] border-y border-[#064E3B]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-[#087A55] mb-1.5">Trusted Partnerships</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                Our Clients &amp; Partners
              </h2>
            </div>
            <Link
              to="/clients"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55] hover:text-[#064E3B] whitespace-nowrap shrink-0"
            >
              View All Clients
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {clients.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-10 text-center text-sm text-[#1F2937]/65">
              No clients listed yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="bg-white border border-[#064E3B]/10 rounded-lg p-5 flex flex-col items-center justify-between text-center gap-3 min-h-[140px]"
                >
                  <div className="h-14 w-full flex items-center justify-center">
                    {client.logoUrl ? (
                      <SafeImage
                        src={client.logoUrl}
                        alt={client.name}
                        className="max-h-14 max-w-full object-contain"
                        containerClassName="h-14 w-full"
                        fallbackLabel={client.name}
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-[#087A55]/60" />
                    )}
                  </div>
                  <p className="text-xs font-semibold text-[#1F2937]/85 leading-snug">
                    {client.name}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Leadership Preview */}
          <div className="mt-20 pt-14 border-t border-[#064E3B]/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-medium text-[#087A55] mb-1.5">Meet The People</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                  Our Leadership Team
                </h2>
              </div>
              <Link
                to="/team"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55] hover:text-[#064E3B] whitespace-nowrap shrink-0"
              >
                Full Team Directory
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.slice(0, 4).map((member) => (
                <div
                  key={member.id}
                  className="bg-white border border-[#064E3B]/10 rounded-lg overflow-hidden text-center"
                >
                  <div className="aspect-[4/4] bg-[#EBF2EE] overflow-hidden">
                    <SafeImage
                      src={member.photoUrl}
                      alt={`${member.fullName} – ${member.designation}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-[#1F2937]">
                      {member.fullName}
                    </h3>
                    <p className="mt-1 text-sm text-[#087A55] font-medium">
                      {member.designation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. HSE & Quality Commitment */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="bg-[#064E3B] text-white rounded-lg p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-md bg-white/10 text-[#E7C875] flex items-center justify-center mb-5">
                  <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <p className="text-sm font-medium text-[#E7C875] mb-1.5">
                  {hseSection?.subtitle || 'Safety Is Our Priority'}
                </p>
                <h2 className="text-2xl font-bold tracking-tight">
                  {hseSection?.title || 'Health, Safety & Environment'}
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] text-white/82 leading-relaxed">
                  {(hseSection?.content || '').split('\n\n')[1] ||
                    'We are committed to maintaining a safe and healthy working environment by following Qatar health and safety regulations.'}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/15 text-sm font-medium text-[#E7C875]">
                Our goal: zero accidents while delivering quality services.
              </div>
            </div>

            <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-md bg-[#087A55]/10 text-[#087A55] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <p className="text-sm font-medium text-[#087A55] mb-1.5">
                  {qualitySection?.subtitle || 'Our Commitment'}
                </p>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight">
                  {qualitySection?.title || 'Quality Policy'}
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] text-[#1F2937]/80 leading-relaxed">
                  {(qualitySection?.content || '').split('\n\n')[1] ||
                    'Every project is completed according to approved standards, specifications, and client requirements.'}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#064E3B]/10">
                <Link
                  to="/hse-quality"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A55] hover:text-[#064E3B]"
                >
                  Explore HSE &amp; Quality Standards
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Real Testimonials only — never fabricated */}
          {testimonials.length > 0 && (
            <div className="mt-20">
              <div className="mb-8">
                <p className="text-sm font-medium text-[#087A55] mb-1">Client Feedback</p>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight">
                  Testimonials
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-6 flex flex-col justify-between"
                  >
                    <p className="text-sm text-[#1F2937]/85 leading-relaxed">“{t.quote}”</p>
                    <footer className="mt-5 pt-4 border-t border-[#064E3B]/10 text-xs">
                      <div className="font-semibold text-[#064E3B]">{t.authorName}</div>
                      <div className="text-[#1F2937]/65">
                        {[t.authorRole, t.companyName].filter(Boolean).join(' · ')}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. Contact CTA Band */}
      <section className="bg-[#087A55] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Need MEP, HVAC, Fire Fighting, or Skilled Manpower in Qatar?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-white/85">
              Speak directly with our team in Doha for project quotations, subcontractor support, or manpower mobilization.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white text-[#064E3B] hover:bg-[#F4F8F6] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Contact Us
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
              className="inline-flex items-center px-5 py-3 rounded-md border border-white/40 hover:bg-white/10 text-white text-sm font-mono font-medium transition-colors whitespace-nowrap tabular-nums"
            >
              {settings.phonePrimary}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
