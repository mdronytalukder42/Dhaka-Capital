import React from 'react';
import { Mail, Phone } from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface TeamPageProps {
  data: PublicSiteData;
}

export const TeamPage: React.FC<TeamPageProps> = ({ data }) => {
  const { team, settings } = data;

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Meet The People · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Our Leadership &amp; Team
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Experienced management, engineering, administration, and site supervision guiding {settings.stats?.employees || '40+'} skilled personnel across active projects in Qatar.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {team.length === 0 ? (
            <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-14 text-center">
              <p className="text-base font-semibold text-[#1F2937]">No team profiles published yet</p>
              <p className="mt-1 text-sm text-[#1F2937]/65">
                Add leadership and staff profiles in the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.map((member) => (
                <article
                  key={member.id}
                  className="bg-white border border-[#064E3B]/10 rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-square bg-[#EBF2EE] overflow-hidden">
                    <SafeImage
                      src={member.photoUrl}
                      alt={`${member.fullName} – ${member.designation}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-xs font-medium text-[#C69B36] mb-1">
                      {member.department}
                    </p>
                    <h2 className="text-lg font-bold text-[#064E3B]">
                      {member.fullName}
                    </h2>
                    <p className="text-sm font-medium text-[#087A55] mt-0.5">
                      {member.designation}
                    </p>
                    {member.bio && (
                      <p className="mt-3 text-sm text-[#1F2937]/75 leading-relaxed flex-1">
                        {member.bio}
                      </p>
                    )}
                    {(member.email || member.phone) && (
                      <div className="mt-5 pt-4 border-t border-[#064E3B]/10 space-y-1.5 text-xs text-[#1F2937]/70">
                        {member.phone && (
                          <div className="flex items-center gap-2 font-mono tabular-nums">
                            <Phone className="w-3.5 h-3.5 text-[#087A55] shrink-0" />
                            <a href={`tel:${member.phone.replace(/\s+/g, '')}`} className="hover:text-[#087A55]">
                              {member.phone}
                            </a>
                          </div>
                        )}
                        {member.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-[#087A55] shrink-0" />
                            <a href={`mailto:${member.email}`} className="hover:text-[#087A55] truncate">
                              {member.email}
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
