import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';

interface ServicesPageProps {
  data: PublicSiteData;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ data }) => {
  const { services, settings } = data;
  const [activeImages, setActiveImages] = useState<Record<number, string>>({});

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Our Capabilities · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Engineering &amp; Contracting Services
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Comprehensive MEP installation, cladding, plumbing, and skilled manpower supply executed in compliance with Qatar safety regulations and client specifications.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-14 text-center">
              <p className="text-base font-medium text-[#1F2937]/75">No services are currently published.</p>
              <p className="mt-1 text-sm text-[#1F2937]/55">Add or publish services from the Admin Dashboard.</p>
            </div>
          ) : (
            <div className="space-y-16">
              {services.map((service, idx) => {
                const isEven = idx % 2 === 1;
                const gallery = Array.from(
                  new Set([service.imageUrl, ...(service.galleryImages || [])].filter(Boolean) as string[]),
                );
                const selectedImg = activeImages[service.id] || gallery[0] || '';

                return (
                  <article
                    key={service.id}
                    id={service.slug}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-16 border-b border-[#064E3B]/10 last:border-b-0 last:pb-0 scroll-mt-24 items-stretch"
                  >
                    <div className={`lg:col-span-6 flex flex-col gap-3 ${isEven ? 'lg:order-2' : ''}`}>
                      <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6]">
                        <SafeImage
                          src={selectedImg}
                          alt={service.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {gallery.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {gallery.map((url, gIdx) => (
                            <button
                              key={url}
                              type="button"
                              onClick={() => setActiveImages((prev) => ({ ...prev, [service.id]: url }))}
                              className={`w-20 h-14 rounded-md overflow-hidden border-2 shrink-0 transition-colors ${
                                selectedImg === url
                                  ? 'border-[#087A55]'
                                  : 'border-transparent opacity-70 hover:opacity-100'
                              }`}
                              aria-label={`View ${service.title} image ${gIdx + 1}`}
                            >
                              <SafeImage src={url} alt="" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className={`lg:col-span-6 flex flex-col justify-center ${isEven ? 'lg:order-1' : ''}`}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center">
                          <ServiceIcon name={service.iconName} className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#C69B36] tabular-nums">
                          Service {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] tracking-tight">
                        {service.title}
                      </h2>
                      <p className="mt-4 text-[15px] text-[#1F2937]/82 leading-relaxed">
                        {service.detailedDescription || service.shortDescription}
                      </p>

                      {service.capabilities && service.capabilities.length > 0 && (
                        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {service.capabilities.map((cap, cIdx) => (
                            <li
                              key={cIdx}
                              className="flex items-start gap-2 text-sm text-[#1F2937]/85"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#087A55] shrink-0 mt-0.5" />
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-8">
                        <Link
                          to="/contact"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold transition-colors"
                        >
                          Request a Quote
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
