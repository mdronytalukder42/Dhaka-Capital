import React from 'react';
import { Award, CheckCircle2, HardHat, ShieldCheck } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface HseQualityPageProps {
  data: PublicSiteData;
}

export const HseQualityPage: React.FC<HseQualityPageProps> = ({ data }) => {
  const { sections, settings } = data;
  const hse = sections.find((s) => s.sectionKey === 'hse_policy');
  const quality = sections.find((s) => s.sectionKey === 'quality_policy');

  const hseItems = (hse?.items as Array<{ label?: string; value?: string }>) || [];
  const qualityItems = (quality?.items as Array<{ label?: string; value?: string }>) || [];

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Compliance &amp; Standards · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Health, Safety, Environment &amp; Quality
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Safety is our highest priority and quality is the foundation of our business across every contracting package delivered by {settings.companyName}.
          </p>
        </div>
      </section>

      {/* HSE Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="w-11 h-11 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <p className="text-sm font-medium text-[#087A55] mb-1">
                {hse?.subtitle || 'Safety Is Our Priority'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                {hse?.title || 'Health, Safety & Environment'}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] text-[#1F2937]/82 leading-relaxed">
                {(hse?.content || '')
                  .split('\n\n')
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
              {hseItems.length > 0 && (
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {hseItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-md p-4"
                    >
                      <div className="text-xs font-semibold text-[#087A55]">{item.label}</div>
                      <div className="mt-1 text-xs text-[#1F2937]/80 leading-relaxed">{item.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-6">
              <div className="h-full min-h-[340px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                <SafeImage
                  src={hse?.imageUrl || '/assets/dctc/fire-fighting-valves.jpg'}
                  alt="DCTC technicians wearing safety helmets, goggles, and reflective vests"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Policy */}
      <section className="py-16 sm:py-20 bg-[#F4F8F6] border-y border-[#064E3B]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="h-full min-h-[340px] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-white">
                <SafeImage
                  src={quality?.imageUrl || '/assets/dctc/qa-engineering-team.jpg'}
                  alt="Engineers conducting quality assurance review"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
              <div className="w-11 h-11 rounded-md bg-white text-[#087A55] border border-[#064E3B]/10 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <p className="text-sm font-medium text-[#087A55] mb-1">
                {quality?.subtitle || 'Our Commitment'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                {quality?.title || 'Quality Policy'}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] text-[#1F2937]/82 leading-relaxed">
                {(quality?.content || '')
                  .split('\n\n')
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
              {qualityItems.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {qualityItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#1F2937]/85 bg-white border border-[#064E3B]/10 rounded-md p-3.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#087A55] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#064E3B]">{item.label}:</strong> {item.value}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Workplace Safety & Professional Standards */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-medium text-[#087A55] mb-1">Field Standards</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
              Workplace Safety &amp; Quality Assurance Practices
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-[#064E3B]/10 rounded-lg p-6">
              <HardHat className="w-6 h-6 text-[#087A55] mb-3" strokeWidth={1.75} />
              <h3 className="text-base font-bold text-[#064E3B]">Safety Induction &amp; PPE</h3>
              <p className="mt-2 text-sm text-[#1F2937]/75 leading-relaxed">
                Every employee receives site safety guidance prior to mobilization and works equipped with helmets, harnesses, gloves, goggles, and high-visibility vests.
              </p>
            </div>
            <div className="border border-[#064E3B]/10 rounded-lg p-6">
              <ShieldCheck className="w-6 h-6 text-[#087A55] mb-3" strokeWidth={1.75} />
              <h3 className="text-base font-bold text-[#064E3B]">Qatar Regulatory Compliance</h3>
              <p className="mt-2 text-sm text-[#1F2937]/75 leading-relaxed">
                Site operations follow Qatar health, safety, and environmental regulations under continuous supervisor oversight aimed at zero lost-time accidents.
              </p>
            </div>
            <div className="border border-[#064E3B]/10 rounded-lg p-6">
              <CheckCircle2 className="w-6 h-6 text-[#087A55] mb-3" strokeWidth={1.75} />
              <h3 className="text-base font-bold text-[#064E3B]">Handover Quality Checks</h3>
              <p className="mt-2 text-sm text-[#1F2937]/75 leading-relaxed">
                Installations are verified against approved drawings, specifications, and client QA/QC checklists before testing and final commissioning.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
