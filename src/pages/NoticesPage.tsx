import React, { useState } from 'react';
import { Bell, Calendar } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { NoticeItem } from '../data/schoolData';

interface NoticesPageProps {
  notices: NoticeItem[];
}

const NOTICE_CATEGORIES: Array<'All' | NoticeItem['category']> = [
  'All',
  'Admissions',
  'Academic',
  'Examinations',
  'Events',
  'General',
];

export default function NoticesPage({ notices }: NoticesPageProps) {
  const [noticeFilter, setNoticeFilter] = useState<'All' | NoticeItem['category']>('All');
  const [noticeSearch, setNoticeSearch] = useState('');

  const filteredNotices = notices.filter((n) => {
    const matchesCat = noticeFilter === 'All' || n.category === noticeFilter;
    const matchesSearch =
      noticeSearch.trim() === '' ||
      n.title.toLowerCase().includes(noticeSearch.toLowerCase()) ||
      n.content.toLowerCase().includes(noticeSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const priorityCount = notices.filter((n) => n.isImportant).length;

  return (
    <div>
      <PageHeader
        breadcrumb="Official Notice Board"
        eyebrow="Real-Time Announcements"
        title="Official Notice Board"
        description="Important circulars, academic notifications, and event schedules published directly by the school administration."
        highlights={[
          {
            label: 'Active Circulars',
            value: `${notices.length} ${notices.length === 1 ? 'Notice' : 'Notices'}`,
          },
          {
            label: 'Priority Alerts',
            value: priorityCount > 0 ? `${priorityCount} Highlighted` : 'Up to Date',
          },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Search & Filter Tabs */}
        <div className="bg-white p-4 rounded-2xl border border-[#E6ECE2] mb-7 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {NOTICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNoticeFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  noticeFilter === cat
                    ? 'bg-[#111A14] text-white'
                    : 'bg-[#F3F4F2] text-[#4B5550] hover:bg-[#E7ECE4]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="w-full md:w-64">
            <input
              type="text"
              placeholder="Search notices..."
              value={noticeSearch}
              onChange={(e) => setNoticeSearch(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] placeholder-[#7B867F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
            />
          </div>
        </div>

        {/* Notices List */}
        {filteredNotices.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#E6ECE2]">
            <Bell className="w-10 h-10 text-[#9DA9A1] mx-auto mb-3" />
            <h3 className="text-lg font-display font-bold text-[#111A14]">
              {notices.length === 0 ? 'No Active Notices' : 'No matching notices found'}
            </h3>
            <p className="text-xs text-[#647069] mt-1 max-w-md mx-auto">
              {notices.length === 0
                ? 'There are currently no active announcements published on the notice board. When the school administration publishes circulars, they will appear here in real time.'
                : 'There are no notices matching your current filter. Try selecting "All" or clearing your search query.'}
            </p>
            {notices.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNoticeFilter('All');
                  setNoticeSearch('');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-[#111A14] text-white font-semibold text-xs cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotices.map((n) => (
              <div
                key={n.id}
                className={`p-6 rounded-2xl border transition-colors ${
                  n.isImportant
                    ? 'bg-[#F1F7E9] border-[#B7DC8B]'
                    : 'bg-white border-[#E6ECE2] hover:border-[#C5E0A5]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#4A992D]">
                    <span>{n.category}</span>
                    {n.isImportant && (
                      <>
                        <span className="text-[#8E9B92]">·</span>
                        <span className="text-[#111A14] uppercase tracking-wider text-[11px]">Priority</span>
                      </>
                    )}
                  </div>
                  <span className="text-xs font-medium text-[#647069] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {n.dateLabel}
                  </span>
                </div>

                <h3 className="text-lg font-display font-bold text-[#111A14] mb-1.5">
                  {n.title}
                </h3>
                <p className="text-[#4B5550] text-sm leading-relaxed whitespace-pre-line">
                  {n.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
