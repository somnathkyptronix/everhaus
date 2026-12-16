import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { SeoHead } from '../components/common/SeoHead';

type EnquiryTab = 'general' | 'consultation' | 'callback' | 'quotation' | 'developer';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { settings, user } = useAppStore();

  const initialTab = (searchParams.get('tab') as EnquiryTab) || 'general';
  const [tab, setTab] = useState<EnquiryTab>(
    ['general', 'consultation', 'callback', 'quotation', 'developer'].includes(initialTab)
      ? initialTab
      : 'general'
  );

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || 'United Kingdom');
  const [preferredHomeModel, setPreferredHomeModel] = useState(
    searchParams.get('model') || 'Passivhaus Micro Homes Living 60'
  );
  const [companyName, setCompanyName] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-28');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('10:00');
  const [meetingFormat, setMeetingFormat] = useState<'video' | 'studio' | 'phone'>('video');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get('tab') as EnquiryTab | null;
    if (t && ['general', 'consultation', 'callback', 'quotation', 'developer'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ enquiry: { referenceNumber: string } }>('/public/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: tab,
          fullName,
          email,
          phone,
          country,
          preferredHomeModel,
          companyName: tab === 'developer' ? companyName : undefined,
          preferredDate: tab === 'consultation' ? preferredDate : undefined,
          preferredTimeSlot: tab === 'consultation' ? preferredTimeSlot : undefined,
          meetingFormat: tab === 'consultation' ? meetingFormat : undefined,
          message,
          website_trap: honeypot,
        }),
      });
      setSubmittedRef(res.enquiry.referenceNumber);
    } catch (err) {
      setError((err as Error).message || 'Could not submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Contact & Studio Consultations"
        description="Book an architectural consultation, request a callback, request a project quotation, or reach Passivhaus Micro Homes."
        canonicalPath="/contact"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="pb-10 border-b border-charcoal/15">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Studio Enquiries
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-light text-forest">
            Contact &amp; Consultation
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start">
          {/* Left Studio Info (Admin-managed, never fabricated) */}
          <div className="lg:col-span-4 bg-forest text-ivory p-8 space-y-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-oak mb-2">
                Passivhaus Micro Homes Architectural Studio
              </div>
              <p className="text-sm text-ivory/80 leading-relaxed">
                Select your enquiry type to speak with our architectural designers, technical land team, or commercial development leads.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-ivory/15 text-sm">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-oak">Appointments</div>
                <div className="text-ivory/90">
                  {settings?.businessHours || 'Private architectural consultations by appointment'}
                </div>
              </div>
              {settings?.contactEmail && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-oak">Email</div>
                  <div>{settings.contactEmail}</div>
                </div>
              )}
              {settings?.contactPhone && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-oak">Telephone</div>
                  <div>{settings.contactPhone}</div>
                </div>
              )}
              {settings?.studioLocation && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-oak">Studio Address</div>
                  <div>{settings.studioLocation}</div>
                </div>
              )}
              {!settings?.contactEmail && !settings?.studioLocation && (
                <div className="text-xs text-ivory/65">
                  Direct studio contact coordinates can be configured inside Admin → Business Settings. All online enquiries below notify the studio immediately.
                </div>
              )}
            </div>
          </div>

          {/* Right Tabbed Form */}
          <div className="lg:col-span-8 bg-pure border border-charcoal/15 p-6 md:p-10">
            <div className="flex flex-wrap gap-2 pb-6 border-b border-charcoal/12 mb-6">
              {[
                ['general', 'General Enquiry'],
                ['consultation', 'Book a Consultation'],
                ['callback', 'Request Callback'],
                ['quotation', 'Request Quotation'],
                ['developer', 'Development Enquiry'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id as EnquiryTab);
                    setSubmittedRef(null);
                  }}
                  className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
                    tab === id
                      ? 'bg-forest text-ivory border-forest'
                      : 'border-charcoal/15 text-charcoal hover:border-oak'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {submittedRef ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-11 h-11 text-forest mx-auto" />
                <h2 className="font-heading text-2xl text-forest">
                  Thank You — Reference {submittedRef}
                </h2>
                <p className="text-sm text-charcoal/75 max-w-md mx-auto">
                  Your {tab} submission has been stored and confirmation sent to {email}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Honeypot anti-spam trap */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name *"
                    className="border border-charcoal/20 px-4 py-3 text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="border border-charcoal/20 px-4 py-3 text-sm"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={tab === 'callback' ? 'Phone Number *' : 'Phone Number'}
                    required={tab === 'callback'}
                    className="border border-charcoal/20 px-4 py-3 text-sm"
                  />
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Country"
                    className="border border-charcoal/20 px-4 py-3 text-sm"
                  />
                </div>

                {tab === 'developer' && (
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Company / Organization Name *"
                    className="w-full border border-charcoal/20 px-4 py-3 text-sm"
                  />
                )}

                {(tab === 'quotation' || tab === 'consultation') && (
                  <select
                    value={preferredHomeModel}
                    onChange={(e) => setPreferredHomeModel(e.target.value)}
                    className="w-full border border-charcoal/20 px-4 py-3 text-sm"
                  >
                    <option>Passivhaus Micro Homes Studio 25</option>
                    <option>Passivhaus Micro Homes Compact 40</option>
                    <option>Passivhaus Micro Homes Living 60</option>
                    <option>Passivhaus Micro Homes Family 80</option>
                    <option>Passivhaus Micro Homes Signature 100</option>
                    <option>Passivhaus Micro Homes Grand 120</option>
                    <option>Passivhaus Micro Homes Bespoke</option>
                  </select>
                )}

                {tab === 'consultation' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="border border-charcoal/20 px-4 py-3 text-sm"
                    />
                    <select
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="border border-charcoal/20 px-4 py-3 text-sm"
                    >
                      <option value="09:30">09:30</option>
                      <option value="11:00">11:00</option>
                      <option value="14:00">14:00</option>
                      <option value="16:00">16:00</option>
                    </select>
                    <select
                      value={meetingFormat}
                      onChange={(e) =>
                        setMeetingFormat(e.target.value as 'video' | 'studio' | 'phone')
                      }
                      className="border border-charcoal/20 px-4 py-3 text-sm"
                    >
                      <option value="video">Video Consultation</option>
                      <option value="phone">Telephone Call</option>
                      <option value="studio">Studio Appointment</option>
                    </select>
                  </div>
                )}

                <textarea
                  rows={4}
                  required={tab !== 'callback'}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your site, preferred home model, or project questions..."
                  className="w-full border border-charcoal/20 px-4 py-3 text-sm"
                />

                {error && <p className="text-xs text-red-700">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider font-medium hover:bg-oak hover:text-forest transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
