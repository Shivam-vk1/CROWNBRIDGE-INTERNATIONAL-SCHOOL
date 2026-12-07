/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Palette,
  Phone,
  Sun,
  X,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
} from './firebase';
import {
  DEFAULT_DOWNLOADS,
  DEFAULT_GALLERY,
  DEFAULT_LEARNING_RESOURCES,
  DEFAULT_SITE_SETTINGS,
  DownloadDocItem,
  GalleryItem,
  LearningResourceItem,
  NoticeItem,
  SCHOOL_ASSETS,
  SiteSettingsData,
} from './data/schoolData';
import {
  PageLoadingFallback,
  PageTransition,
  RouteProgressBar,
  resetScrollToTop,
} from './components/RouteTransition';
import {
  applyImageFallbackOnce,
  formatTelHref,
  resolveInternalRoute,
  resolveSafeUrl,
} from './utils/urlHelpers';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import AcademicsPage from './pages/AcademicsPage';
import ClassesPage from './pages/ClassesPage';
import FacilitiesPage from './pages/FacilitiesPage';
import TransportPage from './pages/TransportPage';
import GalleryPage from './pages/GalleryPage';
import NoticesPage from './pages/NoticesPage';
import DownloadsPage from './pages/DownloadsPage';
import AdmissionsPage from './pages/AdmissionsPage';
import ContactPage from './pages/ContactPage';
import LearningResourcesSection from './components/LearningResourcesSection';

// Keep heavy AdminDashboard code-split for fast public page loads
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Crownbridge International School | Nirjuli, Itanagar',
  '/about': 'About Us | Crownbridge International School',
  '/academics': 'Academics & AI Curriculum | Crownbridge International School',
  '/classes': 'Classes & Wings | Crownbridge International School',
  '/facilities': 'Hostels & Facilities | Crownbridge International School',
  '/transport': 'Bus Routes & Transport | Crownbridge International School',
  '/gallery': 'Campus Gallery | Crownbridge International School',
  '/campus-life': 'Campus Life & Gallery | Crownbridge International School',
  '/notices': 'Official Notice Board | Crownbridge International School',
  '/downloads': 'Downloads & Prospectus | Crownbridge International School',
  '/learning-resources': 'NCERT Learning Resources | Crownbridge International School',
  '/admissions': 'Admissions | Crownbridge International School',
  '/contact': 'Contact & Location | Crownbridge International School',
  '/admin': 'Staff Portal | Crownbridge International School',
};

type SiteTheme = 'burgundy' | 'green' | 'light' | 'dark';

const THEME_OPTIONS: Array<{
  id: SiteTheme;
  label: string;
  desc: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: 'burgundy',
    label: 'Red / Burgundy',
    desc: 'Signature school theme',
    swatchBg: '#651F2D',
    swatchAccent: '#FFFFFF',
  },
  {
    id: 'green',
    label: 'Forest Green',
    desc: 'Classic royal green & white',
    swatchBg: '#19382C',
    swatchAccent: '#FFFFFF',
  },
  {
    id: 'light',
    label: 'Pure White',
    desc: 'Minimal white & charcoal',
    swatchBg: '#FFFFFF',
    swatchAccent: '#232226',
  },
  {
    id: 'dark',
    label: 'Dark Theme',
    desc: 'Sleek low-glare dark mode',
    swatchBg: '#121114',
    swatchAccent: '#D96B7F',
  },
];

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const prefersReducedMotion = useReducedMotion();

  const [siteTheme, setSiteTheme] = useState<SiteTheme>(() => {
    try {
      const saved = localStorage.getItem('cbis_theme');
      if (saved === 'burgundy' || saved === 'green' || saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'burgundy';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'academics' | 'campus' | null>(null);
  const [openMenu, setOpenMenu] = useState<'academics' | 'campus' | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [preselectedAdmissionClass, setPreselectedAdmissionClass] = useState<string | undefined>(undefined);

  const lockedScrollYRef = useRef<number>(0);
  const isRouteChangeRef = useRef<boolean>(false);

  // Apply active theme attribute synchronously to <html>
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = siteTheme;
    try {
      localStorage.setItem('cbis_theme', siteTheme);
    } catch {
      // ignore storage errors
    }
  }, [siteTheme]);

  // Prevent browser scroll restoration from jumping to stale positions on route / history navigation
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Sync page title, close open menus, unlock body scroll, and reset scroll for direct/admin transitions
  useLayoutEffect(() => {
    isRouteChangeRef.current = true;
    document.title = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    setMobileMenuOpen(false);
    setMobileAccordion(null);
    setOpenMenu(null);
    setNotificationsOpen(false);
    setThemeMenuOpen(false);

    if (pathname === '/admin') {
      resetScrollToTop();
    }
  }, [pathname, location.key]);

  // Subtle header elevation on scroll + Scroll-to-Top trigger + Escape key handler
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 8);
      setShowScrollTop(y > 380);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setNotificationsOpen(false);
        setThemeMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Bulletproof full background scroll lock when mobile full-screen menu is open (Android Chrome + iOS Safari)
  useEffect(() => {
    if (!mobileMenuOpen) return;

    isRouteChangeRef.current = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    lockedScrollYRef.current = scrollY;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;

      if (!isRouteChangeRef.current) {
        window.scrollTo(0, lockedScrollYRef.current);
      }
    };
  }, [mobileMenuOpen]);

  // Auth & RBAC State
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'super_admin' | 'college_admin'>('college_admin');

  // Live Firestore Data Collections (authoritative real-time sync)
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [downloads, setDownloads] = useState<DownloadDocItem[]>(DEFAULT_DOWNLOADS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>(() => {
    try {
      const saved = localStorage.getItem('cbis_site_settings');
      return saved ? { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SITE_SETTINGS;
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  });
  const [learningResources, setLearningResources] = useState<LearningResourceItem[]>(DEFAULT_LEARNING_RESOURCES);

  // Interactive Lightbox State for Campus Life & Prospectus
  const [galleryLightbox, setGalleryLightbox] = useState<{
    item: GalleryItem;
    slideIndex: number;
  } | null>(null);

  const [lightboxImage, setLightboxImage] = useState<{
    title: string;
    src: string;
  } | null>(null);

  // Listen to Real Firebase Auth State (Strict verified server-side identity only)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const isVerified = currentUser.emailVerified || currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (!isVerified) {
          setIsAdmin(false);
          setAdminRole('college_admin');
          return;
        }

        if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
          setIsAdmin(true);
          setAdminRole('super_admin');
          try {
            await setDoc(
              doc(db, 'admins', currentUser.uid),
              {
                uid: currentUser.uid,
                email: currentUser.email,
                name: currentUser.displayName || 'Developer / Super Admin',
                role: 'super_admin',
                isActive: true,
                createdAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch {
            // Non-fatal if offline
          }
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminDoc.exists() && adminDoc.data()?.isActive !== false) {
              setIsAdmin(true);
              const data = adminDoc.data();
              setAdminRole((data?.role as 'super_admin' | 'college_admin') || 'college_admin');
            } else {
              setIsAdmin(false);
              setAdminRole('college_admin');
            }
          } catch {
            setIsAdmin(false);
            setAdminRole('college_admin');
          }
        }
      } else {
        setIsAdmin(false);
        setAdminRole('college_admin');
      }
    });
    return () => unsub();
  }, []);

  // Listen to Site Settings
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'siteContent', 'settings'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as SiteSettingsData;
          setSiteSettings(data);
          try {
            localStorage.setItem('cbis_site_settings', JSON.stringify(data));
          } catch {
            // ignore
          }
        }
      },
      (error) => {
        console.warn('Site settings snapshot (using cached/default settings):', error);
      }
    );
    return () => unsub();
  }, []);

  const handleSettingsSaved = (newSettings: SiteSettingsData) => {
    setSiteSettings(newSettings);
    try {
      localStorage.setItem('cbis_site_settings', JSON.stringify(newSettings));
    } catch {
      // ignore
    }
  };

  // Listen to Notices
  useEffect(() => {
    const q = query(collection(db, 'notices'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as NoticeItem[];
        setNotices(items);
      },
      (error) => {
        console.warn('Notices listener error:', error);
      }
    );
    return () => unsub();
  }, []);

  // Listen to Downloads
  useEffect(() => {
    const q = query(collection(db, 'downloads'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })) as DownloadDocItem[];
          items.sort((a, b) => (a.sortOrder ?? a.order ?? 1) - (b.sortOrder ?? b.order ?? 1));
          setDownloads(items);
        } else {
          setDownloads([]);
        }
      },
      (error) => {
        console.warn('Downloads listener error:', error);
      }
    );
    return () => unsub();
  }, []);

  const handleNoticeSaved = (item: NoticeItem) => {
    setNotices((prev) => {
      const idx = prev.findIndex((n) => n.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = item;
        return next;
      }
      return [item, ...prev];
    });
  };

  const handleNoticeDeleted = (id: string) => {
    setNotices((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDownloadSaved = (item: DownloadDocItem) => {
    setDownloads((prev) => {
      const idx = prev.findIndex((d) => d.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = item;
        return next;
      }
      return [...prev, item];
    });
  };

  const handleDownloadDeleted = (id: string) => {
    setDownloads((prev) => prev.filter((item) => item.id !== id));
  };

  // Listen to Gallery
  useEffect(() => {
    const q = query(collection(db, 'gallery'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })) as GalleryItem[];
          items.sort((a, b) => (a.sortOrder ?? 1) - (b.sortOrder ?? 1));
          setGallery(items);
        } else {
          setGallery([]);
        }
      },
      (error) => {
        console.warn('Gallery listener error:', error);
      }
    );
    return () => unsub();
  }, []);

  const handleGallerySaved = (item: GalleryItem) => {
    setGallery((prev) => {
      const idx = prev.findIndex((g) => g.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = item;
        return next;
      }
      return [item, ...prev];
    });
  };

  const handleGalleryDeleted = (id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  // Listen to Learning Resources
  useEffect(() => {
    const q = query(collection(db, 'learning_resources'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })) as LearningResourceItem[];
          items.sort((a, b) => (a.sortOrder ?? 1) - (b.sortOrder ?? 1));
          setLearningResources(items);
        } else {
          setLearningResources([]);
        }
      },
      (error) => {
        console.warn('Learning resources listener error:', error);
      }
    );
    return () => unsub();
  }, []);

  const handleLearningResourceSaved = (item: LearningResourceItem) => {
    setLearningResources((prev) => {
      const idx = prev.findIndex((r) => r.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = item;
        return next;
      }
      return [...prev, item];
    });
  };

  const handleLearningResourceDeleted = (id: string) => {
    setLearningResources((prev) => prev.filter((item) => item.id !== id));
  };

  const availableNotices = notices;
  // Curate public notices: remove duplicates/empty entries and prioritize official important announcements without modifying Firestore records
  const publicNotices = React.useMemo(() => {
    const seenTitles = new Set<string>();
    const cleaned = notices.filter((item) => {
      const title = (item.title || '').trim();
      const content = (item.content || '').trim();
      if (!title || !content) return false;
      const normalized = title.toLowerCase().replace(/\s+/g, ' ');
      if (seenTitles.has(normalized)) return false;
      seenTitles.add(normalized);
      return true;
    });
    return [...cleaned].sort((a, b) => Number(Boolean(b.isImportant)) - Number(Boolean(a.isImportant)));
  }, [notices]);
  const activeDownloads = downloads.filter((d) => d.isActive !== false);
  const activeGallery = gallery.filter((g) => g.isActive !== false);
  const activeLearningResources = learningResources.filter((r) => r.isActive !== false);

  // Dynamic WhatsApp URL computed from Admin siteSettings.contactPhone
  const rawPhoneDigits = (siteSettings.contactPhone || '+919436027109').replace(/[^0-9]/g, '');
  const whatsappNumber =
    rawPhoneDigits.length === 10
      ? `91${rawPhoneDigits}`
      : rawPhoneDigits.length > 0
      ? rawPhoneDigits
      : '919436027109';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hello ${siteSettings.schoolName || 'Crownbridge International School'}, I would like to inquire about admissions.`
  )}`;

  // Dedicated full-screen Admin Portal route
  if (pathname === '/admin') {
    return (
      <>
        <RouteProgressBar />
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            adminRole={adminRole}
            notices={availableNotices}
            downloads={downloads}
            gallery={gallery}
            learningResources={learningResources}
            siteSettings={siteSettings}
            onBackToSite={() => navigate('/')}
            onNoticeDeleted={handleNoticeDeleted}
            onNoticeSaved={handleNoticeSaved}
            onDownloadDeleted={handleDownloadDeleted}
            onDownloadSaved={handleDownloadSaved}
            onGalleryDeleted={handleGalleryDeleted}
            onGallerySaved={handleGallerySaved}
            onLearningResourceDeleted={handleLearningResourceDeleted}
            onLearningResourceSaved={handleLearningResourceSaved}
            onSettingsSaved={handleSettingsSaved}
          />
        </Suspense>
      </>
    );
  }

  const isAcademicsActive = ['/academics', '/classes', '/learning-resources', '/downloads'].includes(pathname);
  const isCampusActive = ['/facilities', '/transport', '/gallery', '/campus-life'].includes(pathname);

  const academicsMenuItems = [
    {
      to: '/academics',
      label: 'Curriculum & 5 Languages',
      desc: 'AI integration & multilingual programme',
    },
    {
      to: '/classes',
      label: 'Classes & Wings',
      desc: 'Pre-Nursery through Class 10 stages',
    },
    {
      to: '/learning-resources',
      label: 'NCERT Study Hub',
      desc: 'Verified textbooks & CBSE guides',
    },
    {
      to: '/downloads',
      label: 'Downloads & Prospectus',
      desc: 'Forms, calendars & official prospectus',
    },
  ];

  const campusMenuItems = [
    {
      to: '/facilities',
      label: 'Facilities & Hostels',
      desc: 'Separate boarding & modern labs',
    },
    {
      to: '/transport',
      label: 'School Transport',
      desc: 'GPS-monitored routes across Capital Complex',
    },
    ...(siteSettings.campusLifeActive !== false
      ? [
          {
            to: '/gallery',
            label: 'Campus Gallery',
            desc: 'Campus life, events & sports archives',
          },
        ]
      : []),
  ];

  return (
    <div
      className="min-h-screen bg-white text-[#343033] flex flex-col font-sans antialiased selection:bg-[#651F2D] selection:text-white overflow-x-clip"
      onClick={() => {
        if (openMenu) setOpenMenu(null);
        if (notificationsOpen) setNotificationsOpen(false);
        if (themeMenuOpen) setThemeMenuOpen(false);
      }}
    >
      {/* Top Route Progress Indicator */}
      <RouteProgressBar />

      {/* Clean 3-Zone Institutional Header — Seamless Top Canvas */}
      <header
        className={`sticky top-0 z-50 bg-white transition-[box-shadow,border-color,background-color] duration-200 ${
          isScrolled || mobileMenuOpen
            ? 'border-b border-[#E5E3E4] shadow-[0_6px_24px_-16px_rgba(52,48,51,0.18)]'
            : 'border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-6 h-[68px] sm:h-[82px]">
            {/* Zone 1: Clean Crest + Crisp Single-Line Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-2.5 sm:gap-3 text-left group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#651F2D] focus-visible:ring-offset-2 rounded-lg"
              aria-label="Crownbridge International School Home"
            >
              <span className="cb-crest-badge w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-white p-0.5 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={SCHOOL_ASSETS.logo}
                  alt="Crownbridge International School Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-display font-bold text-[1.12rem] sm:text-[1.32rem] tracking-[-0.02em] text-[#343033] group-hover:text-[#651F2D] transition-colors leading-none whitespace-nowrap shrink-0">
                Crownbridge
              </span>
            </Link>

            {/* Zone 2: Clean Centered 5-Item Desktop Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-[#343033]"
            >
              <Link
                to="/about"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/about'
                    ? 'text-[#651F2D] font-semibold after:bg-[#651F2D] after:scale-x-100'
                    : 'hover:text-[#651F2D] after:bg-[#651F2D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                About
              </Link>

              {/* Academics Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenMenu('academics')}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === 'academics'}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === 'academics' ? null : 'academics');
                  }}
                  className={`relative py-2 inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                    isAcademicsActive || openMenu === 'academics'
                      ? 'text-[#651F2D] font-semibold after:bg-[#651F2D] after:scale-x-100'
                      : 'hover:text-[#651F2D] after:bg-[#651F2D] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Academics</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'academics' ? 'rotate-180 text-[#651F2D]' : 'text-[#5C575A]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openMenu === 'academics' && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-0 top-full pt-2.5 w-72 z-50"
                    >
                      <div className="bg-white rounded-sm border border-[#E5E3E4] shadow-[0_12px_28px_-12px_rgba(52,48,51,0.18)] py-1 divide-y divide-[#F4F4F4]">
                        {academicsMenuItems.map((sub) => {
                          const isActive = pathname === sub.to;
                          return (
                            <Link
                              key={sub.to}
                              to={sub.to}
                              className={`block px-4 py-3 transition-colors duration-150 ${
                                isActive
                                  ? 'bg-[#F4F4F4] text-[#651F2D]'
                                  : 'text-[#343033] hover:bg-[#F4F4F4] hover:text-[#651F2D]'
                              }`}
                            >
                              <span className="block text-[13.5px] font-semibold leading-tight truncate">
                                {sub.label}
                              </span>
                              <span className="block text-[11.5px] text-[#5C575A] mt-0.5 truncate">
                                {sub.desc}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Campus Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenMenu('campus')}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === 'campus'}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === 'campus' ? null : 'campus');
                  }}
                  className={`relative py-2 inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                    isCampusActive || openMenu === 'campus'
                      ? 'text-[#651F2D] font-semibold after:bg-[#651F2D] after:scale-x-100'
                      : 'hover:text-[#651F2D] after:bg-[#651F2D] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Campus</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'campus' ? 'rotate-180 text-[#651F2D]' : 'text-[#5C575A]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openMenu === 'campus' && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-0 top-full pt-2.5 w-72 z-50"
                    >
                      <div className="bg-white rounded-sm border border-[#E5E3E4] shadow-[0_12px_28px_-12px_rgba(52,48,51,0.18)] py-1 divide-y divide-[#F4F4F4]">
                        {campusMenuItems.map((sub) => {
                          const isActive =
                            pathname === sub.to ||
                            (sub.to === '/gallery' && pathname === '/campus-life');
                          return (
                            <Link
                              key={sub.to}
                              to={sub.to}
                              className={`block px-4 py-3 transition-colors duration-150 ${
                                isActive
                                  ? 'bg-[#F4F4F4] text-[#651F2D]'
                                  : 'text-[#343033] hover:bg-[#F4F4F4] hover:text-[#651F2D]'
                              }`}
                            >
                              <span className="block text-[13.5px] font-semibold leading-tight truncate">
                                {sub.label}
                              </span>
                              <span className="block text-[11.5px] text-[#5C575A] mt-0.5 truncate">
                                {sub.desc}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/notices"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/notices'
                    ? 'text-[#651F2D] font-semibold after:bg-[#651F2D] after:scale-x-100'
                    : 'hover:text-[#651F2D] after:bg-[#651F2D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Notices
              </Link>

              <Link
                to="/contact"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/contact'
                    ? 'text-[#651F2D] font-semibold after:bg-[#651F2D] after:scale-x-100'
                    : 'hover:text-[#651F2D] after:bg-[#651F2D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Contact
              </Link>
            </nav>

            {/* Zone 3: Minimal Theme Switcher + Notification Bell + Admissions CTA + Mobile Menu Trigger */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Theme Switcher (Red/Burgundy, Forest Green, Pure White, Dark) — Kept Only Beside Bell */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMenuOpen((prev) => !prev);
                    setNotificationsOpen(false);
                    setOpenMenu(null);
                  }}
                  aria-label="Change website theme"
                  aria-expanded={themeMenuOpen}
                  aria-haspopup="menu"
                  title="Change Theme (Red / Green / White / Dark)"
                  className={`w-10 h-10 sm:w-10 sm:h-10 rounded-full transition-[background-color,color,transform] duration-200 active:scale-95 flex items-center justify-center cursor-pointer ${
                    themeMenuOpen
                      ? 'bg-[#651F2D] text-white'
                      : 'bg-transparent hover:bg-[#F4F4F4] text-[#343033] hover:text-[#651F2D]'
                  }`}
                >
                  {siteTheme === 'dark' ? (
                    <Moon className="w-[19px] h-[19px]" />
                  ) : siteTheme === 'light' ? (
                    <Sun className="w-[19px] h-[19px]" />
                  ) : (
                    <Palette className="w-[19px] h-[19px]" />
                  )}
                </button>

                <AnimatePresence>
                  {themeMenuOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                      role="menu"
                      aria-label="Select website theme"
                      className="absolute right-0 top-full mt-2.5 w-64 bg-white rounded-xl border border-[#E5E3E4] shadow-[0_18px_36px_-12px_rgba(52,48,51,0.26)] p-2 z-50"
                    >
                      <p className="px-2.5 pt-1 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#5C575A]">
                        Website Theme
                      </p>
                      <div className="space-y-1">
                        {THEME_OPTIONS.map((opt) => {
                          const isSelected = siteTheme === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={isSelected}
                              onClick={() => {
                                setSiteTheme(opt.id);
                                setThemeMenuOpen(false);
                              }}
                              className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors duration-150 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#F4F4F4] text-[#651F2D]'
                                  : 'text-[#343033] hover:bg-[#F4F4F4]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  aria-hidden="true"
                                  style={{
                                    backgroundColor: opt.swatchBg,
                                    borderColor: opt.swatchAccent,
                                  }}
                                  className="w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center shadow-xs"
                                >
                                  <span
                                    style={{ backgroundColor: opt.swatchAccent }}
                                    className="w-2 h-2 rounded-full"
                                  />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-xs font-semibold leading-tight truncate">
                                    {opt.label}
                                  </span>
                                  <span className="block text-[10.5px] text-[#5C575A] leading-tight truncate mt-0.5">
                                    {opt.desc}
                                  </span>
                                </span>
                              </span>
                              {isSelected && <Check className="w-4 h-4 text-[#651F2D] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Minimal Notification Bell Icon with Live Red Dot when Notices are Present */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((prev) => !prev);
                    setThemeMenuOpen(false);
                    setOpenMenu(null);
                  }}
                  aria-label={
                    publicNotices.length > 0
                      ? `School notifications (${publicNotices.length} active)`
                      : 'School notifications'
                  }
                  aria-expanded={notificationsOpen}
                  aria-haspopup="true"
                  title="School Notifications"
                  className={`relative w-10 h-10 sm:w-10 sm:h-10 rounded-full transition-[background-color,color,transform] duration-200 active:scale-95 flex items-center justify-center cursor-pointer ${
                    notificationsOpen
                      ? 'bg-[#651F2D] text-white'
                      : 'bg-transparent hover:bg-[#F4F4F4] text-[#343033] hover:text-[#651F2D]'
                  }`}
                >
                  <Bell className="w-[19px] h-[19px]" />
                  {publicNotices.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#DC2626] ring-2 ring-[var(--cb-white)]"
                    />
                  )}
                </button>

                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="fixed sm:absolute right-4 sm:right-0 top-[76px] sm:top-full sm:mt-2.5 w-[calc(100vw-2rem)] sm:w-96 max-w-md bg-white rounded-xl border border-[#E5E3E4] shadow-[0_18px_38px_-12px_rgba(52,48,51,0.28)] overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 bg-[#651F2D] text-white flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 shrink-0" />
                          <span className="font-display font-bold text-sm">
                            School Notifications
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold bg-white/15 px-2 py-0.5 rounded-full tabular-nums">
                          {publicNotices.length} Active
                        </span>
                      </div>

                      {publicNotices.length === 0 ? (
                        <div className="p-6 text-center space-y-1.5">
                          <Bell className="w-7 h-7 text-[#5C575A]/50 mx-auto" />
                          <p className="text-sm font-semibold text-[#343033]">
                            No Active Notifications
                          </p>
                          <p className="text-xs text-[#5C575A]">
                            Official school circulars and announcements will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E3E4]">
                          {publicNotices.slice(0, 4).map((notice) => (
                            <Link
                              key={notice.id}
                              to="/notices"
                              onClick={() => setNotificationsOpen(false)}
                              className="block px-4 py-3.5 hover:bg-[#F4F4F4] transition-colors duration-150"
                            >
                              <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold mb-1">
                                <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.08em] text-[#651F2D]">
                                  <span
                                    aria-hidden="true"
                                    className="w-1.5 h-1.5 rounded-full bg-[#DC2626]"
                                  />
                                  <span>{notice.category}</span>
                                </span>
                                <span className="text-[#5C575A] font-medium shrink-0">
                                  {notice.dateLabel}
                                </span>
                              </div>
                              <p className="text-xs sm:text-[13px] font-semibold text-[#343033] leading-snug line-clamp-2">
                                {notice.title}
                              </p>
                              <p className="text-[11.5px] text-[#5C575A] mt-1 leading-relaxed line-clamp-2">
                                {notice.content}
                              </p>
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="p-3 bg-[#F4F4F4] border-t border-[#E5E3E4]">
                        <Link
                          to="/notices"
                          onClick={() => setNotificationsOpen(false)}
                          className="group w-full py-2 px-3 rounded-lg bg-[#651F2D] hover:bg-[#4E1622] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors min-h-[38px]"
                        >
                          <span>View All Official Notices</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/admissions"
                className="cb-interactive-btn group hidden sm:inline-flex items-center gap-2 bg-[#651F2D] hover:bg-[#4E1622] text-white px-5 py-2.5 rounded-xl font-semibold text-[13px] tracking-[0.01em] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#651F2D] focus-visible:ring-offset-2 min-h-[44px]"
              >
                <span>Admissions</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              {/* Mobile Hamburger Button (44x44px touch target) */}
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  setThemeMenuOpen(false);
                  setMobileMenuOpen((prev) => !prev);
                }}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-xl border transition-[background-color,border-color,transform] duration-200 active:scale-95 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#651F2D] ${
                  mobileMenuOpen
                    ? 'bg-[#651F2D] border-[#651F2D]'
                    : 'bg-white hover:bg-[#F4F4F4] border-[#651F2D]'
                }`}
              >
                <span className="relative w-[18px] h-[14px] block" aria-hidden="true">
                  <span
                    className={`absolute left-0 top-0 h-[1.75px] w-[18px] rounded-full transition-transform duration-250 ease-out ${
                      mobileMenuOpen
                        ? 'bg-white translate-y-[6px] rotate-45'
                        : 'bg-[#651F2D]'
                    }`}
                  />
                  <span
                    className={`absolute left-0 top-[6px] h-[1.75px] w-[18px] rounded-full transition-[opacity,transform] duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-white opacity-0'
                        : 'bg-[#651F2D] opacity-100'
                    }`}
                  />
                  <span
                    className={`absolute left-0 top-[12px] h-[1.75px] w-[18px] rounded-full transition-transform duration-250 ease-out ${
                      mobileMenuOpen
                        ? 'bg-white -translate-y-[6px] -rotate-45'
                        : 'bg-[#651F2D]'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Opaque Mobile Navigation Overlay — Zero Background Peeking & Zero Background Scrolling */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="lg:hidden fixed inset-0 z-[100] bg-white flex flex-col h-[100dvh] w-full"
          >
            {/* Dedicated Full-Screen Overlay Header Bar */}
            <div className="shrink-0 h-[68px] sm:h-[82px] px-4 sm:px-6 border-b border-[#E5E3E4] bg-white flex items-center justify-between gap-3">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
              >
                <span className="cb-crest-badge w-10 h-10 rounded-lg bg-white p-0.5 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={SCHOOL_ASSETS.logo}
                    alt="Crownbridge International School Crest"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="font-display font-bold text-[1.12rem] tracking-[-0.02em] text-[#343033] leading-none">
                  Crownbridge
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#651F2D] hover:bg-[#4E1622] text-white flex items-center justify-center cursor-pointer transition-colors active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Full-Height Navigation Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain bg-white">
                <nav aria-label="Mobile navigation" className="max-w-6xl mx-auto px-4 sm:px-6 py-4 divide-y divide-[#E5E3E4]">
                  <Link
                    to="/"
                    className={`min-h-[48px] flex items-center justify-between text-[15px] ${
                      pathname === '/' ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                    }`}
                  >
                    <span>Home</span>
                    <ChevronRight className="w-4 h-4 text-[#651F2D]" />
                  </Link>

                  <Link
                    to="/about"
                    className={`min-h-[48px] flex items-center justify-between text-[15px] ${
                      pathname === '/about' ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                    }`}
                  >
                    <span>About Us</span>
                    <ChevronRight className="w-4 h-4 text-[#651F2D]" />
                  </Link>

                  {/* Mobile Academics Accordion */}
                  <div>
                    <button
                      type="button"
                      aria-expanded={mobileAccordion === 'academics'}
                      onClick={() =>
                        setMobileAccordion(mobileAccordion === 'academics' ? null : 'academics')
                      }
                      className={`w-full min-h-[48px] flex items-center justify-between text-[15px] cursor-pointer ${
                        isAcademicsActive ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                      }`}
                    >
                      <span>Academics</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#651F2D] transition-transform duration-200 ${
                          mobileAccordion === 'academics' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {mobileAccordion === 'academics' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-3 pl-3 space-y-1 border-l border-[#E5E3E4] ml-1">
                            {academicsMenuItems.map((sub) => {
                              const active = pathname === sub.to;
                              return (
                                <Link
                                  key={sub.to}
                                  to={sub.to}
                                  className={`min-h-[44px] px-3 py-2 rounded-sm flex items-center justify-between text-sm transition-colors ${
                                    active
                                      ? 'bg-[#F4F4F4] text-[#651F2D] font-semibold'
                                      : 'text-[#343033] hover:bg-[#F4F4F4] hover:text-[#651F2D]'
                                  }`}
                                >
                                  <span>{sub.label}</span>
                                  <ChevronRight className="w-3.5 h-3.5 text-[#651F2D]" />
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Mobile Campus Accordion */}
                  <div>
                    <button
                      type="button"
                      aria-expanded={mobileAccordion === 'campus'}
                      onClick={() =>
                        setMobileAccordion(mobileAccordion === 'campus' ? null : 'campus')
                      }
                      className={`w-full min-h-[48px] flex items-center justify-between text-[15px] cursor-pointer ${
                        isCampusActive ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                      }`}
                    >
                      <span>Campus</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#651F2D] transition-transform duration-200 ${
                          mobileAccordion === 'campus' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {mobileAccordion === 'campus' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-3 pl-3 space-y-1 border-l border-[#E5E3E4] ml-1">
                            {campusMenuItems.map((sub) => {
                              const active =
                                pathname === sub.to ||
                                (sub.to === '/gallery' && pathname === '/campus-life');
                              return (
                                <Link
                                  key={sub.to}
                                  to={sub.to}
                                  className={`min-h-[44px] px-3 py-2 rounded-sm flex items-center justify-between text-sm transition-colors ${
                                    active
                                      ? 'bg-[#F4F4F4] text-[#651F2D] font-semibold'
                                      : 'text-[#343033] hover:bg-[#F4F4F4] hover:text-[#651F2D]'
                                  }`}
                                >
                                  <span>{sub.label}</span>
                                  <ChevronRight className="w-3.5 h-3.5 text-[#651F2D]" />
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <Link
                    to="/notices"
                    className={`min-h-[48px] flex items-center justify-between text-[15px] ${
                      pathname === '/notices' ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                    }`}
                  >
                    <span>Notices</span>
                    <ChevronRight className="w-4 h-4 text-[#651F2D]" />
                  </Link>

                  <Link
                    to="/contact"
                    className={`min-h-[48px] flex items-center justify-between text-[15px] ${
                      pathname === '/contact' ? 'font-semibold text-[#651F2D]' : 'font-medium text-[#343033]'
                    }`}
                  >
                    <span>Contact</span>
                    <ChevronRight className="w-4 h-4 text-[#651F2D]" />
                  </Link>

                  {/* Dynamic Admin-Configured Quick Portals */}
                  {((siteSettings.showResultsPortal && siteSettings.resultsPortalUrl) ||
                    (siteSettings.customNavButtonActive && siteSettings.customNavButtonName)) && (
                    <div className="py-3 space-y-2">
                      {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (() => {
                        const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                        if (internal) {
                          return (
                            <Link
                              to={internal}
                              className="min-h-[44px] w-full px-3.5 py-2.5 rounded-sm bg-[#F4F4F4] text-[#651F2D] font-semibold border border-[#E5E3E4] text-xs flex items-center justify-between"
                            >
                              <span>Check Student Results</span>
                              <ArrowUpRight className="w-4 h-4 text-[#651F2D]" />
                            </Link>
                          );
                        }
                        const safeHref = resolveSafeUrl(siteSettings.resultsPortalUrl, '');
                        if (!safeHref) return null;
                        return (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] w-full px-3.5 py-2.5 rounded-sm bg-[#F4F4F4] text-[#651F2D] font-semibold border border-[#E5E3E4] text-xs flex items-center justify-between"
                          >
                            <span>Check Student Results</span>
                            <ArrowUpRight className="w-4 h-4 text-[#651F2D]" />
                          </a>
                        );
                      })()}

                      {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (() => {
                        const internal = resolveInternalRoute(siteSettings.customNavButtonUrl);
                        if (internal) {
                          return (
                            <Link
                              to={internal}
                              className="min-h-[44px] w-full px-3.5 py-2.5 rounded-sm bg-[#F4F4F4] text-[#651F2D] font-semibold border border-[#E5E3E4] text-xs flex items-center justify-between"
                            >
                              <span>{siteSettings.customNavButtonName}</span>
                              <ArrowUpRight className="w-4 h-4 text-[#651F2D]" />
                            </Link>
                          );
                        }
                        const safeHref = resolveSafeUrl(siteSettings.customNavButtonUrl, '');
                        if (!safeHref) return null;
                        return (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] w-full px-3.5 py-2.5 rounded-sm bg-[#F4F4F4] text-[#651F2D] font-semibold border border-[#E5E3E4] text-xs flex items-center justify-between"
                          >
                            <span>{siteSettings.customNavButtonName}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#651F2D]" />
                          </a>
                        );
                      })()}
                    </div>
                  )}

                  {/* Bottom Action Row */}
                  <div className="pt-4 pb-6 flex items-center gap-2.5">
                    <Link
                      to="/admissions"
                      className="flex-1 min-h-[46px] bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold px-4 py-2.5 rounded-sm text-sm inline-flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Apply for Admissions</span>
                      <ArrowUpRight className="w-4 h-4 text-white" />
                    </Link>
                    <Link
                      to="/admin"
                      className="min-h-[46px] px-4 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] border border-[#651F2D] text-[#651F2D] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Staff</span>
                    </Link>
                  </div>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Multi-Page Content Router */}
      <main className="flex-1 flex flex-col">
        <PageTransition routeKey={location.pathname}>
          <Routes location={location}>
            <Route
              path="/"
              element={
                <HomePage
                  siteSettings={siteSettings}
                  availableNotices={publicNotices}
                  activeGallery={activeGallery}
                  activeDownloadsCount={activeDownloads.length}
                  activeLearningResourcesCount={activeLearningResources.length}
                  whatsappUrl={whatsappUrl}
                  onOpenGalleryLightbox={(item, slideIndex) =>
                    setGalleryLightbox({ item, slideIndex })
                  }
                  onSelectClassForAdmission={(className) =>
                    setPreselectedAdmissionClass(className)
                  }
                />
              }
            />
            <Route path="/about" element={<AboutPage siteSettings={siteSettings} />} />
            <Route path="/academics" element={<AcademicsPage />} />
            <Route
              path="/classes"
              element={
                <ClassesPage
                  onSelectClassForAdmission={(className) =>
                    setPreselectedAdmissionClass(className)
                  }
                />
              }
            />
            <Route
              path="/facilities"
              element={<FacilitiesPage activeGallery={activeGallery} />}
            />
            <Route path="/transport" element={<TransportPage siteSettings={siteSettings} />} />
            <Route
              path="/gallery"
              element={
                <GalleryPage
                  siteSettings={siteSettings}
                  activeGallery={activeGallery}
                  isAdmin={isAdmin}
                  onOpenGalleryLightbox={(item, slideIndex) =>
                    setGalleryLightbox({ item, slideIndex })
                  }
                />
              }
            />
            <Route
              path="/campus-life"
              element={
                <GalleryPage
                  siteSettings={siteSettings}
                  activeGallery={activeGallery}
                  isAdmin={isAdmin}
                  onOpenGalleryLightbox={(item, slideIndex) =>
                    setGalleryLightbox({ item, slideIndex })
                  }
                />
              }
            />
            <Route path="/notices" element={<NoticesPage notices={publicNotices} />} />
            <Route
              path="/downloads"
              element={
                <DownloadsPage
                  siteSettings={siteSettings}
                  activeDownloads={activeDownloads}
                  onOpenLightbox={(img) => setLightboxImage(img)}
                />
              }
            />
            <Route
              path="/learning-resources"
              element={
                <LearningResourcesSection
                  resources={activeLearningResources}
                  schoolPhone={siteSettings.contactPhone}
                  onNavigateToAdmissions={() => navigate('/admissions')}
                />
              }
            />
            <Route
              path="/admissions"
              element={
                <AdmissionsPage
                  siteSettings={siteSettings}
                  preselectedClass={preselectedAdmissionClass}
                />
              }
            />
            <Route
              path="/contact"
              element={<ContactPage siteSettings={siteSettings} whatsappUrl={whatsappUrl} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </main>

      {/* Floating Controls: Smooth Scroll-to-Top + WhatsApp Quick Chat */}
      {!mobileMenuOpen && (
        <div className="flex flex-col items-center gap-2.5 fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
          <AnimatePresence>
            {showScrollTop && (
              <motion.button
                type="button"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.92 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                  })
                }
                aria-label="Scroll back to top"
                title="Back to Top"
                className="cb-interactive-btn w-11 h-11 rounded-full bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#E5E3E4] hover:border-[#651F2D] shadow-[0_8px_20px_-8px_rgba(52,48,51,0.3)] flex items-center justify-center cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cb-interactive-btn bg-[#651F2D] hover:bg-[#4E1622] text-white w-12 h-12 rounded-full shadow-[0_8px_20px_-6px_rgba(101,31,45,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(101,31,45,0.6)] flex items-center justify-center border border-white/25 cursor-pointer"
            aria-label="Chat with Crownbridge Admissions on WhatsApp"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        </div>
      )}

      {/* Lightbox Modal for Public Information Prospectus */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 bg-[#343033]/85 flex items-center justify-center p-4"
            onClick={() => setLightboxImage(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-sm max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-[#E5E3E4]"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="p-4 sm:px-6 border-b border-[#E5E3E4] flex items-center justify-between gap-4">
              <h3 className="font-display font-bold text-[#651F2D] text-base truncate">
                {lightboxImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close document preview"
                className="p-2 rounded-sm text-[#5C575A] hover:bg-[#F4F4F4] hover:text-[#651F2D] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-[#F4F4F4] flex items-center justify-center">
              <img
                src={resolveSafeUrl(lightboxImage.src, SCHOOL_ASSETS.feesPamphlet, {
                  allowDataImage: true,
                })}
                alt={lightboxImage.title}
                onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
                className="max-h-[72vh] w-auto object-contain rounded-sm"
              />
            </div>
            <div className="p-4 sm:px-6 border-t border-[#E5E3E4] flex flex-wrap items-center justify-between gap-3 bg-white">
              <span className="text-xs text-[#5C575A]">
                Official Document · Crownbridge International School
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={resolveSafeUrl(lightboxImage.src, SCHOOL_ASSETS.feesPamphlet, {
                    allowDataImage: true,
                  })}
                  download="Crownbridge_Prospectus_Bulletin.jpeg"
                  className="px-4 py-2 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="px-4 py-2 rounded-sm bg-white hover:bg-[#F4F4F4] border border-[#651F2D] text-[#651F2D] font-semibold text-xs cursor-pointer min-h-[40px]"
                >
                  Close
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal for Campus Life Gallery */}
      <AnimatePresence>
        {galleryLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 bg-[#343033]/92 flex items-center justify-center p-3 sm:p-4"
            onClick={() => setGalleryLightbox(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#343033] text-white rounded-sm max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Modal Header */}
            <div className="p-4 sm:px-6 border-b border-white/15 flex items-center justify-between gap-3 bg-[#651F2D]">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                  <span className="font-semibold uppercase tracking-[0.08em] text-white">
                    {galleryLightbox.item.category}
                  </span>
                  {galleryLightbox.item.type === 'group' && (
                    <span className="flex items-center gap-1">
                      <span>·</span>
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        Slide {(galleryLightbox.slideIndex || 0) + 1} of{' '}
                        {galleryLightbox.item.imageUrls?.length || 1}
                      </span>
                    </span>
                  )}
                  {galleryLightbox.item.dateLabel && (
                    <span>· {galleryLightbox.item.dateLabel}</span>
                  )}
                </div>
                <h3 className="font-display font-bold text-white text-base sm:text-lg truncate">
                  {galleryLightbox.item.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setGalleryLightbox(null)}
                className="w-10 h-10 rounded-sm bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Image Viewer */}
            <div className="relative flex-1 bg-[#232022] flex items-center justify-center p-2 sm:p-4 min-h-[260px] overflow-hidden">
              {(() => {
                const isGroup =
                  galleryLightbox.item.type === 'group' &&
                  Array.isArray(galleryLightbox.item.imageUrls) &&
                  galleryLightbox.item.imageUrls.length > 0;
                const slides = isGroup
                  ? galleryLightbox.item.imageUrls!
                  : [galleryLightbox.item.imageUrl];
                const activeSrc = resolveSafeUrl(
                  slides[galleryLightbox.slideIndex] || galleryLightbox.item.imageUrl,
                  SCHOOL_ASSETS.feesPamphlet,
                  { allowDataImage: true }
                );

                return (
                  <>
                    <img
                      src={activeSrc}
                      alt={galleryLightbox.item.title}
                      className="max-h-[62vh] w-auto max-w-full object-contain rounded-sm"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
                    />

                    {isGroup && slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryLightbox({
                              ...galleryLightbox,
                              slideIndex:
                                galleryLightbox.slideIndex > 0
                                  ? galleryLightbox.slideIndex - 1
                                  : slides.length - 1,
                            });
                          }}
                          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-sm bg-[#651F2D]/90 hover:bg-[#651F2D] text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
                          aria-label="Previous slide"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setGalleryLightbox({
                              ...galleryLightbox,
                              slideIndex: (galleryLightbox.slideIndex + 1) % slides.length,
                            });
                          }}
                          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-sm bg-[#651F2D]/90 hover:bg-[#651F2D] text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
                          aria-label="Next slide"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Modal Footer with Description & Actions */}
            <div className="p-4 sm:px-6 border-t border-white/15 bg-white text-[#343033] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#5C575A] leading-relaxed max-w-2xl">
                {galleryLightbox.item.description ||
                  'Official campus life and event moments from Crownbridge International School.'}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolveSafeUrl(
                    galleryLightbox.item.type === 'group' &&
                      galleryLightbox.item.imageUrls &&
                      galleryLightbox.item.imageUrls[galleryLightbox.slideIndex]
                      ? galleryLightbox.item.imageUrls[galleryLightbox.slideIndex]
                      : galleryLightbox.item.imageUrl,
                    SCHOOL_ASSETS.feesPamphlet,
                    { allowDataImage: true }
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-sm bg-white hover:bg-[#F4F4F4] border border-[#651F2D] text-[#651F2D] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors min-h-[40px]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>

                <button
                  type="button"
                  onClick={() => setGalleryLightbox(null)}
                  className="px-5 py-2 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs cursor-pointer transition-colors min-h-[40px]"
                >
                  Close
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {privacyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 bg-[#343033]/80 flex items-center justify-center p-4"
            onClick={() => setPrivacyModalOpen(false)}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-sm max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-[#E5E3E4]"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="p-5 sm:px-6 border-b border-[#E5E3E4] flex items-center justify-between">
              <h3 className="font-display font-bold text-[#651F2D] text-lg">
                Privacy Policy &amp; Institutional Disclosures
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                aria-label="Close privacy policy"
                className="p-2 rounded-sm text-[#5C575A] hover:bg-[#F4F4F4] hover:text-[#651F2D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-[#5C575A] space-y-4 leading-relaxed">
              <p>
                <strong className="text-[#343033]">Crownbridge International School</strong> respects your privacy and is dedicated to protecting student and parental data in accordance with applicable laws.
              </p>
              <h4 className="font-display font-bold text-[#651F2D] text-sm">
                1. Information Collection
              </h4>
              <p>
                Parent inquiries submitted via our online form are utilized solely for academic counseling, admission scheduling, and verified communications.
              </p>
              <h4 className="font-display font-bold text-[#651F2D] text-sm">
                2. Student Data &amp; Academic Records
              </h4>
              <p>
                Examination results and evaluation portals are securely partitioned and access-restricted. Student identities and records are never shared with third-party advertisers.
              </p>
              <h4 className="font-display font-bold text-[#651F2D] text-sm">3. Security</h4>
              <p>
                All data transmission is encrypted via SSL/TLS and stored on secure cloud database clusters.
              </p>
            </div>
            <div className="p-4 sm:px-6 border-t border-[#E5E3E4] bg-[#F4F4F4] flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="px-5 py-2 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs cursor-pointer transition-colors min-h-[40px]"
              >
                Understood
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Page Navigation Ribbon — Direct Access to All Menu Pages Right Above Footer */}
      <section
        aria-label="Quick page navigation"
        className="bg-[#F4F4F4] border-t border-[#E5E3E4] py-6 sm:py-7"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
              Quick Page Navigation
            </p>
            <span className="text-xs text-[#5C575A]">
              Jump directly to any section of Crownbridge
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About Us' },
              { to: '/academics', label: 'Academics & AI' },
              { to: '/classes', label: 'Classes & Wings' },
              { to: '/facilities', label: 'Facilities & Hostels' },
              { to: '/transport', label: 'Transport' },
              ...(siteSettings.campusLifeActive !== false
                ? [{ to: '/gallery', label: 'Gallery' }]
                : []),
              { to: '/notices', label: 'Notices' },
              { to: '/downloads', label: 'Downloads' },
              { to: '/learning-resources', label: 'NCERT Hub' },
              { to: '/admissions', label: 'Admissions' },
              { to: '/contact', label: 'Contact Us' },
            ].map((item) => {
              const active =
                pathname === item.to ||
                (item.to === '/gallery' && pathname === '/campus-life');
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`cb-interactive-btn group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap min-h-[40px] border ${
                    active
                      ? 'bg-[#651F2D] text-white border-[#651F2D]'
                      : 'bg-white text-[#343033] border-[#E5E3E4] hover:border-[#651F2D] hover:text-[#651F2D]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 ${
                      active ? 'text-white' : 'text-[#651F2D]'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Professional Deep Burgundy Institutional Footer */}
      <footer className="bg-[#651F2D] text-white border-t border-[#4E1622] mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-9 border-b border-white/15">
            {/* Column 1: Logo & School Identity */}
            <div className="lg:col-span-4 space-y-3.5">
              <Link to="/" className="inline-flex items-center gap-3 text-left">
                <span className="cb-crest-badge w-10 h-10 rounded-sm bg-white p-0.5 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={SCHOOL_ASSETS.logo}
                    alt="Crownbridge International School Crest"
                    className="w-full h-full object-contain"
                  />
                </span>
                <div>
                  <span className="block font-display font-bold text-base text-white leading-tight">
                    Crownbridge
                  </span>
                  <span className="block text-[10.5px] tracking-[0.12em] uppercase text-white/80 mt-0.5">
                    International School
                  </span>
                </div>
              </Link>
              <p className="text-xs sm:text-[13px] text-white/80 leading-[1.7] max-w-xs">
                AI-integrated CBSE schooling with a 5-language curriculum and residential hostels in Nirjuli, Itanagar.
              </p>
              <div className="flex items-center gap-2 pt-0.5">
                <a
                  href={formatTelHref(siteSettings.contactPhone)}
                  aria-label="Call Crownbridge"
                  className="w-9 h-9 rounded-sm bg-white/10 hover:bg-white text-white hover:text-[#651F2D] flex items-center justify-center transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  aria-label="Email Crownbridge"
                  className="w-9 h-9 rounded-sm bg-white/10 hover:bg-white text-white hover:text-[#651F2D] flex items-center justify-center transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Crownbridge"
                  className="w-9 h-9 rounded-sm bg-white/10 hover:bg-white text-white hover:text-[#651F2D] flex items-center justify-center transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  aria-label="Campus Location"
                  className="w-9 h-9 rounded-sm bg-white/10 hover:bg-white text-white hover:text-[#651F2D] flex items-center justify-center transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Column 2: Academics */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                Academics
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/85">
                <li>
                  <Link to="/academics" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    Curriculum &amp; AI
                  </Link>
                </li>
                <li>
                  <Link to="/classes" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    Classes &amp; Wings
                  </Link>
                </li>
                <li>
                  <Link to="/learning-resources" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    NCERT Study Hub
                  </Link>
                </li>
                <li>
                  <Link to="/downloads" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    Downloads
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: School & Campus */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                School &amp; Campus
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/85">
                <li>
                  <Link to="/about" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    About Crownbridge
                  </Link>
                </li>
                <li>
                  <Link to="/facilities" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    Facilities &amp; Hostels
                  </Link>
                </li>
                <li>
                  <Link to="/transport" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    School Transport
                  </Link>
                </li>
                {siteSettings.campusLifeActive !== false && (
                  <li>
                    <Link to="/gallery" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                      Campus Gallery
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/notices" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                    Notice Board
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Campus Office */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                Campus Office
              </h3>
              <div className="space-y-2 text-xs sm:text-[13px] text-white/85 leading-relaxed">
                <p>
                  {siteSettings.locationAddress ||
                    'Doimukh Road, behind SP Office, Nirjuli Village-I, Borum, Itanagar, Arunachal Pradesh 791109'}
                </p>
                <p>
                  <a
                    href={formatTelHref(siteSettings.contactPhone)}
                    className="text-white font-semibold hover:underline underline-offset-4 tabular-nums"
                  >
                    {siteSettings.contactPhone || '+91 94360 27109'}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${siteSettings.contactEmail}`}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors break-all"
                  >
                    {siteSettings.contactEmail || 'admissions@crownbridge.edu.in'}
                  </a>
                </p>
              </div>
              <Link
                to="/admissions"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline underline-offset-4 pt-1"
              >
                <span>Admissions · {siteSettings.academicSession}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Bottom Legal & Portals Row */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/75">
            <p>
              © {new Date().getFullYear()} {siteSettings.schoolName || 'Crownbridge International School'}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (() => {
                const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                if (internal) {
                  return (
                    <Link
                      to={internal}
                      className="text-white hover:underline underline-offset-4 inline-flex items-center gap-1 font-medium"
                    >
                      <span>Results Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  );
                }
                const safeHref = resolveSafeUrl(siteSettings.resultsPortalUrl, '');
                if (!safeHref) return null;
                return (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:underline underline-offset-4 inline-flex items-center gap-1 font-medium"
                  >
                    <span>Results Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                );
              })()}
              {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (() => {
                const internal = resolveInternalRoute(siteSettings.customNavButtonUrl);
                if (internal) {
                  return (
                    <Link
                      to={internal}
                      className="text-white hover:underline underline-offset-4 inline-flex items-center gap-1 font-medium"
                    >
                      <span>{siteSettings.customNavButtonName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  );
                }
                const safeHref = resolveSafeUrl(siteSettings.customNavButtonUrl, '');
                if (!safeHref) return null;
                return (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:underline underline-offset-4 inline-flex items-center gap-1 font-medium"
                  >
                    <span>{siteSettings.customNavButtonName}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                );
              })()}
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-white/90 hover:text-white hover:underline underline-offset-4 font-medium transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Staff Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
