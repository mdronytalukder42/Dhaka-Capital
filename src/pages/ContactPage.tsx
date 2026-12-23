import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Hash,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import type { PublicSiteData } from '../types/cms.ts';

interface ContactPageProps {
  data: PublicSiteData;
}

export const ContactPage: React.FC<ContactPageProps> = ({ data }) => {
  const { settings } = data;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const whatsappDigits = (settings.whatsappNumber || settings.phonePrimary || '').replace(/\D/g, '');
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter your message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit inquiry.');
      }

      setSuccess(json.message || 'Thank you! Your inquiry has been received.');
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#064E3B] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#E7C875] mb-2">
            Get In Touch · {settings.location}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Contact Us
          </h1>
          <p className="mt-3 text-base text-white/80 max-w-2xl leading-relaxed">
            Reach {settings.companyName} directly for MEP contracting quotations, HVAC and fire fighting packages, or skilled manpower requests in Qatar.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Official Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#064E3B] tracking-tight">
                  {settings.companyName}
                </h2>
                <p className="mt-1.5 text-sm text-[#1F2937]/72">
                  {settings.tagline}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-5 flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#087A55]">Phone</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#1F2937] space-y-0.5 tabular-nums">
                      <div>
                        <a href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`} className="hover:text-[#087A55]">
                          {settings.phonePrimary}
                        </a>
                      </div>
                      {settings.phoneSecondary && (
                        <div>
                          <a href={`tel:${settings.phoneSecondary.replace(/\s+/g, '')}`} className="hover:text-[#087A55]">
                            {settings.phoneSecondary}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-5 flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#087A55]">Email</div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 block text-sm font-semibold text-[#1F2937] hover:text-[#087A55] break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-5 flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#087A55]">Address</div>
                    <div className="mt-1 text-sm font-medium text-[#1F2937]">
                      {settings.location} · P.O. Box: {settings.poBox}
                    </div>
                  </div>
                </div>

                <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-5 flex items-start gap-3.5">
                  <Hash className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#087A55]">Commercial Registration</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#1F2937] tabular-nums">
                      CR No: {settings.crNumber}
                    </div>
                  </div>
                </div>

                {settings.workingHours && (
                  <div className="bg-[#F4F8F6] border border-[#064E3B]/10 rounded-lg p-5 flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#087A55] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#087A55]">Working Hours</div>
                      <div className="mt-1 text-sm text-[#1F2937]">{settings.workingHours}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#064E3B] hover:bg-[#087A55] text-white text-sm font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                )}
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#064E3B]/20 hover:bg-[#F4F8F6] text-[#064E3B] text-sm font-semibold transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Email Us
                </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-[#064E3B]/10 rounded-lg p-6 sm:p-8">
                <h2 className="text-xl font-bold text-[#064E3B]">Send a Message</h2>
                <p className="mt-1 text-sm text-[#1F2937]/70 mb-6">
                  Share your project scope, location, and timeline. Our team will respond promptly.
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+974 ..."
                        className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                        Company / Organization
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company name"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. HVAC Ducting Quotation / Manpower Inquiry"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F2937] mb-1">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your project requirements, site location, and target timeline."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#064E3B]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#087A55] hover:bg-[#064E3B] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Embedded Location Map */}
          {settings.mapEmbedUrl && (
            <div className="mt-14 rounded-lg overflow-hidden border border-[#064E3B]/10 bg-[#F4F8F6] h-80 sm:h-96">
              <iframe
                title={`${settings.companyName} Location – ${settings.location}`}
                src={settings.mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
