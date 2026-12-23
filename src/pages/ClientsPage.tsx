import React from 'react';
import { ArrowRight, Building2, ExternalLink } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { Link } from '../components/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface ClientsPageProps {
  data: PublicSiteData;
}

export const ClientsPage: React.FC<ClientsPageProps> = ({ data }) => {
  const { clients, projects, settings } = data;

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Trusted Partnerships · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Clients &amp; Partners
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Organizations featured in our official company profile that have partnered with {settings.companyName} across commercial, residential, and industrial contracting packages.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {clients.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-14 text-center">
              <p className="text-base font-semibold text-[#1F2937]">No clients listed yet</p>
              <p className="mt-1 text-sm text-[#1F2937]/65">
                Add and publish clients from the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map((client) => {
                const linkedCount = projects.filter(
                  (p) =>
                    p.clientId === client.id ||
                    p.clientName.toUpperCase() === client.name.toUpperCase(),
                ).length;

                return (
                  <div
                    key={client.id}
                    className="bg-white border border-[#064E3B]/10 rounded-lg p-6 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="h-24 w-full bg-[#F4F8F6] border border-[#064E3B]/8 rounded-md p-4 flex items-center justify-center mb-5">
                        {client.logoUrl ? (
                          <SafeImage
                            src={client.logoUrl}
                            alt={`${client.name} logo`}
                            className="max-h-16 max-w-full object-contain"
                            containerClassName="h-16 w-full"
                            fallbackLabel={client.name}
                          />
                        ) : (
                          <Building2 className="w-9 h-9 text-[#087A55]/60" />
                        )}
                      </div>
                      <h2 className="text-base font-bold text-[#064E3B] leading-snug">
                        {client.name}
                      </h2>
                      {client.description && (
                        <p className="mt-2 text-sm text-[#1F2937]/72 leading-relaxed">
                          {client.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#064E3B]/10 flex items-center justify-between text-xs">
                      <span className="font-mono text-[#1F2937]/65 tabular-nums">
                        {linkedCount} {linkedCount === 1 ? 'project' : 'projects'}
                      </span>
                      {client.website ? (
                        <a
                          href={client.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#087A55] hover:text-[#064E3B]"
                        >
                          Website
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          to="/projects"
                          className="inline-flex items-center gap-1 font-semibold text-[#087A55] hover:text-[#064E3B]"
                        >
                          Portfolio
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
