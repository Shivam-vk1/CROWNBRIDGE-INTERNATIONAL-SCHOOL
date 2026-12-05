/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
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
  ArrowUpRight,
  BookOpen,
  Building,
  Bus,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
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

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'academics' | 'campus' | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [preselectedAdmissionClass, setPreselectedAdmissionClass] = useState<string | undefined>(undefined);

  // Sync page title and close open menus on route navigation (scroll reset handled smoothly by PageTransition)
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
    setMobileMenuOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // Subtle header elevation on scroll + Escape key handler
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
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

  // Lock background scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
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

  return (
    <div
      className="min-h-screen bg-[#F7F6F0] text-[#252B27] flex flex-col font-sans antialiased selection:bg-[#10291D] selection:text-[#F7F6F0]"
      onClick={() => openMenu && setOpenMenu(null)}
    >
      {/* Top Route Progress Indicator */}
      <RouteProgressBar />

      {/* Premium Sticky 3-Zone Institutional Header */}
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-[box-shadow,border-color] duration-200 ${
          isScrolled
            ? 'border-b border-[#DCE6D8] shadow-[0_10px_30px_-16px_rgba(16,41,29,0.16)]'
            : 'border-b border-[#DCE6D8]/85'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-[72px] sm:h-[80px]">
            {/* Zone 1: Framed Crest + Single-Line Manrope Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-3 text-left group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2 rounded-lg"
              aria-label="Crownbridge International School Home"
            >
              <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-white border border-[#DCE6D8] group-hover:border-[#C5A46D] shadow-[0_1px_3px_rgba(16,41,29,0.06)] overflow-hidden flex items-center justify-center p-1 transition-colors duration-200 shrink-0">
                <img
                  src={SCHOOL_ASSETS.logo}
                  alt="Crownbridge International School Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain scale-[1.2] origin-top"
                />
              </span>
              <span className="font-display font-bold text-[1.18rem] sm:text-[1.32rem] tracking-[-0.025em] text-[#10291D] leading-none whitespace-nowrap shrink-0">
                Crownbridge
              </span>
            </Link>

            {/* Zone 2: Clean Centered 5-Item Navigation with Smooth Dropdowns */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-8 text-[14px] font-medium tracking-[-0.005em] text-[#45504A]"
            >
              <Link
                to="/about"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/about'
                    ? 'text-[#10291D] font-semibold after:bg-[#C5A46D] after:scale-x-100'
                    : 'hover:text-[#10291D] after:bg-[#C5A46D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                About
              </Link>

              {/* Academics Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'academics'}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === 'academics' ? null : 'academics');
                  }}
                  className={`relative py-2 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                    isAcademicsActive
                      ? 'text-[#10291D] font-semibold after:bg-[#C5A46D] after:scale-x-100'
                      : 'hover:text-[#10291D] after:bg-[#C5A46D] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Academics</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'academics' ? 'rotate-180 text-[#C5A46D]' : 'text-[#6B756F]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openMenu === 'academics' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-1/2 -translate-x-1/2 top-full mt-3.5 w-76 bg-white rounded-xl border border-[#DCE6D8] shadow-[0_20px_44px_-16px_rgba(16,41,29,0.2)] p-2 z-50"
                    >
                      {[
                        {
                          to: '/academics',
                          label: 'AI & 5-Language Program',
                          desc: 'Computational labs & multilingual fluency',
                          icon: Cpu,
                        },
                        {
                          to: '/classes',
                          label: 'Classes & Wings',
                          desc: 'Pre-Nursery through Class 10 continuum',
                          icon: GraduationCap,
                        },
                        {
                          to: '/learning-resources',
                          label: 'NCERT Learning Resources',
                          desc: 'Official textbooks & CBSE curriculum',
                          icon: BookOpen,
                        },
                        {
                          to: '/downloads',
                          label: 'Downloads & Prospectus',
                          desc: 'Forms, calendars & school prospectus',
                          icon: FileText,
                        },
                      ].map((sub) => {
                        const IconComp = sub.icon;
                        const isActive = pathname === sub.to;
                        return (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors duration-150 ${
                              isActive
                                ? 'bg-[#F7F6F0] text-[#10291D]'
                                : 'text-[#45504A] hover:bg-[#F7F6F0] hover:text-[#10291D]'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-[#10291D] text-[#C5A46D]'
                                  : 'bg-[#F7F6F0] text-[#1C3B2A] border border-[#DCE6D8]'
                              }`}
                            >
                              <IconComp className="w-4 h-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-semibold text-[#10291D] leading-tight truncate">
                                {sub.label}
                              </span>
                              <span className="block text-[11px] text-[#6B756F] leading-snug mt-0.5 truncate">
                                {sub.desc}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Campus Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'campus'}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === 'campus' ? null : 'campus');
                  }}
                  className={`relative py-2 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                    isCampusActive
                      ? 'text-[#10291D] font-semibold after:bg-[#C5A46D] after:scale-x-100'
                      : 'hover:text-[#10291D] after:bg-[#C5A46D] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Campus</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'campus' ? 'rotate-180 text-[#C5A46D]' : 'text-[#6B756F]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openMenu === 'campus' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-1/2 -translate-x-1/2 top-full mt-3.5 w-76 bg-white rounded-xl border border-[#DCE6D8] shadow-[0_20px_44px_-16px_rgba(16,41,29,0.2)] p-2 z-50"
                    >
                      {[
                        {
                          to: '/facilities',
                          label: 'Hostels & Facilities',
                          desc: 'Residential care & campus infrastructure',
                          icon: Building,
                        },
                        {
                          to: '/transport',
                          label: 'Bus Routes & Transport',
                          desc: 'GPS-monitored fleet across Capital Complex',
                          icon: Bus,
                        },
                        ...(siteSettings.campusLifeActive !== false
                          ? [
                              {
                                to: '/gallery',
                                label: 'Campus Life & Gallery',
                                desc: 'Events, athletics & school archives',
                                icon: Camera,
                              },
                            ]
                          : []),
                      ].map((sub) => {
                        const IconComp = sub.icon;
                        const isActive =
                          pathname === sub.to ||
                          (sub.to === '/gallery' && pathname === '/campus-life');
                        return (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors duration-150 ${
                              isActive
                                ? 'bg-[#F7F6F0] text-[#10291D]'
                                : 'text-[#45504A] hover:bg-[#F7F6F0] hover:text-[#10291D]'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-[#10291D] text-[#C5A46D]'
                                  : 'bg-[#F7F6F0] text-[#1C3B2A] border border-[#DCE6D8]'
                              }`}
                            >
                              <IconComp className="w-4 h-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-semibold text-[#10291D] leading-tight truncate">
                                {sub.label}
                              </span>
                              <span className="block text-[11px] text-[#6B756F] leading-snug mt-0.5 truncate">
                                {sub.desc}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/notices"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/notices'
                    ? 'text-[#10291D] font-semibold after:bg-[#C5A46D] after:scale-x-100'
                    : 'hover:text-[#10291D] after:bg-[#C5A46D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Notices
              </Link>

              <Link
                to="/contact"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/contact'
                    ? 'text-[#10291D] font-semibold after:bg-[#C5A46D] after:scale-x-100'
                    : 'hover:text-[#10291D] after:bg-[#C5A46D] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Contact
              </Link>
            </nav>

            {/* Zone 3: Single Primary Admissions CTA + Precision Mobile Menu Trigger */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/admissions"
                className="group hidden sm:inline-flex items-center gap-2 bg-[#10291D] hover:bg-[#1C3B2A] text-white px-5 py-2.5 rounded-lg font-semibold text-[13px] tracking-[0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2"
              >
                <span>Admissions</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A46D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              {/* Bespoke 3-Bar Optical Animated Hamburger Button (44x44px touch target) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden w-11 h-11 rounded-lg border transition-colors duration-200 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                  mobileMenuOpen
                    ? 'bg-[#10291D] border-[#10291D]'
                    : 'bg-[#F7F6F0] hover:bg-white border-[#DCE6D8] hover:border-[#C5A46D]'
                }`}
              >
                <span className="relative w-[18px] h-[14px] block" aria-hidden="true">
                  <span
                    className={`absolute left-0 top-0 h-[2px] w-[18px] rounded-full transition-transform duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#C5A46D] translate-y-[6px] rotate-45'
                        : 'bg-[#10291D]'
                    }`}
                  />
                  <span
                    className={`absolute right-0 top-[6px] h-[2px] w-[13px] rounded-full transition-[opacity,transform] duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#C5A46D] opacity-0 translate-x-1'
                        : 'bg-[#C5A46D] opacity-100'
                    }`}
                  />
                  <span
                    className={`absolute left-0 top-[12px] h-[2px] w-[18px] rounded-full transition-transform duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#C5A46D] -translate-y-[6px] -rotate-45'
                        : 'bg-[#10291D]'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="lg:hidden fixed inset-0 top-[72px] sm:top-[80px] bg-[#10291D]/45 backdrop-blur-[2px] z-30"
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden relative z-40 bg-white border-t border-[#DCE6D8] shadow-[0_24px_48px_-16px_rgba(16,41,29,0.22)] max-h-[calc(100dvh-72px)] sm:max-h-[calc(100dvh-80px)] overflow-y-auto"
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6 space-y-5">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E6F3E] px-1 mb-2.5">
                        School &amp; Academics
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { to: '/', label: 'Home' },
                          { to: '/about', label: 'About Us' },
                          { to: '/academics', label: 'Academics & AI' },
                          { to: '/classes', label: 'Classes & Wings' },
                          { to: '/learning-resources', label: 'NCERT Resources' },
                          { to: '/downloads', label: 'Downloads' },
                        ].map((item) => {
                          const active = pathname === item.to;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2 transition-colors text-[13px] ${
                                active
                                  ? 'bg-[#10291D] text-white font-semibold'
                                  : 'bg-[#F7F6F0] text-[#252B27] hover:bg-[#DCE6D8]/50 font-medium'
                              }`}
                            >
                              <span className="truncate">{item.label}</span>
                              <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#C5A46D]' : 'text-[#8E9B92]'}`} />
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E6F3E] px-1 mb-2.5">
                        Campus &amp; Community
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { to: '/facilities', label: 'Hostels & Facilities' },
                          { to: '/transport', label: 'Bus Transport' },
                          ...(siteSettings.campusLifeActive !== false
                            ? [{ to: '/gallery', label: 'Campus Gallery' }]
                            : []),
                          { to: '/notices', label: 'Notice Board' },
                          { to: '/admissions', label: 'Admissions' },
                          { to: '/contact', label: 'Contact' },
                        ].map((item) => {
                          const active =
                            pathname === item.to ||
                            (item.to === '/gallery' && pathname === '/campus-life');
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2 transition-colors text-[13px] ${
                                active
                                  ? 'bg-[#10291D] text-white font-semibold'
                                  : 'bg-[#F7F6F0] text-[#252B27] hover:bg-[#DCE6D8]/50 font-medium'
                              }`}
                            >
                              <span className="truncate">{item.label}</span>
                              <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#C5A46D]' : 'text-[#8E9B92]'}`} />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Admin-Configured Quick Portals */}
                  {((siteSettings.showResultsPortal && siteSettings.resultsPortalUrl) ||
                    (siteSettings.customNavButtonActive && siteSettings.customNavButtonName)) && (
                    <div className="space-y-2 pt-1">
                      {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (() => {
                        const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                        if (internal) {
                          return (
                            <Link
                              to={internal}
                              className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#F7F6F0] text-[#10291D] font-semibold border border-[#C5A46D]/45 text-xs flex items-center justify-between"
                            >
                              <span>Check Student Results</span>
                              <ArrowUpRight className="w-4 h-4 text-[#8E6F3E]" />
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
                            className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#F7F6F0] text-[#10291D] font-semibold border border-[#C5A46D]/45 text-xs flex items-center justify-between"
                          >
                            <span>Check Student Results</span>
                            <ArrowUpRight className="w-4 h-4 text-[#8E6F3E]" />
                          </a>
                        );
                      })()}

                      {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (() => {
                        const internal = resolveInternalRoute(siteSettings.customNavButtonUrl);
                        if (internal) {
                          return (
                            <Link
                              to={internal}
                              className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#F7F6F0] text-[#10291D] font-semibold border border-[#DCE6D8] text-xs flex items-center justify-between"
                            >
                              <span>{siteSettings.customNavButtonName}</span>
                              <ArrowUpRight className="w-4 h-4 text-[#8E6F3E]" />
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
                            className="min-h-[44px] w-full px-4 py-2.5 rounded-lg bg-[#F7F6F0] text-[#10291D] font-semibold border border-[#DCE6D8] text-xs flex items-center justify-between"
                          >
                            <span>{siteSettings.customNavButtonName}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#8E6F3E]" />
                          </a>
                        );
                      })()}
                    </div>
                  )}

                  {/* Bottom Action Row */}
                  <div className="pt-4 border-t border-[#DCE6D8] flex items-center gap-2.5">
                    <Link
                      to="/admissions"
                      className="flex-1 min-h-[44px] bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold px-4 py-2.5 rounded-lg text-[13px] inline-flex items-center justify-between gap-2 transition-colors"
                    >
                      <span>Apply for Admissions</span>
                      <ArrowUpRight className="w-4 h-4 text-[#C5A46D]" />
                    </Link>
                    <Link
                      to="/admin"
                      className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#DCE6D8] text-[#252B27] hover:bg-[#F7F6F0] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#1C3B2A]" />
                      <span>Staff</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Main Multi-Page Content Router with Smooth AnimatePresence Transitions */}
      <main className="flex-1 flex flex-col">
        <PageTransition routeKey={location.pathname}>
          <Routes location={location}>
              <Route
                path="/"
                element={
                  <HomePage
                    siteSettings={siteSettings}
                    availableNotices={availableNotices}
                    activeGallery={activeGallery}
                    activeDownloadsCount={activeDownloads.length}
                    activeLearningResourcesCount={activeLearningResources.length}
                    whatsappUrl={whatsappUrl}
                    onOpenGalleryLightbox={(item, slideIndex) =>
                      setGalleryLightbox({ item, slideIndex })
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
              <Route path="/notices" element={<NoticesPage notices={availableNotices} />} />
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

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 bg-[#10291D] hover:bg-[#1C3B2A] text-[#C5A46D] p-3.5 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center border border-[#C5A46D]/45 cursor-pointer"
        aria-label="Contact school on WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      {/* Lightbox Modal for Public Information Prospectus */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#10291D]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-[#DCE6D8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:px-6 border-b border-[#DCE6D8] flex items-center justify-between">
              <h3 className="font-display font-bold text-[#10291D] text-base">{lightboxImage.title}</h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close document preview"
                className="p-1.5 rounded-lg text-[#545E58] hover:bg-[#F7F6F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-[#10291D] flex items-center justify-center">
              <img
                src={resolveSafeUrl(lightboxImage.src, SCHOOL_ASSETS.feesPamphlet, { allowDataImage: true })}
                alt={lightboxImage.title}
                onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="p-4 sm:px-6 border-t border-[#DCE6D8] flex items-center justify-between bg-[#F7F6F0]">
              <span className="text-xs text-[#545E58]">
                Official Document · Crownbridge International School
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={resolveSafeUrl(lightboxImage.src, SCHOOL_ASSETS.feesPamphlet, { allowDataImage: true })}
                  download="Crownbridge_Prospectus_Bulletin.jpeg"
                  className="px-4 py-2 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="px-4 py-2 rounded-lg bg-white border border-[#DCE6D8] text-[#252B27] font-semibold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Campus Life Gallery */}
      {galleryLightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1A12]/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setGalleryLightbox(null)}
        >
          <div
            className="bg-[#10291D] text-white rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-[#C5A46D]/25"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 px-6 border-b border-white/10 flex items-center justify-between">
              <div className="space-y-0.5 min-w-0 pr-4">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#C5A46D] font-semibold uppercase tracking-[0.08em]">
                    {galleryLightbox.item.category}
                  </span>
                  {galleryLightbox.item.type === 'group' && (
                    <span className="text-[#DCE6D8] flex items-center gap-1">
                      <span>·</span>
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        Slide {(galleryLightbox.slideIndex || 0) + 1} of{' '}
                        {galleryLightbox.item.imageUrls?.length || 1}
                      </span>
                    </span>
                  )}
                  {galleryLightbox.item.dateLabel && (
                    <span className="text-[#DCE6D8]/70">· {galleryLightbox.item.dateLabel}</span>
                  )}
                </div>
                <h3 className="font-display font-bold text-white text-base sm:text-lg truncate">
                  {galleryLightbox.item.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setGalleryLightbox(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Image Viewer */}
            <div className="relative flex-1 bg-[#08140E] flex items-center justify-center p-2 sm:p-4 min-h-[300px] overflow-hidden">
              {(() => {
                const isGroup =
                  galleryLightbox.item.type === 'group' &&
                  Array.isArray(galleryLightbox.item.imageUrls) &&
                  galleryLightbox.item.imageUrls.length > 0;
                const slides = isGroup ? galleryLightbox.item.imageUrls! : [galleryLightbox.item.imageUrl];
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
                      className="max-h-[65vh] w-auto max-w-full object-contain rounded-lg"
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
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#10291D]/80 hover:bg-[#1C3B2A] text-white border border-white/15 flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors"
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
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#10291D]/80 hover:bg-[#1C3B2A] text-white border border-white/15 flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors"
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
            <div className="p-4 px-6 border-t border-white/10 bg-[#10291D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#DCE6D8]/85 leading-relaxed max-w-2xl">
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
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>

                <button
                  type="button"
                  onClick={() => setGalleryLightbox(null)}
                  className="px-5 py-2 rounded-lg bg-[#C5A46D] hover:bg-[#B5945C] text-[#10291D] font-semibold text-xs cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {privacyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#10291D]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPrivacyModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-[#DCE6D8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:px-6 border-b border-[#DCE6D8] flex items-center justify-between">
              <h3 className="font-display font-bold text-[#10291D] text-lg">
                Privacy Policy &amp; Institutional Disclosures
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                aria-label="Close privacy policy"
                className="p-1.5 rounded-lg text-[#545E58] hover:bg-[#F7F6F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-[#45504A] space-y-4 leading-relaxed">
              <p>
                <strong className="text-[#10291D]">Crownbridge International School</strong> respects your privacy and is dedicated to protecting student and parental data in accordance with applicable laws.
              </p>
              <h4 className="font-display font-bold text-[#10291D] text-sm">1. Information Collection</h4>
              <p>
                Parent inquiries submitted via our online form are utilized solely for academic counseling, admission scheduling, and verified communications.
              </p>
              <h4 className="font-display font-bold text-[#10291D] text-sm">2. Student Data &amp; Academic Records</h4>
              <p>
                Examination results and evaluation portals are securely partitioned and access-restricted. Student identities and records are never shared with third-party advertisers.
              </p>
              <h4 className="font-display font-bold text-[#10291D] text-sm">3. Security</h4>
              <p>
                All data transmission is encrypted via SSL/TLS and stored on secure cloud database clusters.
              </p>
            </div>
            <div className="p-4 sm:px-6 border-t border-[#DCE6D8] bg-[#F7F6F0] flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="px-5 py-2 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs cursor-pointer transition-colors"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Multi-Column Institutional Footer */}
      <footer className="bg-[#10291D] text-white border-t border-[#C5A46D]/30 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Column 1: Institutional Identity */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="inline-flex items-center gap-3 text-left">
                <span className="w-11 h-11 rounded-lg bg-white border border-[#C5A46D]/40 p-1 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={SCHOOL_ASSETS.logo}
                    alt="Crownbridge International School Crest"
                    className="w-full h-full object-contain scale-[1.18] origin-top"
                  />
                </span>
                <div>
                  <span className="block font-display font-bold text-base text-white leading-tight">
                    Crownbridge
                  </span>
                  <span className="block text-[11px] tracking-[0.06em] uppercase text-[#C5A46D]">
                    International School
                  </span>
                </div>
              </Link>
              <p className="text-xs sm:text-[13px] text-[#DCE6D8]/80 leading-[1.7] max-w-xs">
                Arunachal Pradesh&apos;s first AI-integrated international school offering CBSE academics, a 5-language programme, and secure residential care from Pre-Nursery to Class 10.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={formatTelHref(siteSettings.contactPhone)}
                  aria-label="Call Crownbridge"
                  className="w-9 h-9 rounded-lg bg-[#1C3B2A] hover:bg-[#C5A46D] text-[#C5A46D] hover:text-[#10291D] border border-white/10 flex items-center justify-center transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  aria-label="Email Crownbridge"
                  className="w-9 h-9 rounded-lg bg-[#1C3B2A] hover:bg-[#C5A46D] text-[#C5A46D] hover:text-[#10291D] border border-white/10 flex items-center justify-center transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Crownbridge"
                  className="w-9 h-9 rounded-lg bg-[#1C3B2A] hover:bg-[#C5A46D] text-[#C5A46D] hover:text-[#10291D] border border-white/10 flex items-center justify-center transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  aria-label="Campus Location"
                  className="w-9 h-9 rounded-lg bg-[#1C3B2A] hover:bg-[#C5A46D] text-[#C5A46D] hover:text-[#10291D] border border-white/10 flex items-center justify-center transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Column 2: Academics */}
            <div className="lg:col-span-2 space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                Academics
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#DCE6D8]/80">
                <li>
                  <Link to="/academics" className="hover:text-white transition-colors">
                    AI &amp; 5-Language Program
                  </Link>
                </li>
                <li>
                  <Link to="/classes" className="hover:text-white transition-colors">
                    Classes &amp; Wings
                  </Link>
                </li>
                <li>
                  <Link to="/learning-resources" className="hover:text-white transition-colors">
                    NCERT Resources
                  </Link>
                </li>
                <li>
                  <Link to="/downloads" className="hover:text-white transition-colors">
                    Downloads &amp; Prospectus
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: School & Campus */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                School &amp; Campus
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#DCE6D8]/80">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Crownbridge
                  </Link>
                </li>
                <li>
                  <Link to="/facilities" className="hover:text-white transition-colors">
                    Hostels &amp; Facilities
                  </Link>
                </li>
                <li>
                  <Link to="/transport" className="hover:text-white transition-colors">
                    Bus Routes &amp; Transport
                  </Link>
                </li>
                {siteSettings.campusLifeActive !== false && (
                  <li>
                    <Link to="/gallery" className="hover:text-white transition-colors">
                      Campus Life &amp; Gallery
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/notices" className="hover:text-white transition-colors">
                    Official Notice Board
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Admissions & Contact */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                Admissions &amp; Campus Office
              </h3>
              <div className="space-y-2.5 text-xs sm:text-[13px] text-[#DCE6D8]/80 leading-relaxed">
                <p>
                  {siteSettings.locationAddress ||
                    'Doimukh Road, behind SP Office, Nirjuli Village-I, Borum, Itanagar, Arunachal Pradesh 791109'}
                </p>
                <p>
                  <a
                    href={formatTelHref(siteSettings.contactPhone)}
                    className="text-white font-medium hover:text-[#C5A46D] transition-colors"
                  >
                    {siteSettings.contactPhone || '+91 94360 27109'}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${siteSettings.contactEmail}`}
                    className="hover:text-white transition-colors"
                  >
                    {siteSettings.contactEmail || 'admissions@crownbridge.edu.in'}
                  </a>
                </p>
              </div>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5A46D] hover:text-white transition-colors"
                >
                  <span>Admissions Session {siteSettings.academicSession}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Portals Row */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#DCE6D8]/65">
            <p>
              © {new Date().getFullYear()} {siteSettings.schoolName || 'Crownbridge International School'}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (() => {
                const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                if (internal) {
                  return (
                    <Link
                      to={internal}
                      className="text-[#C5A46D] hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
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
                    className="text-[#C5A46D] hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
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
                      className="text-[#C5A46D] hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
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
                    className="text-[#C5A46D] hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
                  >
                    <span>{siteSettings.customNavButtonName}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                );
              })()}
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-[#DCE6D8]/80 hover:text-[#C5A46D] font-medium transition-colors"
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
