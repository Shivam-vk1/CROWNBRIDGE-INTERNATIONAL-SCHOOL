import React, { useState, useEffect, useMemo } from 'react';
import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  collection,
  orderBy,
  getDoc,
  limit,
} from 'firebase/firestore';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  LayoutDashboard,
  Bell,
  Inbox,
  Settings,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Globe,
  LogOut,
  ExternalLink,
  FileText,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Users,
  Lock,
  Camera,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  Download,
  BookOpen,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  ShieldCheck,
  Home,
  ArrowLeft,
  ArrowUp,
} from 'lucide-react';
import {
  db,
  auth,
  googleProvider,
  BOOTSTRAPPED_ADMIN_EMAIL,
} from '../firebase';
import {
  NoticeItem,
  DownloadDocItem,
  GalleryItem,
  SiteSettingsData,
  AdmissionInquiryItem,
  AdminProfileItem,
  LearningResourceItem,
  StudentResultItem,
  DEFAULT_NOTICES,
  DEFAULT_DOWNLOADS,
  DEFAULT_GALLERY,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STAFF_ACCOUNTS,
  DEFAULT_LEARNING_RESOURCES,
  SCHOOL_ASSETS,
} from '../data/schoolData';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  FieldError,
  FormSection,
  PaginationBar,
  SearchInput,
  StatusLabel,
  ToastBanner,
  formatAdminTimestamp,
} from './admin/AdminUi';
import { AdminLoginView, AdminAccessDeniedView } from './admin/AdminLoginView';
import { AdminOverview, AdminModuleTab } from './admin/AdminOverview';
import {
  AdminStudentsSection,
  StudentResultFormInput,
} from './admin/AdminStudentsSection';
import {
  AdminWebsiteSettingsHub,
  AdminUsersSection,
} from './admin/AdminSettingsSection';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  adminRole?: 'super_admin' | 'college_admin';
  notices: NoticeItem[];
  downloads: DownloadDocItem[];
  gallery?: GalleryItem[];
  learningResources?: LearningResourceItem[];
  siteSettings: SiteSettingsData;
  onBackToSite: () => void;
  onNoticeDeleted?: (id: string) => void;
  onNoticeSaved?: (item: NoticeItem) => void;
  onDownloadDeleted?: (id: string) => void;
  onDownloadSaved?: (item: DownloadDocItem) => void;
  onGalleryDeleted?: (id: string) => void;
  onGallerySaved?: (item: GalleryItem) => void;
  onLearningResourceDeleted?: (id: string) => void;
  onLearningResourceSaved?: (item: LearningResourceItem) => void;
  onSettingsSaved?: (settings: SiteSettingsData) => void;
}

const PAGE_SIZE = 8;

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || `item-${Date.now()}`;
}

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

interface PendingDeleteAction {
  title: string;
  description: string;
  confirmLabel: string;
  run: () => Promise<void>;
}

export default function AdminDashboard({
  user,
  isAdmin,
  adminRole = 'super_admin',
  notices,
  downloads,
  gallery = DEFAULT_GALLERY,
  learningResources = DEFAULT_LEARNING_RESOURCES,
  siteSettings,
  onBackToSite,
  onNoticeDeleted,
  onNoticeSaved,
  onDownloadDeleted,
  onDownloadSaved,
  onGalleryDeleted,
  onGallerySaved,
  onLearningResourceDeleted,
  onLearningResourceSaved,
  onSettingsSaved,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminModuleTab>('overview');
  const [admissionsSubTab, setAdmissionsSubTab] = useState<'inquiries' | 'students'>('inquiries');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [modalErrors, setModalErrors] = useState<Record<string, string>>({});

  const clearModalError = (field: string) => {
    setModalErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Confirm Dialog for all destructive actions
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteAction | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Login Mode State
  const [loginMode, setLoginMode] = useState<'super' | 'college'>('college');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');

  // Purge legacy client storage tokens
  useEffect(() => {
    try {
      localStorage.removeItem('cbis_staff_session');
      sessionStorage.removeItem('cbis_staff_session');
      localStorage.removeItem('cbis_staff_accounts');
      localStorage.removeItem('cbis_offline_inquiries');
    } catch {
      // ignore
    }
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileDrawerOpen]);

  // Track scroll position for floating Back to Top button
  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentUser = user;
  const currentIsAdmin = Boolean(user && isAdmin);
  const isSuperAdmin = Boolean(
    user && (user.email === BOOTSTRAPPED_ADMIN_EMAIL || adminRole === 'super_admin')
  );

  // Guard Admin Users route for non-super-admin roles
  useEffect(() => {
    if (!isSuperAdmin && activeTab === 'users') {
      setActiveTab('overview');
    }
  }, [isSuperAdmin, activeTab]);

  // --- REAL-TIME FIRESTORE STATE ---
  const [inquiries, setInquiries] = useState<AdmissionInquiryItem[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<
    'all' | 'new' | 'contacted' | 'enrolled' | 'archived'
  >('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryPage, setInquiryPage] = useState(1);
  const [deletedInquiryIds, setDeletedInquiryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cbis_deleted_inquiries');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Student Result Records (real Firestore `results` collection)
  const [studentResults, setStudentResults] = useState<StudentResultItem[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [savingResult, setSavingResult] = useState(false);

  // Staff Admin Users state (Super Admin only)
  const [deletedStaffIds, setDeletedStaffIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cbis_deleted_staff');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [adminUsers, setAdminUsers] = useState<AdminProfileItem[]>(DEFAULT_STAFF_ACCOUNTS);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaffUid, setEditingStaffUid] = useState<string | null>(null);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserActive, setNewUserActive] = useState(true);
  const [userCreating, setUserCreating] = useState(false);

  // --- NOTICE MANAGEMENT STATE (MODAL + SEARCH + FILTER + PAGINATION) ---
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeItem['category']>('Admissions');
  const [noticeDateLabel, setNoticeDateLabel] = useState('October 2026');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeImportant, setNoticeImportant] = useState(true);
  const [savingNotice, setSavingNotice] = useState(false);
  const [noticeSearch, setNoticeSearch] = useState('');
  const [noticeFilterCat, setNoticeFilterCat] = useState('All');
  const [noticeFilterPriority, setNoticeFilterPriority] = useState<'all' | 'urgent' | 'standard'>('all');
  const [noticePage, setNoticePage] = useState(1);

  // --- PDF DOWNLOADS STATE (MODAL + SEARCH + FILTER + PAGINATION) ---
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [editingDownloadId, setEditingDownloadId] = useState<string | null>(null);
  const [downloadTitle, setDownloadTitle] = useState('');
  const [downloadCategory, setDownloadCategory] = useState<DownloadDocItem['category']>('Forms');
  const [downloadSize, setDownloadSize] = useState('PDF · 450 KB');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloadActive, setDownloadActive] = useState(true);
  const [downloadSortOrder, setDownloadSortOrder] = useState(1);
  const [savingDownload, setSavingDownload] = useState(false);
  const [downloadSearch, setDownloadSearch] = useState('');
  const [downloadFilterCat, setDownloadFilterCat] = useState('All');
  const [downloadFilterStatus, setDownloadFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [downloadPage, setDownloadPage] = useState(1);

  // --- LEARNING RESOURCES STATE (MODAL + SEARCH + FILTER + PAGINATION) ---
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [resTitle, setResTitle] = useState('');
  const [resClassLevel, setResClassLevel] = useState('All Classes');
  const [resSubject, setResSubject] = useState('General');
  const [resCategory, setResCategory] = useState<LearningResourceItem['category']>('NCERT Textbooks');
  const [resUrl, setResUrl] = useState('https://ncert.nic.in/textbook.php');
  const [resOfficialSource, setResOfficialSource] = useState('NCERT Portal');
  const [resDescription, setResDescription] = useState('');
  const [resActive, setResActive] = useState(true);
  const [resSortOrder, setResSortOrder] = useState(1);
  const [savingResource, setSavingResource] = useState(false);
  const [resAdminSearch, setResAdminSearch] = useState('');
  const [resAdminFilterClass, setResAdminFilterClass] = useState('All');
  const [resAdminFilterStatus, setResAdminFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [resourcePage, setResourcePage] = useState(1);

  // --- CAMPUS GALLERY STATE (MODAL + SEARCH + FILTER + PAGINATION) ---
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<GalleryItem['category']>('Events');
  const [galleryDateLabel, setGalleryDateLabel] = useState('October 2026');
  const [galleryType, setGalleryType] = useState<'single' | 'group'>('single');
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [galleryImageUrls, setGalleryImageUrls] = useState<string[]>(['', '', '']);
  const [galleryBulkUrls, setGalleryBulkUrls] = useState('');
  const [galleryDescription, setGalleryDescription] = useState('');
  const [galleryActive, setGalleryActive] = useState(true);
  const [gallerySortOrder, setGallerySortOrder] = useState(1);
  const [savingGallery, setSavingGallery] = useState(false);
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryFilterCat, setGalleryFilterCat] = useState('All');
  const [galleryFilterStatus, setGalleryFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [galleryPage, setGalleryPage] = useState(1);

  // Site settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettingsData>(siteSettings);
  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  // --- FIRESTORE LISTENERS ---
  useEffect(() => {
    if (!currentUser || !currentIsAdmin) {
      setInquiries([]);
      return;
    }

    try {
      localStorage.removeItem('cbis_offline_inquiries');
    } catch {
      // ignore
    }

    setInquiriesLoading(true);
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(200));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const firestoreRows: AdmissionInquiryItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdmissionInquiryItem, 'id'>),
        }));
        setInquiries(firestoreRows);
        setInquiriesLoading(false);
      },
      (error) => {
        setInquiriesLoading(false);
        console.warn('Inquiries listener error:', error);
      }
    );
    return () => unsub();
  }, [currentUser, currentIsAdmin]);

  useEffect(() => {
    if (!currentUser || !currentIsAdmin) {
      setStudentResults([]);
      return;
    }

    setResultsLoading(true);
    const q = query(collection(db, 'results'), limit(200));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const rows: StudentResultItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudentResultItem, 'id'>),
        }));
        setStudentResults(rows);
        setResultsLoading(false);
      },
      (error) => {
        setResultsLoading(false);
        console.warn('Results listener error:', error);
      }
    );
    return () => unsub();
  }, [currentUser, currentIsAdmin]);

  useEffect(() => {
    if (!currentUser || !isSuperAdmin) {
      setAdminUsers(DEFAULT_STAFF_ACCOUNTS);
      return;
    }

    const q = query(collection(db, 'admins'), limit(100));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const firestoreRows: AdminProfileItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            uid: d.id,
            userId: data.userId || d.id,
            email: data.email || '',
            name: data.name || 'Staff Administrator',
            isActive: data.isActive !== false,
            role: data.role || 'college_admin',
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });

        const map = new Map<string, AdminProfileItem>();
        for (const def of DEFAULT_STAFF_ACCOUNTS) {
          map.set(def.uid, def);
        }
        for (const r of firestoreRows) {
          if (r.email !== BOOTSTRAPPED_ADMIN_EMAIL && r.role !== 'super_admin') {
            map.set(r.uid, r);
          }
        }
        setAdminUsers(Array.from(map.values()));
      },
      (error) => {
        console.warn('Admins listener error:', error);
        setAdminUsers(DEFAULT_STAFF_ACCOUNTS);
      }
    );
    return () => unsub();
  }, [currentUser, isSuperAdmin]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => {
      setStatusBanner((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  };

  const executeConfirmedDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    try {
      await pendingDelete.run();
      setPendingDelete(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  // --- AUTH HANDLERS ---
  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showMessage('success', 'Main Administrator signed in successfully.');
    } catch (err) {
      showMessage(
        'error',
        err instanceof Error ? err.message : 'Sign-in cancelled or failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawInput = staffEmail.trim();
    const pwdInput = staffPassword.trim();

    if (!rawInput || !pwdInput) {
      showMessage('error', 'Please enter your Staff User ID and password.');
      return;
    }

    setAuthLoading(true);
    let resolvedEmail = rawInput.toLowerCase();
    if (!resolvedEmail.includes('@')) {
      resolvedEmail = `${resolvedEmail.replace(/[^a-zA-Z0-9._-]/g, '_')}@crownbridge.edu.in`;
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, resolvedEmail, pwdInput);
      if (!cred.user.emailVerified && cred.user.email !== BOOTSTRAPPED_ADMIN_EMAIL) {
        showMessage(
          'error',
          'Staff email address must be verified before accessing administrative records.'
        );
      } else {
        showMessage('success', `Signed in successfully (${cred.user.email}).`);
      }
    } catch (err: unknown) {
      const authErr = err as { code?: string; message?: string };
      if (
        authErr.code === 'auth/user-not-found' ||
        authErr.code === 'auth/wrong-password' ||
        authErr.code === 'auth/invalid-credential'
      ) {
        showMessage('error', 'Invalid Staff credentials. Please check your User ID and password.');
      } else if (authErr.code === 'auth/user-disabled') {
        showMessage('error', 'This staff account has been disabled in Firebase Authentication.');
      } else {
        showMessage('error', authErr.message || 'Staff login failed. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setNotifPopoverOpen(false);
    setMobileDrawerOpen(false);
    try {
      sessionStorage.removeItem('cbis_staff_session');
      localStorage.removeItem('cbis_staff_session');
    } catch {
      // ignore
    }
    if (user) {
      await signOut(auth);
    }
    showMessage('success', 'Signed out of Admin Portal safely.');
  };

  // --- STAFF USER HANDLERS ---
  const managedStaffList = useMemo(
    () =>
      adminUsers.filter(
        (adm) =>
          !deletedStaffIds.includes(adm.uid) &&
          adm.email !== BOOTSTRAPPED_ADMIN_EMAIL &&
          adm.role !== 'super_admin'
      ),
    [adminUsers, deletedStaffIds]
  );

  const openAddStaffModal = () => {
    setEditingStaffUid(null);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserActive(true);
    setModalErrors({});
    setStaffModalOpen(true);
  };

  const openEditStaffModal = (staff: AdminProfileItem) => {
    setEditingStaffUid(staff.uid);
    setNewUserName(staff.name);
    setNewUserEmail(staff.userId || staff.email);
    setNewUserActive(staff.isActive !== false);
    setModalErrors({});
    setStaffModalOpen(true);
  };

  const handleCreateCollegeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      showMessage('error', 'Only the Super Administrator can manage staff accounts.');
      return;
    }
    const rawIdOrEmail = newUserEmail.trim();
    const rawName = newUserName.trim();
    const errs: Record<string, string> = {};
    if (!rawName) errs.staffName = 'Staff full name or department is required.';
    if (!rawIdOrEmail) errs.staffEmail = 'Staff User ID or Email is required.';

    const name = rawName || 'College Staff Administrator';
    const cleanUserId = rawIdOrEmail.includes('@') ? rawIdOrEmail.split('@')[0] : rawIdOrEmail;
    const normalizedEmail = rawIdOrEmail.includes('@')
      ? rawIdOrEmail
      : `${rawIdOrEmail.replace(/[^a-zA-Z0-9._-]/g, '_')}@crownbridge.edu.in`;

    if (rawIdOrEmail && normalizedEmail.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
      errs.staffEmail = 'Cannot overwrite the primary Super Administrator account.';
    }

    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }
    setModalErrors({});

    setUserCreating(true);
    const targetUid = editingStaffUid || sanitizeId(`staff-${cleanUserId.toLowerCase()}`);
    const staffRecord: AdminProfileItem = {
      uid: targetUid,
      userId: cleanUserId,
      email: normalizedEmail,
      name,
      isActive: Boolean(newUserActive),
      role: 'college_admin',
      createdAt: new Date().toISOString(),
    };

    if (deletedStaffIds.includes(targetUid)) {
      const updatedDeleted = deletedStaffIds.filter((id) => id !== targetUid);
      setDeletedStaffIds(updatedDeleted);
      try {
        localStorage.setItem('cbis_deleted_staff', JSON.stringify(updatedDeleted));
      } catch {
        // ignore
      }
    }

    try {
      const staffRef = doc(db, 'admins', targetUid);
      const existingSnap = await getDoc(staffRef);
      if (existingSnap.exists()) {
        await updateDoc(staffRef, {
          uid: targetUid,
          userId: cleanUserId.slice(0, 80),
          email: normalizedEmail.slice(0, 120),
          name: name.slice(0, 100),
          isActive: Boolean(newUserActive),
          role: 'college_admin',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(staffRef, {
          uid: targetUid,
          userId: cleanUserId.slice(0, 80),
          email: normalizedEmail.slice(0, 120),
          name: name.slice(0, 100),
          isActive: Boolean(newUserActive),
          role: 'college_admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setAdminUsers((prev) => {
        const idx = prev.findIndex((u) => u.uid === targetUid);
        return idx >= 0 ? prev.map((u, i) => (i === idx ? staffRecord : u)) : [staffRecord, ...prev];
      });
      setStaffModalOpen(false);
      showMessage(
        'success',
        editingStaffUid
          ? `Updated staff permissions for "${name}".`
          : `Created staff profile for "${name}" (${normalizedEmail}).`
      );
    } catch (err) {
      console.error('Error saving staff profile:', err);
      showMessage('error', 'Failed to save staff profile in Firestore.');
    } finally {
      setUserCreating(false);
    }
  };

  const handleToggleStaffActive = async (staff: AdminProfileItem) => {
    if (!isSuperAdmin) return;
    const nextActive = staff.isActive === false;
    try {
      const staffRef = doc(db, 'admins', staff.uid);
      const existingSnap = await getDoc(staffRef);
      if (existingSnap.exists()) {
        await updateDoc(staffRef, {
          isActive: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(staffRef, {
          uid: staff.uid,
          userId: (staff.userId || staff.uid).slice(0, 80),
          email: staff.email.slice(0, 120),
          name: staff.name.slice(0, 100),
          isActive: nextActive,
          role: staff.role === 'super_admin' ? 'super_admin' : 'college_admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setAdminUsers((prev) =>
        prev.map((u) => (u.uid === staff.uid ? { ...u, isActive: nextActive } : u))
      );
      showMessage(
        'success',
        `Staff account "${staff.name}" is now ${nextActive ? 'Active' : 'Disabled'}.`
      );
    } catch (err) {
      console.error('Toggle active error:', err);
      showMessage('error', 'Could not update staff active status.');
    }
  };

  const requestDeleteStaff = (staff: AdminProfileItem) => {
    setPendingDelete({
      title: 'Delete Staff Administrator?',
      description: `This will permanently revoke dashboard access for "${staff.name}" (${staff.userId || staff.email}).`,
      confirmLabel: 'Delete Staff Account',
      run: async () => {
        if (!isSuperAdmin) return;
        setDeletedStaffIds((prev) => {
          const updated = Array.from(new Set([...prev, staff.uid]));
          try {
            localStorage.setItem('cbis_deleted_staff', JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
        setAdminUsers((prev) => prev.filter((u) => u.uid !== staff.uid));
        try {
          await deleteDoc(doc(db, 'admins', staff.uid));
          showMessage('success', `Staff account "${staff.name}" deleted.`);
        } catch (err) {
          console.error('Delete staff doc error:', err);
          showMessage('error', 'Could not delete staff document from Firestore.');
        }
      },
    });
  };

  // --- SEED DEFAULTS ---
  const handleSeedDatabase = async () => {
    if (!user || !isSuperAdmin) {
      showMessage('error', 'Only the Super Administrator can trigger database sync.');
      return;
    }
    setIsSeeding(true);
    try {
      const allowedNoticeKeys = new Set([
        'title',
        'category',
        'content',
        'dateLabel',
        'isImportant',
        'authorUid',
        'createdAt',
        'updatedAt',
      ]);

      for (const notice of DEFAULT_NOTICES) {
        const noticeRef = doc(db, 'notices', notice.id);
        const existingSnap = await getDoc(noticeRef);
        const noticeFields = {
          title: notice.title.slice(0, 160),
          category: notice.category,
          content: notice.content.slice(0, 2000),
          dateLabel: notice.dateLabel.slice(0, 40),
          isImportant: Boolean(notice.isImportant),
        };

        if (existingSnap.exists()) {
          const data = existingSnap.data();
          const keysValid = Object.keys(data).every((k) => allowedNoticeKeys.has(k));
          const hasRequiredMeta = Boolean(data.createdAt && data.authorUid);
          if (keysValid && hasRequiredMeta) {
            await updateDoc(noticeRef, {
              ...noticeFields,
              updatedAt: serverTimestamp(),
            });
          } else {
            await deleteDoc(noticeRef);
            await setDoc(noticeRef, {
              ...noticeFields,
              authorUid: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          await setDoc(noticeRef, {
            ...noticeFields,
            authorUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        onNoticeSaved?.({ ...notice, authorUid: user.uid });
      }

      const allowedDownloadKeys = new Set([
        'title',
        'category',
        'fileSize',
        'fileUrl',
        'isActive',
        'sortOrder',
        'authorUid',
        'createdAt',
        'updatedAt',
      ]);

      for (const dl of DEFAULT_DOWNLOADS) {
        const dlRef = doc(db, 'downloads', dl.id);
        const existingSnap = await getDoc(dlRef);
        const sortOrderNum = Math.min(1000, Math.max(0, Number(dl.sortOrder ?? dl.order) || 1));
        const downloadFields = {
          title: dl.title.slice(0, 160),
          category: dl.category,
          fileSize: dl.fileSize.slice(0, 60),
          fileUrl: (dl.fileUrl || '#').slice(0, 2000000),
          isActive: Boolean(dl.isActive),
          sortOrder: sortOrderNum,
        };

        if (existingSnap.exists()) {
          const data = existingSnap.data();
          const keysValid = Object.keys(data).every((k) => allowedDownloadKeys.has(k));
          const hasRequiredMeta = Boolean(data.createdAt && data.authorUid);
          if (keysValid && hasRequiredMeta) {
            await updateDoc(dlRef, {
              ...downloadFields,
              updatedAt: serverTimestamp(),
            });
          } else {
            await deleteDoc(dlRef);
            await setDoc(dlRef, {
              ...downloadFields,
              authorUid: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          await setDoc(dlRef, {
            ...downloadFields,
            authorUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        onDownloadSaved?.({ ...dl, sortOrder: sortOrderNum, authorUid: user.uid });
      }

      const syncedSettings: SiteSettingsData = {
        schoolName: DEFAULT_SITE_SETTINGS.schoolName.slice(0, 120),
        tagline: DEFAULT_SITE_SETTINGS.tagline.slice(0, 160),
        heroBadge: DEFAULT_SITE_SETTINGS.heroBadge.slice(0, 120),
        academicSession: DEFAULT_SITE_SETTINGS.academicSession.slice(0, 40),
        admissionsOpenText: DEFAULT_SITE_SETTINGS.admissionsOpenText.slice(0, 160),
        locationAddress: DEFAULT_SITE_SETTINGS.locationAddress.slice(0, 250),
        contactPhone: DEFAULT_SITE_SETTINGS.contactPhone.slice(0, 40),
        contactEmail: DEFAULT_SITE_SETTINGS.contactEmail.slice(0, 100),
        hostelAvailable: Boolean(DEFAULT_SITE_SETTINGS.hostelAvailable),
        transportAvailable: Boolean(DEFAULT_SITE_SETTINGS.transportAvailable),
        campusLifeActive: DEFAULT_SITE_SETTINGS.campusLifeActive !== false,
        showResultsPortal: Boolean(DEFAULT_SITE_SETTINGS.showResultsPortal),
        resultsPortalUrl: DEFAULT_SITE_SETTINGS.resultsPortalUrl.slice(0, 300),
        customNavButtonName: DEFAULT_SITE_SETTINGS.customNavButtonName.slice(0, 60),
        customNavButtonUrl: DEFAULT_SITE_SETTINGS.customNavButtonUrl.slice(0, 300),
        customNavButtonActive: Boolean(DEFAULT_SITE_SETTINGS.customNavButtonActive),
        customHeroButtonName: DEFAULT_SITE_SETTINGS.customHeroButtonName.slice(0, 60),
        customHeroButtonUrl: DEFAULT_SITE_SETTINGS.customHeroButtonUrl.slice(0, 300),
        customHeroButtonActive: Boolean(DEFAULT_SITE_SETTINGS.customHeroButtonActive),
        publicInfoTitle: (DEFAULT_SITE_SETTINGS.publicInfoTitle || '').slice(0, 120),
        publicInfoImageUrl: (DEFAULT_SITE_SETTINGS.publicInfoImageUrl || '').slice(0, 300),
        publicInfoActive: Boolean(DEFAULT_SITE_SETTINGS.publicInfoActive),
        publicInfoDescription: (DEFAULT_SITE_SETTINGS.publicInfoDescription || '').slice(0, 300),
        noticesInitialized: true,
      };

      await setDoc(doc(db, 'siteContent', 'settings'), {
        ...syncedSettings,
        authorUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setSettingsForm(syncedSettings);
      onSettingsSaved?.(syncedSettings);

      showMessage('success', 'Official notices, downloads, and school settings synced to Firestore.');
    } catch (error: unknown) {
      console.error('Sync default data failed:', error);
      const detail = error instanceof Error ? error.message : 'Please verify administrator sign-in.';
      showMessage('error', `Failed to sync default data: ${detail}`);
    } finally {
      setIsSeeding(false);
    }
  };

  // --- NOTICE HANDLERS ---
  const openAddNoticeModal = () => {
    setEditingNoticeId(null);
    setNoticeTitle('');
    setNoticeCategory('Admissions');
    setNoticeDateLabel('October 2026');
    setNoticeContent('');
    setNoticeImportant(false);
    setModalErrors({});
    setNoticeModalOpen(true);
  };

  const openEditNoticeModal = (item: NoticeItem) => {
    setEditingNoticeId(item.id);
    setNoticeTitle(item.title);
    setNoticeCategory(item.category);
    setNoticeDateLabel(item.dateLabel);
    setNoticeContent(item.content);
    setNoticeImportant(item.isImportant);
    setModalErrors({});
    setNoticeModalOpen(true);
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentIsAdmin) {
      showMessage('error', 'Administrator permissions required to publish notices.');
      return;
    }
    const cleanTitle = noticeTitle.trim().slice(0, 160);
    const cleanContent = noticeContent.trim().slice(0, 2000);
    const cleanDate = noticeDateLabel.trim().slice(0, 40) || `Session ${siteSettings.academicSession}`;

    const errs: Record<string, string> = {};
    if (!cleanTitle) errs.noticeTitle = 'Notice headline is required.';
    if (!cleanContent) errs.noticeContent = 'Notice announcement details are required.';
    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }
    setModalErrors({});

    setSavingNotice(true);
    const docId = editingNoticeId || sanitizeId(`notice-${Date.now()}`);
    const noticeData: NoticeItem = {
      id: docId,
      title: cleanTitle,
      category: noticeCategory,
      content: cleanContent,
      dateLabel: cleanDate,
      isImportant: Boolean(noticeImportant),
      authorUid: currentUser.uid,
    };

    try {
      const noticeRef = doc(db, 'notices', docId);
      const existingSnap = await getDoc(noticeRef);
      if (existingSnap.exists()) {
        await updateDoc(noticeRef, {
          title: cleanTitle,
          category: noticeCategory,
          content: cleanContent,
          dateLabel: cleanDate,
          isImportant: Boolean(noticeImportant),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(noticeRef, {
          title: cleanTitle,
          category: noticeCategory,
          content: cleanContent,
          dateLabel: cleanDate,
          isImportant: Boolean(noticeImportant),
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onNoticeSaved?.(noticeData);
      setNoticeModalOpen(false);
      showMessage(
        'success',
        editingNoticeId
          ? 'Notice updated permanently in cloud database.'
          : 'New notice published to Notice Board.'
      );
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Could not save to database';
      showMessage('error', `Cloud write failed: ${msg}`);
    } finally {
      setSavingNotice(false);
    }
  };

  const requestDeleteNotice = (item: NoticeItem) => {
    setPendingDelete({
      title: 'Delete Official Notice?',
      description: `Permanently delete "${item.title}" from the school notice board? This cannot be undone.`,
      confirmLabel: 'Delete Notice',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        try {
          await deleteDoc(doc(db, 'notices', item.id));
          onNoticeDeleted?.(item.id);
          showMessage('success', 'Notice deleted permanently from Firestore.');
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : 'Database error';
          showMessage('error', `Cloud delete failed: ${msg}`);
        }
      },
    });
  };

  // --- PDF DOWNLOADS HANDLERS ---
  const openAddDownloadModal = () => {
    setEditingDownloadId(null);
    setDownloadTitle('');
    setDownloadCategory('Forms');
    setDownloadSize('PDF · 450 KB');
    setDownloadUrl('');
    setDownloadActive(true);
    setDownloadSortOrder(downloads.length + 1);
    setModalErrors({});
    setDownloadModalOpen(true);
  };

  const openEditDownloadModal = (item: DownloadDocItem) => {
    setEditingDownloadId(item.id);
    setDownloadTitle(item.title);
    setDownloadCategory(item.category);
    setDownloadSize(item.fileSize);
    setDownloadUrl(item.fileUrl || '');
    setDownloadActive(item.isActive !== false);
    setDownloadSortOrder(item.sortOrder ?? item.order ?? 1);
    setModalErrors({});
    setDownloadModalOpen(true);
  };

  const handlePdfFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setModalErrors((prev) => ({
        ...prev,
        downloadUrl: 'File size exceeds 15 MB. Choose a smaller PDF or paste a web URL.',
      }));
      return;
    }
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    const sizeKb = Math.round(file.size / 1024);
    const formattedSize = file.size > 1024 * 1024 ? `PDF · ${sizeMb} MB` : `PDF · ${sizeKb} KB`;
    setDownloadSize(formattedSize);
    if (!downloadTitle.trim()) {
      const rawName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setDownloadTitle(rawName.charAt(0).toUpperCase() + rawName.slice(1));
      clearModalError('downloadTitle');
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDownloadUrl(reader.result);
        clearModalError('downloadUrl');
        showMessage('success', `Loaded "${file.name}" (${formattedSize}). Save to publish.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentIsAdmin) return;
    const cleanTitle = downloadTitle.trim().slice(0, 160);
    const cleanSize = downloadSize.trim().slice(0, 60) || 'PDF · 450 KB';
    const cleanUrl = downloadUrl.trim().slice(0, 2000000) || '#';

    const errs: Record<string, string> = {};
    if (!cleanTitle) {
      errs.downloadTitle = 'Document title is required.';
    }

    const lowerUrl = cleanUrl.toLowerCase();
    if (
      lowerUrl.startsWith('javascript:') ||
      lowerUrl.startsWith('vbscript:') ||
      (lowerUrl.startsWith('data:') && !lowerUrl.startsWith('data:application/pdf;base64,'))
    ) {
      errs.downloadUrl = 'Unsupported document URL. Use an https:// link, /assets path, or PDF upload.';
    }

    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }
    setModalErrors({});

    setSavingDownload(true);
    const docId = editingDownloadId || sanitizeId(`dl-${Date.now()}`);
    const sortOrderNum = Math.min(1000, Math.max(0, Number(downloadSortOrder) || 1));
    const itemData: DownloadDocItem = {
      id: docId,
      title: cleanTitle,
      category: downloadCategory,
      fileSize: cleanSize,
      filename: `${cleanTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
      fileUrl: cleanUrl,
      isActive: Boolean(downloadActive),
      sortOrder: sortOrderNum,
      order: sortOrderNum,
      authorUid: currentUser.uid,
    };

    try {
      const downloadRef = doc(db, 'downloads', docId);
      const existingSnap = await getDoc(downloadRef);
      if (existingSnap.exists()) {
        await updateDoc(downloadRef, {
          title: cleanTitle,
          category: downloadCategory,
          fileSize: cleanSize,
          fileUrl: cleanUrl,
          isActive: Boolean(downloadActive),
          sortOrder: sortOrderNum,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(downloadRef, {
          title: cleanTitle,
          category: downloadCategory,
          fileSize: cleanSize,
          fileUrl: cleanUrl,
          isActive: Boolean(downloadActive),
          sortOrder: sortOrderNum,
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onDownloadSaved?.(itemData);
      setDownloadModalOpen(false);
      showMessage(
        'success',
        editingDownloadId ? 'PDF document updated permanently.' : `"${cleanTitle}" added to Downloads.`
      );
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Could not save to database';
      showMessage('error', `Cloud write failed: ${msg}`);
    } finally {
      setSavingDownload(false);
    }
  };

  const handleToggleDownloadActive = async (item: DownloadDocItem) => {
    if (!currentUser || !currentIsAdmin) return;
    const nextActive = item.isActive === false;
    try {
      const downloadRef = doc(db, 'downloads', item.id);
      const existingSnap = await getDoc(downloadRef);
      if (existingSnap.exists()) {
        await updateDoc(downloadRef, {
          isActive: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(downloadRef, {
          title: item.title.slice(0, 160),
          category: item.category,
          fileSize: (item.fileSize || 'PDF · 450 KB').slice(0, 60),
          fileUrl: (item.fileUrl || '#').slice(0, 2000000),
          isActive: nextActive,
          sortOrder: Math.min(1000, Math.max(0, Number(item.sortOrder ?? item.order) || 1)),
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onDownloadSaved?.({ ...item, isActive: nextActive });
      showMessage('success', `"${item.title}" set to ${nextActive ? 'Published' : 'Draft'}.`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud update failed: ${msg}`);
    }
  };

  const requestDeleteDownload = (item: DownloadDocItem) => {
    setPendingDelete({
      title: 'Delete PDF Document?',
      description: `Permanently delete "${item.title}" from the school Downloads library?`,
      confirmLabel: 'Delete Document',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        try {
          await deleteDoc(doc(db, 'downloads', item.id));
          onDownloadDeleted?.(item.id);
          showMessage('success', 'PDF document deleted permanently.');
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : 'Database error';
          showMessage('error', `Cloud delete failed: ${msg}`);
        }
      },
    });
  };

  // --- LEARNING RESOURCES HANDLERS ---
  const openAddResourceModal = () => {
    setEditingResourceId(null);
    setResTitle('');
    setResClassLevel('All Classes');
    setResSubject('General');
    setResCategory('NCERT Textbooks');
    setResUrl('https://ncert.nic.in/textbook.php');
    setResOfficialSource('NCERT Portal');
    setResDescription('');
    setResActive(true);
    setResSortOrder(learningResources.length + 1);
    setModalErrors({});
    setResourceModalOpen(true);
  };

  const openEditResourceModal = (item: LearningResourceItem) => {
    setEditingResourceId(item.id);
    setResTitle(item.title);
    setResClassLevel(item.classLevel || 'All Classes');
    setResSubject(item.subject || 'General');
    setResCategory(item.category || 'NCERT Textbooks');
    setResUrl(item.resourceUrl || '');
    setResOfficialSource(item.officialSource || 'Official Portal');
    setResDescription(item.description || '');
    setResActive(item.isActive !== false);
    setResSortOrder(item.sortOrder || 1);
    setModalErrors({});
    setResourceModalOpen(true);
  };

  const handleToggleResourceActive = async (item: LearningResourceItem) => {
    if (!currentUser || !currentIsAdmin) return;
    const nextActive = item.isActive === false;
    try {
      const resourceRef = doc(db, 'learning_resources', item.id);
      const existingSnap = await getDoc(resourceRef);
      if (existingSnap.exists()) {
        await updateDoc(resourceRef, {
          isActive: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(resourceRef, {
          title: item.title.slice(0, 200),
          classLevel: (item.classLevel || 'All Classes').slice(0, 80),
          subject: (item.subject || 'General').slice(0, 80),
          category: item.category,
          description: (item.description || '').slice(0, 1000),
          resourceUrl: (item.resourceUrl || '').slice(0, 2000000),
          officialSource: (item.officialSource || 'Official Portal').slice(0, 120),
          isActive: nextActive,
          sortOrder: Math.min(1000, Math.max(0, Number(item.sortOrder) || 1)),
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onLearningResourceSaved?.({ ...item, isActive: nextActive });
      showMessage('success', `"${item.title}" set to ${nextActive ? 'Published' : 'Draft'}.`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud update failed: ${msg}`);
    }
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentIsAdmin) return;
    const cleanTitle = resTitle.trim().slice(0, 200);
    const cleanUrl = resUrl.trim().slice(0, 1000);
    const errs: Record<string, string> = {};
    if (!cleanTitle) errs.resTitle = 'Resource or textbook title is required.';
    if (!cleanUrl) {
      errs.resUrl = 'A verified https:// or /assets resource URL is required.';
    } else {
      const lowerResUrl = cleanUrl.toLowerCase();
      if (
        lowerResUrl.startsWith('javascript:') ||
        lowerResUrl.startsWith('vbscript:') ||
        lowerResUrl.startsWith('data:')
      ) {
        errs.resUrl = 'Enter a valid https:// or internal /assets resource URL.';
      }
    }
    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }
    setModalErrors({});

    setSavingResource(true);
    const resourceId = editingResourceId || sanitizeId(`res-${Date.now()}`);
    const sortOrderNum = Math.min(1000, Math.max(0, Number(resSortOrder) || 1));
    const cleanSource = resOfficialSource.trim().slice(0, 120) || 'Official Portal';
    const cleanDesc = resDescription.trim().slice(0, 1000);
    const payload: LearningResourceItem = {
      id: resourceId,
      title: cleanTitle,
      classLevel: resClassLevel.slice(0, 80),
      subject: resSubject.slice(0, 80),
      category: resCategory,
      resourceUrl: cleanUrl,
      officialSource: cleanSource,
      description: cleanDesc,
      isActive: Boolean(resActive),
      sortOrder: sortOrderNum,
      authorUid: currentUser.uid,
    };

    try {
      const resourceRef = doc(db, 'learning_resources', resourceId);
      const existingSnap = await getDoc(resourceRef);
      if (existingSnap.exists()) {
        await updateDoc(resourceRef, {
          title: cleanTitle,
          classLevel: resClassLevel.slice(0, 80),
          subject: resSubject.slice(0, 80),
          category: resCategory,
          resourceUrl: cleanUrl,
          officialSource: cleanSource,
          description: cleanDesc,
          isActive: Boolean(resActive),
          sortOrder: sortOrderNum,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(resourceRef, {
          title: cleanTitle,
          classLevel: resClassLevel.slice(0, 80),
          subject: resSubject.slice(0, 80),
          category: resCategory,
          resourceUrl: cleanUrl,
          officialSource: cleanSource,
          description: cleanDesc,
          isActive: Boolean(resActive),
          sortOrder: sortOrderNum,
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onLearningResourceSaved?.(payload);
      setResourceModalOpen(false);
      showMessage(
        'success',
        editingResourceId ? 'Learning resource updated permanently.' : 'New learning resource added.'
      );
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud write failed: ${msg}`);
    } finally {
      setSavingResource(false);
    }
  };

  const requestDeleteResource = (item: LearningResourceItem) => {
    setPendingDelete({
      title: 'Delete Learning Resource?',
      description: `Permanently remove "${item.title}" from the CBSE & NCERT Study Hub?`,
      confirmLabel: 'Delete Resource',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        try {
          await deleteDoc(doc(db, 'learning_resources', item.id));
          onLearningResourceDeleted?.(item.id);
          showMessage('success', 'Learning resource deleted permanently.');
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : 'Database error';
          showMessage('error', `Cloud delete failed: ${msg}`);
        }
      },
    });
  };

  const handleSeedDefaultResources = async () => {
    if (!currentUser || !currentIsAdmin) return;
    setIsSeeding(true);
    try {
      const allowedResourceKeys = new Set([
        'title',
        'classLevel',
        'subject',
        'category',
        'description',
        'resourceUrl',
        'officialSource',
        'isActive',
        'sortOrder',
        'authorUid',
        'createdAt',
        'updatedAt',
      ]);

      for (const res of DEFAULT_LEARNING_RESOURCES) {
        const resourceRef = doc(db, 'learning_resources', res.id);
        const existingSnap = await getDoc(resourceRef);
        const baseFields = {
          title: res.title.slice(0, 200),
          classLevel: res.classLevel.slice(0, 80),
          subject: res.subject.slice(0, 80),
          category: res.category,
          description: res.description.slice(0, 1000),
          resourceUrl: res.resourceUrl.slice(0, 2000000),
          officialSource: res.officialSource.slice(0, 120),
          isActive: Boolean(res.isActive),
          sortOrder: Math.min(1000, Math.max(0, Number(res.sortOrder) || 1)),
        };
        if (existingSnap.exists()) {
          const data = existingSnap.data();
          const keysValid = Object.keys(data).every((k) => allowedResourceKeys.has(k));
          const hasRequiredMeta = Boolean(data.createdAt && data.authorUid);
          if (keysValid && hasRequiredMeta) {
            await updateDoc(resourceRef, { ...baseFields, updatedAt: serverTimestamp() });
          } else {
            await deleteDoc(resourceRef);
            await setDoc(resourceRef, {
              ...baseFields,
              authorUid: currentUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          await setDoc(resourceRef, {
            ...baseFields,
            authorUid: currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        onLearningResourceSaved?.(res);
      }
      showMessage('success', 'Verified NCERT & CBSE resources synced to Firestore.');
    } catch (error: unknown) {
      console.error('Sync learning resources failed:', error);
      const detail = error instanceof Error ? error.message : 'Please check permissions.';
      showMessage('error', `Failed to sync learning resources: ${detail}`);
    } finally {
      setIsSeeding(false);
    }
  };

  // --- GALLERY HANDLERS ---
  const openAddGalleryModal = () => {
    setEditingGalleryId(null);
    setGalleryTitle('');
    setGalleryCategory('Events');
    setGalleryDateLabel('October 2026');
    setGalleryType('single');
    setGalleryImageUrl('');
    setGalleryImageUrls(['', '', '']);
    setGalleryBulkUrls('');
    setGalleryDescription('');
    setGalleryActive(true);
    setGallerySortOrder(gallery.length + 1);
    setPreviewSlideIdx(0);
    setModalErrors({});
    setGalleryModalOpen(true);
  };

  const openEditGalleryModal = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGalleryTitle(item.title);
    setGalleryCategory(item.category);
    setGalleryDateLabel(item.dateLabel || `Session ${siteSettings.academicSession}`);
    setGalleryType(item.type || 'single');
    setGalleryImageUrl(item.imageUrl || '');
    if (item.imageUrls && item.imageUrls.length > 0) {
      setGalleryImageUrls([...item.imageUrls]);
      setGalleryBulkUrls(item.imageUrls.join('\n'));
    } else {
      setGalleryImageUrls([item.imageUrl || '', '', '']);
      setGalleryBulkUrls(item.imageUrl || '');
    }
    setGalleryDescription(item.description || '');
    setGalleryActive(item.isActive !== false);
    setGallerySortOrder(item.sortOrder || 1);
    setPreviewSlideIdx(0);
    setModalErrors({});
    setGalleryModalOpen(true);
  };

  const handleToggleGalleryActive = async (item: GalleryItem) => {
    if (!currentUser || !currentIsAdmin) return;
    const nextActive = item.isActive === false;
    try {
      const galleryRef = doc(db, 'gallery', item.id);
      const existingSnap = await getDoc(galleryRef);
      if (existingSnap.exists()) {
        await updateDoc(galleryRef, {
          isActive: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        const urls =
          item.imageUrls && item.imageUrls.length > 0
            ? item.imageUrls.slice(0, 20)
            : item.imageUrl
            ? [item.imageUrl]
            : [];
        await setDoc(galleryRef, {
          title: item.title.slice(0, 160),
          category: item.category,
          description: (item.description || '').slice(0, 1000),
          dateLabel: (item.dateLabel || `Session ${siteSettings.academicSession}`).slice(0, 60),
          type: item.type || 'single',
          imageUrl: (item.imageUrl || urls[0] || '').slice(0, 2000000),
          imageUrls: urls,
          isActive: nextActive,
          sortOrder: Math.min(1000, Math.max(0, Number(item.sortOrder) || 1)),
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onGallerySaved?.({ ...item, isActive: nextActive });
      showMessage('success', `"${item.title}" set to ${nextActive ? 'Published' : 'Draft'}.`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud update failed: ${msg}`);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentIsAdmin) return;
    const cleanTitle = galleryTitle.trim().slice(0, 160);
    const errs: Record<string, string> = {};
    if (!cleanTitle) {
      errs.galleryTitle = 'Photo or event title is required.';
    }

    let primaryUrl = galleryImageUrl.trim();
    let validUrls: string[] = [];

    if (galleryType === 'group') {
      validUrls = galleryImageUrls
        .map((u) => u.trim())
        .filter((u) => u.length > 0)
        .slice(0, 20);
      if (validUrls.length === 0) {
        errs.galleryMedia = 'Provide at least one image URL for this multi-slide album.';
      } else {
        primaryUrl = validUrls[0];
      }
    } else {
      if (!primaryUrl) {
        errs.galleryMedia = 'Direct image URL is required.';
      } else {
        validUrls = [primaryUrl];
      }
    }

    const hasUnsafeImg = validUrls.some((u) => {
      const lower = u.toLowerCase();
      return lower.startsWith('javascript:') || lower.startsWith('vbscript:');
    });
    if (hasUnsafeImg) {
      errs.galleryMedia = 'Invalid image URL detected. Use https:// or verified asset paths.';
    }

    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }
    setModalErrors({});

    setSavingGallery(true);
    const docId = editingGalleryId || sanitizeId(`gal-${Date.now()}`);
    const sortOrderNum = Math.min(1000, Math.max(0, Number(gallerySortOrder) || 1));
    const cleanDescription = galleryDescription.trim().slice(0, 1000);
    const cleanDateLabel = (galleryDateLabel.trim() || `Session ${siteSettings.academicSession}`).slice(0, 60);
    const itemData: GalleryItem = {
      id: docId,
      title: cleanTitle,
      category: galleryCategory,
      description: cleanDescription,
      type: galleryType,
      imageUrl: primaryUrl,
      imageUrls: validUrls,
      isActive: Boolean(galleryActive),
      sortOrder: sortOrderNum,
      dateLabel: cleanDateLabel,
      authorUid: currentUser.uid,
    };

    try {
      const galleryRef = doc(db, 'gallery', docId);
      const existingSnap = await getDoc(galleryRef);
      if (existingSnap.exists()) {
        await updateDoc(galleryRef, {
          title: cleanTitle,
          category: galleryCategory,
          description: cleanDescription,
          dateLabel: cleanDateLabel,
          type: galleryType,
          imageUrl: primaryUrl,
          imageUrls: validUrls,
          isActive: Boolean(galleryActive),
          sortOrder: sortOrderNum,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(galleryRef, {
          title: cleanTitle,
          category: galleryCategory,
          description: cleanDescription,
          dateLabel: cleanDateLabel,
          type: galleryType,
          imageUrl: primaryUrl,
          imageUrls: validUrls,
          isActive: Boolean(galleryActive),
          sortOrder: sortOrderNum,
          authorUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onGallerySaved?.(itemData);
      setGalleryModalOpen(false);
      showMessage('success', `"${cleanTitle}" saved to Campus Gallery.`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud write failed: ${msg}`);
    } finally {
      setSavingGallery(false);
    }
  };

  const requestDeleteGallery = (item: GalleryItem) => {
    setPendingDelete({
      title: 'Delete Gallery Item?',
      description: `Permanently remove "${item.title}" from Campus Life & Gallery?`,
      confirmLabel: 'Delete Item',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        try {
          await deleteDoc(doc(db, 'gallery', item.id));
          onGalleryDeleted?.(item.id);
          showMessage('success', 'Gallery item deleted permanently.');
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : 'Database error';
          showMessage('error', `Cloud delete failed: ${msg}`);
        }
      },
    });
  };

  // --- STUDENT RESULTS CRUD ---
  const handleSaveStudentResult = async (input: StudentResultFormInput): Promise<boolean> => {
    if (!currentUser || !currentIsAdmin) {
      showMessage('error', 'Administrator permissions required.');
      return false;
    }
    const cleanRoll = input.rollNumber.trim().slice(0, 40);
    const cleanName = input.studentName.trim().slice(0, 100);
    const cleanClass = input.className.trim().slice(0, 40);
    const cleanExam = input.examTitle.trim().slice(0, 100);
    const cleanSession = input.session.trim().slice(0, 20);
    const cleanRemarks = input.remarks.trim().slice(0, 300);

    if (!/^[a-zA-Z0-9_-]+$/.test(cleanRoll)) {
      showMessage('error', 'Roll number may only contain letters, numbers, hyphens, and underscores.');
      return false;
    }
    if (!cleanName || !cleanExam || !cleanSession || !cleanRemarks) {
      showMessage('error', 'Please complete all required student record fields.');
      return false;
    }

    const eng = Math.min(100, Math.max(0, Number(input.englishMarks) || 0));
    const hin = Math.min(100, Math.max(0, Number(input.hindiMarks) || 0));
    const forM = Math.min(100, Math.max(0, Number(input.foreignLangMarks) || 0));
    const ms = Math.min(100, Math.max(0, Number(input.mathScienceMarks) || 0));
    const ai = Math.min(100, Math.max(0, Number(input.aiCurriculumMarks) || 0));
    const total = eng + hin + forM + ms + ai;
    const pct = Math.round((total / 500) * 1000) / 10;
    const grade = computeGrade(pct);

    setSavingResult(true);
    const docId = input.id || sanitizeId(`res-${cleanRoll.toLowerCase()}-${Date.now()}`);
    try {
      const ref = doc(db, 'results', docId);
      const existingSnap = await getDoc(ref);
      const commonFields = {
        rollNumber: cleanRoll,
        studentName: cleanName,
        className: cleanClass,
        examTitle: cleanExam,
        session: cleanSession,
        englishMarks: eng,
        hindiMarks: hin,
        foreignLanguage: input.foreignLanguage,
        foreignLangMarks: forM,
        mathScienceMarks: ms,
        aiCurriculumMarks: ai,
        totalMarks: total,
        percentage: pct,
        grade,
        remarks: cleanRemarks,
        authorUid: currentUser.uid,
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          ...commonFields,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...commonFields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showMessage(
        'success',
        input.id ? `Updated academic record for ${cleanName}.` : `Saved academic record for ${cleanName}.`
      );
      return true;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Could not save student record: ${msg}`);
      return false;
    } finally {
      setSavingResult(false);
    }
  };

  const requestDeleteStudentResult = (item: StudentResultItem) => {
    setPendingDelete({
      title: 'Delete Student Record?',
      description: `Permanently delete academic record for "${item.studentName}" (Roll: ${item.rollNumber})?`,
      confirmLabel: 'Delete Record',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        try {
          await deleteDoc(doc(db, 'results', item.id));
          showMessage('success', `Deleted academic record for ${item.studentName}.`);
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : 'Database error';
          showMessage('error', `Cloud delete failed: ${msg}`);
        }
      },
    });
  };

  // --- SITE SETTINGS HANDLERS ---
  const buildSanitizedSettings = (
    source: SiteSettingsData,
    overrideCampusLife?: boolean
  ): SiteSettingsData => {
    const cleanSafeLink = (val?: string) => {
      const trimmed = (val || '').trim().slice(0, 300);
      const lower = trimmed.toLowerCase();
      if (
        lower.startsWith('javascript:') ||
        lower.startsWith('vbscript:') ||
        lower.startsWith('data:')
      ) {
        return '';
      }
      return trimmed;
    };

    return {
      schoolName: source.schoolName.trim().slice(0, 120) || DEFAULT_SITE_SETTINGS.schoolName,
      tagline: source.tagline.trim().slice(0, 160) || DEFAULT_SITE_SETTINGS.tagline,
      heroBadge: source.heroBadge.trim().slice(0, 120) || DEFAULT_SITE_SETTINGS.heroBadge,
      academicSession:
        source.academicSession.trim().slice(0, 40) || DEFAULT_SITE_SETTINGS.academicSession,
      admissionsOpenText:
        source.admissionsOpenText.trim().slice(0, 160) || DEFAULT_SITE_SETTINGS.admissionsOpenText,
      locationAddress:
        source.locationAddress.trim().slice(0, 250) || DEFAULT_SITE_SETTINGS.locationAddress,
      contactPhone: source.contactPhone.trim().slice(0, 40) || DEFAULT_SITE_SETTINGS.contactPhone,
      contactEmail: source.contactEmail.trim().slice(0, 100) || DEFAULT_SITE_SETTINGS.contactEmail,
      hostelAvailable: Boolean(source.hostelAvailable),
      transportAvailable: Boolean(source.transportAvailable),
      campusLifeActive:
        overrideCampusLife !== undefined ? overrideCampusLife : source.campusLifeActive !== false,
      showResultsPortal: Boolean(source.showResultsPortal),
      resultsPortalUrl: cleanSafeLink(source.resultsPortalUrl),
      customNavButtonName: (source.customNavButtonName || '').trim().slice(0, 60),
      customNavButtonUrl: cleanSafeLink(source.customNavButtonUrl),
      customNavButtonActive: Boolean(source.customNavButtonActive),
      customHeroButtonName: (source.customHeroButtonName || '').trim().slice(0, 60),
      customHeroButtonUrl: cleanSafeLink(source.customHeroButtonUrl),
      customHeroButtonActive: Boolean(source.customHeroButtonActive),
      publicInfoTitle:
        (source.publicInfoTitle || '').trim().slice(0, 120) || DEFAULT_SITE_SETTINGS.publicInfoTitle,
      publicInfoImageUrl:
        cleanSafeLink(source.publicInfoImageUrl) || DEFAULT_SITE_SETTINGS.publicInfoImageUrl,
      publicInfoActive: Boolean(source.publicInfoActive),
      publicInfoDescription: (source.publicInfoDescription || '').trim().slice(0, 300),
      noticesInitialized: true,
    };
  };

  const handleToggleCampusLifeSection = async () => {
    if (!currentUser || !currentIsAdmin) return;
    const nextVal = !(settingsForm.campusLifeActive !== false);
    const updatedSettings = buildSanitizedSettings(settingsForm, nextVal);
    try {
      await setDoc(doc(db, 'siteContent', 'settings'), {
        ...updatedSettings,
        authorUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      });
      setSettingsForm(updatedSettings);
      onSettingsSaved?.(updatedSettings);
      showMessage(
        'success',
        `Campus Life section is now ${nextVal ? 'Visible on website' : 'Hidden from website'}.`
      );
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud update failed: ${msg}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentIsAdmin) return;
    setSavingSettings(true);
    const updatedSettings = buildSanitizedSettings(settingsForm);
    try {
      await setDoc(doc(db, 'siteContent', 'settings'), {
        ...updatedSettings,
        authorUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      });
      setSettingsForm(updatedSettings);
      onSettingsSaved?.(updatedSettings);
      showMessage('success', 'Settings saved permanently to cloud database.');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Database error';
      showMessage('error', `Cloud write failed: ${msg}`);
    } finally {
      setSavingSettings(false);
    }
  };

  // --- INQUIRY HANDLERS ---
  const activeInquiries = useMemo(
    () => inquiries.filter((inq) => !deletedInquiryIds.includes(inq.id)),
    [inquiries, deletedInquiryIds]
  );

  const enrolledInquiries = useMemo(
    () => activeInquiries.filter((inq) => inq.status === 'enrolled'),
    [activeInquiries]
  );

  const newInquiries = useMemo(
    () => activeInquiries.filter((inq) => inq.status === 'new'),
    [activeInquiries]
  );

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return activeInquiries.filter((inq) => {
      if (inquiryFilter !== 'all' && inq.status !== inquiryFilter) return false;
      if (!q) return true;
      return (
        inq.studentName.toLowerCase().includes(q) ||
        inq.parentName.toLowerCase().includes(q) ||
        inq.applyingForClass.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        (inq.email || '').toLowerCase().includes(q)
      );
    });
  }, [activeInquiries, inquiryFilter, inquirySearch]);

  const handleUpdateInquiryStatus = async (
    inquiryId: string,
    newStatus: AdmissionInquiryItem['status']
  ) => {
    if (!currentUser || !currentIsAdmin) return;
    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiryId ? { ...item, status: newStatus } : item))
    );
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      showMessage('success', `Enquiry status updated to ${newStatus.toUpperCase()}.`);
    } catch {
      showMessage('error', 'Could not update enquiry status in cloud.');
    }
  };

  const requestDeleteInquiry = (inq: AdmissionInquiryItem) => {
    setPendingDelete({
      title: 'Delete Admission Enquiry?',
      description: `Permanently delete the admission enquiry for "${inq.studentName}" (Parent: ${inq.parentName})?`,
      confirmLabel: 'Delete Enquiry',
      run: async () => {
        if (!currentUser || !currentIsAdmin) return;
        setDeletedInquiryIds((prev) => {
          const updated = Array.from(new Set([...prev, inq.id]));
          try {
            localStorage.setItem('cbis_deleted_inquiries', JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
        setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
        try {
          await deleteDoc(doc(db, 'inquiries', inq.id));
          showMessage('success', 'Admission enquiry deleted permanently.');
        } catch {
          showMessage('error', 'Could not delete enquiry from database.');
        }
      },
    });
  };

  const escapeCsv = (val: string) => {
    const str = String(val ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const handleDownloadInquiriesCSV = () => {
    if (filteredInquiries.length === 0) {
      showMessage('error', 'No enquiries match the current filter to export.');
      return;
    }
    const headers = [
      'Inquiry ID',
      'Student Name',
      'Applying For Class',
      'Preferred Language',
      'Boarding Type',
      'Parent / Guardian Name',
      'Phone Number',
      'Email Address',
      'Message / Notes',
      'Status',
      'Submitted Date',
    ];
    const rows = filteredInquiries.map((inq) => [
      escapeCsv(inq.id),
      escapeCsv(inq.studentName),
      escapeCsv(inq.applyingForClass),
      escapeCsv(inq.preferredLanguage),
      escapeCsv(inq.boardingType || 'Day Scholar'),
      escapeCsv(inq.parentName),
      escapeCsv(inq.phone),
      escapeCsv(inq.email || ''),
      escapeCsv(inq.message || ''),
      escapeCsv(inq.status.toUpperCase()),
      escapeCsv(formatAdminTimestamp(inq.createdAt, '')),
    ]);
    const csvContent =
      '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Crownbridge_Admission_Inquiries_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showMessage('success', `Exported ${filteredInquiries.length} admission enquiries to CSV.`);
  };

  const handleDownloadSingleInquiry = (inq: AdmissionInquiryItem) => {
    const headers = [
      'Inquiry ID',
      'Student Name',
      'Applying For Class',
      'Preferred Language',
      'Boarding Type',
      'Parent Name',
      'Phone Number',
      'Email Address',
      'Message',
      'Status',
      'Submitted Date',
    ];
    const row = [
      escapeCsv(inq.id),
      escapeCsv(inq.studentName),
      escapeCsv(inq.applyingForClass),
      escapeCsv(inq.preferredLanguage),
      escapeCsv(inq.boardingType || 'Day Scholar'),
      escapeCsv(inq.parentName),
      escapeCsv(inq.phone),
      escapeCsv(inq.email || ''),
      escapeCsv(inq.message || ''),
      escapeCsv(inq.status.toUpperCase()),
      escapeCsv(formatAdminTimestamp(inq.createdAt, '')),
    ];
    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), row.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = (inq.studentName || 'student').replace(/[^a-zA-Z0-9_-]/g, '_');
    link.setAttribute('download', `Admission_Inquiry_${safeName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showMessage('success', `Downloaded CSV slip for ${inq.studentName}.`);
  };

  // --- FILTERED & PAGINATED DATA VIEWS ---
  const filteredNotices = useMemo(() => {
    const q = noticeSearch.trim().toLowerCase();
    return notices.filter((item) => {
      if (noticeFilterCat !== 'All' && item.category !== noticeFilterCat) return false;
      if (noticeFilterPriority === 'urgent' && !item.isImportant) return false;
      if (noticeFilterPriority === 'standard' && item.isImportant) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.dateLabel.toLowerCase().includes(q)
      );
    });
  }, [notices, noticeSearch, noticeFilterCat, noticeFilterPriority]);

  const filteredDownloads = useMemo(() => {
    const q = downloadSearch.trim().toLowerCase();
    return downloads.filter((item) => {
      if (downloadFilterCat !== 'All' && item.category !== downloadFilterCat) return false;
      const isPub = item.isActive !== false;
      if (downloadFilterStatus === 'published' && !isPub) return false;
      if (downloadFilterStatus === 'draft' && isPub) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.fileSize || '').toLowerCase().includes(q)
      );
    });
  }, [downloads, downloadSearch, downloadFilterCat, downloadFilterStatus]);

  const filteredResources = useMemo(() => {
    const q = resAdminSearch.trim().toLowerCase();
    return learningResources.filter((item) => {
      if (resAdminFilterClass !== 'All') {
        if (item.classLevel !== resAdminFilterClass && item.classLevel !== 'All Classes') {
          return false;
        }
      }
      const isPub = item.isActive !== false;
      if (resAdminFilterStatus === 'published' && !isPub) return false;
      if (resAdminFilterStatus === 'draft' && isPub) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subject || '').toLowerCase().includes(q) ||
        (item.classLevel || '').toLowerCase().includes(q) ||
        (item.officialSource || '').toLowerCase().includes(q)
      );
    });
  }, [learningResources, resAdminSearch, resAdminFilterClass, resAdminFilterStatus]);

  const filteredGallery = useMemo(() => {
    const q = gallerySearch.trim().toLowerCase();
    return gallery.filter((item) => {
      if (galleryFilterCat !== 'All' && item.category !== galleryFilterCat) return false;
      const isPub = item.isActive !== false;
      if (galleryFilterStatus === 'published' && !isPub) return false;
      if (galleryFilterStatus === 'draft' && isPub) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });
  }, [gallery, gallerySearch, galleryFilterCat, galleryFilterStatus]);

  // --- UNAUTHENTICATED / ACCESS DENIED VIEWS ---
  if (!currentUser) {
    return (
      <AdminLoginView
        loginMode={loginMode}
        setLoginMode={setLoginMode}
        staffEmail={staffEmail}
        setStaffEmail={setStaffEmail}
        staffPassword={staffPassword}
        setStaffPassword={setStaffPassword}
        authLoading={authLoading}
        statusBanner={statusBanner}
        onDismissBanner={() => setStatusBanner(null)}
        onStaffLogin={handleStaffLogin}
        onGoogleLogin={handleGoogleLogin}
        onBackToSite={onBackToSite}
      />
    );
  }

  if (!currentIsAdmin) {
    return <AdminAccessDeniedView onBackToSite={onBackToSite} onLogout={handleLogout} />;
  }

  // --- ENTERPRISE SIDEBAR NAVIGATION (CLEAN, IDENTIFIABLE MODULES) ---
  const navGroups: Array<{
    groupLabel: string;
    items: Array<{
      id: AdminModuleTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }>;
  }> = [
    {
      groupLabel: 'Overview',
      items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      groupLabel: 'Content & Academics',
      items: [
        { id: 'notices', label: 'Notice Board', icon: Bell, badge: notices.length },
        { id: 'downloads', label: 'PDF Downloads', icon: FileText, badge: downloads.length },
        {
          id: 'learningResources',
          label: 'Learning Resources',
          icon: BookOpen,
          badge: learningResources.length,
        },
        { id: 'gallery', label: 'Gallery', icon: Camera, badge: gallery.length },
      ],
    },
    {
      groupLabel: 'Admissions & System',
      items: [
        {
          id: 'admissions',
          label: 'Admissions',
          icon: Inbox,
          badge: newInquiries.length > 0 ? newInquiries.length : undefined,
        },
        { id: 'settings', label: 'Website Settings', icon: Settings },
        ...(isSuperAdmin
          ? [{ id: 'users' as AdminModuleTab, label: 'Admin Users', icon: Users }]
          : []),
      ],
    },
  ];

  const tabMeta: Record<AdminModuleTab, { group: string; title: string; subtitle: string }> = {
    overview: {
      group: 'Overview',
      title: 'Dashboard Overview',
      subtitle: `Academic Session ${siteSettings.academicSession} · Real-time school operations`,
    },
    notices: {
      group: 'Content & Academics',
      title: 'Notice Board',
      subtitle: 'Publish, edit, and prioritize official circulars for parents and students',
    },
    downloads: {
      group: 'Content & Academics',
      title: 'PDF Downloads',
      subtitle: 'Upload or link downloadable admission forms, calendars, and syllabi',
    },
    learningResources: {
      group: 'Content & Academics',
      title: 'Learning Resources',
      subtitle: 'Manage NCERT textbooks, CBSE syllabi, worksheets, and official portals',
    },
    gallery: {
      group: 'Content & Academics',
      title: 'Gallery',
      subtitle: 'Curate campus photography, multi-slide albums, and public visibility',
    },
    admissions: {
      group: 'Admissions & System',
      title: 'Admissions',
      subtitle: 'Manage parent enquiries, enrollment pipeline, and verified student academic records',
    },
    settings: {
      group: 'Admissions & System',
      title: 'Website Settings',
      subtitle: 'Configure school profile, prospectus bulletin, results portal, and custom action buttons',
    },
    users: {
      group: 'Admissions & System',
      title: 'Admin Users',
      subtitle: 'Manage College Administration staff profiles and Firebase Authentication roles',
    },
  };

  const activeMeta = tabMeta[activeTab];
  const notificationCount = newInquiries.length + notices.filter((n) => n.isImportant).length;
  const adminRoleLabel = isSuperAdmin ? 'Super Admin' : 'College Admin';

  const handleSelectNav = (tab: AdminModuleTab) => {
    if (tab === 'users' && !isSuperAdmin) return;
    setActiveTab(tab);
    setMobileDrawerOpen(false);
    setNotifPopoverOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Pagination slices
  const safeNoticePage = Math.min(
    noticePage,
    Math.max(1, Math.ceil(filteredNotices.length / PAGE_SIZE))
  );
  const pagedNotices = filteredNotices.slice(
    (safeNoticePage - 1) * PAGE_SIZE,
    safeNoticePage * PAGE_SIZE
  );

  const safeDownloadPage = Math.min(
    downloadPage,
    Math.max(1, Math.ceil(filteredDownloads.length / PAGE_SIZE))
  );
  const pagedDownloads = filteredDownloads.slice(
    (safeDownloadPage - 1) * PAGE_SIZE,
    safeDownloadPage * PAGE_SIZE
  );

  const safeResourcePage = Math.min(
    resourcePage,
    Math.max(1, Math.ceil(filteredResources.length / PAGE_SIZE))
  );
  const pagedResources = filteredResources.slice(
    (safeResourcePage - 1) * PAGE_SIZE,
    safeResourcePage * PAGE_SIZE
  );

  const safeGalleryPage = Math.min(
    galleryPage,
    Math.max(1, Math.ceil(filteredGallery.length / PAGE_SIZE))
  );
  const pagedGallery = filteredGallery.slice(
    (safeGalleryPage - 1) * PAGE_SIZE,
    safeGalleryPage * PAGE_SIZE
  );

  const safeInquiryPage = Math.min(
    inquiryPage,
    Math.max(1, Math.ceil(filteredInquiries.length / PAGE_SIZE))
  );
  const pagedInquiries = filteredInquiries.slice(
    (safeInquiryPage - 1) * PAGE_SIZE,
    safeInquiryPage * PAGE_SIZE
  );

  const renderSidebarNav = (collapsed: boolean) => (
    <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {navGroups.map((group) => (
        <div key={group.groupLabel} className="space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.11em] text-slate-400">
              {group.groupLabel}
            </div>
          )}
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 min-h-[40px] rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-white/12 text-white font-semibold shadow-[inset_3px_0_0_0_#D99B26]'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                      active
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div
      className="cb-admin-shell min-h-screen bg-[#F4F6FA] text-slate-900 flex font-sans antialiased overflow-x-clip"
      onClick={() => {
        if (notifPopoverOpen) setNotifPopoverOpen(false);
      }}
    >
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#0B1E3B] text-white border-r border-[#162F56] shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div
          className={`h-[60px] border-b border-white/10 flex items-center ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          } shrink-0`}
        >
          <button
            type="button"
            onClick={() => handleSelectNav('overview')}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <div className="cb-crest-badge w-8 h-8 rounded-md p-0.5 border border-white/25 shrink-0 flex items-center justify-center">
              <img
                src={SCHOOL_ASSETS.logo}
                alt="Crownbridge Crest"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="block font-display font-bold text-sm text-white leading-tight truncate">
                  Crownbridge Admin
                </span>
                <span className="block text-[11px] text-slate-300 leading-tight mt-0.5 truncate">
                  Session {siteSettings.academicSession}
                </span>
              </div>
            )}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="w-8 h-8 rounded-md text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {renderSidebarNav(sidebarCollapsed)}

        <div className="p-3 border-t border-white/10 shrink-0">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full h-10 rounded-md text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-2.5 py-2 rounded-md bg-white/6 border border-white/10 flex items-center gap-2 text-xs text-slate-200">
              <ShieldCheck className="w-4 h-4 text-slate-300 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-white truncate">{adminRoleLabel}</p>
                <p className="text-[10.5px] text-slate-400 truncate">
                  Session {siteSettings.academicSession}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
        >
          <div
            className="fixed inset-0 bg-[#07152B]/60"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-[276px] max-w-[85vw] bg-[#0B1E3B] text-white h-[100dvh] flex flex-col shadow-xl">
            <div className="h-[60px] px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="cb-crest-badge w-8 h-8 rounded-md p-0.5 border border-white/25 shrink-0 flex items-center justify-center">
                  <img
                    src={SCHOOL_ASSETS.logo}
                    alt="Crownbridge Crest"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <span className="block font-display font-bold text-sm text-white leading-tight truncate">
                    Crownbridge Admin
                  </span>
                  <span className="block text-[11px] text-slate-300 leading-tight truncate">
                    Session {siteSettings.academicSession}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-md text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderSidebarNav(false)}

            <div className="p-3 border-t border-white/10 space-y-2.5 shrink-0">
              <div className="px-2.5 py-2 rounded-md bg-white/6 border border-white/10 flex items-center gap-2 text-xs text-slate-200">
                <ShieldCheck className="w-4 h-4 text-slate-300 shrink-0" />
                <span className="font-semibold text-white truncate">{adminRoleLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="flex-1 px-3 py-2 min-h-[40px] rounded-md bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>View Website</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-2 min-h-[40px] rounded-md bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Enterprise Header (60px) */}
        <header className="sticky top-0 z-30 h-[60px] bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Menu + Brand/Session (Mobile & Collapsed Sidebar) / Breadcrumb (Desktop) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-9 h-9 rounded-md border border-slate-200 hover:bg-slate-50 text-[#0B1E3B] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* School Crest + Crownbridge Admin + Academic Session on Mobile/Tablet & Collapsed Sidebar */}
            <button
              type="button"
              onClick={() => handleSelectNav('overview')}
              aria-label="Go to Admin Dashboard Home"
              className={`items-center gap-2 min-w-0 text-left cursor-pointer ${
                sidebarCollapsed ? 'flex' : 'flex lg:hidden'
              }`}
            >
              <div className="cb-crest-badge w-8 h-8 rounded-md p-0.5 border border-slate-200 shrink-0 flex items-center justify-center">
                <img
                  src={SCHOOL_ASSETS.logo}
                  alt="Crownbridge Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="block font-display font-bold text-xs sm:text-sm text-[#0B1E3B] leading-tight truncate">
                  Crownbridge Admin
                </span>
                <span className="block text-[10.5px] text-slate-500 leading-tight truncate">
                  Session {siteSettings.academicSession}
                </span>
              </div>
            </button>

            {/* Desktop Contextual Breadcrumb & Session */}
            {!sidebarCollapsed && (
              <div className="hidden lg:flex items-center gap-2 text-xs min-w-0">
                <span className="font-display font-semibold text-[#0B1E3B] text-sm truncate">
                  {activeMeta.title}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="text-slate-500 font-medium whitespace-nowrap">
                  Session {siteSettings.academicSession}
                </span>
              </div>
            )}
          </div>

          {/* Right: Role Indicator + Alerts + Clearly Visible View Website & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Logged-in Role Display */}
            <span
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold text-[#0B1E3B] whitespace-nowrap"
              title={`Signed in as ${adminRoleLabel}`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{adminRoleLabel}</span>
            </span>

            {/* Notifications Bell Popover */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setNotifPopoverOpen((prev) => !prev)}
                aria-label="Admin alerts"
                aria-expanded={notifPopoverOpen}
                className={`relative w-9 h-9 rounded-md border transition-colors duration-150 flex items-center justify-center cursor-pointer ${
                  notifPopoverOpen
                    ? 'bg-[#0B1E3B] border-[#0B1E3B] text-white'
                    : 'bg-white border-slate-200 hover:border-[#0B1E3B] text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white"
                  />
                )}
              </button>

              {notifPopoverOpen && (
                <div className="fixed sm:absolute right-3 sm:right-0 top-[66px] sm:top-full sm:mt-2 w-[calc(100vw-1.5rem)] sm:w-80 bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 bg-[#0B1E3B] text-white flex items-center justify-between">
                    <span className="font-display font-semibold text-xs">Admin Alerts</span>
                    <span className="text-[11px] font-mono text-slate-200 tabular-nums">
                      {newInquiries.length} new enquiries
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {newInquiries.length === 0 && notices.filter((n) => n.isImportant).length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">
                        All caught up. No pending enquiries or urgent notices.
                      </div>
                    ) : (
                      <>
                        {newInquiries.slice(0, 3).map((inq) => (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() => {
                              setAdmissionsSubTab('inquiries');
                              handleSelectNav('admissions');
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span className="font-semibold text-[#0B1E3B]">New Enquiry</span>
                              <span className="tabular-nums">
                                {formatAdminTimestamp(inq.createdAt, 'New')}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">
                              {inq.studentName} · {inq.applyingForClass}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              Parent: {inq.parentName} ({inq.phone})
                            </p>
                          </button>
                        ))}

                        {notices
                          .filter((n) => n.isImportant)
                          .slice(0, 2)
                          .map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => handleSelectNav('notices')}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="font-semibold text-amber-800">Urgent Notice</span>
                                <span>{n.dateLabel}</span>
                              </div>
                              <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">
                                {n.title}
                              </p>
                            </button>
                          ))}
                      </>
                    )}
                  </div>

                  <div className="p-2.5 bg-slate-50 border-t border-slate-200 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAdmissionsSubTab('inquiries');
                        handleSelectNav('admissions');
                      }}
                      className="py-1.5 px-2.5 rounded-md bg-[#0B1E3B] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Open Admissions
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectNav('notices')}
                      className="py-1.5 px-2.5 rounded-md border border-slate-300 bg-white text-[#0B1E3B] text-[11px] font-semibold cursor-pointer"
                    >
                      Notice Board
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Clearly Visible View Website Button */}
            <button
              type="button"
              onClick={onBackToSite}
              className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-md border border-slate-300 hover:border-[#0B1E3B] bg-white hover:bg-slate-50 text-[#0B1E3B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              title="Open public school website"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="sm:hidden">Site</span>
              <span className="hidden sm:inline">View Website</span>
            </button>

            {/* Clearly Visible Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout of admin console"
              className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-md border border-slate-300 hover:border-red-300 hover:bg-red-50 bg-white text-slate-700 hover:text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Workspace Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] w-full mx-auto space-y-5">
          {/* Mobile Back to Dashboard Home Bar (shown on sub-modules) */}
          {activeTab !== 'overview' && (
            <div className="lg:hidden flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleSelectNav('overview')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md border border-slate-200 bg-white hover:border-[#0B1E3B] text-[#0B1E3B] text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                <span>Dashboard Home</span>
              </button>
              <span className="text-[11px] font-medium text-slate-500 truncate">
                {adminRoleLabel}
              </span>
            </div>
          )}

          {/* Clean Page Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E3B] tracking-tight">
                {activeMeta.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{activeMeta.subtitle}</p>
            </div>

            {activeTab === 'notices' && (
              <button
                type="button"
                onClick={openAddNoticeModal}
                className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Notice</span>
              </button>
            )}

            {activeTab === 'downloads' && (
              <button
                type="button"
                onClick={openAddDownloadModal}
                className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New PDF</span>
              </button>
            )}

            {activeTab === 'learningResources' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSeedDefaultResources}
                  disabled={isSeeding}
                  className="px-3.5 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:border-[#0B1E3B] text-[#0B1E3B] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isSeeding ? 'animate-spin' : ''}`} />
                  <span>{isSeeding ? 'Syncing...' : 'Sync NCERT Defaults'}</span>
                </button>
                <button
                  type="button"
                  onClick={openAddResourceModal}
                  className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Resource</span>
                </button>
              </div>
            )}

            {activeTab === 'gallery' && (
              <button
                type="button"
                onClick={openAddGalleryModal}
                className="px-4 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Photo / Album</span>
              </button>
            )}
          </div>

          {statusBanner && (
            <ToastBanner banner={statusBanner} onDismiss={() => setStatusBanner(null)} />
          )}

          {/* ============================================================== */}
          {/* MODULE 1: DASHBOARD OVERVIEW                                   */}
          {/* ============================================================== */}
          {activeTab === 'overview' && (
            <AdminOverview
              notices={notices}
              downloads={downloads}
              learningResources={learningResources}
              gallery={gallery}
              inquiries={activeInquiries}
              studentResults={studentResults}
              inquiriesLoading={inquiriesLoading}
              resultsLoading={resultsLoading}
              onNavigate={handleSelectNav}
              onQuickAddNotice={() => {
                setActiveTab('notices');
                openAddNoticeModal();
              }}
              onQuickAddDownload={() => {
                setActiveTab('downloads');
                openAddDownloadModal();
              }}
              onQuickAddResource={() => {
                setActiveTab('learningResources');
                openAddResourceModal();
              }}
              onQuickAddGallery={() => {
                setActiveTab('gallery');
                openAddGalleryModal();
              }}
              onEditNotice={(item) => {
                setActiveTab('notices');
                openEditNoticeModal(item);
              }}
              onEditDownload={(item) => {
                setActiveTab('downloads');
                openEditDownloadModal(item);
              }}
              onEditResource={(item) => {
                setActiveTab('learningResources');
                openEditResourceModal(item);
              }}
            />
          )}

          {/* ============================================================== */}
          {/* MODULE 2: NOTICE BOARD MANAGEMENT                              */}
          {/* ============================================================== */}
          {activeTab === 'notices' && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <SearchInput
                  value={noticeSearch}
                  onChange={(v) => {
                    setNoticeSearch(v);
                    setNoticePage(1);
                  }}
                  placeholder="Search notices by headline, content, or date..."
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={noticeFilterCat}
                    onChange={(e) => {
                      setNoticeFilterCat(e.target.value);
                      setNoticePage(1);
                    }}
                    aria-label="Filter notices by category"
                    className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
                  >
                    <option value="All">All Categories</option>
                    <option value="Admissions">Admissions</option>
                    <option value="Academic">Academic</option>
                    <option value="Examinations">Examinations</option>
                    <option value="Events">Events</option>
                    <option value="General">General</option>
                  </select>

                  <div className="inline-flex p-1 bg-slate-100 rounded-md">
                    {(['all', 'urgent', 'standard'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setNoticeFilterPriority(mode);
                          setNoticePage(1);
                        }}
                        className={`px-2.5 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${
                          noticeFilterPriority === mode
                            ? 'bg-white text-[#0B1E3B] shadow-2xs'
                            : 'text-slate-600 hover:text-[#0B1E3B]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
                {pagedNotices.length === 0 ? (
                  <EmptyState
                    icon={<Bell className="w-5 h-5" />}
                    title="No notices match your filter"
                    description="Publish a new notice or adjust your search criteria to view official circulars."
                    actionLabel="Add New Notice"
                    onAction={openAddNoticeModal}
                  />
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-3">Notice Headline</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Date Label</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {pagedNotices.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="px-5 py-3.5 max-w-md">
                                <div className="font-semibold text-slate-900 truncate">
                                  {item.title}
                                </div>
                                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                  {item.content}
                                </p>
                              </td>
                              <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                                {item.category}
                              </td>
                              <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap tabular-nums">
                                {item.dateLabel}
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <StatusLabel tone="published" label="Published" />
                                  {item.isImportant && <StatusLabel tone="urgent" label="Urgent" />}
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditNoticeModal(item)}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => requestDeleteNotice(item)}
                                    aria-label={`Delete ${item.title}`}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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

                    {/* Mobile Cards */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {pagedNotices.map((item) => (
                        <div key={item.id} className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span>
                              {item.category} · {item.dateLabel}
                            </span>
                            <div className="flex items-center gap-1">
                              <StatusLabel tone="published" label="Published" />
                              {item.isImportant && <StatusLabel tone="urgent" label="Urgent" />}
                            </div>
                          </div>
                          <h4 className="font-semibold text-sm text-slate-900">{item.title}</h4>
                          <p className="text-xs text-slate-600 line-clamp-2">{item.content}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => openEditNoticeModal(item)}
                              className="flex-1 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteNotice(item)}
                              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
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
                  page={safeNoticePage}
                  pageSize={PAGE_SIZE}
                  totalItems={filteredNotices.length}
                  onPageChange={setNoticePage}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODULE 3: PDF DOWNLOADS MANAGEMENT                             */}
          {/* ============================================================== */}
          {activeTab === 'downloads' && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <SearchInput
                  value={downloadSearch}
                  onChange={(v) => {
                    setDownloadSearch(v);
                    setDownloadPage(1);
                  }}
                  placeholder="Search PDFs by document title, category, or size..."
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={downloadFilterCat}
                    onChange={(e) => {
                      setDownloadFilterCat(e.target.value);
                      setDownloadPage(1);
                    }}
                    aria-label="Filter PDFs by category"
                    className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
                  >
                    <option value="All">All Categories</option>
                    <option value="Forms">Admission Forms</option>
                    <option value="Syllabus">Curriculum / Syllabus</option>
                    <option value="Calendar">Academic Calendar</option>
                    <option value="Hostel">Hostel Rules</option>
                    <option value="General">General Information</option>
                  </select>

                  <div className="inline-flex p-1 bg-slate-100 rounded-md">
                    {(['all', 'published', 'draft'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setDownloadFilterStatus(st);
                          setDownloadPage(1);
                        }}
                        className={`px-2.5 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${
                          downloadFilterStatus === st
                            ? 'bg-white text-[#0B1E3B] shadow-2xs'
                            : 'text-slate-600 hover:text-[#0B1E3B]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
                {pagedDownloads.length === 0 ? (
                  <EmptyState
                    icon={<FileText className="w-5 h-5" />}
                    title="No PDF documents found"
                    description="Upload an admission form, syllabus PDF, or calendar link to publish it for parents."
                    actionLabel="Add New PDF"
                    onAction={openAddDownloadModal}
                  />
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-3">Document Title</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">File Info</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {pagedDownloads.map((item) => {
                            const isPub = item.isActive !== false;
                            return (
                              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="px-5 py-3.5 font-semibold text-slate-900 max-w-md truncate">
                                  {item.title}
                                </td>
                                <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                                  {item.category}
                                </td>
                                <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap tabular-nums">
                                  {item.fileSize}
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <StatusLabel
                                    tone={isPub ? 'published' : 'draft'}
                                    label={isPub ? 'Published' : 'Draft'}
                                  />
                                </td>
                                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleDownloadActive(item)}
                                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold cursor-pointer"
                                    >
                                      {isPub ? 'Set Draft' : 'Publish'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditDownloadModal(item)}
                                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => requestDeleteDownload(item)}
                                      aria-label={`Delete ${item.title}`}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {pagedDownloads.map((item) => {
                        const isPub = item.isActive !== false;
                        return (
                          <div key={item.id} className="p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span>
                                {item.category} · {item.fileSize}
                              </span>
                              <StatusLabel
                                tone={isPub ? 'published' : 'draft'}
                                label={isPub ? 'Published' : 'Draft'}
                              />
                            </div>
                            <h4 className="font-semibold text-sm text-slate-900">{item.title}</h4>
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleToggleDownloadActive(item)}
                                className="px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
                              >
                                {isPub ? 'Set Draft' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDownloadModal(item)}
                                className="flex-1 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => requestDeleteDownload(item)}
                                className="px-3 py-2 min-h-[40px] rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center justify-center"
                                aria-label={`Delete ${item.title}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                <PaginationBar
                  page={safeDownloadPage}
                  pageSize={PAGE_SIZE}
                  totalItems={filteredDownloads.length}
                  onPageChange={setDownloadPage}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODULE 4: LEARNING RESOURCES MANAGEMENT                        */}
          {/* ============================================================== */}
          {activeTab === 'learningResources' && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <SearchInput
                  value={resAdminSearch}
                  onChange={(v) => {
                    setResAdminSearch(v);
                    setResourcePage(1);
                  }}
                  placeholder="Search by textbook title, subject, class, or source..."
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={resAdminFilterClass}
                    onChange={(e) => {
                      setResAdminFilterClass(e.target.value);
                      setResourcePage(1);
                    }}
                    aria-label="Filter learning resources by class"
                    className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
                  >
                    <option value="All">All Classes</option>
                    <option value="Pre-Primary">Pre-Primary</option>
                    {Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`).map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>

                  <div className="inline-flex p-1 bg-slate-100 rounded-md">
                    {(['all', 'published', 'draft'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setResAdminFilterStatus(st);
                          setResourcePage(1);
                        }}
                        className={`px-2.5 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${
                          resAdminFilterStatus === st
                            ? 'bg-white text-[#0B1E3B] shadow-2xs'
                            : 'text-slate-600 hover:text-[#0B1E3B]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
                {pagedResources.length === 0 ? (
                  <EmptyState
                    icon={<BookOpen className="w-5 h-5" />}
                    title="No learning resources found"
                    description="Add a verified NCERT textbook, CBSE syllabus, or practice worksheet link."
                    actionLabel="Add New Resource"
                    onAction={openAddResourceModal}
                  />
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-3">Resource</th>
                            <th className="px-4 py-3">Class &amp; Subject</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {pagedResources.map((item) => {
                            const isPub = item.isActive !== false;
                            return (
                              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="px-5 py-3.5 max-w-md">
                                  <div className="font-semibold text-slate-900 truncate">
                                    {item.title}
                                  </div>
                                  <a
                                    href={item.resourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] text-[#0B1E3B] hover:underline inline-flex items-center gap-1 mt-0.5 max-w-xs truncate"
                                  >
                                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span className="truncate">{item.officialSource || item.resourceUrl}</span>
                                  </a>
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <div className="font-medium text-slate-800">{item.classLevel}</div>
                                  <div className="text-[11px] text-slate-500">{item.subject}</div>
                                </td>
                                <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                                  {item.category}
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <StatusLabel
                                    tone={isPub ? 'published' : 'draft'}
                                    label={isPub ? 'Published' : 'Draft'}
                                  />
                                </td>
                                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleResourceActive(item)}
                                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold cursor-pointer"
                                    >
                                      {isPub ? 'Set Draft' : 'Publish'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditResourceModal(item)}
                                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => requestDeleteResource(item)}
                                      aria-label={`Delete ${item.title}`}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {pagedResources.map((item) => {
                        const isPub = item.isActive !== false;
                        return (
                          <div key={item.id} className="p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span>
                                {item.classLevel} · {item.subject}
                              </span>
                              <StatusLabel
                                tone={isPub ? 'published' : 'draft'}
                                label={isPub ? 'Published' : 'Draft'}
                              />
                            </div>
                            <h4 className="font-semibold text-sm text-slate-900">{item.title}</h4>
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {item.category} · {item.officialSource}
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleToggleResourceActive(item)}
                                className="px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
                              >
                                {isPub ? 'Set Draft' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditResourceModal(item)}
                                className="flex-1 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => requestDeleteResource(item)}
                                className="px-3 py-2 min-h-[40px] rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center justify-center"
                                aria-label={`Delete ${item.title}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                <PaginationBar
                  page={safeResourcePage}
                  pageSize={PAGE_SIZE}
                  totalItems={filteredResources.length}
                  onPageChange={setResourcePage}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODULE 5: CAMPUS GALLERY MANAGEMENT                            */}
          {/* ============================================================== */}
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              {/* Compact Visibility Control Row */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                    {settingsForm.campusLifeActive !== false ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-sm text-[#0B1E3B]">
                        Public Gallery Section
                      </span>
                      <StatusLabel
                        tone={settingsForm.campusLifeActive !== false ? 'published' : 'draft'}
                        label={settingsForm.campusLifeActive !== false ? 'Visible' : 'Hidden'}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      Controls whether Campus Gallery appears in the public website menu and pages.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleCampusLifeSection}
                  className="px-3.5 py-2 min-h-[38px] rounded-md border border-slate-300 bg-white hover:border-[#0B1E3B] text-[#0B1E3B] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {settingsForm.campusLifeActive !== false ? 'Hide Gallery Section' : 'Show Gallery Section'}
                </button>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <SearchInput
                  value={gallerySearch}
                  onChange={(v) => {
                    setGallerySearch(v);
                    setGalleryPage(1);
                  }}
                  placeholder="Search photos or albums by title, category, or caption..."
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={galleryFilterCat}
                    onChange={(e) => {
                      setGalleryFilterCat(e.target.value);
                      setGalleryPage(1);
                    }}
                    aria-label="Filter gallery by category"
                    className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
                  >
                    <option value="All">All Categories</option>
                    <option value="Events">Events</option>
                    <option value="Facilities">Facilities</option>
                    <option value="Campus Life">Campus Life</option>
                    <option value="Sports">Sports</option>
                    <option value="Academic">Academic</option>
                    <option value="Celebrations">Celebrations</option>
                  </select>

                  <div className="inline-flex p-1 bg-slate-100 rounded-md">
                    {(['all', 'published', 'draft'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setGalleryFilterStatus(st);
                          setGalleryPage(1);
                        }}
                        className={`px-2.5 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${
                          galleryFilterStatus === st
                            ? 'bg-white text-[#0B1E3B] shadow-2xs'
                            : 'text-slate-600 hover:text-[#0B1E3B]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
                {pagedGallery.length === 0 ? (
                  <EmptyState
                    icon={<Camera className="w-5 h-5" />}
                    title="No gallery photos found"
                    description="Add single campus photographs or multi-slide event albums."
                    actionLabel="Add Photo / Album"
                    onAction={openAddGalleryModal}
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {pagedGallery.map((item) => {
                      const isPub = item.isActive !== false;
                      return (
                        <div
                          key={item.id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-20 h-14 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.aiLab;
                                }}
                              />
                              {item.type === 'group' && (
                                <span className="absolute bottom-1 right-1 bg-[#0B1E3B]/85 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                                  {item.imageUrls?.length || 2}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                <StatusLabel
                                  tone={isPub ? 'published' : 'draft'}
                                  label={isPub ? 'Published' : 'Draft'}
                                />
                                <span>{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {item.type === 'group'
                                    ? `Carousel (${item.imageUrls?.length || 2} slides)`
                                    : 'Single Photo'}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm text-slate-900 truncate mt-1">
                                {item.title}
                              </h4>
                              {item.description && (
                                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleGalleryActive(item)}
                              className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold cursor-pointer"
                            >
                              {isPub ? 'Set Draft' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditGalleryModal(item)}
                              className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteGallery(item)}
                              aria-label={`Delete ${item.title}`}
                              className="p-2 min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <PaginationBar
                  page={safeGalleryPage}
                  pageSize={PAGE_SIZE}
                  totalItems={filteredGallery.length}
                  onPageChange={setGalleryPage}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODULE 6: ADMISSIONS (INQUIRIES + ENROLLED / ACADEMIC RECORDS) */}
          {/* ============================================================== */}
          {activeTab === 'admissions' && (
            <div className="space-y-4">
              {/* Sub-Tab Switcher */}
              <div
                role="tablist"
                aria-label="Admissions views"
                className="bg-white rounded-lg border border-slate-200 p-1.5 flex flex-wrap gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={admissionsSubTab === 'inquiries'}
                  onClick={() => setAdmissionsSubTab('inquiries')}
                  className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    admissionsSubTab === 'inquiries'
                      ? 'bg-[#0B1E3B] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1E3B]'
                  }`}
                >
                  Admission Enquiries ({activeInquiries.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={admissionsSubTab === 'students'}
                  onClick={() => setAdmissionsSubTab('students')}
                  className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    admissionsSubTab === 'students'
                      ? 'bg-[#0B1E3B] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1E3B]'
                  }`}
                >
                  Enrolled &amp; Academic Records ({enrolledInquiries.length + studentResults.length})
                </button>
              </div>

              {admissionsSubTab === 'students' ? (
                <AdminStudentsSection
                  enrolledInquiries={enrolledInquiries}
                  studentResults={studentResults}
                  inquiriesLoading={inquiriesLoading}
                  resultsLoading={resultsLoading}
                  defaultSession={siteSettings.academicSession}
                  savingResult={savingResult}
                  onSaveResult={handleSaveStudentResult}
                  onRequestDeleteResult={requestDeleteStudentResult}
                  onUpdateInquiryStatus={handleUpdateInquiryStatus}
                  onDownloadSingleInquiry={handleDownloadSingleInquiry}
                />
              ) : (
                <div className="space-y-4">
                  <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                      <SearchInput
                        value={inquirySearch}
                        onChange={(v) => {
                          setInquirySearch(v);
                          setInquiryPage(1);
                        }}
                        placeholder="Search student, parent, class, phone, or email..."
                      />
                      <div className="inline-flex p-1 bg-slate-100 rounded-md overflow-x-auto max-w-full">
                        {(['all', 'new', 'contacted', 'enrolled', 'archived'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              setInquiryFilter(st);
                              setInquiryPage(1);
                            }}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold capitalize whitespace-nowrap cursor-pointer ${
                              inquiryFilter === st
                                ? 'bg-white text-[#0B1E3B] shadow-2xs'
                                : 'text-slate-600 hover:text-[#0B1E3B]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadInquiriesCSV}
                      disabled={filteredInquiries.length === 0}
                      className="px-4 py-2 min-h-[40px] rounded-md bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV ({filteredInquiries.length})</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(11,30,59,0.04)]">
                    {inquiriesLoading ? (
                      <div className="p-8 text-center text-xs text-slate-500">
                        Loading admission enquiries from database...
                      </div>
                    ) : pagedInquiries.length === 0 ? (
                      <EmptyState
                        icon={<Inbox className="w-5 h-5" />}
                        title="No admission enquiries found"
                        description="Enquiries submitted by parents on the public Admissions page will appear here in real time."
                      />
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="px-5 py-3">Applicant</th>
                                <th className="px-4 py-3">Class &amp; Preferences</th>
                                <th className="px-4 py-3">Guardian Contact</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                              {pagedInquiries.map((inq) => (
                                <tr key={inq.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="px-5 py-3.5 max-w-xs">
                                    <div className="font-semibold text-slate-900">
                                      {inq.studentName}
                                    </div>
                                    <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                      {formatAdminTimestamp(inq.createdAt, 'Submitted')}
                                    </div>
                                    {inq.message && (
                                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-1 italic">
                                        &ldquo;{inq.message}&rdquo;
                                      </p>
                                    )}
                                  </td>
                                  <td className="px-4 py-3.5 whitespace-nowrap">
                                    <div className="font-medium text-slate-800">
                                      {inq.applyingForClass}
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                      {inq.preferredLanguage} · {inq.boardingType || 'Day Scholar'}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5">
                                    <div className="font-medium text-slate-800">{inq.parentName}</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                      <a
                                        href={`tel:${inq.phone}`}
                                        className="text-[#0B1E3B] font-semibold hover:underline"
                                      >
                                        {inq.phone}
                                      </a>
                                      {inq.email ? ` · ${inq.email}` : ''}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5 whitespace-nowrap">
                                    <select
                                      value={inq.status}
                                      onChange={(e) =>
                                        handleUpdateInquiryStatus(
                                          inq.id,
                                          e.target.value as AdmissionInquiryItem['status']
                                        )
                                      }
                                      aria-label={`Status for ${inq.studentName}`}
                                      className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-md bg-white cursor-pointer"
                                    >
                                      <option value="new">New</option>
                                      <option value="contacted">Contacted</option>
                                      <option value="enrolled">Enrolled</option>
                                      <option value="archived">Archived</option>
                                    </select>
                                  </td>
                                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleDownloadSingleInquiry(inq)}
                                        className="px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-[#0B1E3B] text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>CSV</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => requestDeleteInquiry(inq)}
                                        aria-label={`Delete enquiry for ${inq.studentName}`}
                                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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

                        {/* Mobile Cards */}
                        <div className="md:hidden divide-y divide-slate-100">
                          {pagedInquiries.map((inq) => (
                            <div key={inq.id} className="p-4 space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-sm text-slate-900 truncate">
                                    {inq.studentName}
                                  </h4>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {inq.applyingForClass} · {inq.preferredLanguage} ·{' '}
                                    {inq.boardingType || 'Day Scholar'}
                                  </p>
                                </div>
                                <StatusLabel
                                  tone={
                                    inq.status === 'new'
                                      ? 'warning'
                                      : inq.status === 'enrolled'
                                      ? 'published'
                                      : 'info'
                                  }
                                  label={inq.status.charAt(0).toUpperCase() + inq.status.slice(1)}
                                />
                              </div>

                              <div className="text-xs text-slate-600 space-y-1">
                                <p>
                                  Parent:{' '}
                                  <span className="font-medium text-slate-900">
                                    {inq.parentName}
                                  </span>
                                </p>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <a
                                    href={`tel:${inq.phone}`}
                                    className="inline-flex items-center gap-1 text-[#0B1E3B] font-semibold tabular-nums"
                                  >
                                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                                    <span>{inq.phone}</span>
                                  </a>
                                  {inq.email && (
                                    <span className="text-slate-500 truncate">{inq.email}</span>
                                  )}
                                </div>
                                {inq.message && (
                                  <p className="text-xs text-slate-500 italic">
                                    &ldquo;{inq.message}&rdquo;
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <select
                                  value={inq.status}
                                  onChange={(e) =>
                                    handleUpdateInquiryStatus(
                                      inq.id,
                                      e.target.value as AdmissionInquiryItem['status']
                                    )
                                  }
                                  className="flex-1 px-3 py-2 min-h-[40px] text-xs font-semibold border border-slate-300 rounded-md bg-white"
                                >
                                  <option value="new">New</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="enrolled">Enrolled</option>
                                  <option value="archived">Archived</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadSingleInquiry(inq)}
                                  className="px-3 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>CSV</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestDeleteInquiry(inq)}
                                  aria-label={`Delete enquiry for ${inq.studentName}`}
                                  className="px-3 py-2 min-h-[40px] rounded-md border border-red-200 bg-red-50 text-red-700 inline-flex items-center justify-center"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    <PaginationBar
                      page={safeInquiryPage}
                      pageSize={PAGE_SIZE}
                      totalItems={filteredInquiries.length}
                      onPageChange={setInquiryPage}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* MODULE 7: WEBSITE SETTINGS HUB                                 */}
          {/* ============================================================== */}
          {activeTab === 'settings' && (
            <AdminWebsiteSettingsHub
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              onSaveSettings={handleSaveSettings}
              savingSettings={savingSettings}
              isSuperAdmin={isSuperAdmin}
              isSeeding={isSeeding}
              onSeedDatabase={handleSeedDatabase}
            />
          )}

          {/* ============================================================== */}
          {/* MODULE 8: ADMIN USERS (SUPER ADMIN ONLY)                       */}
          {/* ============================================================== */}
          {activeTab === 'users' && isSuperAdmin && (
            <AdminUsersSection
              isSuperAdmin={isSuperAdmin}
              managedStaffList={managedStaffList}
              onOpenAddStaff={openAddStaffModal}
              onEditStaff={openEditStaffModal}
              onToggleStaffActive={handleToggleStaffActive}
              onRequestDeleteStaff={requestDeleteStaff}
            />
          )}
        </main>
      </div>

      {/* ================================================================== */}
      {/* MODAL 1: ADD / EDIT NOTICE                                         */}
      {/* ================================================================== */}
      <AdminModal
        open={noticeModalOpen}
        title={editingNoticeId ? 'Edit Official Notice' : 'Publish New Notice'}
        subtitle="Published notices appear live on the public Notice Board and notification bell."
        onClose={() => setNoticeModalOpen(false)}
      >
        <form onSubmit={handleSaveNotice} noValidate className="space-y-5">
          <FormSection
            title="Notice Metadata"
            description="Headline, announcement category, and display date shown on the circular."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Notice Headline *
              </label>
              <input
                type="text"
                maxLength={160}
                value={noticeTitle}
                onChange={(e) => {
                  setNoticeTitle(e.target.value);
                  clearModalError('noticeTitle');
                }}
                placeholder="e.g. Admissions Schedule for Academic Session 2027-28"
                aria-invalid={Boolean(modalErrors.noticeTitle)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none ${
                  modalErrors.noticeTitle
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.noticeTitle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value as NoticeItem['category'])}
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="Admissions">Admissions</option>
                  <option value="Academic">Academic</option>
                  <option value="Examinations">Examinations</option>
                  <option value="Events">Events</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Date Display Label
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={noticeDateLabel}
                  onChange={(e) => setNoticeDateLabel(e.target.value)}
                  placeholder="e.g. October 2026"
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
                />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Announcement Content & Priority"
            description="Complete official message for parents and students."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Notice Details *
              </label>
              <textarea
                rows={5}
                maxLength={2000}
                value={noticeContent}
                onChange={(e) => {
                  setNoticeContent(e.target.value);
                  clearModalError('noticeContent');
                }}
                placeholder="Enter complete notice announcement details..."
                aria-invalid={Boolean(modalErrors.noticeContent)}
                className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none ${
                  modalErrors.noticeContent
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.noticeContent} />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={noticeImportant}
                onChange={(e) => setNoticeImportant(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>Mark as Priority / Urgent Notice</span>
            </label>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setNoticeModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingNotice}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              {savingNotice
                ? 'Saving...'
                : editingNoticeId
                ? 'Save Notice Changes'
                : 'Publish Notice'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================== */}
      {/* MODAL 2: ADD / EDIT PDF DOWNLOAD                                   */}
      {/* ================================================================== */}
      <AdminModal
        open={downloadModalOpen}
        title={editingDownloadId ? 'Edit PDF Document' : 'Add Downloadable PDF'}
        subtitle="Upload a PDF from your device or paste a verified document URL."
        onClose={() => setDownloadModalOpen(false)}
      >
        <form onSubmit={handleSaveDownload} noValidate className="space-y-5">
          <FormSection
            title="Document Details"
            description="Title, category classification, and displayed file size."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Document Title *
              </label>
              <input
                type="text"
                maxLength={160}
                value={downloadTitle}
                onChange={(e) => {
                  setDownloadTitle(e.target.value);
                  clearModalError('downloadTitle');
                }}
                placeholder="e.g. Class 1-10 Syllabus Guide (2027-28)"
                aria-invalid={Boolean(modalErrors.downloadTitle)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none ${
                  modalErrors.downloadTitle
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.downloadTitle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={downloadCategory}
                  onChange={(e) =>
                    setDownloadCategory(e.target.value as DownloadDocItem['category'])
                  }
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="Forms">Admission Forms</option>
                  <option value="Syllabus">Curriculum / Syllabus</option>
                  <option value="Calendar">Academic Calendar</option>
                  <option value="Hostel">Hostel Rules</option>
                  <option value="General">General Information</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  File Size Label
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={downloadSize}
                  onChange={(e) => setDownloadSize(e.target.value)}
                  placeholder="e.g. PDF · 450 KB"
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
                />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="File Source"
            description="Upload a PDF file (up to 15 MB) or link to a hosted document URL."
          >
            <div className="p-3.5 bg-slate-50 rounded-md border border-slate-200 space-y-2">
              <label className="block text-xs font-semibold text-[#0B1E3B]">
                Option A: Upload PDF from Device
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfFileUpload}
                className="block w-full text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#0B1E3B] file:text-white hover:file:bg-[#14305C] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Option B: Document Web Link / URL
              </label>
              <input
                type="text"
                value={downloadUrl.startsWith('data:') ? 'Local PDF loaded from device' : downloadUrl}
                onChange={(e) => {
                  setDownloadUrl(e.target.value);
                  clearModalError('downloadUrl');
                }}
                placeholder="https://... or leave as is if PDF uploaded above"
                aria-invalid={Boolean(modalErrors.downloadUrl)}
                className={`w-full px-3 py-2 min-h-[40px] text-xs font-mono border rounded-md focus:outline-none ${
                  modalErrors.downloadUrl
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.downloadUrl} />
            </div>
          </FormSection>

          <FormSection title="Publishing Controls">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={downloadActive}
                  onChange={(e) => setDownloadActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <span>Publish immediately (uncheck for Draft)</span>
              </label>

              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={downloadSortOrder}
                  onChange={(e) => setDownloadSortOrder(Number(e.target.value) || 1)}
                  className="w-16 px-2 py-1 text-xs font-mono border border-slate-300 rounded-md text-center"
                />
              </div>
            </div>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDownloadModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingDownload}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              {savingDownload
                ? 'Saving...'
                : editingDownloadId
                ? 'Update Document'
                : 'Save PDF Document'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================== */}
      {/* MODAL 3: ADD / EDIT LEARNING RESOURCE                              */}
      {/* ================================================================== */}
      <AdminModal
        open={resourceModalOpen}
        title={editingResourceId ? 'Edit Learning Resource' : 'Add Learning Resource'}
        subtitle="Publish verified NCERT textbooks, CBSE syllabi, or study worksheets."
        onClose={() => setResourceModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveResource} noValidate className="space-y-5">
          <FormSection
            title="Academic Classification"
            description="Title, target grade level, subject, and study category."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resource / Textbook Title *
              </label>
              <input
                type="text"
                maxLength={200}
                value={resTitle}
                onChange={(e) => {
                  setResTitle(e.target.value);
                  clearModalError('resTitle');
                }}
                placeholder="e.g. Class 6 Curiosity (NCERT Science)"
                aria-invalid={Boolean(modalErrors.resTitle)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none ${
                  modalErrors.resTitle
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.resTitle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Class Level *
                </label>
                <select
                  value={resClassLevel}
                  onChange={(e) => setResClassLevel(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="All Classes">All Classes</option>
                  <option value="Pre-Primary">Pre-Primary</option>
                  {Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`).map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject *</label>
                <select
                  value={resSubject}
                  onChange={(e) => setResSubject(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Social Science">Social Science</option>
                  <option value="EVS">EVS</option>
                  <option value="Sanskrit">Sanskrit</option>
                  <option value="AI & STEM">AI &amp; STEM</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={resCategory}
                  onChange={(e) =>
                    setResCategory(e.target.value as LearningResourceItem['category'])
                  }
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="NCERT Textbooks">NCERT Textbooks</option>
                  <option value="Worksheets & Practice">Worksheets &amp; Practice</option>
                  <option value="CBSE Syllabus">CBSE Syllabus</option>
                  <option value="Sample Papers">Sample Papers</option>
                  <option value="Digital Interactive">Digital Interactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Official Source Name
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={resOfficialSource}
                  onChange={(e) => setResOfficialSource(e.target.value)}
                  placeholder="e.g. NCERT Portal, DIKSHA"
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
                />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Resource Link & Summary"
            description="Official portal destination and brief chapter coverage notes."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resource URL *
              </label>
              <input
                type="url"
                value={resUrl}
                onChange={(e) => {
                  setResUrl(e.target.value);
                  clearModalError('resUrl');
                }}
                placeholder="https://ncert.nic.in/textbook.php"
                aria-invalid={Boolean(modalErrors.resUrl)}
                className={`w-full px-3 py-2 min-h-[40px] text-xs font-mono border rounded-md focus:outline-none ${
                  modalErrors.resUrl
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.resUrl} />
              <div className="flex items-center gap-1.5 flex-wrap mt-2">
                <span className="text-[11px] text-slate-500 font-medium">Quick Fill:</span>
                {[
                  { label: 'NCERT Portal', url: 'https://ncert.nic.in/textbook.php' },
                  { label: 'DIKSHA', url: 'https://diksha.gov.in/' },
                  { label: 'CBSE Academic', url: 'https://cbseacademic.nic.in/' },
                  { label: 'ePathshala', url: 'https://epathshala.nic.in/' },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setResUrl(s.url);
                      setResOfficialSource(s.label);
                      clearModalError('resUrl');
                    }}
                    className="text-[11px] px-2 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Brief Description
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={resDescription}
                onChange={(e) => setResDescription(e.target.value)}
                placeholder="Summary of study guide or chapter coverage..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
          </FormSection>

          <FormSection title="Publishing Controls">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={resActive}
                  onChange={(e) => setResActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <span>Publish to Study Hub (uncheck for Draft)</span>
              </label>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={resSortOrder}
                  onChange={(e) => setResSortOrder(Number(e.target.value) || 1)}
                  className="w-16 px-2 py-1 text-xs font-mono border border-slate-300 rounded-md text-center"
                />
              </div>
            </div>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setResourceModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingResource}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              {savingResource
                ? 'Saving...'
                : editingResourceId
                ? 'Update Resource'
                : 'Save Resource'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================== */}
      {/* MODAL 4: ADD / EDIT CAMPUS GALLERY ITEM                            */}
      {/* ================================================================== */}
      <AdminModal
        open={galleryModalOpen}
        title={editingGalleryId ? 'Edit Gallery Photo / Album' : 'Add Campus Photo or Album'}
        subtitle="Add a single campus photo or a multi-slide event carousel."
        onClose={() => setGalleryModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveGallery} noValidate className="space-y-5">
          <FormSection
            title="Album Information"
            description="Event headline, category, and display date."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Photo / Event Title *
              </label>
              <input
                type="text"
                maxLength={160}
                value={galleryTitle}
                onChange={(e) => {
                  setGalleryTitle(e.target.value);
                  clearModalError('galleryTitle');
                }}
                placeholder="e.g. AI Robotics & STEM Studio Exhibition"
                aria-invalid={Boolean(modalErrors.galleryTitle)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none ${
                  modalErrors.galleryTitle
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.galleryTitle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={galleryCategory}
                  onChange={(e) => setGalleryCategory(e.target.value as GalleryItem['category'])}
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B1E3B]"
                >
                  <option value="Events">Events</option>
                  <option value="Facilities">Facilities</option>
                  <option value="Campus Life">Campus Life</option>
                  <option value="Sports">Sports</option>
                  <option value="Academic">Academic</option>
                  <option value="Celebrations">Celebrations</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Date / Session Label
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={galleryDateLabel}
                  onChange={(e) => setGalleryDateLabel(e.target.value)}
                  placeholder="e.g. October 2026"
                  className="w-full px-3 py-2 min-h-[40px] text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
                />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Photography Media"
            description="Choose a single featured photograph or a multi-slide event carousel."
          >
            {/* Display Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => {
                  setGalleryType('single');
                  clearModalError('galleryMedia');
                }}
                className={`py-2 px-3 rounded text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  galleryType === 'single'
                    ? 'bg-white text-[#0B1E3B] shadow-2xs'
                    : 'text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                <span>Single Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGalleryType('group');
                  clearModalError('galleryMedia');
                  if (galleryImageUrls.length < 2) {
                    setGalleryImageUrls([galleryImageUrl || '', '', '']);
                  }
                }}
                className={`py-2 px-3 rounded text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  galleryType === 'group'
                    ? 'bg-white text-[#0B1E3B] shadow-2xs'
                    : 'text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>Multi-Slide Album</span>
              </button>
            </div>

            {galleryType === 'single' ? (
              <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-md border border-slate-200">
                <label className="block text-xs font-semibold text-[#0B1E3B]">
                  Direct Image URL *
                </label>
                <input
                  type="url"
                  value={galleryImageUrl}
                  onChange={(e) => {
                    setGalleryImageUrl(e.target.value);
                    clearModalError('galleryMedia');
                  }}
                  placeholder="https://i.ibb.co/..."
                  aria-invalid={Boolean(modalErrors.galleryMedia)}
                  className={`w-full px-3 py-2 text-xs font-mono bg-white border rounded-md focus:outline-none ${
                    modalErrors.galleryMedia
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-slate-300 focus:border-[#0B1E3B]'
                  }`}
                />
                <FieldError message={modalErrors.galleryMedia} />
                {galleryImageUrl && (
                  <div className="rounded-md overflow-hidden border border-slate-200 bg-slate-100 h-36">
                    <img
                      src={galleryImageUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.aiLab;
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 p-3.5 bg-slate-50 rounded-md border border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B1E3B]">Album Slides (Up to 20)</span>
                  <button
                    type="button"
                    onClick={() => setGalleryImageUrls([...galleryImageUrls, ''])}
                    className="text-xs font-semibold text-[#0B1E3B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slide</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {galleryImageUrls.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-12 text-[11px] font-mono text-slate-500 shrink-0">
                        #{idx + 1}
                      </span>
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => {
                          const copy = [...galleryImageUrls];
                          copy[idx] = e.target.value;
                          setGalleryImageUrls(copy);
                          clearModalError('galleryMedia');
                        }}
                        placeholder={`https://... (Slide ${idx + 1})`}
                        className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md"
                      />
                      {galleryImageUrls.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryImageUrls(galleryImageUrls.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label={`Remove slide ${idx + 1}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <FieldError message={modalErrors.galleryMedia} />

                <div className="pt-2 border-t border-slate-200">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Bulk Paste Image URLs (one per line)
                  </label>
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      value={galleryBulkUrls}
                      onChange={(e) => setGalleryBulkUrls(e.target.value)}
                      placeholder="https://...\nhttps://..."
                      className="flex-1 p-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const lines = galleryBulkUrls
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean);
                        if (lines.length > 0) {
                          setGalleryImageUrls(lines);
                          setPreviewSlideIdx(0);
                          clearModalError('galleryMedia');
                        }
                      }}
                      className="px-3 py-1.5 bg-[#0B1E3B] text-white text-xs font-semibold rounded-md shrink-0 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {galleryImageUrls.filter((u) => u.trim()).length > 0 && (
                  <div className="relative rounded-md overflow-hidden h-36 bg-slate-900">
                    <img
                      src={
                        galleryImageUrls.filter((u) => u.trim())[
                          previewSlideIdx % galleryImageUrls.filter((u) => u.trim()).length
                        ]
                      }
                      alt="Slide preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.aiLab;
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const valid = galleryImageUrls.filter((u) => u.trim());
                        setPreviewSlideIdx((prev) => (prev > 0 ? prev - 1 : valid.length - 1));
                      }}
                      aria-label="Previous slide"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const valid = galleryImageUrls.filter((u) => u.trim());
                        setPreviewSlideIdx((prev) => (prev + 1) % valid.length);
                      }}
                      aria-label="Next slide"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Caption</label>
              <textarea
                rows={2}
                maxLength={300}
                value={galleryDescription}
                onChange={(e) => setGalleryDescription(e.target.value)}
                placeholder="Short caption for parents and visitors..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B]"
              />
            </div>
          </FormSection>

          <FormSection title="Publishing Controls">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={galleryActive}
                  onChange={(e) => setGalleryActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <span>Publish to Campus Gallery</span>
              </label>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>Order:</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={gallerySortOrder}
                  onChange={(e) => setGallerySortOrder(Number(e.target.value) || 1)}
                  className="w-16 px-2 py-1 text-xs font-mono border border-slate-300 rounded-md text-center"
                />
              </div>
            </div>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setGalleryModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingGallery}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              {savingGallery
                ? 'Saving...'
                : editingGalleryId
                ? 'Update Gallery Item'
                : 'Publish Gallery Item'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================== */}
      {/* MODAL 5: ADD / EDIT STAFF ADMINISTRATOR                            */}
      {/* ================================================================== */}
      <AdminModal
        open={staffModalOpen}
        title={editingStaffUid ? 'Edit Staff Administrator' : 'Add Staff Administrator'}
        subtitle="Creates a College Administration role profile in Firestore for Firebase Auth sign-in."
        onClose={() => setStaffModalOpen(false)}
      >
        <form onSubmit={handleCreateCollegeAdmin} noValidate className="space-y-5">
          <FormSection
            title="Administrator Identity"
            description="Staff name, department, and authorized Firebase Authentication email or ID."
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Staff Full Name / Department *
              </label>
              <input
                type="text"
                maxLength={100}
                value={newUserName}
                onChange={(e) => {
                  setNewUserName(e.target.value);
                  clearModalError('staffName');
                }}
                placeholder="e.g. Digambar Singh (School Administration)"
                aria-invalid={Boolean(modalErrors.staffName)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm border rounded-md focus:outline-none ${
                  modalErrors.staffName
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.staffName} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Staff User ID or Email *
              </label>
              <input
                type="text"
                maxLength={120}
                value={newUserEmail}
                onChange={(e) => {
                  setNewUserEmail(e.target.value);
                  clearModalError('staffEmail');
                }}
                placeholder="e.g. digambar_singh or office@crownbridge.edu.in"
                aria-invalid={Boolean(modalErrors.staffEmail)}
                className={`w-full px-3 py-2 min-h-[40px] text-sm font-mono border rounded-md focus:outline-none ${
                  modalErrors.staffEmail
                    ? 'border-red-400 focus:border-red-600'
                    : 'border-slate-300 focus:border-[#0B1E3B]'
                }`}
              />
              <FieldError message={modalErrors.staffEmail} />
            </div>
          </FormSection>

          <FormSection title="Access Status">
            <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                Passwords are never stored in Firestore. Ensure the staff member&apos;s email account is registered in Firebase Authentication.
              </span>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newUserActive}
                onChange={(e) => setNewUserActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300"
              />
              <span>Account active (allow staff dashboard access)</span>
            </label>
          </FormSection>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setStaffModalOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={userCreating}
              className="px-5 py-2 min-h-[40px] rounded-md bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>
                {userCreating
                  ? 'Saving...'
                  : editingStaffUid
                  ? 'Save Changes'
                  : 'Create Staff Account'}
              </span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================== */}
      {/* FLOATING BACK TO TOP & HOME CONTROLS (MOBILE + SCROLL)             */}
      {/* ================================================================== */}
      {showBackToTop && (
        <div className="fixed bottom-5 right-4 sm:right-6 z-30 flex items-center gap-2">
          {activeTab !== 'overview' && (
            <button
              type="button"
              onClick={() => handleSelectNav('overview')}
              aria-label="Back to Dashboard Home"
              className="lg:hidden h-10 px-3.5 rounded-md bg-white border border-slate-300 text-[#0B1E3B] shadow-md hover:border-[#0B1E3B] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <Home className="w-4 h-4 text-slate-500" />
              <span>Home</span>
            </button>
          )}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className="h-10 px-3.5 rounded-md bg-[#0B1E3B] hover:bg-[#14305C] text-white border border-white/15 shadow-md inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Top</span>
          </button>
        </div>
      )}

      {/* ================================================================== */}
      {/* GLOBAL CONFIRMATION DIALOG FOR DESTRUCTIVE ACTIONS                 */}
      {/* ================================================================== */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title || 'Confirm Delete'}
        description={pendingDelete?.description || 'This action cannot be undone.'}
        confirmLabel={pendingDelete?.confirmLabel || 'Delete Permanently'}
        busy={deleteBusy}
        onConfirm={executeConfirmedDelete}
        onCancel={() => !deleteBusy && setPendingDelete(null)}
      />
    </div>
  );
}
