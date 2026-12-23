import React, { useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, Upload } from 'lucide-react';
import type { JobPostItem, PublicSiteData } from '../types/cms.ts';

interface CareersPageProps {
  data: PublicSiteData;
}

export const CareersPage: React.FC<CareersPageProps> = ({ data }) => {
  const { jobs, settings } = data;
  const [selectedJob, setSelectedJob] = useState<JobPostItem | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [positionApplied, setPositionApplied] = useState(jobs[0]?.title || '');
  const [coverMessage, setCoverMessage] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSelectJob = (job: JobPostItem) => {
    setSelectedJob(job);
    setPositionApplied(job.title);
    setError(null);
    setSuccess(null);
    const el = document.getElementById('application-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (applicantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 5) {
      setError('Please enter your phone number.');
      return;
    }
    if (!positionApplied.trim()) {
      setError('Please specify the position you are applying for.');
      return;
    }
    if (cvFile && cvFile.type !== 'application/pdf') {
      setError('Please upload your CV as a PDF file (.pdf).');
      return;
    }
    if (cvFile && cvFile.size > 5 * 1024 * 1024) {
      setError('CV PDF must be 5 MB or smaller.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('applicantName', applicantName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('positionApplied', positionApplied.trim());
      formData.append('coverMessage', coverMessage.trim());
      if (selectedJob) {
        formData.append('jobPostId', String(selectedJob.id));
      }
      if (cvFile) {
        formData.append('cv', cvFile);
      }

      const res = await fetch('/api/public/applications', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit application.');
      }

      setSuccess(json.message || 'Application submitted successfully.');
      setApplicantName('');
      setEmail('');
      setPhone('');
      setCoverMessage('');
      setCvFile(null);
      setSelectedJob(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Careers · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Build Your Career With {settings.shortName}
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Join a growing engineering, MEP, and contracting team committed to workplace safety, professional growth, and quality craftsmanship in Qatar.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Job Openings List */}
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight mb-4">
              Current Openings
            </h2>

            {jobs.length === 0 ? (
              <div className="border border-dashed border-[#064E3B]/20 rounded-lg p-12 text-center">
                <p className="text-base font-semibold text-[#1F2937]">No open positions right now</p>
                <p className="mt-1 text-sm text-[#1F2937]/65">
                  You may still submit a general application using the form to be considered for future hiring.
                </p>
              </div>
            ) : (
              jobs.map((job) => (
                <article
                  key={job.id}
                  className="bg-white border border-[#064E3B]/10 rounded-lg p-6 hover:border-[#087A55]/40 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#1F2937]/65 mb-1.5">
                        <span className="font-medium text-[#087A55]">{job.department}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.employmentType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {job.location}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#064E3B]">{job.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectJob(job)}
                      className="px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Apply Now
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-[#1F2937]/80 leading-relaxed">
                    {job.description}
                  </p>
                  {job.requirements && (
                    <div className="mt-4 pt-4 border-t border-[#064E3B]/8">
                      <div className="text-xs font-semibold text-[#064E3B] mb-1">Requirements</div>
                      <p className="text-sm text-[#1F2937]/72 leading-relaxed">{job.requirements}</p>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>

          {/* Application Form */}
          <div className="lg:col-span-5" id="application-form">
            <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-6 sm:p-8 sticky top-24">
              <div className="flex items-center gap-2.5 mb-2">
                <Briefcase className="w-5 h-5 text-[#087A55]" />
                <h2 className="text-xl font-bold text-[#064E3B]">Submit Application</h2>
              </div>
              <p className="text-sm text-[#1F2937]/70 mb-6">
                Upload your CV (PDF, max 5 MB) and our HR Administration team will review your profile.
              </p>

              {success && (
                <div className="mb-5 p-4 rounded-md bg-[#087A55]/10 border border-[#087A55]/25 text-sm text-[#064E3B] flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              {error && (
                <div className="mb-5 p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                    Applicant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+974 ..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                    Position Applied For *
                  </label>
                  <input
                    type="text"
                    required
                    value={positionApplied}
                    onChange={(e) => setPositionApplied(e.target.value)}
                    placeholder="e.g. HVAC Ducting Technician"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                    Upload CV (PDF)
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#087A55]/40 rounded-md bg-white hover:bg-[#F4F8F6] cursor-pointer text-sm text-[#064E3B] transition-colors">
                    <Upload className="w-4 h-4 text-[#087A55]" />
                    <span className="truncate">
                      {cvFile ? cvFile.name : 'Choose PDF file (max 5 MB)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                    Cover Message
                  </label>
                  <textarea
                    rows={4}
                    value={coverMessage}
                    onChange={(e) => setCoverMessage(e.target.value)}
                    placeholder="Briefly describe your GCC/Qatar experience, certifications, and availability."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-md bg-[#087A55] hover:bg-[#064E3B] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
