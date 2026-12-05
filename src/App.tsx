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
import {
  collection,
  doc,
  getDoc,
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

// Lazy-loaded independent route pages for clean code-splitting and loading states
const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const AcademicsPage = lazy(() => import('./pages/AcademicsPage'));
const ClassesPage = lazy(() => import('./pages/ClassesPage'));
const FacilitiesPage = lazy(() => import('./pages/FacilitiesPage'));
const TransportPage = lazy(() => import('./pages/TransportPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const NoticesPage = lazy(() => import('./pages/NoticesPage'));
const DownloadsPage = lazy(() => import('./pages/DownloadsPage'));
const AdmissionsPage = lazy(() => import('./pages/AdmissionsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LearningResourcesSection = lazy(() => import('./components/LearningResourcesSection'));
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

  // Sync page title, reset open menus, and scroll to top on every route navigation
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
    setMobileMenuOpen(false);
    setOpenMenu(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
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
    const q = query(collection(db, 'notices'));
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
    const q = query(collection(db, 'downloads'));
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
    const q = query(collection(db, 'gallery'));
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
    const q = query(collection(db, 'learning_resources'));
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
      className="min-h-screen bg-[#FBFDF9] text-[#111A14] flex flex-col font-sans antialiased selection:bg-[#9BE14B] selection:text-[#111A14]"
      onClick={() => openMenu && setOpenMenu(null)}
    >
      {/* Top Route Progress Indicator */}
      <RouteProgressBar />

      {/* Modern Single-Row Top Navigation Bar (Strict 3-Zone Contract) */}
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-[box-shadow,border-color] duration-200 ${
          isScrolled
            ? 'border-b border-[#DCE5D8] shadow-[0_8px_28px_-14px_rgba(17,26,20,0.14)]'
            : 'border-b border-[#E8EDE5]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-6 lg:gap-8 h-[68px] sm:h-[76px]">
            {/* Zone 1: Balanced School Crest Medallion + Single-Line Display Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-3 text-left group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] focus-visible:ring-offset-2 rounded-xl"
              aria-label="Crownbridge International School Home"
            >
              <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#DCE5D8] group-hover:border-[#9BE14B] shadow-[0_1px_2px_rgba(17,26,20,0.05)] overflow-hidden flex items-center justify-center p-1 transition-colors duration-200 shrink-0">
                <img
                  src={SCHOOL_ASSETS.logo}
                  alt="Crownbridge International School Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain scale-[1.22] origin-top"
                />
              </span>
              <span className="font-display font-bold text-[1.15rem] sm:text-[1.3rem] tracking-[-0.025em] text-[#111A14] leading-none whitespace-nowrap shrink-0">
                Crownbridge
              </span>
            </Link>

            {/* Zone 2: Clean Centered 5-Item Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-8 text-[14px] font-medium tracking-[-0.008em] text-[#3B4640]"
            >
              <Link
                to="/about"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/about'
                    ? 'text-[#111A14] font-semibold after:bg-[#4A992D] after:scale-x-100'
                    : 'hover:text-[#111A14] after:bg-[#9BE14B] after:scale-x-0 hover:after:scale-x-100'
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
                  className={`relative py-2 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 after:origin-left ${
                    isAcademicsActive
                      ? 'text-[#111A14] font-semibold after:bg-[#4A992D] after:scale-x-100'
                      : 'hover:text-[#111A14] after:bg-[#9BE14B] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Academics</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'academics' ? 'rotate-180 text-[#4A992D]' : 'text-[#75827A]'
                    }`}
                  />
                </button>
                {openMenu === 'academics' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-72 bg-white rounded-2xl border border-[#DFE6DB] shadow-[0_18px_40px_-14px_rgba(17,26,20,0.16)] p-2 z-50"
                  >
                    {[
                      {
                        to: '/academics',
                        label: 'AI & 5-Language Program',
                        desc: 'Robotics labs & multilingual fluency',
                        icon: Cpu,
                      },
                      {
                        to: '/classes',
                        label: 'Classes & Wings',
                        desc: 'Pre-Nursery through Class 10',
                        icon: GraduationCap,
                      },
                      {
                        to: '/learning-resources',
                        label: 'NCERT Learning Resources',
                        desc: 'Official textbooks & CBSE syllabus',
                        icon: BookOpen,
                      },
                      {
                        to: '/downloads',
                        label: 'Downloads & Prospectus',
                        desc: 'Forms, calendars & brochures',
                        icon: FileText,
                      },
                    ].map((sub) => {
                      const IconComp = sub.icon;
                      const isActive = pathname === sub.to;
                      return (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors duration-150 ${
                            isActive
                              ? 'bg-[#EEF7E4] text-[#111A14]'
                              : 'text-[#3B4640] hover:bg-[#F5F8F2] hover:text-[#111A14]'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#111A14] text-[#9BE14B]'
                                : 'bg-[#F1F7E9] text-[#4A992D]'
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-semibold text-[#111A14] leading-tight truncate">
                              {sub.label}
                            </span>
                            <span className="block text-[11px] text-[#647069] leading-snug mt-0.5 truncate">
                              {sub.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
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
                  className={`relative py-2 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 after:origin-left ${
                    isCampusActive
                      ? 'text-[#111A14] font-semibold after:bg-[#4A992D] after:scale-x-100'
                      : 'hover:text-[#111A14] after:bg-[#9BE14B] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  <span>Campus</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'campus' ? 'rotate-180 text-[#4A992D]' : 'text-[#75827A]'
                    }`}
                  />
                </button>
                {openMenu === 'campus' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-72 bg-white rounded-2xl border border-[#DFE6DB] shadow-[0_18px_40px_-14px_rgba(17,26,20,0.16)] p-2 z-50"
                  >
                    {[
                      {
                        to: '/facilities',
                        label: 'Hostels & Facilities',
                        desc: 'Residential care & modern campus',
                        icon: Building,
                      },
                      {
                        to: '/transport',
                        label: 'Bus Routes & Transport',
                        desc: 'GPS-tracked fleet across Itanagar',
                        icon: Bus,
                      },
                      ...(siteSettings.campusLifeActive !== false
                        ? [
                            {
                              to: '/gallery',
                              label: 'Campus Life & Gallery',
                              desc: 'Events, sports & school moments',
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
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors duration-150 ${
                            isActive
                              ? 'bg-[#EEF7E4] text-[#111A14]'
                              : 'text-[#3B4640] hover:bg-[#F5F8F2] hover:text-[#111A14]'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#111A14] text-[#9BE14B]'
                                : 'bg-[#F1F7E9] text-[#4A992D]'
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-semibold text-[#111A14] leading-tight truncate">
                              {sub.label}
                            </span>
                            <span className="block text-[11px] text-[#647069] leading-snug mt-0.5 truncate">
                              {sub.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                to="/notices"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/notices'
                    ? 'text-[#111A14] font-semibold after:bg-[#4A992D] after:scale-x-100'
                    : 'hover:text-[#111A14] after:bg-[#9BE14B] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Notices
              </Link>

              <Link
                to="/contact"
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 after:origin-left ${
                  pathname === '/contact'
                    ? 'text-[#111A14] font-semibold after:bg-[#4A992D] after:scale-x-100'
                    : 'hover:text-[#111A14] after:bg-[#9BE14B] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                Contact
              </Link>
            </nav>

            {/* Zone 3: Single Refined Primary CTA + Precision Animated Hamburger Trigger */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/admissions"
                className="group hidden sm:inline-flex items-center gap-2.5 bg-[#111A14] hover:bg-[#1C2C21] text-white pl-4.5 pr-2 py-2 rounded-full font-semibold text-[13px] tracking-[-0.005em] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] focus-visible:ring-offset-2"
              >
                <span>Apply Now</span>
                <span className="w-6 h-6 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Bespoke 3-Bar Optical Animated Hamburger Button (44x44px touch target) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden w-11 h-11 rounded-xl border transition-colors duration-200 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] ${
                  mobileMenuOpen
                    ? 'bg-[#111A14] border-[#111A14]'
                    : 'bg-[#F8FAF6] hover:bg-[#EEF7E4] border-[#DCE5D8] hover:border-[#B9DB93]'
                }`}
              >
                <span className="relative w-[18px] h-[14px] block" aria-hidden="true">
                  <span
                    className={`absolute left-0 top-0 h-[2px] w-[18px] rounded-full transition-transform duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#9BE14B] translate-y-[6px] rotate-45'
                        : 'bg-[#111A14]'
                    }`}
                  />
                  <span
                    className={`absolute right-0 top-[6px] h-[2px] w-[13px] rounded-full transition-[opacity,transform] duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#9BE14B] opacity-0 translate-x-1'
                        : 'bg-[#4A992D] opacity-100'
                    }`}
                  />
                  <span
                    className={`absolute left-0 top-[12px] h-[2px] w-[18px] rounded-full transition-transform duration-200 ease-out ${
                      mobileMenuOpen
                        ? 'bg-[#9BE14B] -translate-y-[6px] -rotate-45'
                        : 'bg-[#111A14]'
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Backdrop + Polished Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-[68px] sm:top-[76px] bg-[#0E1812]/35 backdrop-blur-[2px] z-30"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="lg:hidden relative z-40 bg-white border-t border-[#E6ECE2] shadow-[0_24px_48px_-16px_rgba(17,26,20,0.2)] max-h-[calc(100dvh-68px)] sm:max-h-[calc(100dvh-76px)] overflow-y-auto">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6 space-y-5">
                {/* Grouped Navigation Grid */}
                <div className="space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#647069] px-1 mb-2">
                      School &amp; Academics
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { to: '/', label: 'Home' },
                        { to: '/about', label: 'About Us' },
                        { to: '/academics', label: 'Academics & AI' },
                        { to: '/classes', label: 'Classes & Wings' },
                        { to: '/learning-resources', label: 'NCERT Resources' },
                        { to: '/downloads', label: 'Downloads & Info' },
                      ].map((item) => {
                        const active = pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors text-[13px] ${
                              active
                                ? 'bg-[#EEF7E4] text-[#111A14] font-semibold'
                                : 'bg-[#F8FAF6] text-[#3B4640] hover:bg-[#EFF4EB] font-medium'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#4A992D]' : 'text-[#9AA89F]'}`} />
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#647069] px-1 mb-2">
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
                            className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors text-[13px] ${
                              active
                                ? 'bg-[#EEF7E4] text-[#111A14] font-semibold'
                                : 'bg-[#F8FAF6] text-[#3B4640] hover:bg-[#EFF4EB] font-medium'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#4A992D]' : 'text-[#9AA89F]'}`} />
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
                    {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (
                      <a
                        href={siteSettings.resultsPortalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#EEF7E4] text-[#111A14] font-semibold border border-[#D4E7BE] text-xs flex items-center justify-between"
                      >
                        <span>Check Student Results</span>
                        <ArrowUpRight className="w-4 h-4 text-[#4A992D]" />
                      </a>
                    )}

                    {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (
                      <a
                        href={siteSettings.customNavButtonUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#F5F6F4] text-[#111A14] font-semibold border border-[#E5EAE2] text-xs flex items-center justify-between"
                      >
                        <span>{siteSettings.customNavButtonName}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#4A992D]" />
                      </a>
                    )}
                  </div>
                )}

                {/* Bottom Action Row */}
                <div className="pt-4 border-t border-[#EDF1EA] flex items-center gap-2.5">
                  <Link
                    to="/admissions"
                    className="flex-1 min-h-[44px] bg-[#111A14] hover:bg-[#1C2C21] text-white font-semibold pl-4 pr-2.5 py-2 rounded-full text-[13px] inline-flex items-center justify-between gap-2 transition-colors"
                  >
                    <span>Admission Enquiry</span>
                    <span className="w-7 h-7 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                  <Link
                    to="/admin"
                    className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#DCE5D8] text-[#37413B] hover:bg-[#F5F7F4] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Staff</span>
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      {/* Main Multi-Page Content Router with Smooth Transitions & Lazy Loading */}
      <main className="flex-1 flex flex-col">
        <Suspense fallback={<PageLoadingFallback />}>
          <PageTransition>
            <Routes>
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
              <Route path="/facilities" element={<FacilitiesPage />} />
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
        </Suspense>
      </main>

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 bg-[#111A14] hover:bg-[#1E2E24] text-[#9BE14B] p-3.5 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center border border-[#9BE14B]/40 cursor-pointer"
        aria-label="Contact school on WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      {/* Lightbox Modal for Public Information Prospectus */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-[#0B120E]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b border-[#E6ECE2] flex items-center justify-between">
              <h3 className="font-display font-bold text-[#111A14] text-base">{lightboxImage.title}</h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-lg text-[#647069] hover:bg-[#F3F4F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-[#111A14] flex items-center justify-center">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="p-4 border-t border-[#E6ECE2] flex items-center justify-between bg-[#FBFDF9]">
              <span className="text-xs text-[#647069]">
                Official Document · Crownbridge International School
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImage.src}
                  download="Crownbridge_Prospectus_Bulletin.jpeg"
                  className="px-4 py-2 rounded-xl bg-[#111A14] text-white font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#9BE14B]" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="px-4 py-2 rounded-xl bg-[#EEF2EC] text-[#111A14] font-semibold text-xs cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-[#0B120E]/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0F1813] text-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-white/10">
            {/* Modal Header */}
            <div className="p-4 px-6 border-b border-white/10 flex items-center justify-between">
              <div className="space-y-0.5 min-w-0 pr-4">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#9BE14B] font-semibold">
                    {galleryLightbox.item.category}
                  </span>
                  {galleryLightbox.item.type === 'group' && (
                    <span className="text-[#CBD6CE] flex items-center gap-1">
                      <span>·</span>
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        Slide {(galleryLightbox.slideIndex || 0) + 1} of{' '}
                        {galleryLightbox.item.imageUrls?.length || 1}
                      </span>
                    </span>
                  )}
                  {galleryLightbox.item.dateLabel && (
                    <span className="text-[#9AA89F]">· {galleryLightbox.item.dateLabel}</span>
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
            <div className="relative flex-1 bg-black flex items-center justify-center p-2 sm:p-4 min-h-[300px] overflow-hidden">
              {(() => {
                const isGroup =
                  galleryLightbox.item.type === 'group' &&
                  Array.isArray(galleryLightbox.item.imageUrls) &&
                  galleryLightbox.item.imageUrls.length > 0;
                const slides = isGroup ? galleryLightbox.item.imageUrls! : [galleryLightbox.item.imageUrl];
                const activeSrc = slides[galleryLightbox.slideIndex] || galleryLightbox.item.imageUrl;

                return (
                  <>
                    <img
                      src={activeSrc}
                      alt={galleryLightbox.item.title}
                      className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.feesPamphlet;
                      }}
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
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors"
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
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-colors"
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
            <div className="p-4 px-6 border-t border-white/10 bg-[#0F1813] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#CBD6CE] leading-relaxed max-w-2xl">
                {galleryLightbox.item.description ||
                  'Official campus life and event moments from Crownbridge International School.'}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={
                    galleryLightbox.item.type === 'group' &&
                    galleryLightbox.item.imageUrls &&
                    galleryLightbox.item.imageUrls[galleryLightbox.slideIndex]
                      ? galleryLightbox.item.imageUrls[galleryLightbox.slideIndex]
                      : galleryLightbox.item.imageUrl
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>

                <button
                  type="button"
                  onClick={() => setGalleryLightbox(null)}
                  className="px-5 py-2 rounded-xl bg-[#9BE14B] hover:bg-[#8CD63B] text-[#111A14] font-semibold text-xs cursor-pointer transition-colors"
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
        <div className="fixed inset-0 z-50 bg-[#0B120E]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-5 border-b border-[#E6ECE2] flex items-center justify-between">
              <h3 className="font-display font-bold text-[#111A14] text-lg">
                Privacy Policy &amp; Institutional Disclosures
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="p-1.5 rounded-lg text-[#647069] hover:bg-[#F3F4F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-xs sm:text-sm text-[#4B5550] space-y-4 leading-relaxed">
              <p>
                <strong className="text-[#111A14]">Crownbridge International School</strong> respects your privacy and is dedicated to protecting student and parental data in accordance with applicable laws.
              </p>
              <h4 className="font-display font-bold text-[#111A14] text-sm">1. Information Collection</h4>
              <p>
                Parent inquiries submitted via our online form are utilized solely for academic counseling, admission scheduling, and verified communications.
              </p>
              <h4 className="font-display font-bold text-[#111A14] text-sm">2. Student Data &amp; Academic Records</h4>
              <p>
                Examination results and evaluation portals are securely partitioned and access-restricted. Student identities and records are never shared with third-party advertisers.
              </p>
              <h4 className="font-display font-bold text-[#111A14] text-sm">3. Security</h4>
              <p>
                All data transmission is encrypted via SSL/TLS and stored on secure cloud database clusters.
              </p>
            </div>
            <div className="p-4 border-t border-[#E6ECE2] bg-[#FBFDF9] flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#111A14] text-white font-semibold text-xs cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Light Footer */}
      <footer className="bg-white border-t border-[#E6ECE2] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Primary Footer Row */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#EEF2EC]">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5 text-left">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-[#DCE5D8] bg-white p-0.5 shrink-0">
                <img
                  src={SCHOOL_ASSETS.logo}
                  alt="Crownbridge Crest"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div>
                <span className="block font-display font-bold text-sm text-[#111A14] leading-tight">
                  Crownbridge
                </span>
                <span className="block text-[11px] text-[#647069]">
                  International School · Session {siteSettings.academicSession}
                </span>
              </div>
            </Link>

            {/* Primary Navigation Links */}
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#4B5550]">
              <Link to="/about" className="hover:text-[#111A14] transition-colors">
                About
              </Link>
              <Link to="/academics" className="hover:text-[#111A14] transition-colors">
                Academics
              </Link>
              <Link to="/classes" className="hover:text-[#111A14] transition-colors">
                Classes
              </Link>
              <Link to="/facilities" className="hover:text-[#111A14] transition-colors">
                Facilities
              </Link>
              <Link to="/transport" className="hover:text-[#111A14] transition-colors">
                Transport
              </Link>
              {siteSettings.campusLifeActive !== false && (
                <Link to="/gallery" className="hover:text-[#111A14] transition-colors">
                  Gallery
                </Link>
              )}
              <Link to="/notices" className="hover:text-[#111A14] transition-colors">
                Notices
              </Link>
              <Link to="/downloads" className="hover:text-[#111A14] transition-colors">
                Downloads
              </Link>
              <Link to="/learning-resources" className="hover:text-[#111A14] transition-colors">
                Resources
              </Link>
              <Link to="/admissions" className="hover:text-[#111A14] transition-colors">
                Admissions
              </Link>
              <Link to="/contact" className="hover:text-[#111A14] transition-colors">
                Contact
              </Link>
            </nav>

            {/* Circular Contact Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`tel:${siteSettings.contactPhone}`}
                aria-label="Call Crownbridge"
                className="w-8 h-8 rounded-full bg-[#111A14] hover:bg-[#4A992D] text-white flex items-center justify-center transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
              <a
                href={`mailto:${siteSettings.contactEmail}`}
                aria-label="Email Crownbridge"
                className="w-8 h-8 rounded-full bg-[#111A14] hover:bg-[#4A992D] text-white flex items-center justify-center transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Crownbridge"
                className="w-8 h-8 rounded-full bg-[#111A14] hover:bg-[#4A992D] text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
              <Link
                to="/contact"
                aria-label="Campus Location"
                className="w-8 h-8 rounded-full bg-[#111A14] hover:bg-[#4A992D] text-white flex items-center justify-center transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Secondary Utility & Address Row */}
          <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#647069]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {new Date().getFullYear()} Crownbridge International School</span>
              <span>·</span>
              <span>{siteSettings.locationAddress || 'Doimukh Road, Nirjuli, Itanagar'}</span>
              <span>·</span>
              <a href={`tel:${siteSettings.contactPhone}`} className="hover:text-[#111A14]">
                {siteSettings.contactPhone}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (
                <a
                  href={siteSettings.resultsPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4A992D] hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <span>Results Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (
                <a
                  href={siteSettings.customNavButtonUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4A992D] hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <span>{siteSettings.customNavButtonName}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="hover:text-[#111A14] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-[#4B5550] hover:text-[#111A14] font-medium transition-colors"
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
