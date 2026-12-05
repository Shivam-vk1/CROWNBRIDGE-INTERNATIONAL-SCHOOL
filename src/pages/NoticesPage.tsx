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
    <div className="bg-[#F7F6F0]">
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

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Search & Filter Controls */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#DCE6D8] mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {NOTICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNoticeFilter(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[38px] ${
                  noticeFilter === cat
                    ? 'bg-[#10291D] text-white'
                    : 'bg-[#F7F6F0] text-[#252B27]/80 hover:bg-[#DCE6D8]/50 hover:text-[#10291D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#252B27]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search circulars..."
              value={noticeSearch}
              onChange={(e) => setNoticeSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F6F0] border border-[#DCE6D8] rounded-lg text-[#252B27] placeholder-[#6E7872] focus:bg-white focus:border-[#10291D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/45"
            />
          </div>
        </div>

        {/* Notices Feed */}
        {filteredNotices.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#DCE6D8]">
            <div className="w-12 h-12 rounded-xl bg-[#F7F6F0] text-[#1C3B2A] flex items-center justify-center mx-auto mb-4">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-display font-bold text-[#10291D]">
              {notices.length === 0 ? 'No Active Notices' : 'No matching notices found'}
            </h3>
            <p className="text-sm text-[#252B27]/75 mt-2 max-w-md mx-auto leading-relaxed">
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
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs cursor-pointer transition-colors"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotices.map((n, idx) => (
              <Reveal key={n.id} delay={idx * 0.04}>
                <article
                  className={`p-6 sm:p-7 rounded-2xl border transition-colors ${
                    n.isImportant
                      ? 'bg-white border-[#C5A46D] shadow-[0_8px_24px_rgba(16,41,29,0.05)]'
                      : 'bg-white border-[#DCE6D8] hover:border-[#C5A46D]/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="text-[#1C3B2A] uppercase tracking-[0.08em]">
                        {n.category}
                      </span>
                      {n.isImportant && (
                        <>
                          <span aria-hidden="true" className="text-[#DCE6D8]">·</span>
                          <span className="text-[#8E6F3E] uppercase tracking-[0.1em]">
                            Priority Circular
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#252B27]/65 inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" />
                      <span>{n.dateLabel}</span>
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-display font-bold text-[#10291D] mb-2 leading-snug">
                    {n.title}
                  </h3>
                  <p className="text-[#252B27]/85 text-sm leading-[1.75] whitespace-pre-line">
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
