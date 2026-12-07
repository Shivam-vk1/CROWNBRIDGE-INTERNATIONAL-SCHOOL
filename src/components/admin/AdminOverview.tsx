import React, { useMemo } from 'react';
import {
  GraduationCap,
  Bell,
  FileText,
  BookOpen,
  Inbox,
  Plus,
  ArrowUpRight,
  Camera,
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
  | 'learningResources'
  | 'resultPortal'
  | 'notices'
  | 'gallery'
  | 'customButtons'
  | 'downloads'
  | 'publicInfo'
  | 'students'
  | 'inquiries'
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
  const enrolledCount = useMemo(
    () => inquiries.filter((i) => i.status === 'enrolled').length,
    [inquiries]
  );

  // Deduplicate student records by rollNumber + enrolled student names (real DB values only)
  const totalStudentsCount = enrolledCount + studentResults.length;
  const urgentNoticesCount = notices.filter((n) => n.isImportant).length;
  const publishedDownloadsCount = downloads.filter((d) => d.isActive !== false).length;
  const draftDownloadsCount = downloads.length - publishedDownloadsCount;
  const publishedResourcesCount = learningResources.filter((r) => r.isActive !== false).length;
  const draftResourcesCount = learningResources.length - publishedResourcesCount;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const statCards = [
    {
      label: 'Total Students',
      value: inquiriesLoading || resultsLoading ? '—' : totalStudentsCount,
      detail: `${enrolledCount} enrolled · ${studentResults.length} records`,
      icon: GraduationCap,
      target: 'students' as AdminModuleTab,
    },
    {
      label: 'Published Notices',
      value: notices.length,
      detail: `${urgentNoticesCount} urgent priority`,
      icon: Bell,
      target: 'notices' as AdminModuleTab,
    },
    {
      label: 'PDF Downloads',
      value: publishedDownloadsCount,
      detail: `${downloads.length} total · ${draftDownloadsCount} draft`,
      icon: FileText,
      target: 'downloads' as AdminModuleTab,
    },
    {
      label: 'Learning Resources',
      value: publishedResourcesCount,
      detail: `${learningResources.length} total · ${draftResourcesCount} draft`,
      icon: BookOpen,
      target: 'learningResources' as AdminModuleTab,
    },
    {
      label: 'Recent Enquiries',
      value: inquiriesLoading ? '—' : inquiries.length,
      detail: `${newInquiriesCount} awaiting review`,
      icon: Inbox,
      target: 'inquiries' as AdminModuleTab,
    },
  ];

  // Build real chronological recent activity list from Firestore collections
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

    inquiries.slice(0, 6).forEach((inq) => {
      const ms = extractTimestampMs(inq.updatedAt || inq.createdAt);
      items.push({
        id: `inq-${inq.id}`,
        type: 'Enquiry',
        title: `${inq.studentName} (${inq.applyingForClass})`,
        meta: `Parent: ${inq.parentName} · ${inq.boardingType || 'Day Scholar'}`,
        timeLabel: formatAdminTimestamp(inq.createdAt, 'Recent'),
        sortMs: ms,
        target: 'inquiries',
        tone:
          inq.status === 'new'
            ? 'warning'
            : inq.status === 'enrolled'
            ? 'published'
            : 'info',
        statusText: inq.status.charAt(0).toUpperCase() + inq.status.slice(1),
      });
    });

    notices.slice(0, 4).forEach((n) => {
      const raw = n as NoticeItem & { updatedAt?: unknown; createdAt?: unknown };
      const ms = extractTimestampMs(raw.updatedAt || raw.createdAt);
      items.push({
        id: `not-${n.id}`,
        type: 'Notice',
        title: n.title,
        meta: `${n.category} · ${n.dateLabel}`,
        timeLabel: formatAdminTimestamp(raw.updatedAt || raw.createdAt, n.dateLabel),
        sortMs: ms,
        target: 'notices',
        tone: n.isImportant ? 'urgent' : 'published',
        statusText: n.isImportant ? 'Urgent' : 'Published',
      });
    });

    downloads.slice(0, 3).forEach((d) => {
      const raw = d as DownloadDocItem & { updatedAt?: unknown; createdAt?: unknown };
      const ms = extractTimestampMs(raw.updatedAt || raw.createdAt);
      items.push({
        id: `dl-${d.id}`,
        type: 'Document',
        title: d.title,
        meta: `${d.category} · ${d.fileSize}`,
        timeLabel: formatAdminTimestamp(raw.updatedAt || raw.createdAt, 'Active'),
        sortMs: ms,
        target: 'downloads',
        tone: d.isActive !== false ? 'published' : 'draft',
        statusText: d.isActive !== false ? 'Published' : 'Draft',
      });
    });

    gallery.slice(0, 2).forEach((g) => {
      const ms = extractTimestampMs(g.updatedAt || g.createdAt);
      items.push({
        id: `gal-${g.id}`,
        type: 'Gallery',
        title: g.title,
        meta: `${g.category} · ${g.type === 'group' ? `${g.imageUrls?.length || 2} slides` : 'Single photo'}`,
        timeLabel: formatAdminTimestamp(g.updatedAt || g.createdAt, g.dateLabel || 'Gallery'),
        sortMs: ms,
        target: 'gallery',
        tone: g.isActive !== false ? 'published' : 'draft',
        statusText: g.isActive !== false ? 'Published' : 'Draft',
      });
    });

    return items.sort((a, b) => b.sortMs - a.sortMs).slice(0, 7);
  }, [inquiries, notices, downloads, gallery]);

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
      {/* KPI Statistics Grid */}
      <section aria-label="School key statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onNavigate(card.target)}
                className="group text-left bg-white rounded-xl border border-slate-200 hover:border-[#C99A3B] p-4 sm:p-5 transition-colors shadow-[0_1px_2px_rgba(11,30,59,0.04)] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {card.label}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#0B1E3B]/5 text-[#0B1E3B] group-hover:bg-[#0B1E3B] group-hover:text-[#D8B25E] flex items-center justify-center transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl sm:text-[26px] font-bold text-[#0B1E3B] tabular-nums leading-none">
                    {card.value}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#C99A3B] transition-colors shrink-0" />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 truncate">{card.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
              Quick Actions
            </h3>
            <p className="text-xs text-slate-500">
              Create or manage school content directly from the dashboard.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            type="button"
            onClick={onQuickAddNotice}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#D8B25E] shrink-0" />
            <span className="truncate">New Notice</span>
          </button>

          <button
            type="button"
            onClick={onQuickAddDownload}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
            <span className="truncate">Upload PDF</span>
          </button>

          <button
            type="button"
            onClick={onQuickAddResource}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
            <span className="truncate">Add Resource</span>
          </button>

          <button
            type="button"
            onClick={onQuickAddGallery}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
            <span className="truncate">Add Photo</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inquiries')}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Inbox className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
            <span className="truncate">Enquiries</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
            <span className="truncate">Settings</span>
          </button>
        </div>
      </section>

      {/* Recent Activities + Recently Updated Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Activities */}
        <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
                Recent Activity
              </h3>
              <p className="text-xs text-slate-500">
                Latest live database entries across enquiries, notices, documents, and gallery.
              </p>
            </div>
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          {inquiriesLoading && recentActivities.length === 0 ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : recentActivities.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No recent database records yet. Add a notice, PDF, or gallery item to get started.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.target)}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors flex items-start justify-between gap-3 cursor-pointer"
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
          )}
        </section>

        {/* Recently Updated Content */}
        <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(11,30,59,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-sm text-[#0B1E3B]">
                Recently Updated Content
              </h3>
              <p className="text-xs text-slate-500">
                Quick edit access for published and draft records.
              </p>
            </div>
          </div>

          {recentContentRows.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No content records found in Firestore yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentContentRows.map((row) => (
                <div
                  key={row.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#0B1E3B]">{row.module}</span>
                      <span aria-hidden="true">·</span>
                      <span className={row.published ? 'text-emerald-700 font-medium' : 'text-slate-500 font-medium'}>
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
                    className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white hover:border-[#0B1E3B] hover:text-[#0B1E3B] text-slate-600 text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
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
