import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Upload } from 'lucide-react';
import { MapLocationPicker } from '../components/common/MapLocationPicker';
import { getApiBase } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { SeoHead } from '../components/common/SeoHead';

const UTILITY_OPTIONS = [
  'Mains electricity nearby',
  'Mains water connection',
  'Mains sewer / septic space',
  'Fibre broadband ducting',
  'Off-grid solar/borehole planned',
];

export const CheckMySitePage: React.FC = () => {
  const { user } = useAppStore();
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || 'United Kingdom');
  const [siteAddress, setSiteAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [coords, setCoords] = useState({ lat: 55.6761, lng: 12.5683 });

  const [plotSizeSqm, setPlotSizeSqm] = useState('');
  const [landOwnershipStatus, setLandOwnershipStatus] = useState('Owned by applicant');
  const [planningPermissionStatus, setPlanningPermissionStatus] = useState(
    'Pre-application stage'
  );
  const [siteAccessDetails, setSiteAccessDetails] = useState('');
  const [utilities, setUtilities] = useState<string[]>(['Mains electricity nearby']);

  const [preferredHomeModel, setPreferredHomeModel] = useState('Passivhaus Micro Homes Living 60');
  const [projectBudget, setProjectBudget] = useState('£100,000 – £180,000');
  const [preferredCompletionDate, setPreferredCompletionDate] = useState('');
  const [additionalInformation, setAdditionalInformation] = useState('');

  const [sitePhotos, setSitePhotos] = useState<FileList | null>(null);
  const [landDocuments, setLandDocuments] = useState<FileList | null>(null);
  const [sitePlans, setSitePlans] = useState<FileList | null>(null);
  const [planningDocuments, setPlanningDocuments] = useState<FileList | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const toggleUtility = (u: string) => {
    setUtilities((prev) => (prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('fullName', fullName);
      fd.append('email', email);
      fd.append('phone', phone);
      fd.append('country', country);
      fd.append('siteAddress', siteAddress);
      fd.append('postalCode', postalCode);
      fd.append('lat', String(coords.lat));
      fd.append('lng', String(coords.lng));
      fd.append('plotSizeSqm', plotSizeSqm);
      fd.append('landOwnershipStatus', landOwnershipStatus);
      fd.append('planningPermissionStatus', planningPermissionStatus);
      fd.append('siteAccessDetails', siteAccessDetails);
      fd.append('utilityAvailability', utilities.join(','));
      fd.append('preferredHomeModel', preferredHomeModel);
      fd.append('projectBudget', projectBudget);
      fd.append('preferredCompletionDate', preferredCompletionDate);
      fd.append('additionalInformation', additionalInformation);

      if (sitePhotos) Array.from(sitePhotos).forEach((f) => fd.append('sitePhotos', f));
      if (landDocuments) Array.from(landDocuments).forEach((f) => fd.append('landDocuments', f));
      if (sitePlans) Array.from(sitePlans).forEach((f) => fd.append('sitePlans', f));
      if (planningDocuments)
        Array.from(planningDocuments).forEach((f) => fd.append('planningDocuments', f));

      const res = await fetch(`${getApiBase()}/public/site-assessments`, {
        method: 'POST',
        body: fd,
        credentials: 'include',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setSubmittedRef(json.assessment.referenceNumber);
    } catch (err) {
      setError((err as Error).message || 'Could not submit site assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="pt-32 pb-24 bg-ivory min-h-screen px-5">
        <div className="max-w-2xl mx-auto bg-pure border border-charcoal/15 p-10 text-center space-y-6">
          <CheckCircle2 className="w-12 h-12 text-forest mx-auto stroke-[1.5]" />
          <p className="text-xs uppercase tracking-[0.22em] text-oak">
            Land Feasibility Assessment Logged
          </p>
          <h1 className="font-heading text-3xl text-forest">
            Reference: {submittedRef}
          </h1>
          <p className="text-sm text-charcoal/75 leading-relaxed">
            Thank you, {fullName}. Your site coordinates, access details, and uploaded documents have been saved for preliminary architectural review. A confirmation email has been triggered, and status updates appear inside your Client Portal.
          </p>
          <p className="text-xs text-charcoal/60 bg-ivory p-4 border border-charcoal/10">
            Disclaimer: Preliminary assessment reviews logistical access and architectural compatibility only and does not guarantee planning approval or site suitability.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/portal"
              className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider"
            >
              View in Client Portal
            </Link>
            <Link
              to="/homes"
              className="px-6 py-3 border border-forest text-forest text-xs uppercase tracking-wider"
            >
              Explore Our Homes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen">
      <SeoHead
        title="Check My Site — Land Suitability Appraisal"
        description="Submit your plot location, map coordinates, site access details, utility notes, and planning documents for an initial modular site review."
        canonicalPath="/check-my-site"
      />

      <div className="max-w-[1140px] mx-auto px-5 md:px-10">
        <div className="pb-10 border-b border-charcoal/15">
          <p className="text-[11px] uppercase tracking-[0.24em] text-oak font-medium mb-3">
            Land &amp; Plot Feasibility
          </p>
          <h1 className="font-heading text-4xl md:text-5xl font-light text-forest mb-4">
            Check My Site
          </h1>
          <p className="max-w-2xl text-sm text-charcoal/75 leading-relaxed">
            Share your plot coordinates, road access, utilities, and documents so our technical team can prepare an initial architectural and crane-delivery appraisal.
          </p>
        </div>

        {/* Multi-Step Tabs */}
        <div className="grid grid-cols-3 border-b border-charcoal/15 bg-pure mt-8">
          {[
            [1, '01. Location & Contact'],
            [2, '02. Plot, Access & Planning'],
            [3, '03. Home Scope & Documents'],
          ].map(([num, label]) => (
            <button
              key={num}
              type="button"
              onClick={() => setStep(Number(num))}
              className={`py-4 px-4 text-xs uppercase tracking-wider text-left border-b-2 transition-colors ${
                step === num
                  ? 'border-forest text-forest font-medium bg-ivory/60'
                  : 'border-transparent text-charcoal/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-pure border border-t-0 border-charcoal/15 p-6 md:p-10 space-y-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Country *
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  >
                    <option>United Kingdom</option>
                    <option>Denmark</option>
                    <option>Germany</option>
                    <option>Ireland</option>
                    <option>Sweden</option>
                    <option>Norway</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Site Address / Land Parcel *
                  </label>
                  <input
                    required
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    placeholder="Plot road or village location"
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Postal Code *
                  </label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <MapLocationPicker lat={coords.lat} lng={coords.lng} onChange={setCoords} />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider"
                >
                  Continue to Plot &amp; Access
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Approximate Plot Size (m² or Acres)
                  </label>
                  <input
                    value={plotSizeSqm}
                    onChange={(e) => setPlotSizeSqm(e.target.value)}
                    placeholder="e.g. 1,100 m²"
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Land Ownership Status *
                  </label>
                  <select
                    value={landOwnershipStatus}
                    onChange={(e) => setLandOwnershipStatus(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  >
                    <option>Owned by applicant</option>
                    <option>Under offer / purchase agreed</option>
                    <option>Considering purchase</option>
                    <option>Family / Joint land</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Planning Permission Status *
                  </label>
                  <select
                    value={planningPermissionStatus}
                    onChange={(e) => setPlanningPermissionStatus(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  >
                    <option>Pre-application stage</option>
                    <option>Outline / Principle approval held</option>
                    <option>Full planning granted</option>
                    <option>Not yet researched</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                  Site Access Details (road width, overhead lines, gradient) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={siteAccessDetails}
                  onChange={(e) => setSiteAccessDetails(e.target.value)}
                  placeholder="Describe approach lane width, turning space, bridges, or slope..."
                  className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider text-charcoal/70 mb-2">
                  Utility Availability
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {UTILITY_OPTIONS.map((u) => (
                    <label
                      key={u}
                      className={`px-3.5 py-2 border text-xs cursor-pointer flex items-center gap-2 ${
                        utilities.includes(u)
                          ? 'bg-forest text-ivory border-forest'
                          : 'border-charcoal/20'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={utilities.includes(u)}
                        onChange={() => toggleUtility(u)}
                        className="accent-[#C1AD91]"
                      />
                      <span>{u}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 border border-charcoal/25 text-xs uppercase tracking-wider"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider"
                >
                  Continue to Documents
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Preferred Home Model
                  </label>
                  <select
                    value={preferredHomeModel}
                    onChange={(e) => setPreferredHomeModel(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  >
                    <option>Passivhaus Micro Homes Studio 25</option>
                    <option>Passivhaus Micro Homes Compact 40</option>
                    <option>Passivhaus Micro Homes Living 60</option>
                    <option>Passivhaus Micro Homes Family 80</option>
                    <option>Passivhaus Micro Homes Signature 100</option>
                    <option>Passivhaus Micro Homes Grand 120</option>
                    <option>Passivhaus Micro Homes Bespoke</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Indicative Project Budget
                  </label>
                  <select
                    value={projectBudget}
                    onChange={(e) => setProjectBudget(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  >
                    <option>£60,000 – £100,000</option>
                    <option>£100,000 – £180,000</option>
                    <option>£180,000 – £280,000</option>
                    <option>£280,000+ / Multi-unit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                    Target Completion Window
                  </label>
                  <input
                    type="date"
                    value={preferredCompletionDate}
                    onChange={(e) => setPreferredCompletionDate(e.target.value)}
                    className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal/70 mb-1.5">
                  Additional Architectural / Plot Notes
                </label>
                <textarea
                  rows={3}
                  value={additionalInformation}
                  onChange={(e) => setAdditionalInformation(e.target.value)}
                  className="w-full border border-charcoal/20 px-3 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  ['Site Photographs (JPG, PNG, WebP)', setSitePhotos],
                  ['Land Registry / Title Documents (PDF)', setLandDocuments],
                  ['Site Plans / Cadastral Maps (PDF, PNG)', setSitePlans],
                  ['Planning Correspondence (PDF)', setPlanningDocuments],
                ].map(([label, setter], idx) => (
                  <label
                    key={idx}
                    className="border border-dashed border-charcoal/30 p-4 flex items-center gap-3 cursor-pointer hover:border-oak bg-ivory/30"
                  >
                    <Upload className="w-4 h-4 text-oak shrink-0" />
                    <div className="text-xs flex-1">
                      <div className="font-medium text-forest">{label as string}</div>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        onChange={(e) =>
                          (setter as React.Dispatch<React.SetStateAction<FileList | null>>)(
                            e.target.files
                          )
                        }
                        className="mt-1.5 text-[11px] w-full"
                      />
                    </div>
                  </label>
                ))}
              </div>

              {error && <p className="text-xs text-red-700">{error}</p>}

              <p className="text-[11px] text-charcoal/65 bg-ivory p-4 border-l-2 border-oak">
                Important: Submitting a site appraisal initiates a preliminary architectural &amp; logistics review. Passivhaus Micro Homes does not guarantee municipal planning permission or engineering viability prior to formal survey.
              </p>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 border border-charcoal/25 text-xs uppercase tracking-wider"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider font-medium hover:bg-oak hover:text-forest transition-colors"
                >
                  {submitting ? 'Submitting Assessment...' : 'Submit Site Assessment'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
