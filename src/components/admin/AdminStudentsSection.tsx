import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Plus,
  Edit3,
  Trash2,
  Download,
  FileSpreadsheet,
  Phone,
} from 'lucide-react';
import {
  AdmissionInquiryItem,
  StudentResultItem,
} from '../../data/schoolData';
import {
  AdminModal,
  EmptyState,
  FieldError,
  FormSection,
  PaginationBar,
  SearchInput,
  StatusLabel,
  formatAdminTimestamp,
} from './AdminUi';

export interface StudentResultFormInput {
  id: string | null;
  rollNumber: string;
  studentName: string;
  className: string;
  examTitle: string;
  session: string;
  englishMarks: number;
  hindiMarks: number;
  foreignLanguage: 'German' | 'Japanese' | 'Korean';
  foreignLangMarks: number;
  mathScienceMarks: number;
  aiCurriculumMarks: number;
  remarks: string;
}

interface AdminStudentsSectionProps {
  enrolledInquiries: AdmissionInquiryItem[];
  studentResults: StudentResultItem[];
  inquiriesLoading: boolean;
  resultsLoading: boolean;
  defaultSession: string;
  savingResult: boolean;
  onSaveResult: (input: StudentResultFormInput) => Promise<boolean>;
  onRequestDeleteResult: (item: StudentResultItem) => void;
  onUpdateInquiryStatus: (id: string, status: AdmissionInquiryItem['status']) => void;
  onDownloadSingleInquiry: (inq: AdmissionInquiryItem) => void;
  initialSubView?: 'enrolled' | 'results';
}

const PAGE_SIZE = 8;

const CLASS_OPTIONS = [
  'Pre-Nursery',
  'Nursery',
  'LKG',
  'UKG',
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

function computeGrade(percentage: number): string {
  if (percentage >= 91) return 'A1';
  if (percentage >= 81) return 'A2';
  if (percentage >= 71) return 'B1';
  if (percentage >= 61) return 'B2';
  if (percentage >= 51) return 'C1';
  if (percentage >= 41) return 'C2';
  if (percentage >= 33) return 'D';
  return 'E';
}

export function AdminStudentsSection({
  enrolledInquiries,
  studentResults,
  inquiriesLoading,
  resultsLoading,
  defaultSession,
  savingResult,
  onSaveResult,
  onRequestDeleteResult,
  onUpdateInquiryStatus,
  onDownloadSingleInquiry,
  initialSubView = 'enrolled',
}: AdminStudentsSectionProps) {
  const [subView, setSubView] = useState<'enrolled' | 'results'>(initialSubView);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formState, setFormState] = useState<StudentResultFormInput>({
    id: null,
    rollNumber: '',
    studentName: '',
    className: 'Class 6',
    examTitle: 'Annual Assessment',
    session: defaultSession || '2027-28',
    englishMarks: 85,
    hindiMarks: 85,
    foreignLanguage: 'Japanese',
    foreignLangMarks: 85,
    mathScienceMarks: 85,
    aiCurriculumMarks: 85,
    remarks: 'Consistent academic performance and active participation.',
  });

  const openAddResultModal = () => {
    setFormErrors({});
    setFormState({
      id: null,
      rollNumber: '',
      studentName: '',
      className: 'Class 6',
      examTitle: 'Annual Assessment',
      session: defaultSession || '2027-28',
      englishMarks: 85,
      hindiMarks: 85,
      foreignLanguage: 'Japanese',
      foreignLangMarks: 85,
      mathScienceMarks: 85,
      aiCurriculumMarks: 85,
      remarks: 'Consistent academic performance and active participation.',
    });
    setModalOpen(true);
  };

  const openEditResultModal = (item: StudentResultItem) => {
    setFormErrors({});
    setFormState({
      id: item.id,
      rollNumber: item.rollNumber,
      studentName: item.studentName,
      className: item.className,
      examTitle: item.examTitle,
      session: item.session,
      englishMarks: item.englishMarks,
      hindiMarks: item.hindiMarks,
      foreignLanguage: item.foreignLanguage,
      foreignLangMarks: item.foreignLangMarks,
      mathScienceMarks: item.mathScienceMarks,
      aiCurriculumMarks: item.aiCurriculumMarks,
      remarks: item.remarks,
    });
    setModalOpen(true);
  };

  const filteredEnrolled = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrolledInquiries.filter((item) => {
      if (classFilter !== 'All' && item.applyingForClass !== classFilter) return false;
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.parentName.toLowerCase().includes(q) ||
        item.applyingForClass.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
      );
    });
  }, [enrolledInquiries, search, classFilter]);

  const filteredResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studentResults.filter((item) => {
      if (classFilter !== 'All' && item.className !== classFilter) return false;
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.rollNumber.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q) ||
        item.examTitle.toLowerCase().includes(q)
      );
    });
  }, [studentResults, search, classFilter]);

  const activeListLength = subView === 'enrolled' ? filteredEnrolled.length : filteredResults.length;
  const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedEnrolled = filteredEnrolled.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pagedResults = filteredResults.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const liveTotalMarks =
    Number(formState.englishMarks || 0) +
    Number(formState.hindiMarks || 0) +
    Number(formState.foreignLangMarks || 0) +
    Number(formState.mathScienceMarks || 0) +
    Number(formState.aiCurriculumMarks || 0);
  const livePercentage = Math.round((liveTotalMarks / 500) * 1000) / 10;
  const liveGrade = computeGrade(livePercentage);

  const handleSubmitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!formState.studentName.trim()) {
      errs.studentName = 'Student full name is required.';
    }
    if (!formState.rollNumber.trim()) {
      errs.rollNumber = 'Roll number is required.';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formState.rollNumber.trim())) {
      errs.rollNumber = 'Use only letters, numbers, hyphens, or underscores.';
    }
    if (!formState.examTitle.trim()) {
      errs.examTitle = 'Examination title is required.';
    }
    if (!formState.session.trim()) {
      errs.session = 'Academic session is required.';
    }
    if (!formState.remarks.trim()) {
      errs.remarks = 'Teacher remarks are required.';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const ok = await onSaveResult(formState);
    if (ok) {
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter & View Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-100 rounded-md self-start max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setSubView('enrolled');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              subView === 'enrolled'
                ? 'bg-white text-[#0B1E3B] shadow-2xs'
                : 'text-slate-600 hover:text-[#0B1E3B]'
            }`}
          >
            Enrolled Admissions ({enrolledInquiries.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubView('results');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              subView === 'results'
                ? 'bg-white text-[#0B1E3B] shadow-2xs'
                : 'text-slate-600 hover:text-[#0B1E3B]'
            }`}
          >
            Academic Records ({studentResults.length})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl lg:justify-end">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder={
              subView === 'enrolled'
                ? 'Search student, parent, class, or phone...'
                : 'Search student name, roll number, or exam...'
            }
          />
          <select
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by class"
            className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700 focus:outline-none focus:border-[#0B1E3B]"
          >
            <option value="All">All Classes</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>

          {subView === 'results' && (
            <button
              type="button"
              onClick={openAddResultModal}
              className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student Record</span>
            </button>
          )}
        </div>
      </div>

      {/* Table / Card Container */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.03)]">
        {subView === 'enrolled' ? (
          inquiriesLoading ? (
            <div className="p-6 text-xs text-slate-500">Loading enrolled students...</div>
          ) : pagedEnrolled.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="w-5 h-5" />}
              title="No enrolled students yet"
              description="When an admission enquiry is marked as Enrolled, the student automatically appears in this roster."
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3">Student</th>
                      <th className="px-4 py-3">Class &amp; Track</th>
                      <th className="px-4 py-3">Guardian Contact</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagedEnrolled.map((inq) => (
                      <tr key={inq.id} className="hover:bg-slate-50/70 transition-colors duration-150">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">{inq.studentName}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {inq.boardingType || 'Day Scholar'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-800">{inq.applyingForClass}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Language: {inq.preferredLanguage}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-800">{inq.parentName}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                            {inq.phone}
                            {inq.email ? ` · ${inq.email}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 tabular-nums">
                          {formatAdminTimestamp(inq.createdAt, 'Enrolled')}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                onUpdateInquiryStatus(
                                  inq.id,
                                  e.target.value as AdmissionInquiryItem['status']
                                )
                              }
                              aria-label={`Change status for ${inq.studentName}`}
                              className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white cursor-pointer"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="enrolled">Enrolled</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => onDownloadSingleInquiry(inq)}
                              className="px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>CSV</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-slate-100">
                {pagedEnrolled.map((inq) => (
                  <div key={inq.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-slate-900 truncate">
                          {inq.studentName}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {inq.applyingForClass} · {inq.preferredLanguage} · {inq.boardingType || 'Day Scholar'}
                        </p>
                      </div>
                      <StatusLabel tone="published" label="Enrolled" />
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p>
                        Guardian: <span className="font-medium text-slate-800">{inq.parentName}</span>
                      </p>
                      <a
                        href={`tel:${inq.phone}`}
                        className="inline-flex items-center gap-1 text-[#0B1E3B] font-semibold tabular-nums"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{inq.phone}</span>
                      </a>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          onUpdateInquiryStatus(
                            inq.id,
                            e.target.value as AdmissionInquiryItem['status']
                          )
                        }
                        className="flex-1 px-3 py-2 min-h-[40px] text-xs font-medium border border-slate-300 rounded-md bg-white"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="enrolled">Enrolled</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onDownloadSingleInquiry(inq)}
                        className="px-3.5 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        ) : resultsLoading ? (
          <div className="p-6 text-xs text-slate-500">Loading academic records...</div>
        ) : pagedResults.length === 0 ? (
          <EmptyState
            icon={<FileSpreadsheet className="w-5 h-5" />}
            title="No student academic records yet"
            description="Create verified student academic evaluation records stored securely in Firestore."
            actionLabel="Add Student Record"
            onAction={openAddResultModal}
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Roll &amp; Student</th>
                    <th className="px-4 py-3">Class &amp; Exam</th>
                    <th className="px-4 py-3">Foreign Language</th>
                    <th className="px-4 py-3 text-right">Score</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pagedResults.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/70 transition-colors duration-150">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{res.studentName}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          Roll: {res.rollNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{res.className}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {res.examTitle} · {res.session}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{res.foreignLanguage}</td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                        <div className="font-semibold text-[#0B1E3B]">
                          {res.totalMarks}/500
                        </div>
                        <div className="text-[11px] text-slate-500">{res.percentage}%</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel tone="info" label={`Grade ${res.grade}`} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditResultModal(res)}
                            className="px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteResult(res)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
                            aria-label={`Delete record for ${res.studentName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {pagedResults.map((res) => (
                <div key={res.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-slate-900 truncate">
                        {res.studentName}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono">{res.rollNumber}</span> · {res.className} · {res.session}
                      </p>
                    </div>
                    <StatusLabel tone="info" label={`Grade ${res.grade}`} />
                  </div>
                  <div className="text-xs text-slate-600 flex items-center justify-between bg-slate-50 px-3 py-2 rounded-md border border-slate-100">
                    <span>{res.examTitle}</span>
                    <span className="font-mono font-semibold text-[#0B1E3B] tabular-nums">
                      {res.totalMarks}/500 ({res.percentage}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditResultModal(res)}
                      className="flex-1 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDeleteResult(res)}
                      className="px-3.5 py-2 min-h-[40px] rounded-md border border-red-200 bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <PaginationBar
          page={safePage}
          pageSize={PAGE_SIZE}
          totalItems={activeListLength}
          onPageChange={setPage}
        />
      </div>

      {/* Add / Edit Student Academic Record Modal */}
      <AdminModal
        open={modalOpen}
        title={formState.id ? 'Edit Student Academic Record' : 'Add Student Academic Record'}
        subtitle="Stored securely in the administrator-only Firestore student results collection."
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmitResult} noValidate className="space-y-5">
          <FormSection title="Student & Assessment Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={formState.studentName}
                  onChange={(e) => {
                    setFormState({ ...formState, studentName: e.target.value });
                    if (formErrors.studentName) setFormErrors({ ...formErrors, studentName: '' });
                  }}
                  placeholder="e.g. Aarav Tamo"
                  className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none focus:border-[#0B1E3B] ${
                    formErrors.studentName ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                <FieldError message={formErrors.studentName} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Roll Number *
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={formState.rollNumber}
                  onChange={(e) => {
                    setFormState({ ...formState, rollNumber: e.target.value });
                    if (formErrors.rollNumber) setFormErrors({ ...formErrors, rollNumber: '' });
                  }}
                  placeholder="e.g. CBIS-2027-014"
                  className={`w-full px-3 py-2 min-h-[40px] text-sm font-mono border rounded-md focus:outline-none focus:border-[#0B1E3B] ${
                    formErrors.rollNumber ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                <FieldError message={formErrors.rollNumber} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class *</label>
                <select
                  value={formState.className}
                  onChange={(e) => setFormState({ ...formState, className: e.target.value })}
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Examination Title *
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={formState.examTitle}
                  onChange={(e) => {
                    setFormState({ ...formState, examTitle: e.target.value });
                    if (formErrors.examTitle) setFormErrors({ ...formErrors, examTitle: '' });
                  }}
                  className={`w-full px-3 py-2 min-h-[40px] text-xs border rounded-md ${
                    formErrors.examTitle ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                <FieldError message={formErrors.examTitle} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Session *</label>
                <input
                  type="text"
                  maxLength={20}
                  value={formState.session}
                  onChange={(e) => {
                    setFormState({ ...formState, session: e.target.value });
                    if (formErrors.session) setFormErrors({ ...formErrors, session: '' });
                  }}
                  className={`w-full px-3 py-2 min-h-[40px] text-xs border rounded-md ${
                    formErrors.session ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
                <FieldError message={formErrors.session} />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Subject Marks (Out of 100)"
            description={`Live computation: Total ${liveTotalMarks}/500 · ${livePercentage}% · Grade ${liveGrade}`}
          >
            <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">English</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formState.englishMarks}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      englishMarks: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Hindi</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formState.hindiMarks}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      hindiMarks: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Foreign Track
                </label>
                <select
                  value={formState.foreignLanguage}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      foreignLanguage: e.target.value as 'German' | 'Japanese' | 'Korean',
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md min-h-[34px]"
                >
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Korean">Korean</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {formState.foreignLanguage} Marks
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formState.foreignLangMarks}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      foreignLangMarks: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Math &amp; Science
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formState.mathScienceMarks}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      mathScienceMarks: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  AI Curriculum
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formState.aiCurriculumMarks}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      aiCurriculumMarks: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Faculty Remarks">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teacher Remarks *
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={formState.remarks}
                onChange={(e) => {
                  setFormState({ ...formState, remarks: e.target.value });
                  if (formErrors.remarks) setFormErrors({ ...formErrors, remarks: '' });
                }}
                className={`w-full px-3 py-2 text-xs border rounded-md focus:outline-none focus:border-[#0B1E3B] ${
                  formErrors.remarks ? 'border-red-400' : 'border-slate-300'
                }`}
              />
              <FieldError message={formErrors.remarks} />
            </div>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingResult}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingResult ? 'Saving...' : formState.id ? 'Update Record' : 'Save Student Record'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
