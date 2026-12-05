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
    <div className="bg-[#F7F6F0] min-h-screen font-sans">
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
              className="bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold px-5 py-3 rounded-lg text-xs sm:text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Official NCERT Textbooks Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setShowNcrtGuide(!showNcrtGuide)}
              className="bg-[#1C3B2A] hover:bg-[#234834] text-white font-medium px-5 py-3 rounded-lg border border-white/15 text-xs sm:text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4 text-[#C5A46D]" />
              <span>
                {showNcrtGuide ? 'Hide Portal Guide' : 'How to Access NCERT Chapters'}
              </span>
            </button>
          </div>
        }
      />

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Collapsible NCERT Step Guide */}
        {showNcrtGuide && (
          <div className="bg-white border border-[#C5A46D] rounded-2xl p-6 sm:p-7 text-[#252B27] shadow-[0_8px_24px_rgba(16,41,29,0.06)]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5 font-display font-bold text-base text-[#10291D]">
                <CheckCircle2 className="w-5 h-5 text-[#1C3B2A] shrink-0" />
                <span>How to Open or Download Any Book / Chapter on Official NCERT</span>
              </div>
              <button
                type="button"
                onClick={() => setShowNcrtGuide(false)}
                className="text-xs text-[#252B27]/70 hover:text-[#10291D] font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-[#252B27]/85 ml-1 leading-relaxed">
              <li>
                Click on <strong>Official NCERT Textbooks Portal</strong> (opens{' '}
                <code className="font-mono text-xs bg-[#F7F6F0] px-1.5 py-0.5 rounded">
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
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10291D]">
                Trusted National Education Gateways
              </h2>
              <span className="text-xs text-[#1C3B2A] font-medium uppercase tracking-[0.1em]">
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
                  className="bg-white hover:border-[#C5A46D] rounded-xl p-4 border border-[#DCE6D8] text-left transition-all group flex flex-col justify-between hover:shadow-[0_8px_20px_rgba(16,41,29,0.05)]"
                >
                  <div>
                    <span className="block text-[11px] font-medium text-[#8E6F3E] mb-1">
                      {p.sub}
                    </span>
                    <div className="font-display font-bold text-xs sm:text-sm text-[#10291D]">
                      {p.title}
                    </div>
                  </div>
                  <div className="mt-3.5 pt-2.5 border-t border-[#DCE6D8]/70 flex items-center justify-between text-[11px] font-semibold text-[#1C3B2A] group-hover:text-[#10291D]">
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3 text-[#C5A46D]" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Filters & Search Control Bar */}
        <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DCE6D8] space-y-5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#252B27]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by book name, subject, class, or topic..."
                className="w-full pl-10 pr-16 py-2.5 rounded-lg border border-[#DCE6D8] bg-[#F7F6F0] text-sm text-[#252B27] placeholder-[#6E7872] focus:bg-white focus:border-[#10291D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/45"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#252B27]/70 hover:text-[#10291D] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="lr-subject-select"
                className="text-xs font-semibold text-[#252B27] shrink-0"
              >
                Subject:
              </label>
              <select
                id="lr-subject-select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#DCE6D8] bg-[#F7F6F0] text-sm font-medium text-[#10291D] focus:bg-white focus:border-[#10291D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/45"
              >
                {SUBJECT_OPTIONS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Class Level Selector */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-[#1C3B2A] uppercase tracking-[0.12em] block">
              Filter By Class
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CLASS_OPTIONS.map((cls) => {
                const isSelected = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClass(cls)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#10291D] text-white'
                        : 'bg-[#F7F6F0] hover:bg-[#DCE6D8]/50 text-[#252B27]/80'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-[#DCE6D8]/80 pt-4">
            <span className="text-[11px] font-semibold text-[#1C3B2A] uppercase tracking-[0.12em] mr-2 shrink-0">
              Type:
            </span>
            {CATEGORY_OPTIONS.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C3B2A] text-white'
                      : 'text-[#252B27]/80 hover:text-[#10291D] hover:bg-[#F7F6F0]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Results Count & Active Filters Indicator */}
        <div className="flex items-center justify-between text-xs text-[#252B27]/75 px-1">
          <div>
            Showing <strong className="text-[#10291D]">{filteredList.length}</strong> resources
            {selectedClass !== 'All Classes' && (
              <span>
                {' '}
                · Class: <strong className="text-[#10291D]">{selectedClass}</strong>
              </span>
            )}
            {selectedSubject !== 'All Subjects' && (
              <span>
                {' '}
                · Subject: <strong className="text-[#10291D]">{selectedSubject}</strong>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span>
                {' '}
                · Category: <strong className="text-[#10291D]">{selectedCategory}</strong>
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
              className="text-[#1C3B2A] hover:text-[#10291D] font-semibold underline underline-offset-4 cursor-pointer"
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
                  className="bg-white rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-all p-6 flex flex-col justify-between hover:shadow-[0_10px_28px_rgba(16,41,29,0.06)]"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#8E6F3E] mb-2">
                      {item.classLevel} · {item.subject} · {item.category}
                    </div>

                    <h3 className="font-display font-bold text-base text-[#10291D] mb-2 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-[#252B27]/80 text-xs sm:text-[13.5px] line-clamp-3 leading-relaxed mb-5">
                      {item.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#252B27]/70 pt-3.5 border-t border-[#DCE6D8]/80 mb-3.5">
                      <span className="inline-flex items-center gap-1.5 font-medium truncate pr-2">
                        <Award className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                        <span className="truncate">
                          {item.officialSource || 'Official NCERT / CBSE'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item)}
                        className="text-[#252B27]/70 hover:text-[#10291D] p-1 rounded hover:bg-[#F7F6F0] transition-colors inline-flex items-center gap-1 text-[11px] shrink-0 cursor-pointer"
                        title="Copy direct resource link"
                      >
                        {copiedId === item.id ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#1C3B2A]" />
                            <span className="text-[#1C3B2A] font-semibold">Copied</span>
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
                      className="w-full bg-[#10291D] hover:bg-[#1C3B2A] text-white py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
                    >
                      <span>
                        {isInternalAsset
                          ? 'View / Download Material'
                          : 'Open Official Resource'}
                      </span>
                      {isInternalAsset ? (
                        <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5 text-[#C5A46D]" />
                      )}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#DCE6D8]">
            <BookOpen className="w-10 h-10 text-[#1C3B2A]/50 mx-auto mb-3" />
            <h3 className="text-base font-display font-bold text-[#10291D] mb-1">
              No matching resources found
            </h3>
            <p className="text-xs sm:text-sm text-[#252B27]/75 max-w-md mx-auto mb-5">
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
              className="px-5 py-2.5 bg-[#10291D] hover:bg-[#1C3B2A] text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Important Parent Verification Note */}
        <div className="bg-white border border-[#DCE6D8] p-6 sm:p-7 rounded-2xl space-y-2 text-xs sm:text-sm text-[#252B27]/85">
          <p className="font-display font-bold text-[#10291D] text-base">
            Important Information for Parents &amp; Students
          </p>
          <p className="leading-relaxed">
            · All NCERT textbooks are published by the National Council of Educational Research
            and Training (NCERT) and updated for the National Curriculum Framework (NCF 2023).
          </p>
          <p className="leading-relaxed">
            · Crownbridge International School follows CBSE syllabus guidelines. Contact our
            academic office to confirm prescribed editions for your child&apos;s section.
          </p>
        </div>

        {/* Academic Helpdesk Strip */}
        <Reveal>
          <div className="bg-[#10291D] text-white rounded-2xl border border-[#C5A46D]/30 p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                Academic Office Support
              </p>
              <h3 className="font-display font-bold text-xl text-white">
                Need help finding prescribed books or study kits?
              </h3>
              <p className="text-xs sm:text-sm text-[#DCE6D8]/85 max-w-xl leading-relaxed">
                Our academic coordinators can assist parents with textbook editions, notebook
                lists, and foreign language materials.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={formatTelHref(schoolPhone)}
                className="px-4 py-2.5 rounded-lg bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Desk ({schoolPhone})</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-[#1C3B2A] hover:bg-[#234834] border border-white/15 text-white font-medium text-xs inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>WhatsApp</span>
              </a>
              {onNavigateToAdmissions && (
                <button
                  type="button"
                  onClick={onNavigateToAdmissions}
                  className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
                >
                  <span>Admissions</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#C5A46D]" />
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
