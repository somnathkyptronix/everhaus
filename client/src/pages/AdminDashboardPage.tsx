import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Save, Upload } from 'lucide-react';
import { apiRequest, getApiBase } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { formatDateShort } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

type AdminTab =
  | 'overview'
  | 'homes'
  | 'pricing'
  | 'enquiries'
  | 'projects'
  | 'content'
  | 'settings'
  | 'users';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authChecked, logout } = useAppStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState('');

  const [analytics, setAnalytics] = useState<any>(null);
  const [homesData, setHomesData] = useState<any>(null);
  const [pricingData, setPricingData] = useState<any>(null);
  const [enquiriesData, setEnquiriesData] = useState<any>(null);
  const [projectsData, setProjectsData] = useState<any>(null);
  const [contentData, setContentData] = useState<any>(null);
  const [usersData, setUsersData] = useState<any>(null);

  // Quick forms
  const [newHomeName, setNewHomeName] = useState('');
  const [newHomeArea, setNewHomeArea] = useState(50);
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPass, setNewUserPass] = useState('PassivhausStaff!2026');
  const [newUserRole, setNewUserRole] = useState('Sales Manager');
  const [transKey, setTransKey] = useState('hero.eyebrow');
  const [transLocale, setTransLocale] = useState('en');
  const [transVal, setTransVal] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [settingsForm, setSettingsForm] = useState<any>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const loadTabData = async (target: AdminTab) => {
    try {
      if (target === 'overview') {
        setAnalytics(await apiRequest('/admin/analytics'));
      } else if (target === 'homes') {
        setHomesData(await apiRequest('/admin/homes'));
      } else if (target === 'pricing') {
        setPricingData(await apiRequest('/admin/pricing-and-options'));
      } else if (target === 'enquiries') {
        setEnquiriesData(await apiRequest('/admin/enquiries'));
      } else if (target === 'projects') {
        setProjectsData(await apiRequest('/admin/projects'));
      } else if (target === 'content' || target === 'settings') {
        const res = await apiRequest<any>('/admin/content');
        setContentData(res);
        setSettingsForm(res.settings);
      } else if (target === 'users') {
        setUsersData(await apiRequest('/admin/users'));
      }
    } catch (err) {
      notify((err as Error).message || 'Could not load section');
    }
  };

  useEffect(() => {
    if (!authChecked) return;
    if (!user || user.roleName === 'Customer') {
      navigate('/login');
      return;
    }
    loadTabData(tab);
  }, [authChecked, user, tab]);

  const updateHomePrice = async (id: string, gbp: number, isApproved: boolean) => {
    await apiRequest(`/admin/homes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        isApprovedPricing: isApproved,
        'pricingByCurrency.GBP': gbp,
        'pricingByCurrency.EUR': Math.round(gbp * 1.18),
        'pricingByCurrency.DKK': Math.round(gbp * 8.8),
      }),
    });
    notify('Home pricing & approval status updated');
    loadTabData('homes');
  };

  const createHome = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newHomeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await apiRequest('/admin/homes', {
      method: 'POST',
      body: JSON.stringify({
        name: newHomeName,
        slug,
        tagline: 'Custom modular concept created from Admin Studio.',
        summary: `${newHomeArea} m² modular home model.`,
        description: `Architectural modular concept spanning ${newHomeArea} m².`,
        category: 'Living',
        floorAreaSqm: newHomeArea,
        footprintDimensions: '10.0 m × 5.0 m',
        bedrooms: 2,
        bathrooms: 1,
        heroImage: '/assets/images/living-60.webp',
      }),
    });
    setNewHomeName('');
    notify('New home model added');
    loadTabData('homes');
  };

  const updateAssessment = async (id: string, status: string, notes: string) => {
    await apiRequest(`/admin/site-assessments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ assessmentStatus: status, reviewerNotes: notes }),
    });
    notify('Site assessment updated');
    loadTabData('enquiries');
  };

  const updateProjectStatus = async (id: string, status: string, progressPercent: number) => {
    await apiRequest(`/admin/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, progressPercent }),
    });
    notify('Client project updated');
    loadTabData('projects');
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsForm),
    });
    notify('Global settings & SEO saved');
    loadTabData('settings');
  };

  const uploadMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile) return;
    const fd = new FormData();
    fd.append('file', mediaFile);
    fd.append('title', mediaFile.name);
    await fetch(`${getApiBase()}/admin/media/upload`, {
      method: 'POST',
      body: fd,
      credentials: 'include',
    });
    setMediaFile(null);
    notify('Media uploaded');
    loadTabData('content');
  };

  const createBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newBlogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await apiRequest('/admin/blog', {
      method: 'POST',
      body: JSON.stringify({
        title: newBlogTitle,
        slug,
        category: 'Architecture',
        excerpt: newBlogExcerpt,
        content: newBlogExcerpt,
        coverImage: '/assets/images/interior-living.webp',
      }),
    });
    setNewBlogTitle('');
    setNewBlogExcerpt('');
    notify('Article published');
    loadTabData('content');
  };

  const saveTranslation = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/translations', {
      method: 'PUT',
      body: JSON.stringify({
        locale: transLocale,
        namespace: 'common',
        key: transKey,
        value: transVal,
      }),
    });
    setTransVal('');
    notify('Translation saved');
    loadTabData('content');
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        fullName: newUserName,
        email: newUserEmail,
        password: newUserPass,
        roleName: newUserRole,
      }),
    });
    setNewUserName('');
    setNewUserEmail('');
    notify('User account created');
    loadTabData('users');
  };

  return (
    <div className="pt-24 pb-24 bg-ivory min-h-screen">
      <SeoHead title="Admin Studio" canonicalPath="/admin" />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-6">
        <div className="bg-forest text-ivory p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-oak">
              Passivhaus Micro Homes Admin Operations · {user?.roleName}
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-light">
              Studio &amp; Content Management
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="bg-oak text-forest text-xs px-3 py-1.5 font-medium">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="px-4 py-2 border border-ivory/30 text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Nav */}
        <div className="flex flex-wrap gap-2 border-b border-charcoal/15 pb-3">
          {[
            ['overview', 'Analytics & Audit'],
            ['homes', 'Homes & Specs'],
            ['pricing', 'Pricing & Config Rules'],
            ['enquiries', 'Enquiries & Land Assessments'],
            ['projects', 'Projects, Quotes & Invoices'],
            ['content', 'Portfolio, Blog, Media & i18n'],
            ['settings', 'Business & SEO Settings'],
            ['users', 'Users & Permissions'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as AdminTab)}
              className={`px-3.5 py-2 text-xs uppercase tracking-wider border ${
                tab === id
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-pure border-charcoal/15 text-charcoal hover:border-oak'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ANALYTICS */}
        {tab === 'overview' && analytics && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {Object.entries(analytics.metrics).map(([k, v]) => (
                <div key={k} className="bg-pure border border-charcoal/15 p-5">
                  <div className="text-[10px] uppercase tracking-wider text-oak">
                    {k.replace(/Count$/, '')}
                  </div>
                  <div className="font-heading text-3xl text-forest mt-1">{String(v)}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-pure border border-charcoal/15 p-6 space-y-3">
                <h2 className="font-heading text-xl text-forest">Recent Land Assessments</h2>
                {analytics.recentAssessments.map((a: any) => (
                  <div key={a._id} className="p-3 border border-charcoal/10 text-xs flex justify-between">
                    <div>
                      <strong>{a.referenceNumber}</strong> · {a.fullName} ({a.country})
                    </div>
                    <span className="uppercase text-oak">{a.assessmentStatus}</span>
                  </div>
                ))}
              </div>

              <div className="bg-pure border border-charcoal/15 p-6 space-y-3">
                <h2 className="font-heading text-xl text-forest">Security &amp; Audit Trail</h2>
                {analytics.auditLogs.map((log: any) => (
                  <div key={log._id} className="p-2.5 border-b border-charcoal/10 text-xs flex justify-between">
                    <span>
                      <strong className="text-forest">{log.action}</strong> ({log.resourceType})
                    </span>
                    <span className="text-charcoal/55">{formatDateShort(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HOMES */}
        {tab === 'homes' && homesData && (
          <div className="space-y-8">
            <form onSubmit={createHome} className="bg-pure border border-charcoal/15 p-6 flex flex-wrap gap-3 items-center">
              <Plus className="w-4 h-4 text-oak" />
              <input
                required
                value={newHomeName}
                onChange={(e) => setNewHomeName(e.target.value)}
                placeholder="New Model Name (e.g. Passivhaus Micro Homes Studio 30)"
                className="border border-charcoal/20 px-3 py-2 text-xs flex-1 min-w-[220px]"
              />
              <input
                type="number"
                value={newHomeArea}
                onChange={(e) => setNewHomeArea(Number(e.target.value))}
                className="border border-charcoal/20 px-3 py-2 text-xs w-28"
              />
              <button type="submit" className="px-4 py-2 bg-forest text-ivory text-xs uppercase">
                Add Home Model
              </button>
            </form>

            <div className="bg-pure border border-charcoal/15 p-6 space-y-4">
              <h2 className="font-heading text-xl text-forest">Catalog &amp; Pricing Controls</h2>
              {homesData.homes.map((h: any) => (
                <div
                  key={h._id}
                  className="p-4 border border-charcoal/12 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="font-heading text-base text-forest">{h.name}</div>
                    <div className="text-charcoal/65">
                      {h.floorAreaSqm} m² · {h.bedrooms} Bed · Slug: {h.slug}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      defaultValue={h.pricingByCurrency?.GBP || 0}
                      id={`gbp-${h._id}`}
                      className="border border-charcoal/20 px-2.5 py-1.5 w-28"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number(
                          (document.getElementById(`gbp-${h._id}`) as HTMLInputElement).value
                        );
                        updateHomePrice(h._id, val, !h.isApprovedPricing);
                      }}
                      className={`px-3 py-1.5 border ${
                        h.isApprovedPricing
                          ? 'bg-forest text-ivory border-forest'
                          : 'border-oak text-forest'
                      }`}
                    >
                      {h.isApprovedPricing ? 'Approved Pricing' : 'Illustrative Mode'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number(
                          (document.getElementById(`gbp-${h._id}`) as HTMLInputElement).value
                        );
                        updateHomePrice(h._id, val, h.isApprovedPricing);
                      }}
                      className="px-3 py-1.5 bg-oak text-forest font-medium"
                    >
                      Save GBP
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRICING & OPTIONS */}
        {tab === 'pricing' && pricingData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-pure border border-charcoal/15 p-6 space-y-4">
              <h2 className="font-heading text-xl text-forest">Regional Tax &amp; Logistics Rules</h2>
              {pricingData.rules.map((r: any) => (
                <div key={r._id} className="p-4 border border-charcoal/12 text-xs space-y-2">
                  <div className="flex justify-between font-medium text-forest">
                    <span>
                      {r.countryName} ({r.currency})
                    </span>
                    <span>VAT: {r.vatRatePercent}%</span>
                  </div>
                  <div className="text-charcoal/70">
                    Base Delivery: {r.baseDeliveryFee} · Per km: {r.perKmDeliveryRate} · Mode: {r.mode}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-pure border border-charcoal/15 p-6 space-y-3 max-h-[540px] overflow-y-auto">
              <h2 className="font-heading text-xl text-forest">Configurator Options</h2>
              {pricingData.options.map((o: any) => (
                <div key={o._id} className="p-3 border border-charcoal/10 text-xs flex justify-between">
                  <div>
                    <div className="font-medium text-forest">{o.name}</div>
                    <div className="text-charcoal/60">{o.stepGroup}</div>
                  </div>
                  <div className="font-mono">
                    £{o.priceDelta?.GBP} / €{o.priceDelta?.EUR}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENQUIRIES & ASSESSMENTS */}
        {tab === 'enquiries' && enquiriesData && (
          <div className="space-y-8">
            <div className="bg-pure border border-charcoal/15 p-6 space-y-4">
              <h2 className="font-heading text-xl text-forest">Land &amp; Site Assessments</h2>
              {enquiriesData.assessments.map((a: any) => (
                <div key={a._id} className="p-4 border border-charcoal/12 text-xs space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono text-oak mr-2">{a.referenceNumber}</span>
                      <strong className="text-forest">{a.fullName}</strong> ({a.email}) · {a.siteAddress}, {a.country}
                    </div>
                    <span className="uppercase font-medium text-forest">{a.assessmentStatus}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      defaultValue={a.assessmentStatus}
                      id={`sa-st-${a._id}`}
                      className="border border-charcoal/20 px-2 py-1"
                    >
                      <option value="submitted">submitted</option>
                      <option value="initial_review">initial_review</option>
                      <option value="technical_check">technical_check</option>
                      <option value="report_ready">report_ready</option>
                      <option value="consultation_booked">consultation_booked</option>
                    </select>
                    <input
                      defaultValue={a.reviewerNotes || ''}
                      id={`sa-nt-${a._id}`}
                      placeholder="Reviewer notes..."
                      className="border border-charcoal/20 px-2 py-1 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const s = (document.getElementById(`sa-st-${a._id}`) as HTMLSelectElement).value;
                        const n = (document.getElementById(`sa-nt-${a._id}`) as HTMLInputElement).value;
                        updateAssessment(a._id, s, n);
                      }}
                      className="px-3 py-1 bg-forest text-ivory"
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-pure border border-charcoal/15 p-6 space-y-3">
              <h2 className="font-heading text-xl text-forest">Customer Enquiries &amp; Consultations</h2>
              {enquiriesData.enquiries.map((e: any) => (
                <div key={e._id} className="p-3 border border-charcoal/10 text-xs flex justify-between gap-4">
                  <div>
                    <span className="font-mono text-oak mr-2">{e.referenceNumber}</span>
                    <strong className="uppercase">[{e.type}]</strong> {e.fullName} ({e.email}) — {e.message}
                  </div>
                  <span className="uppercase">{e.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS */}
        {tab === 'projects' && projectsData && (
          <div className="space-y-6 bg-pure border border-charcoal/15 p-6">
            <h2 className="font-heading text-xl text-forest">Client Projects &amp; Progress</h2>
            {projectsData.projects.map((p: any) => (
              <div key={p._id} className="p-4 border border-charcoal/12 text-xs space-y-3">
                <div className="flex flex-wrap justify-between">
                  <div>
                    <span className="font-mono text-oak mr-2">{p.projectRef}</span>
                    <strong className="text-sm text-forest">{p.title}</strong> ({p.userId?.email})
                  </div>
                  <span>{p.progressPercent}% Complete</span>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <select
                    defaultValue={p.status}
                    id={`prj-st-${p._id}`}
                    className="border border-charcoal/20 px-2.5 py-1.5"
                  >
                    {[
                      'Enquiry received',
                      'Consultation',
                      'Site assessment',
                      'Design development',
                      'Approvals',
                      'Manufacturing',
                      'Delivery',
                      'Installation',
                      'Handover',
                    ].map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={p.progressPercent}
                    id={`prj-pct-${p._id}`}
                    className="border border-charcoal/20 px-2.5 py-1.5 w-20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const s = (document.getElementById(`prj-st-${p._id}`) as HTMLSelectElement).value;
                      const pct = Number(
                        (document.getElementById(`prj-pct-${p._id}`) as HTMLInputElement).value
                      );
                      updateProjectStatus(p._id, s, pct);
                    }}
                    className="px-4 py-1.5 bg-forest text-ivory uppercase tracking-wider"
                  >
                    Save Stage
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CONTENT, BLOG, MEDIA, TRANSLATIONS */}
        {tab === 'content' && contentData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={createBlogPost} className="bg-pure border border-charcoal/15 p-6 space-y-4">
              <h2 className="font-heading text-xl text-forest">Publish New Insight Article</h2>
              <input
                required
                value={newBlogTitle}
                onChange={(e) => setNewBlogTitle(e.target.value)}
                placeholder="Article Headline"
                className="w-full border border-charcoal/20 px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                required
                value={newBlogExcerpt}
                onChange={(e) => setNewBlogExcerpt(e.target.value)}
                placeholder="Editorial summary and content..."
                className="w-full border border-charcoal/20 px-3 py-2 text-xs"
              />
              <button type="submit" className="px-4 py-2.5 bg-forest text-ivory text-xs uppercase">
                Publish Insight
              </button>
            </form>

            <form onSubmit={uploadMedia} className="bg-pure border border-charcoal/15 p-6 space-y-4">
              <h2 className="font-heading text-xl text-forest">Upload Image / 3D Asset</h2>
              <input
                type="file"
                required
                accept=".jpg,.jpeg,.png,.webp,.svg,.glb,.gltf,.pdf"
                onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                className="text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-oak text-forest text-xs uppercase font-medium inline-flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload to Media Library</span>
              </button>
            </form>

            <form onSubmit={saveTranslation} className="bg-pure border border-charcoal/15 p-6 space-y-4 lg:col-span-2">
              <h2 className="font-heading text-xl text-forest">Manage Multilingual Overrides (EN / DA / DE)</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select
                  value={transLocale}
                  onChange={(e) => setTransLocale(e.target.value)}
                  className="border border-charcoal/20 px-3 py-2 text-xs"
                >
                  <option value="en">English (en)</option>
                  <option value="da">Danish (da)</option>
                  <option value="de">German (de)</option>
                </select>
                <input
                  value={transKey}
                  onChange={(e) => setTransKey(e.target.value)}
                  placeholder="Translation Key (e.g. hero.eyebrow)"
                  className="border border-charcoal/20 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={transVal}
                  onChange={(e) => setTransVal(e.target.value)}
                  placeholder="Translated Text"
                  className="border border-charcoal/20 px-3 py-2 text-xs"
                />
                <button type="submit" className="bg-forest text-ivory text-xs uppercase px-4 py-2">
                  Save Translation
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SETTINGS */}
        {tab === 'settings' && settingsForm && (
          <form onSubmit={saveSettings} className="bg-pure border border-charcoal/15 p-6 md:p-8 space-y-5">
            <h2 className="font-heading text-2xl text-forest">Business, Contact &amp; SEO Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block uppercase text-charcoal/65 mb-1">Contact Email</label>
                <input
                  value={settingsForm.contactEmail || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  placeholder="Configured studio email"
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block uppercase text-charcoal/65 mb-1">Contact Telephone</label>
                <input
                  value={settingsForm.contactPhone || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                  }
                  placeholder="Configured telephone"
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block uppercase text-charcoal/65 mb-1">Studio Location</label>
                <input
                  value={settingsForm.studioLocation || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, studioLocation: e.target.value })
                  }
                  placeholder="Studio physical address"
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block uppercase text-charcoal/65 mb-1">SEO Site Title</label>
                <input
                  value={settingsForm.seoDefaults?.siteTitle || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      seoDefaults: { ...settingsForm.seoDefaults, siteTitle: e.target.value },
                    })
                  }
                  className="w-full border border-charcoal/20 px-3 py-2.5"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-wider inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </form>
        )}

        {/* USERS & ROLES */}
        {tab === 'users' && usersData && (
          <div className="space-y-6">
            <form onSubmit={createUser} className="bg-pure border border-charcoal/15 p-6 grid grid-cols-1 md:grid-cols-5 gap-3">
              <input
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Full Name"
                className="border border-charcoal/20 px-3 py-2 text-xs"
              />
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="Email"
                className="border border-charcoal/20 px-3 py-2 text-xs"
              />
              <input
                type="password"
                required
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
                placeholder="Password"
                className="border border-charcoal/20 px-3 py-2 text-xs"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                className="border border-charcoal/20 px-3 py-2 text-xs"
              >
                <option>Super Admin</option>
                <option>Sales Manager</option>
                <option>Project Manager</option>
                <option>Content Manager</option>
                <option>Customer</option>
              </select>
              <button type="submit" className="bg-forest text-ivory text-xs uppercase px-4 py-2">
                Create User
              </button>
            </form>

            <div className="bg-pure border border-charcoal/15 p-6 space-y-2">
              {usersData.users.map((u: any) => (
                <div key={u._id} className="p-3 border border-charcoal/10 text-xs flex justify-between">
                  <div>
                    <strong className="text-forest">{u.fullName}</strong> ({u.email})
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-ivory border border-oak text-forest">
                      {u.roleName}
                    </span>
                    <span>{u.isActive ? 'Active' : 'Disabled'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
