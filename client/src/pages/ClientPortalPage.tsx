import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Download,
  FileText,
  LogOut,
  MessageSquare,
  Upload,
} from 'lucide-react';
import { apiRequest, getApiBase } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { CurrencyCode } from '../types';
import { formatDateShort, formatMoney } from '../utils/formatters';
import { SeoHead } from '../components/common/SeoHead';

const STAGES = [
  'Enquiry received',
  'Consultation',
  'Site assessment',
  'Design development',
  'Approvals',
  'Manufacturing',
  'Delivery',
  'Installation',
  'Handover',
];

interface PortalData {
  projects: {
    _id: string;
    projectRef: string;
    title: string;
    homeModelName: string;
    homeModelSlug: string;
    siteLocation: string;
    country: string;
    status: string;
    progressPercent: number;
    summary: string;
    projectPhotos: { url: string; caption: string; takenAt: string }[];
  }[];
  milestones: {
    _id: string;
    projectId: string;
    orderIndex: number;
    phase: string;
    title: string;
    startWeek: number;
    durationWeeks: number;
    status: 'completed' | 'in_progress' | 'upcoming';
  }[];
  configurations: {
    _id: string;
    referenceCode: string;
    homeName: string;
    homeSlug: string;
    exteriorFinish: string;
    interiorPackage: string;
    currency: CurrencyCode;
    estimatedBreakdown: { estimatedTotal: number };
    status: string;
    createdAt: string;
  }[];
  quotations: {
    _id: string;
    quotationNumber: string;
    homeModelName: string;
    currency: CurrencyCode;
    totalEstimate: number;
    status: string;
    createdAt: string;
  }[];
  invoices: {
    _id: string;
    invoiceNumber: string;
    milestoneLabel: string;
    currency: CurrencyCode;
    totalAmount: number;
    dueDate: string;
    status: string;
  }[];
  documents: {
    _id: string;
    title: string;
    category: string;
    fileUrl: string;
    versionLabel: string;
    createdAt: string;
  }[];
  siteAssessments: {
    _id: string;
    referenceNumber: string;
    siteAddress: string;
    country: string;
    preferredHomeModel: string;
    assessmentStatus: string;
    reviewerNotes?: string;
    createdAt: string;
  }[];
  consultations: {
    _id: string;
    referenceNumber: string;
    consultationType: string;
    preferredDate: string;
    preferredTimeSlot: string;
    meetingFormat: string;
    status: string;
  }[];
  messages: {
    _id: string;
    senderName: string;
    senderRole: string;
    body: string;
    createdAt: string;
  }[];
  notifications: {
    _id: string;
    title: string;
    body: string;
    isRead: boolean;
    createdAt: string;
  }[];
}

export const ClientPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authChecked, logout } = useAppStore();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    'overview' | 'gantt' | 'configs' | 'finance' | 'docs' | 'messages'
  >('overview');

  const [newMessage, setNewMessage] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [consultDate, setConsultDate] = useState('2026-12-30');
  const [consultSlot, setConsultSlot] = useState('10:00');
  const [consultTopic, setConsultTopic] = useState('');

  const loadPortal = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<PortalData>('/portal/overview');
      setData(res);
    } catch {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      navigate('/login');
      return;
    }
    loadPortal();
  }, [authChecked, user]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await apiRequest('/portal/messages', {
      method: 'POST',
      body: JSON.stringify({
        projectId: data?.projects[0]?._id,
        body: newMessage.trim(),
      }),
    });
    setNewMessage('');
    loadPortal();
  };

  const uploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('file', docFile);
    fd.append('title', docTitle || docFile.name);
    if (data?.projects[0]?._id) fd.append('projectId', data.projects[0]._id);
    await fetch(`${getApiBase()}/portal/documents`, {
      method: 'POST',
      body: fd,
      credentials: 'include',
    });
    setDocTitle('');
    setDocFile(null);
    loadPortal();
  };

  const bookConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/portal/consultations', {
      method: 'POST',
      body: JSON.stringify({
        consultationType: 'architectural',
        preferredDate: consultDate,
        preferredTimeSlot: consultSlot,
        meetingFormat: 'video',
        topicSummary: consultTopic,
      }),
    });
    setConsultTopic('');
    loadPortal();
  };

  const markRead = async (id: string) => {
    await apiRequest(`/portal/notifications/${id}/read`, { method: 'PATCH' });
    loadPortal();
  };

  if (loading || !data) {
    return (
      <div className="pt-32 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-96 bg-pure/60 animate-pulse" />
      </div>
    );
  }

  const activeProject = data.projects[0];
  const projectMilestones = activeProject
    ? data.milestones.filter((m) => m.projectId === activeProject._id)
    : [];

  return (
    <div className="pt-24 pb-24 bg-ivory min-h-screen">
      <SeoHead title="Client Portal" canonicalPath="/portal" />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-8">
        {/* Top Client Banner */}
        <div className="bg-forest text-ivory p-7 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-oak mb-1">
              Passivhaus Micro Homes Client Workspace
            </div>
            <h1 className="font-heading text-3xl font-light">
              Welcome, {user?.fullName}
            </h1>
            <p className="text-xs text-ivory/75 mt-1">
              {activeProject
                ? `Active Project ${activeProject.projectRef} · ${activeProject.homeModelName} · ${activeProject.siteLocation}`
                : 'Manage your configurations, site assessments, quotations, and studio messages.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {user?.roleName !== 'Customer' && (
              <Link
                to="/admin"
                className="px-4 py-2.5 bg-oak text-forest text-xs uppercase tracking-wider font-medium"
              >
                Open Admin Studio
              </Link>
            )}
            <Link
              to="/configurator"
              className="px-4 py-2.5 border border-ivory/30 text-xs uppercase tracking-wider hover:border-oak"
            >
              New Configuration
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="px-4 py-2.5 border border-ivory/30 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-oak"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-charcoal/15 pb-3">
          {[
            ['overview', 'Project Overview'],
            ['gantt', 'Timeline & Gantt'],
            ['configs', `Saved Configs & Quotes (${data.configurations.length})`],
            ['finance', `Invoices & Milestones (${data.invoices.length})`],
            ['docs', `Drawings & Documents (${data.documents.length})`],
            ['messages', `Messages & Consultations (${data.messages.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
                tab === id
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-pure border-charcoal/15 text-charcoal hover:border-oak'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {activeProject ? (
                <div className="bg-pure border border-charcoal/15 p-7 space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs text-oak">{activeProject.projectRef}</span>
                      <h2 className="font-heading text-2xl text-forest">{activeProject.title}</h2>
                    </div>
                    <span className="px-3 py-1 bg-forest text-ivory text-xs uppercase tracking-wider">
                      {activeProject.status} ({activeProject.progressPercent}%)
                    </span>
                  </div>

                  <p className="text-sm text-charcoal/80">{activeProject.summary}</p>

                  {/* 9-Stage Horizontal Step Pipeline */}
                  <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 pt-2">
                    {STAGES.map((st, idx) => {
                      const activeIndex = STAGES.indexOf(activeProject.status);
                      const done = idx < activeIndex;
                      const current = idx === activeIndex;
                      return (
                        <div
                          key={st}
                          className={`p-2.5 border text-[10px] leading-tight ${
                            current
                              ? 'bg-forest text-ivory border-forest font-medium'
                              : done
                                ? 'bg-ivory border-oak text-forest'
                                : 'bg-pure border-charcoal/12 text-charcoal/50'
                          }`}
                        >
                          <div className="font-mono opacity-65 mb-1">0{idx + 1}</div>
                          <div>{st}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Project Photos */}
                  {activeProject.projectPhotos?.length > 0 && (
                    <div className="pt-4 border-t border-charcoal/10">
                      <h3 className="text-xs uppercase tracking-wider text-oak mb-3">
                        Project Imagery &amp; Studies
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {activeProject.projectPhotos.map((ph, i) => (
                          <div key={i} className="border border-charcoal/12">
                            <img src={ph.url} alt={ph.caption} className="w-full aspect-[16/10] object-cover" />
                            <div className="p-2.5 text-xs text-charcoal/75">{ph.caption}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-pure border border-charcoal/15 p-8 space-y-3">
                  <h2 className="font-heading text-2xl text-forest">No Active Build Project Yet</h2>
                  <p className="text-sm text-charcoal/75">
                    Start by configuring a home or submitting your plot via Check My Site. Your project tracker appears automatically once commissioned.
                  </p>
                </div>
              )}

              {/* Site Assessments */}
              <div className="bg-pure border border-charcoal/15 p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-xl text-forest">Site Assessment Status</h3>
                  <Link to="/check-my-site" className="text-xs text-oak underline">
                    Submit New Site
                  </Link>
                </div>
                {data.siteAssessments.length === 0 ? (
                  <p className="text-xs text-charcoal/65">No site assessments submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.siteAssessments.map((sa) => (
                      <div
                        key={sa._id}
                        className="p-4 border border-charcoal/12 bg-ivory/40 flex flex-wrap justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-mono text-oak">{sa.referenceNumber}</div>
                          <div className="font-medium text-forest text-sm">
                            {sa.siteAddress}, {sa.country}
                          </div>
                          <div className="text-charcoal/70 mt-1">
                            Model: {sa.preferredHomeModel}
                          </div>
                          {sa.reviewerNotes && (
                            <div className="mt-2 text-forest bg-pure px-2.5 py-1.5 border border-charcoal/10">
                              Studio Note: {sa.reviewerNotes}
                            </div>
                          )}
                        </div>
                        <span className="self-start px-3 py-1 bg-forest text-ivory uppercase tracking-wider text-[10px]">
                          {sa.assessmentStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Notifications Rail */}
            <div className="lg:col-span-4 bg-pure border border-charcoal/15 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-oak font-medium">
                <Bell className="w-4 h-4" />
                <span>Notifications</span>
              </div>
              {data.notifications.length === 0 ? (
                <p className="text-xs text-charcoal/60">No notifications.</p>
              ) : (
                <div className="space-y-3">
                  {data.notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`p-3.5 border text-xs ${
                        n.isRead ? 'border-charcoal/10 opacity-70' : 'border-oak bg-ivory/60'
                      }`}
                    >
                      <div className="font-medium text-forest">{n.title}</div>
                      <p className="text-charcoal/75 mt-1">{n.body}</p>
                      <div className="flex justify-between items-center mt-2 text-[10px] text-charcoal/55">
                        <span>{formatDateShort(n.createdAt)}</span>
                        {!n.isRead && (
                          <button
                            type="button"
                            onClick={() => markRead(n._id)}
                            className="underline text-forest"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GANTT TIMELINE */}
        {tab === 'gantt' && (
          <div className="bg-pure border border-charcoal/15 p-7 space-y-6">
            <div>
              <h2 className="font-heading text-2xl text-forest">
                Illustrative Construction Gantt Schedule
              </h2>
              <p className="text-xs text-charcoal/65 mt-1">
                Schedule spans update dynamically as studio milestones progress. Specific delivery windows remain indicative until Stage 04 sign-off.
              </p>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-[760px] space-y-3">
                <div className="grid grid-cols-12 text-[10px] uppercase tracking-wider text-charcoal/60 pb-2 border-b border-charcoal/12">
                  <div className="col-span-4">Milestone Phase</div>
                  <div className="col-span-8 grid grid-cols-20 text-center">
                    <span>Indicative Sequence Timeline (Weeks 1–20)</span>
                  </div>
                </div>
                {projectMilestones.map((m) => {
                  const leftPct = Math.min(92, ((m.startWeek - 1) / 21) * 100);
                  const widthPct = Math.max(5, (m.durationWeeks / 21) * 100);
                  return (
                    <div key={m._id} className="grid grid-cols-12 items-center gap-4 py-2 border-b border-charcoal/8">
                      <div className="col-span-4 text-xs">
                        <span className="font-mono text-oak mr-2">0{m.orderIndex}</span>
                        <span className="font-medium text-forest">{m.title}</span>
                      </div>
                      <div className="col-span-8 h-7 bg-ivory relative border border-charcoal/10">
                        <div
                          className={`absolute top-1 bottom-1 flex items-center px-2 text-[10px] uppercase tracking-wider ${
                            m.status === 'completed'
                              ? 'bg-forest text-ivory'
                              : m.status === 'in_progress'
                                ? 'bg-oak text-forest font-medium'
                                : 'bg-charcoal/20 text-charcoal'
                          }`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        >
                          {m.status.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CONFIGS & QUOTATIONS */}
        {tab === 'configs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-pure border border-charcoal/15 p-7 space-y-4">
              <h2 className="font-heading text-2xl text-forest">Saved 3D Configurations</h2>
              {data.configurations.map((c) => (
                <div key={c._id} className="p-4 border border-charcoal/12 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-mono text-oak">{c.referenceCode}</div>
                    <div className="font-medium text-forest text-sm">{c.homeName}</div>
                    <div className="text-charcoal/65 mt-0.5">
                      {c.exteriorFinish} · {c.interiorPackage}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-forest text-sm">
                      {formatMoney(c.estimatedBreakdown?.estimatedTotal, c.currency)}
                    </div>
                    <Link to={`/configurator?model=${c.homeSlug}`} className="underline text-oak">
                      Reopen 3D
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-pure border border-charcoal/15 p-7 space-y-4">
              <h2 className="font-heading text-2xl text-forest">Quotations</h2>
              {data.quotations.map((q) => (
                <div key={q._id} className="p-4 border border-charcoal/12 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-mono text-oak">{q.quotationNumber}</div>
                    <div className="font-medium text-forest text-sm">{q.homeModelName}</div>
                    <div className="text-charcoal/65 capitalize">{q.status}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-sm text-forest">
                      {formatMoney(q.totalEstimate, q.currency)}
                    </span>
                    <a
                      href={`${getApiBase()}/portal/quotations/${q._id}/pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 border border-charcoal/15 hover:bg-forest hover:text-ivory"
                      title="Download Quotation PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INVOICES */}
        {tab === 'finance' && (
          <div className="bg-pure border border-charcoal/15 p-7 space-y-5">
            <h2 className="font-heading text-2xl text-forest">
              Payment Milestones &amp; Invoices
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-charcoal/15 text-xs uppercase text-charcoal/60">
                    <th className="py-3">Invoice #</th>
                    <th className="py-3">Milestone</th>
                    <th className="py-3">Due Date</th>
                    <th className="py-3">Amount</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/10">
                  {data.invoices.map((inv) => (
                    <tr key={inv._id}>
                      <td className="py-3 font-mono text-xs text-oak">{inv.invoiceNumber}</td>
                      <td className="py-3">{inv.milestoneLabel}</td>
                      <td className="py-3 text-xs">{formatDateShort(inv.dueDate)}</td>
                      <td className="py-3 font-medium">
                        {formatMoney(inv.totalAmount, inv.currency)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                            inv.status === 'paid'
                              ? 'bg-forest text-ivory'
                              : 'bg-ivory border border-oak text-forest'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DOCUMENTS */}
        {tab === 'docs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-pure border border-charcoal/15 p-7 space-y-4">
              <h2 className="font-heading text-2xl text-forest">
                Architectural Drawings &amp; Documents
              </h2>
              {data.documents.map((doc) => (
                <div
                  key={doc._id}
                  className="p-4 border border-charcoal/12 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-oak" />
                    <div>
                      <div className="text-sm font-medium text-forest">{doc.title}</div>
                      <div className="text-xs text-charcoal/60">
                        {doc.category.replace(/_/g, ' ')} · {doc.versionLabel}
                      </div>
                    </div>
                  </div>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 border border-forest text-xs uppercase tracking-wider hover:bg-forest hover:text-ivory"
                  >
                    Open
                  </a>
                </div>
              ))}
            </div>

            <form
              onSubmit={uploadDoc}
              className="lg:col-span-4 bg-pure border border-charcoal/15 p-7 space-y-4 h-fit"
            >
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-oak font-medium">
                <Upload className="w-4 h-4" />
                <span>Upload Private Document</span>
              </div>
              <input
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Document Title (e.g. Survey PDF)"
                className="w-full border border-charcoal/20 px-3 py-2.5 text-xs"
              />
              <input
                type="file"
                required
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs"
              />
              <button
                type="submit"
                className="w-full py-3 bg-forest text-ivory text-xs uppercase tracking-wider"
              >
                Upload to Vault
              </button>
            </form>
          </div>
        )}

        {/* MESSAGES & CONSULTATIONS */}
        {tab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-pure border border-charcoal/15 p-7 space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-oak font-medium">
                <MessageSquare className="w-4 h-4" />
                <span>Studio Direct Messages</span>
              </div>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {data.messages.map((m) => (
                  <div
                    key={m._id}
                    className={`p-4 border text-xs ${
                      m.senderRole === 'Customer'
                        ? 'bg-ivory/60 border-charcoal/15 ml-6'
                        : 'bg-forest text-ivory border-forest mr-6'
                    }`}
                  >
                    <div className="flex justify-between opacity-75 mb-1">
                      <strong>{m.senderName}</strong>
                      <span>{formatDateShort(m.createdAt)}</span>
                    </div>
                    <p className="leading-relaxed">{m.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendMessage} className="flex gap-2">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write a message to your Passivhaus Micro Homes project team..."
                  className="flex-1 border border-charcoal/20 px-4 py-3 text-sm"
                />
                <button
                  type="submit"
                  className="px-6 bg-forest text-ivory text-xs uppercase tracking-wider"
                >
                  Send
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 bg-pure border border-charcoal/15 p-7 space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-oak font-medium">
                <Calendar className="w-4 h-4" />
                <span>Consultation Bookings</span>
              </div>
              <div className="space-y-2.5">
                {data.consultations.map((c) => (
                  <div key={c._id} className="p-3 border border-charcoal/12 text-xs flex justify-between">
                    <div>
                      <div className="font-medium text-forest">
                        {c.preferredDate} at {c.preferredTimeSlot}
                      </div>
                      <div className="text-charcoal/65 capitalize">
                        {c.meetingFormat} · {c.referenceNumber}
                      </div>
                    </div>
                    <span className="uppercase text-[10px] text-oak font-medium">{c.status}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={bookConsult} className="space-y-3 pt-4 border-t border-charcoal/12">
                <div className="text-xs font-medium text-forest">Schedule New Session</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={consultDate}
                    onChange={(e) => setConsultDate(e.target.value)}
                    className="border border-charcoal/20 px-3 py-2 text-xs"
                  />
                  <select
                    value={consultSlot}
                    onChange={(e) => setConsultSlot(e.target.value)}
                    className="border border-charcoal/20 px-3 py-2 text-xs"
                  >
                    <option>09:30</option>
                    <option>10:00</option>
                    <option>14:00</option>
                    <option>16:00</option>
                  </select>
                </div>
                <input
                  value={consultTopic}
                  onChange={(e) => setConsultTopic(e.target.value)}
                  placeholder="Agenda / Topic"
                  className="w-full border border-charcoal/20 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-oak text-forest text-xs uppercase tracking-wider font-medium"
                >
                  Book Consultation
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
