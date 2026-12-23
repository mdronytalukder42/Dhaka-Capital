import React from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, Quote } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface AboutPageProps {
  data: PublicSiteData;
}

export const AboutPage: React.FC<AboutPageProps> = ({ data }) => {
  const { settings, sections } = data;
  const findSection = (key: string) => sections.find((s) => s.sectionKey === key);

  const mdMessage = findSection('md_message');
  const overview = findSection('company_overview');
  const visionMission = findSection('vision_mission');
  const coreValues = findSection('core_values');
  const strengths = findSection('strengths');
  const orgStructure = findSection('org_structure');
  const futureGoals = findSection('future_goals');

  const mdAuthor = (mdMessage?.items?.[0] as { author?: string; role?: string }) || {
    author: 'Rubel Gharami',
    role: 'Managing Director',
  };

  return (
    <div className="bg-white">
      {/* Page Hero */}
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            About {settings.shortName} · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl">
            {settings.companyName}
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            {settings.tagline} Established {settings.establishedDate} · Commercial Registration No: {settings.crNumber}.
          </p>
        </div>
      </section>

      {/* Managing Director Message */}
      {mdMessage && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-8 sm:p-10">
                <Quote className="w-8 h-8 text-[#C69B36] mb-4" strokeWidth={1.75} />
                <p className="text-sm font-medium text-[#087A55] mb-1">{mdMessage.subtitle}</p>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight mb-5">
                  {mdMessage.title}
                </h2>
                <div className="space-y-4 text-[15px] text-[#1F2937]/82 leading-relaxed">
                  {(mdMessage.content || '')
                    .split('\n\n')
                    .filter(Boolean)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
                <div className="mt-8 pt-5 border-t border-[#064E3B]/10">
                  <div className="text-base font-bold text-[#064E3B]">{mdAuthor.author}</div>
                  <div className="text-sm text-[#087A55] font-medium">{mdAuthor.role}</div>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                  <SafeImage
                    src={mdMessage.imageUrl || '/assets/dctc/manpower-formwork.jpg'}
                    alt="DCTC construction team in Qatar"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Company Overview & History */}
      {overview && (
        <section className="py-16 sm:py-20 bg-[#F4F8F6] border-y border-[#064E3B]/8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-white">
                  <SafeImage
                    src={overview.imageUrl || '/assets/dctc/doha-skyline-site.jpg'}
                    alt="Doha Qatar skyline construction site"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-center">
                <p className="text-sm font-medium text-[#087A55] mb-1">{overview.subtitle}</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight mb-5">
                  {overview.title}
                </h2>
                <div className="space-y-4 text-[15px] text-[#1F2937]/82 leading-relaxed">
                  {(overview.content || '')
                    .split('\n\n')
                    .filter(Boolean)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white border border-[#064E3B]/10 rounded-md p-4">
                    <div className="text-xs font-medium text-[#1F2937]/60">Established</div>
                    <div className="mt-1 text-base font-bold text-[#064E3B] font-mono tabular-nums">
                      {settings.establishedDate}
                    </div>
                  </div>
                  <div className="bg-white border border-[#064E3B]/10 rounded-md p-4">
                    <div className="text-xs font-medium text-[#1F2937]/60">Commercial Registration</div>
                    <div className="mt-1 text-base font-bold text-[#064E3B] font-mono tabular-nums">
                      CR No: {settings.crNumber}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Vision & Mission */}
      {visionMission && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#064E3B] text-white rounded-lg p-8 sm:p-10">
                <p className="text-sm font-medium text-[#E7C875] mb-1.5">Who We Are</p>
                <h2 className="text-2xl font-bold tracking-tight mb-4">Our Vision</h2>
                <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                  {visionMission.content}
                </p>
              </div>
              <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-8 sm:p-10">
                <p className="text-sm font-medium text-[#087A55] mb-1.5">{visionMission.subtitle}</p>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight mb-5">Our Mission</h2>
                <ul className="space-y-3">
                  {(visionMission.items as Array<{ text?: string }>).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[15px] text-[#1F2937]/85">
                      <CheckCircle2 className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Core Values */}
      {coreValues && (
        <section className="py-16 sm:py-20 bg-[#F4F8F6] border-y border-[#064E3B]/8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm font-medium text-[#087A55] mb-1">{coreValues.subtitle}</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                {coreValues.title}
              </h2>
              <p className="mt-2 text-sm text-[#1F2937]/72">{coreValues.content}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(coreValues.items as Array<{ number?: string; label?: string }>).map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#064E3B] text-white rounded-lg p-6"
                >
                  <div className="text-sm font-mono font-semibold text-[#E7C875] tabular-nums">
                    {item.number || String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="mt-2 text-base font-semibold">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Strengths & Organization Structure */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {strengths && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-[#087A55] mb-1">{strengths.subtitle}</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight mb-5">
                  {strengths.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(strengths.items as Array<{ text?: string }>).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-md bg-[#F4F8F6] border border-[#064E3B]/8 text-sm font-medium text-[#1F2937]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#087A55] shrink-0" />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                  <SafeImage
                    src={strengths.imageUrl || '/assets/dctc/scaffolding-safety.jpg'}
                    alt="DCTC scaffolding safety operations"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {orgStructure && (
            <div className="pt-14 border-t border-[#064E3B]/10">
              <div className="mb-10 max-w-2xl">
                <p className="text-sm font-medium text-[#087A55] mb-1">{orgStructure.subtitle}</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                  {orgStructure.title}
                </h2>
                <p className="mt-2 text-sm text-[#1F2937]/72">{orgStructure.content}</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-2">
                  {(orgStructure.items as Array<{ level?: number; role?: string; note?: string }>).map((tier, idx, arr) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="w-full flex items-center justify-between gap-4 px-5 py-3.5 rounded-md border border-[#064E3B]/12 bg-[#F4F8F6]">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-semibold text-[#C69B36] tabular-nums">
                            {String(tier.level ?? idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-sm font-semibold text-[#064E3B]">{tier.role}</span>
                        </div>
                        <span className="text-xs text-[#1F2937]/65 hidden sm:inline truncate">
                          {tier.note}
                        </span>
                      </div>
                      {idx < arr.length - 1 && (
                        <ArrowDown className="w-3.5 h-3.5 text-[#087A55]/50 my-0.5" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-6">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                    <SafeImage
                      src={orgStructure.imageUrl || '/assets/dctc/cladding-insulation.jpg'}
                      alt="DCTC organized site teams"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {futureGoals && (
            <div className="pt-14 border-t border-[#064E3B]/10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-7">
                  <p className="text-sm font-medium text-[#087A55] mb-1">{futureGoals.subtitle}</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight mb-6">
                    {futureGoals.title}
                  </h2>
                  <div className="space-y-3">
                    {(futureGoals.items as Array<{ number?: string; text?: string }>).map((goal, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 p-4 rounded-md border border-[#064E3B]/10 bg-[#F4F8F6]"
                      >
                        <span className="w-8 h-8 rounded-md bg-[#087A55] text-white font-mono text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          {goal.number || idx + 1}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium text-[#1F2937]">
                          {goal.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <div className="h-full min-h-[280px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                    <SafeImage
                      src={futureGoals.imageUrl || '/assets/dctc/project-planning.jpg'}
                      alt="DCTC future engineering growth"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#064E3B] text-white rounded-lg p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold">Work with a dependable Qatar contracting partner.</h3>
              <p className="mt-1 text-sm text-white/80">Explore our active services or discuss your project requirements.</p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] hover:bg-[#099164] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Get in Touch
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
