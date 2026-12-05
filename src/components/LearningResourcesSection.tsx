import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  Download,
  CheckCircle2,
  HelpCircle,
  Phone,
  MessageCircle,
  Copy,
  Award,
  ChevronRight,
} from 'lucide-react';
import { LearningResourceItem } from '../data/schoolData';
import PageHeader from './PageHeader';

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
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearningResourceItem['category']>('All');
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
  const cleanPhone = rawPhoneDigits.length === 10 ? `91${rawPhoneDigits}` : rawPhoneDigits || '919436027109';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    'Hello Crownbridge Academic Office, please share the verified textbook & syllabus list for my child.'
  )}`;

  return (
    <div className="bg-[#FBFDF9] min-h-screen font-sans">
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
              className="bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold pl-4 pr-2.5 py-2.5 rounded-full text-xs sm:text-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#9BE14B]" />
              <span>Official NCERT Textbooks Portal</span>
              <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center">
                <ExternalLink className="w-3 h-3" />
              </span>
            </a>

            <button
              type="button"
              onClick={() => setShowNcrtGuide(!showNcrtGuide)}
              className="bg-white hover:bg-[#EEF7E4] text-[#111A14] font-medium px-4 py-2.5 rounded-full border border-[#DCE5D8] text-xs sm:text-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#4A992D]" />
              <span>{showNcrtGuide ? 'Hide Portal Guide' : 'How to Access NCERT Chapters'}</span>
            </button>
          </div>
        }
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">

        {/* Collapsible NCERT Step Guide */}
        {showNcrtGuide && (
          <div className="bg-[#EEF7E4] border border-[#C5E0A5] rounded-2xl p-6 text-[#111A14]">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2 font-display font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-[#4A992D] shrink-0" />
                <span>How to Open or Download Any Book / Chapter on Official NCERT</span>
              </div>
              <button
                onClick={() => setShowNcrtGuide(false)}
                className="text-xs text-[#4B5550] hover:text-[#111A14] font-semibold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-[#3C4640] ml-1">
              <li>
                Click on <strong>Official NCERT Textbooks Portal</strong> (opens <code>ncert.nic.in/textbook.php</code> in a new tab).
              </li>
              <li>
                In the three dropdown fields on the page, select <strong>Class</strong> (e.g. Class VI), <strong>Subject</strong> (e.g. Mathematics), and <strong>Book Title</strong> (e.g. Ganita Prakash).
              </li>
              <li>
                Click <strong>Go</strong> to open individual chapter PDF links or the <em>&ldquo;Download Complete Book&rdquo;</em> zip package.
              </li>
              <li>
                All NCERT materials are official and free of cost as mandated by the Ministry of Education.
              </li>
            </ol>
          </div>
        )}

        {/* Official Education Gateways */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-display font-bold text-[#111A14]">
              Trusted National Education Gateways
            </h2>
            <span className="text-xs text-[#647069] font-medium">Official Portals</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { title: 'NCERT E-Books', sub: 'Classes 1–12', url: 'https://ncert.nic.in/textbook.php' },
              { title: 'DIKSHA Portal', sub: 'QR Lessons', url: 'https://diksha.gov.in/' },
              { title: 'CBSE Academic', sub: 'Curriculum', url: 'https://cbseacademic.nic.in/' },
              { title: 'ePathshala', sub: 'Flipbooks', url: 'https://epathshala.nic.in/' },
              { title: 'NCERT Exemplar', sub: 'Maths & Science', url: 'https://ncert.nic.in/exemplar-problems.php' },
              { title: 'CBSE Circulars', sub: 'Official Notices', url: 'https://cbseacademic.nic.in/circulars.html' },
            ].map((p) => (
              <a
                key={p.title}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-[#F1F7E9] rounded-2xl p-4 border border-[#E6ECE2] hover:border-[#C5E0A5] text-left transition-colors group flex flex-col justify-between"
              >
                <div>
                  <span className="block text-[11px] font-medium text-[#4A992D] mb-1">
                    {p.sub}
                  </span>
                  <div className="font-display font-semibold text-xs sm:text-sm text-[#111A14]">
                    {p.title}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#647069] group-hover:text-[#111A14]">
                  <span>Visit</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Filters & Search Control Bar */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E6ECE2] space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7B867F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by book name, subject, class, or topic..."
                className="w-full pl-10 pr-16 py-2.5 rounded-xl border border-[#DCE3D8] bg-[#F5F6F4] text-xs sm:text-sm text-[#111A14] placeholder-[#7B867F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#647069] hover:text-[#111A14] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#4B5550] shrink-0">Subject:</span>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#DCE3D8] bg-white text-xs sm:text-sm font-medium text-[#111A14] focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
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
            <span className="text-[11px] font-semibold text-[#647069] uppercase tracking-wider block">
              Filter By Class
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CLASS_OPTIONS.map((cls) => {
                const isSelected = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    onClick={() => setSelectedClass(cls)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#111A14] text-white'
                        : 'bg-[#F3F4F2] hover:bg-[#E7ECE4] text-[#4B5550]'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-[#EEF2EC] pt-3">
            <span className="text-[11px] font-semibold text-[#647069] uppercase tracking-wider mr-2 shrink-0">
              Type:
            </span>
            {CATEGORY_OPTIONS.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEF7E4] text-[#111A14] border border-[#C5E0A5]'
                      : 'text-[#4B5550] hover:text-[#111A14] hover:bg-[#F3F4F2]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count & Active Filters Indicator */}
        <div className="flex items-center justify-between text-xs text-[#647069] px-1">
          <div>
            Showing <strong className="text-[#111A14]">{filteredList.length}</strong> resources
            {selectedClass !== 'All Classes' && (
              <span> · Class: <strong className="text-[#111A14]">{selectedClass}</strong></span>
            )}
            {selectedSubject !== 'All Subjects' && (
              <span> · Subject: <strong className="text-[#111A14]">{selectedSubject}</strong></span>
            )}
            {selectedCategory !== 'All' && (
              <span> · Category: <strong className="text-[#111A14]">{selectedCategory}</strong></span>
            )}
          </div>

          {(selectedClass !== 'All Classes' ||
            selectedSubject !== 'All Subjects' ||
            selectedCategory !== 'All' ||
            searchQuery) && (
            <button
              onClick={() => {
                setSelectedClass('All Classes');
                setSelectedSubject('All Subjects');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-[#4A992D] hover:text-[#111A14] font-semibold underline cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {/* Resources Grid */}
        {filteredList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredList.map((item) => {
              const isExternal = item.resourceUrl.startsWith('http');
              const isInternalAsset = item.resourceUrl.startsWith('/assets') || item.resourceUrl.startsWith('data:');

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#E6ECE2] hover:border-[#C5E0A5] transition-colors p-5 flex flex-col justify-between"
                >
                  <div>
                    {/* Unboxed Clean Metadata */}
                    <div className="text-[11px] font-medium text-[#4A992D] mb-2">
                      {item.classLevel} · {item.subject} · {item.category}
                    </div>

                    {/* Title */}
                    <h3 className="font-display font-bold text-base text-[#111A14] mb-2 leading-snug">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-[#4B5550] text-xs sm:text-sm line-clamp-3 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#647069] pt-3 border-t border-[#EEF2EC] mb-3">
                      <span className="inline-flex items-center gap-1 font-medium truncate pr-2">
                        <Award className="w-3.5 h-3.5 text-[#4A992D] shrink-0" />
                        <span className="truncate">{item.officialSource || 'Official NCERT / CBSE'}</span>
                      </span>
                      <button
                        onClick={() => handleCopyLink(item)}
                        className="text-[#647069] hover:text-[#111A14] p-1 rounded hover:bg-[#F3F4F2] transition-colors inline-flex items-center gap-1 text-[11px] shrink-0 cursor-pointer"
                        title="Copy direct resource link"
                      >
                        {copiedId === item.id ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#4A992D]" />
                            <span className="text-[#4A992D] font-semibold">Copied</span>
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
                      href={item.resourceUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      download={isInternalAsset ? item.title.replace(/\s+/g, '_') : undefined}
                      className="w-full bg-[#111A14] hover:bg-[#1E2E24] text-white py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>
                        {isInternalAsset ? 'View / Download Material' : 'Open Official Resource'}
                      </span>
                      {isInternalAsset ? (
                        <Download className="w-3.5 h-3.5 text-[#9BE14B]" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5 text-[#9BE14B]" />
                      )}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#E6ECE2]">
            <BookOpen className="w-10 h-10 text-[#9DA9A1] mx-auto mb-3" />
            <h3 className="text-base font-display font-bold text-[#111A14] mb-1">
              No matching resources found
            </h3>
            <p className="text-xs sm:text-sm text-[#647069] max-w-md mx-auto mb-4">
              Try selecting &ldquo;All Classes&rdquo; or clearing the search query to see all verified textbooks and curriculum guides.
            </p>
            <button
              onClick={() => {
                setSelectedClass('All Classes');
                setSelectedSubject('All Subjects');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#111A14] text-white rounded-xl text-xs font-semibold hover:bg-[#1E2E24] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Important Parent Verification Note (Clean surface, no border-l-4) */}
        <div className="bg-[#F5F6F4] border border-[#E5EAE2] p-6 rounded-2xl space-y-1.5 text-xs sm:text-sm text-[#4B5550]">
          <p className="font-display font-bold text-[#111A14]">
            Important Information for Parents &amp; Students
          </p>
          <p>
            · All NCERT textbooks are published by the National Council of Educational Research and Training (NCERT) and updated for the National Curriculum Framework (NCF 2023).
          </p>
          <p>
            · Crownbridge International School follows CBSE syllabus guidelines. Contact our academic office to confirm prescribed editions for your child&apos;s section.
          </p>
        </div>

        {/* Academic Helpdesk Strip */}
        <div className="bg-[#EEF7E4] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-display font-bold text-lg text-[#111A14]">
              Need help finding prescribed books or study kits?
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5550] mt-1 max-w-xl">
              Our academic coordinators can assist parents with textbook editions, notebook lists, and foreign language materials.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`tel:${schoolPhone}`}
              className="px-4 py-2.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#9BE14B]" />
              <span>Call Desk ({schoolPhone})</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7FAF3] border border-[#CFE4B7] text-[#111A14] font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#4A992D]" />
              <span>WhatsApp</span>
            </a>
            {onNavigateToAdmissions && (
              <button
                type="button"
                onClick={onNavigateToAdmissions}
                className="px-4 py-2.5 rounded-xl bg-[#9BE14B] hover:bg-[#8CD63B] text-[#111A14] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Admissions</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
