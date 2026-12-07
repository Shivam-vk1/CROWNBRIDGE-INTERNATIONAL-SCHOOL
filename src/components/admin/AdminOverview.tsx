import React, { useMemo } from 'react';
import {
  Bell,
  FileText,
  BookOpen,
  Camera,
  Inbox,
  GraduationCap,
  Plus,
  ArrowUpRight,
  Settings,
  Edit3,
  Clock,
} from 'lucide-react';
import {
  NoticeItem,
  DownloadDocItem,
  LearningResourceItem,
  GalleryItem,
  AdmissionInquiryItem,
  StudentResultItem,
} from '../../data/schoolData';
import {
  StatusLabel,
  extractTimestampMs,
  formatAdminTimestamp,
} from './AdminUi';

export type AdminModuleTab =
  | 'overview'
  | 'notices'
  | 'downloads'
  | 'learningResources'
  | 'gallery'
  | 'admissions'
  | 'settings'
  | 'users';

interface AdminOverviewProps {
  notices: NoticeItem[];
  downloads: DownloadDocItem[];
  learningResources: LearningResourceItem[];
  gallery: GalleryItem[];
  inquiries: AdmissionInquiryItem[];
  studentResults: StudentResultItem[];
  inquiriesLoading: boolean;
  resultsLoading: boolean;
  onNavigate: (tab: AdminModuleTab) => void;
  onQuickAddNotice: () => void;
  onQuickAddDownload: () => void;
  onQuickAddResource: () => void;
  onQuickAddGallery: () => void;
  onEditNotice: (item: NoticeItem) => void;
  onEditDownload: (item: DownloadDocItem) => void;
  onEditResource: (item: LearningResourceItem) => void;
}

export function AdminOverview({
  notices,
  downloads,
  learningResources,
  gallery,
  inquiries,
  studentResults,
  inquiriesLoading,
  resultsLoading,
  onNavigate,
  onQuickAddNotice,
  onQuickAddDownload,
  onQuickAddResource,
  onQuickAddGallery,
  onEditNotice,
  onEditDownload,
  onEditResource,
}: AdminOverviewProps) {
  const urgentNoticesCount = notices.filter((n) => n.isImportant).length;
  const publishedDownloadsCount = downloads.filter((d) => d.isActive !== false).length;
  const draftDownloadsCount = downloads.length - publishedDownloadsCount;
  const publishedResourcesCount = learningResources.filter((r) => r.isActive !== false).length;
  const draftResourcesCount = learningResources.length - publishedResourcesCount;
  const publishedGalleryCount = gallery.filter((g) => g.isActive !== false).length;
  const draftGalleryCount = gallery.length - publishedGalleryCount;

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const enrolledCount = useMemo(
    () => inquiries.filter((i) => i.status === 'enrolled').length,
    [inquiries]
  );

  const primaryKpis = [
    {
      label: 'Total Notices',
      value: notices.length,
      detail:
        urgentNoticesCount > 0
          ? `${urgentNoticesCount} priority · ${notices.length - urgentNoticesCount} standard`
          : 'All live on notice board',
      icon: Bell,
      target: 'notices' as AdminModuleTab,
    },
    {
      label: 'PDF Downloads',
      value: downloads.length,
      detail: `${publishedDownloadsCount} published · ${draftDownloadsCount} draft`,
      icon: FileText,
      target: 'downloads' as AdminModuleTab,
    },
    {
      label: 'Learning Resources',
      value: learningResources.length,
      detail: `${publishedResourcesCount} published · ${draftResourcesCount} draft`,
      icon: BookOpen,
      target: 'learningResources' as AdminModuleTab,
    },
    {
      label: 'Gallery Items',
      value: gallery.length,
      detail: `${publishedGalleryCount} published · ${draftGalleryCount} draft`,
      icon: Camera,
      target: 'gallery' as AdminModuleTab,
    },
  ];

  // Genuine recent activity: strictly include ONLY records carrying real Firestore timestamps
  const recentActivities = useMemo(() => {
    type ActivityRow = {
      id: string;
      type: string;
      title: string;
      meta: string;
      timeLabel: string;
      sortMs: number;
      target: AdminModuleTab;
      tone: 'published' | 'draft' | 'urgent' | 'info' | 'warning';
      statusText: string;
    };

    const items: ActivityRow[] = [];

    inquiries.forEach((inq) => {
      const ms = extractTimestampMs(inq.updatedAt || inq.createdAt);
      if (ms <= 0) return;
      items.push({
        id: `inq-${inq.id}`,
        type: 'Admission Enquiry',
        title: `${inq.studentName} (${inq.applyingForClass})`,
        meta: `Parent: ${inq.parentName} · ${inq.boardingType || 'Day Scholar'}`,
        timeLabel: formatAdminTimestamp(inq.updatedAt || inq.createdAt, ''),
        sortMs: ms,
        target: 'admissions',
        tone:
          inq.status === 'new'
            ? 'warning'
            : inq.status === 'enrolled'
            ? 'published'
            : 'info',
        statusText: inq.status.charAt(0).toUpperCase() + inq.status.slice(1),
      });
    });

    notices.forEach((n) => {
      const raw = n as NoticeItem & { updatedAt?: unknown; createdAt?: unknown };
      const ms = extractTimestampMs(raw.updatedAt || raw.createdAt);
      if (ms <= 0) return;
      items.push({
        id: `not-${n.id}`,
        type: 'Notice Board',
        title: n.title,
        meta: `${n.category} · ${n.dateLabel}`,
        timeLabel: formatAdminTimestamp(raw.updatedAt || raw.createdAt, ''),
        sortMs: ms,
        target: 'notices',
        tone: n.isImportant ? 'urgent' : 'published',
        statusText: n.isImportant ? 'Urgent' : 'Published',
      });
    });

    downloads.forEach((d) => {
      const raw = d as DownloadDocItem & { updatedAt?: unknown; createdAt?: unknown };
      const ms = extractTimestampMs(raw.updatedAt || raw.createdAt);
      if (ms <= 0) return;
      items.push({
        id: `dl-${d.id}`,
        type: 'PDF Document',
        title: d.title,
        meta: `${d.category} · ${d.fileSize}`,
        timeLabel: formatAdminTimestamp(raw.updatedAt || raw.createdAt, ''),
        sortMs: ms,
        target: 'downloads',
        tone: d.isActive !== false ? 'published' : 'draft',
        statusText: d.isActive !== false ? 'Published' : 'Draft',
      });
    });

    learningResources.forEach((r) => {
      const ms = extractTimestampMs(r.updatedAt || r.createdAt);
      if (ms <= 0) return;
      items.push({
        id: `res-${r.id}`,
        type: 'Learning Resource',
        title: r.title,
        meta: `${r.classLevel} · ${r.subject}`,
        timeLabel: formatAdminTimestamp(r.updatedAt || r.createdAt, ''),
        sortMs: ms,
        target: 'learningResources',
        tone: r.isActive !== false ? 'published' : 'draft',
        statusText: r.isActive !== false ? 'Published' : 'Draft',
      });
    });

    gallery.forEach((g) => {
      const ms = extractTimestampMs(g.updatedAt || g.createdAt);
      if (ms <= 0) return;
      items.push({
        id: `gal-${g.id}`,
        type: 'Gallery',
        title: g.title,
        meta: `${g.category} · ${g.type === 'group' ? `${g.imageUrls?.length || 2} slides` : 'Single photo'}`,
        timeLabel: formatAdminTimestamp(g.updatedAt || g.createdAt, ''),
        sortMs: ms,
        target: 'gallery',
        tone: g.isActive !== false ? 'published' : 'draft',
        statusText: g.isActive !== false ? 'Published' : 'Draft',
      });
    });

    return items.sort((a, b) => b.sortMs - a.sortMs).slice(0, 7);
  }, [inquiries, notices, downloads, learningResources, gallery]);

  const recentContentRows = useMemo(() => {
    type ContentRow = {
      id: string;
      module: 'Notice' | 'PDF' | 'Resource';
      title: string;
      subtitle: string;
      published: boolean;
      sortMs: number;
      onEdit: () => void;
    };

    const rows: ContentRow[] = [];

    notices.slice(0, 4).forEach((item) => {
      const raw = item as NoticeItem & { updatedAt?: unknown; createdAt?: unknown };
      rows.push({
        id: `n-${item.id}`,
        module: 'Notice',
        title: item.title,
        subtitle: `${item.category} · ${item.dateLabel}`,
        published: true,
        sortMs: extractTimestampMs(raw.updatedAt || raw.createdAt),
        onEdit: () => onEditNotice(item),
      });
    });

    downloads.slice(0, 4).forEach((item) => {
      const raw = item as DownloadDocItem & { updatedAt?: unknown; createdAt?: unknown };
      rows.push({
        id: `d-${item.id}`,
        module: 'PDF',
        title: item.title,
        subtitle: `${item.category} · ${item.fileSize}`,
        published: item.isActive !== false,
        sortMs: extractTimestampMs(raw.updatedAt || raw.createdAt),
        onEdit: () => onEditDownload(item),
      });
    });

    learningResources.slice(0, 4).forEach((item) => {
      const raw = item as LearningResourceItem & { updatedAt?: unknown; createdAt?: unknown };
      rows.push({
        id: `r-${item.id}`,
        module: 'Resource',
        title: item.title,
        subtitle: `${item.classLevel} · ${item.subject}`,
        published: item.isActive !== false,
        sortMs: extractTimestampMs(raw.updatedAt || raw.createdAt),
        onEdit: () => onEditResource(item),
      });
    });

    return rows.sort((a, b) => b.sortMs - a.sortMs).slice(0, 6);
  }, [notices, downloads, learningResources, onEditNotice, onEditDownload, onEditResource]);

  return (
    <div className="space-y-6">
      {/* Core 4-Metric Content KPI Strip */}
      <section aria-label="Core content metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {primaryKpis.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onNavigate(card.target)}
                className="group text-left bg-white rounded-lg border border-slate-200 hover:border-[#0B1E3B] p-4 sm:p-5 transition-colors duration-150 shadow-[0_1px_2px_rgba(11,30,59,0.03)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600 truncate">
                    {card.label}
                  </span>
                  <div className="w-8 h-8 rounded-md bg-slate-100 text-[#0B1E3B] group-hover:bg-[#0B1E3B] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-[#0B1E3B] tabular-nums leading-none">
                    {card.value}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B1E3B] transition-colors duration-150 shrink-0" />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 truncate">{card.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Secondary Admissions & Quick Actions Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Admissions & Student Records Summary */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 grid grid-cols-1 sm:grid-cols-2 shadow-[0_1px_2px_rgba(11,30,59,0.03)]">
          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Admission Enquiries</span>
              <Inbox className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-[#0B1E3B] tabular-nums">
                {inquiriesLoading ? '—' : inquiries.length}
              </span>
              {!inquiriesLoading && newInquiriesCount > 0 && (
                <span className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                  {newInquiriesCount} new
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {enrolledCount} enrolled admissions
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Student Records</span>
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <div className="mt-2.5">
              <span className="font-display text-2xl font-bold text-[#0B1E3B] tabular-nums">
                {resultsLoading ? '—' : studentResults.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Stored academic evaluations
            </p>
          </button>
        </div>

        {/* Quick Actions Panel */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-[0_1px_2px_rgba(11,30,59,0.03)] flex flex-col justify-between">
          <div className="mb-3">
            <h2 className="font-display font-bold text-sm text-[#0B1E3B]">Quick Actions</h2>
            <p className="text-xs text-slate-500">
              Publish updates or jump directly to school management workflows.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            <button
              type="button"
              onClick={onQuickAddNotice}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">New Notice</span>
            </button>

            <button
              type="button"
              onClick={onQuickAddDownload}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">Add PDF</span>
            </button>

            <button
              type="button"
              onClick={onQuickAddResource}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">Add Resource</span>
            </button>

            <button
              type="button"
              onClick={onQuickAddGallery}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">Add Photo</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">Settings</span>
            </button>
          </div>
        </div>
      </section>

      {/* Genuine Recent Activity (only when real timestamped activity exists) + Content Access */}
      <div
        className={`grid grid-cols-1 ${
          recentActivities.length > 0 ? 'lg:grid-cols-12' : ''
        } gap-6 items-start`}
      >
        {recentActivities.length > 0 && (
          <section className="lg:col-span-7 bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-sm text-[#0B1E3B]">
                  Recent Activity
                </h2>
                <p className="text-xs text-slate-500">
                  Latest timestamped updates recorded in Firestore.
                </p>
              </div>
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.target)}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors duration-150 flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#0B1E3B]">{act.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{act.timeLabel}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {act.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{act.meta}</p>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    <StatusLabel tone={act.tone} label={act.statusText} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Active Content Quick-Edit List */}
        <section
          className={`${
            recentActivities.length > 0 ? 'lg:col-span-5' : 'w-full'
          } bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.03)] overflow-hidden`}
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-sm text-[#0B1E3B]">
                Manage Content Records
              </h2>
              <p className="text-xs text-slate-500">
                Direct edit access to live notices, PDFs, and study resources.
              </p>
            </div>
          </div>

          {recentContentRows.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No content records available yet. Use Quick Actions above to publish your first entry.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentContentRows.map((row) => (
                <div
                  key={row.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#0B1E3B]">{row.module}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          row.published
                            ? 'text-emerald-700 font-medium'
                            : 'text-slate-500 font-medium'
                        }
                      >
                        {row.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {row.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{row.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={row.onEdit}
                    aria-label={`Edit ${row.title}`}
                    className="px-2.5 py-1.5 min-h-[34px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] hover:text-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors duration-150 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
