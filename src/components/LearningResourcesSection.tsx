import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  MessageCircle,
  Phone,
  Search,
} from 'lucide-react';
import { LearningResourceItem } from '../data/schoolData';
import PageHeader from './PageHeader';
import Reveal from './Reveal';
import {
  formatTelHref,
  isExternalHttpUrl,
  resolveSafeUrl,
} from '../utils/urlHelpers';

interface LearningResourcesSectionProps {
  resources: LearningResourceItem[];
  schoolPhone?: string;
  onNavigateToAdmissions?: () => void;
}

const CLASS_OPTIONS = [
  'All Classes',
  'Pre-Primary',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];

const SUBJECT_OPTIONS = [
  'All Subjects',
  'Mathematics',
  'Science',
  'English',
  'Hindi',
  'Social Science',
  'EVS',
  'Sanskrit',
  'AI & STEM',
  'General',
];

const CATEGORY_OPTIONS: Array<'All' | LearningResourceItem['category']> = [
  'All',
  'NCERT Textbooks',
  'Worksheets & Practice',
  'CBSE Syllabus',
  'Sample Papers',
  'Digital Interactive',
];

export default function LearningResourcesSection({
  resources,
  schoolPhone = '+91 94360 27109',
  onNavigateToAdmissions,
}: LearningResourcesSectionProps) {
  const [selectedClass, setSelectedClass] = useState<string>('All Classes');
  const [selectedSubject, setSelectedSubject] = useState<string>('All Subjects');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | LearningResourceItem['category']
  >('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNcrtGuide, setShowNcrtGuide] = useState<boolean>(false);

  const filteredList = useMemo(() => {
    return resources.filter((item) => {
      if (item.isActive === false) return false;

      if (selectedClass !== 'All Classes') {
        if (item.classLevel !== selectedClass && item.classLevel !== 'All Classes') {
          return false;
        }
      }

      if (selectedSubject !== 'All Subjects') {
        if (item.subject !== selectedSubject && item.subject !== 'General') {
          return false;
        }
      }

      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }

      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = item.title.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        const matchSubject = item.subject.toLowerCase().includes(query);
        const matchClass = item.classLevel.toLowerCase().includes(query);
        const matchSource = item.officialSource?.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchSubject && !matchClass && !matchSource) {
          return false;
        }
      }

      return true;
    });
  }, [resources, selectedClass, selectedSubject, selectedCategory, searchQuery]);

  const handleCopyLink = (item: LearningResourceItem) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(item.resourceUrl);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const rawPhoneDigits = schoolPhone.replace(/[^0-9]/g, '');
  const cleanPhone =
    rawPhoneDigits.length === 10
      ? `91${rawPhoneDigits}`
      : rawPhoneDigits || '919436027109';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    'Hello Crownbridge Academic Office, please share the verified textbook & syllabus list for my child.'
  )}`;

  return (
    <div className="bg-white min-h-screen text-[#343033] font-sans overflow-x-clip">
      <PageHeader
        breadcrumb="NCERT Learning Resources"
        eyebrow="Student & Parent Academic Resource Centre"
        title="CBSE Learning Resources & Digital Textbooks"
        description="Access verified official textbooks, curriculum guides, practice worksheets, and digital interactive modules for Classes Pre-Primary through Class 10, aligned with CBSE & NCF 2023 standards."
        highlights={[
          { label: 'Grade Coverage', value: 'Pre-Primary to Class 10' },
          { label: 'Curriculum Standard', value: 'CBSE & NCF 2023' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://ncert.nic.in/textbook.php"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold px-5 py-2.5 rounded-sm text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Official NCERT Textbooks Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setShowNcrtGuide(!showNcrtGuide)}
              className="bg-transparent hover:bg-white/10 text-white font-semibold px-5 py-2.5 rounded-sm border border-white/40 text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4 text-white" />
              <span>
                {showNcrtGuide ? 'Hide Portal Guide' : 'How to Access NCERT Chapters'}
              </span>
            </button>
          </div>
        }
      />

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Collapsible NCERT Step Guide */}
        {showNcrtGuide && (
          <div className="bg-[#F4F4F4] border border-[#651F2D] rounded-sm p-6 sm:p-7 text-[#343033]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5 font-display font-bold text-base text-[#651F2D]">
                <CheckCircle2 className="w-5 h-5 text-[#651F2D] shrink-0" />
                <span>How to Open or Download Any Book / Chapter on Official NCERT</span>
              </div>
              <button
                type="button"
                onClick={() => setShowNcrtGuide(false)}
                className="text-xs text-[#5C575A] hover:text-[#651F2D] font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-[#343033] ml-1 leading-relaxed">
              <li>
                Click on <strong>Official NCERT Textbooks Portal</strong> (opens{' '}
                <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded-sm border border-[#E5E3E4]">
                  ncert.nic.in/textbook.php
                </code>{' '}
                in a new tab).
              </li>
              <li>
                In the three dropdown fields on the page, select <strong>Class</strong> (e.g.
                Class VI), <strong>Subject</strong> (e.g. Mathematics), and{' '}
                <strong>Book Title</strong> (e.g. Ganita Prakash).
              </li>
              <li>
                Click <strong>Go</strong> to open individual chapter PDF links or the{' '}
                <em>&ldquo;Download Complete Book&rdquo;</em> zip package.
              </li>
              <li>
                All NCERT materials are official and free of cost as mandated by the Ministry of
                Education.
              </li>
            </ol>
          </div>
        )}

        {/* Official Education Gateways */}
        <Reveal>
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-display font-bold text-[#651F2D]">
                Trusted National Education Gateways
              </h2>
              <span className="text-xs text-[#651F2D] font-semibold uppercase tracking-[0.1em]">
                Official Portals
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {[
                {
                  title: 'NCERT E-Books',
                  sub: 'Classes 1–12',
                  url: 'https://ncert.nic.in/textbook.php',
                },
                {
                  title: 'DIKSHA Portal',
                  sub: 'QR Lessons',
                  url: 'https://diksha.gov.in/',
                },
                {
                  title: 'CBSE Academic',
                  sub: 'Curriculum',
                  url: 'https://cbseacademic.nic.in/',
                },
                {
                  title: 'ePathshala',
                  sub: 'Flipbooks',
                  url: 'https://epathshala.nic.in/',
                },
                {
                  title: 'NCERT Exemplar',
                  sub: 'Maths & Science',
                  url: 'https://ncert.nic.in/exemplar-problems.php',
                },
                {
                  title: 'CBSE Circulars',
                  sub: 'Official Notices',
                  url: 'https://cbseacademic.nic.in/circulars.html',
                },
              ].map((p) => (
                <a
                  key={p.title}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#F4F4F4] hover:border-[#651F2D] hover:bg-white rounded-sm p-4 border border-[#E5E3E4] text-left transition-colors group flex flex-col justify-between"
                >
                  <div>
                    <span className="block text-[11px] font-semibold text-[#651F2D] mb-1">
                      {p.sub}
                    </span>
                    <div className="font-display font-bold text-xs sm:text-sm text-[#343033]">
                      {p.title}
                    </div>
                  </div>
                  <div className="mt-3.5 pt-2.5 border-t border-[#E5E3E4] flex items-center justify-between text-[11px] font-semibold text-[#5C575A] group-hover:text-[#651F2D]">
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3 text-[#651F2D]" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Filters & Search Control Bar — Wrapping Tabs with Zero Clipping */}
        <section className="bg-[#F4F4F4] rounded-sm p-5 sm:p-6 border border-[#E5E3E4] space-y-5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5C575A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by book name, subject, class, or topic..."
                className="w-full pl-10 pr-16 py-2.5 rounded-sm border border-[#E5E3E4] bg-white text-sm text-[#343033] placeholder-[#7A7477] focus:border-[#651F2D] focus:outline-none focus:ring-2 focus:ring-[#651F2D]/20 min-h-[44px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#5C575A] hover:text-[#651F2D] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="lr-subject-select"
                className="text-xs font-semibold text-[#343033] shrink-0"
              >
                Subject:
              </label>
              <select
                id="lr-subject-select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="flex-1 md:flex-none px-3.5 py-2.5 rounded-sm border border-[#E5E3E4] bg-white text-sm font-medium text-[#343033] focus:border-[#651F2D] focus:outline-none focus:ring-2 focus:ring-[#651F2D]/20 min-h-[44px]"
              >
                {SUBJECT_OPTIONS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Class Level Selector — Wrapping Flex */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-[#651F2D] uppercase tracking-[0.12em] block">
              Filter By Class
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {CLASS_OPTIONS.map((cls) => {
                const isSelected = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClass(cls)}
                    className={`px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[38px] border ${
                      isSelected
                        ? 'bg-[#651F2D] text-white border-[#651F2D]'
                        : 'bg-white border-[#E5E3E4] hover:border-[#651F2D] text-[#343033]'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Tabs — Wrapping Flex */}
          <div className="space-y-2 border-t border-[#E5E3E4] pt-4">
            <span className="text-[11px] font-semibold text-[#651F2D] uppercase tracking-[0.12em] block">
              Resource Type
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_OPTIONS.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[38px] border ${
                      isSelected
                        ? 'bg-[#651F2D] text-white border-[#651F2D]'
                        : 'bg-white border-[#E5E3E4] text-[#343033] hover:border-[#651F2D] hover:text-[#651F2D]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Results Count & Active Filters Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C575A] px-1">
          <div>
            Showing <strong className="text-[#651F2D]">{filteredList.length}</strong> resources
            {selectedClass !== 'All Classes' && (
              <span>
                {' '}
                · Class: <strong className="text-[#343033]">{selectedClass}</strong>
              </span>
            )}
            {selectedSubject !== 'All Subjects' && (
              <span>
                {' '}
                · Subject: <strong className="text-[#343033]">{selectedSubject}</strong>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span>
                {' '}
                · Category: <strong className="text-[#343033]">{selectedCategory}</strong>
              </span>
            )}
          </div>

          {(selectedClass !== 'All Classes' ||
            selectedSubject !== 'All Subjects' ||
            selectedCategory !== 'All' ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedClass('All Classes');
                setSelectedSubject('All Subjects');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-[#651F2D] hover:text-[#4E1622] font-semibold underline underline-offset-4 cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {/* Resources Grid */}
        {filteredList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredList.map((item) => {
              const safeUrl = resolveSafeUrl(item.resourceUrl, '#', {
                allowDataPdf: true,
              });
              const isExternal = isExternalHttpUrl(safeUrl);
              const isInternalAsset = !isExternal && safeUrl !== '#';

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-sm border border-[#E5E3E4] hover:border-[#651F2D] transition-colors p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#651F2D] mb-2">
                      {item.classLevel} · {item.subject} · {item.category}
                    </div>

                    <h3 className="font-display font-bold text-base text-[#343033] mb-2 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-[#5C575A] text-xs sm:text-[13.5px] line-clamp-3 leading-relaxed mb-5">
                      {item.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#5C575A] pt-3.5 border-t border-[#E5E3E4] mb-3.5">
                      <span className="inline-flex items-center gap-1.5 font-medium truncate pr-2">
                        <Award className="w-3.5 h-3.5 text-[#651F2D] shrink-0" />
                        <span className="truncate">
                          {item.officialSource || 'Official NCERT / CBSE'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item)}
                        className="text-[#5C575A] hover:text-[#651F2D] p-1 rounded-sm hover:bg-[#F4F4F4] transition-colors inline-flex items-center gap-1 text-[11px] shrink-0 cursor-pointer"
                        title="Copy direct resource link"
                      >
                        {copiedId === item.id ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#651F2D]" />
                            <span className="text-[#651F2D] font-semibold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={safeUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      download={
                        isInternalAsset ? item.title.replace(/\s+/g, '_') : undefined
                      }
                      className="w-full bg-[#651F2D] hover:bg-[#4E1622] text-white py-2.5 px-4 rounded-sm text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                    >
                      <span>
                        {isInternalAsset
                          ? 'View / Download Material'
                          : 'Open Official Resource'}
                      </span>
                      {isInternalAsset ? (
                        <Download className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5 text-white" />
                      )}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#F4F4F4] rounded-sm p-10 sm:p-12 text-center border border-[#E5E3E4]">
            <BookOpen className="w-9 h-9 text-[#651F2D]/60 mx-auto mb-3" />
            <h3 className="text-base font-display font-bold text-[#651F2D] mb-1">
              No matching resources found
            </h3>
            <p className="text-xs sm:text-sm text-[#5C575A] max-w-md mx-auto mb-5">
              Try selecting &ldquo;All Classes&rdquo; or clearing the search query to see all
              verified textbooks and curriculum guides.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedClass('All Classes');
                setSelectedSubject('All Subjects');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 bg-[#651F2D] hover:bg-[#4E1622] text-white rounded-sm text-xs font-semibold cursor-pointer transition-colors min-h-[44px]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Important Parent Verification Note */}
        <div className="bg-[#F4F4F4] border border-[#E5E3E4] p-6 sm:p-7 rounded-sm space-y-2 text-xs sm:text-sm text-[#343033]">
          <p className="font-display font-bold text-[#651F2D] text-base">
            Important Information for Parents &amp; Students
          </p>
          <p className="leading-relaxed text-[#5C575A]">
            · All NCERT textbooks are published by the National Council of Educational Research
            and Training (NCERT) and updated for the National Curriculum Framework (NCF 2023).
          </p>
          <p className="leading-relaxed text-[#5C575A]">
            · Crownbridge International School follows CBSE syllabus guidelines. Contact our
            academic office to confirm prescribed editions for your child&apos;s section.
          </p>
        </div>

        {/* Academic Helpdesk Strip */}
        <Reveal>
          <div className="bg-[#651F2D] text-white rounded-sm p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
                Academic Office Support
              </p>
              <h3 className="font-display font-bold text-xl text-white">
                Need help finding prescribed books or study kits?
              </h3>
              <p className="text-xs sm:text-sm text-white/85 max-w-xl leading-relaxed">
                Our academic coordinators can assist parents with textbook editions, notebook
                lists, and foreign language materials.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
              <a
                href={formatTelHref(schoolPhone)}
                className="px-4 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Desk ({schoolPhone})</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-sm bg-transparent hover:bg-white/10 border border-white/40 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-white" />
                <span>WhatsApp</span>
              </a>
              {onNavigateToAdmissions && (
                <button
                  type="button"
                  onClick={onNavigateToAdmissions}
                  className="px-4 py-2.5 rounded-sm bg-white/15 hover:bg-white/25 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                >
                  <span>Admissions</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white" />
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
