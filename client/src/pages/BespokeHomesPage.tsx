import React, { useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { getApiBase } from '../services/api';
import { SeoHead } from '../components/common/SeoHead';

const TYPOLOGIES = [
  'Custom Residential Homes',
  'Coastal & Countryside Holiday Homes',
  'Architectural Garden Studios',
  'Guest Accommodation Pavilions',
  'Multi-Unit Residential Developments',
  'Flexible Commercial & Hospitality Spaces',
];

export const BespokeHomesPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [typology, setTypology] = useState(TYPOLOGIES[0]);
  const [targetAreaSqm, setTargetAreaSqm] = useState('120');
  const [budgetRange, setBudgetRange] = useState('£200,000 – £350,000');
  const [siteStatus, setSiteStatus] = useState('Land owned — pre-planning');
  const [archPreferences, setArchPreferences] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('type', 'bespoke');
      fd.append('fullName', fullName);
      fd.append('email', email);
      fd.append('phone', phone);
      fd.append('country', country);
      fd.append('preferredHomeModel', `Bespoke (${typology})`);
      fd.append('budgetRange', budgetRange);
      fd.append('message', archPreferences);
      fd.append(
        'metadata',
        JSON.stringify({ typology, targetAreaSqm, siteStatus })
      );
      if (files) Array.from(files).forEach((f) => fd.append('attachments', f));

      const res = await fetch(`${getApiBase()}/public/enquiries`, {
        method: 'POST',
        body: fd,
        credentials: 'include',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setRefCode(json.enquiry.referenceNumber);
    } catch (err) {
      setError((err as Error).message || 'Could not submit bespoke brief');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Bespoke Homes — Custom Modular Architecture"
        description="Commission a tailored Passivhaus Micro Homes modular residence, coastal retreat, garden studio, or commercial architectural pavilion."
        canonicalPath="/bespoke"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pb-12 border-b border-charcoal/15">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium">
              Custom Architectural Commissions
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-light text-forest leading-tight">
              Your Vision. Your Space. Your Passivhaus Micro Homes.
            </h1>
            <p className="text-sm md:text-base text-charcoal/75 leading-relaxed">
              When a site calls for non-standard module geometry, stepped topography, courtyard wings, or commercial hospitality layouts, our studio adapts modular timber architecture around your exact brief.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden border border-charcoal/15">
            <img
              src="/assets/images/signature-100.webp"
              alt="Bespoke Scandinavian modular architectural residence"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TYPOLOGIES.map((t, i) => (
            <div key={t} className="bg-pure border border-charcoal/15 p-6">
              <div className="font-mono text-xs text-oak mb-2">0{i + 1}</div>
              <h2 className="font-heading text-lg font-medium text-forest">{t}</h2>
            </div>
          ))}
        </div>

        {/* Bespoke Enquiry Wizard */}
        <section className="bg-pure border border-charcoal/15 p-8 md:p-12">
          <h2 className="font-heading text-3xl font-light text-forest mb-2">
            Bespoke Architectural Project Brief
          </h2>
          <p className="text-xs text-charcoal/65 mb-8">
            Share your spatial ambitions, land context, and visual references for studio review.
          </p>

          {refCode ? (
            <div className="p-8 bg-forest text-ivory text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-oak mx-auto" />
              <div className="font-heading text-2xl">Brief Received — {refCode}</div>
              <p className="text-xs text-ivory/80">
                Our architectural studio has logged your bespoke requirements and attachments.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                  placeholder="Telephone (Optional)"
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <select
                  value={typology}
                  onChange={(e) => setTypology(e.target.value)}
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                >
                  {TYPOLOGIES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input
                  value={targetAreaSqm}
                  onChange={(e) => setTargetAreaSqm(e.target.value)}
                  placeholder="Target Area (m²)"
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                />
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                >
                  <option>£120,000 – £200,000</option>
                  <option>£200,000 – £350,000</option>
                  <option>£350,000 – £600,000</option>
                  <option>£600,000+ Commercial / Multi-Unit</option>
                </select>
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <select
                  value={siteStatus}
                  onChange={(e) => setSiteStatus(e.target.value)}
                  className="border border-charcoal/20 px-4 py-3 text-sm"
                >
                  <option>Land owned — pre-planning</option>
                  <option>Land owned — planning granted</option>
                  <option>Actively evaluating plots</option>
                  <option>Commercial / hospitality site</option>
                </select>

                <label className="border border-dashed border-charcoal/30 px-4 py-2.5 flex items-center gap-3 text-xs cursor-pointer">
                  <Upload className="w-4 h-4 text-oak shrink-0" />
                  <span>Upload Reference Moodboards / Site Sketches (JPG, PNG, PDF)</span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => setFiles(e.target.files)}
                    className="hidden"
                  />
                  {files?.length ? (
                    <span className="ml-auto text-forest font-medium">{files.length} files</span>
                  ) : null}
                </label>
              </div>

              <textarea
                rows={4}
                required
                value={archPreferences}
                onChange={(e) => setArchPreferences(e.target.value)}
                placeholder="Describe spatial goals, glazing orientation, exterior material preferences, and site constraints..."
                className="w-full border border-charcoal/20 px-4 py-3 text-sm"
              />

              {error && <p className="text-xs text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-4 bg-forest text-ivory text-xs uppercase tracking-wider font-medium hover:bg-oak hover:text-forest transition-colors"
              >
                {submitting ? 'Sending Brief...' : 'Submit Bespoke Commission Brief'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
