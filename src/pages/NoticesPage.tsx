import React, { useState } from 'react';
import { Bell, Calendar, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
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
    <div className="bg-white text-[#343033] overflow-x-clip">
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

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Search & Responsive Wrapping Filter Controls */}
        <div className="bg-[#F4F4F4] p-4 sm:p-5 rounded-sm border border-[#E5E3E4] mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {NOTICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNoticeFilter(cat)}
                className={`px-3.5 py-2 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[40px] border ${
                  noticeFilter === cat
                    ? 'bg-[#651F2D] text-white border-[#651F2D]'
                    : 'bg-white text-[#343033] border-[#E5E3E4] hover:border-[#651F2D] hover:text-[#651F2D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#5C575A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search circulars..."
              value={noticeSearch}
              onChange={(e) => setNoticeSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E5E3E4] rounded-sm text-[#343033] placeholder-[#7A7477] focus:border-[#651F2D] focus:outline-none focus:ring-2 focus:ring-[#651F2D]/20 min-h-[44px]"
            />
          </div>
        </div>

        {/* Notices Feed */}
        {filteredNotices.length === 0 ? (
          <div className="bg-[#F4F4F4] p-10 sm:p-12 text-center rounded-sm border border-[#E5E3E4]">
            <Bell className="w-8 h-8 text-[#651F2D]/70 mx-auto mb-3" />
            <h3 className="text-lg font-display font-bold text-[#651F2D]">
              {notices.length === 0 ? 'No Active Notices' : 'No matching notices found'}
            </h3>
            <p className="text-sm text-[#5C575A] mt-2 max-w-md mx-auto leading-relaxed">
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
                className="mt-5 px-5 py-2.5 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs cursor-pointer transition-colors min-h-[44px]"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E5E3E4] divide-y divide-[#E5E3E4] overflow-hidden">
            {filteredNotices.map((n, idx) => (
              <Reveal key={n.id} delay={idx * 0.03}>
                <article
                  className={`p-5 sm:p-7 transition-colors ${
                    n.isImportant ? 'bg-[#F4F4F4]/80' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2 font-semibold">
                      <span className="text-[#651F2D] uppercase tracking-[0.08em]">
                        {n.category}
                      </span>
                      {n.isImportant && (
                        <>
                          <span aria-hidden="true" className="text-[#CFCBCC]">·</span>
                          <span className="text-[#343033] uppercase tracking-[0.1em]">
                            Priority Circular
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#5C575A] inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#651F2D]" />
                      <span>{n.dateLabel}</span>
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-display font-bold text-[#651F2D] mb-2 leading-snug">
                    {n.title}
                  </h3>
                  <p className="text-[#343033] text-sm leading-[1.75] whitespace-pre-line">
                    {n.content}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
