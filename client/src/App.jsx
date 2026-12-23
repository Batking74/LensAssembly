import { Wrench, Play, Image as ImageIcon, Video, Star, X, ExternalLink, Mail, MapPin, Filter, Calendar, CheckCircle2, ArrowRight, ChevronLeft, ChevronRight, Sparkles, Layers, Search, Share2, Check, ChevronDown, LayoutGrid, Rows3, } from 'lucide-react';
import { ABOUT_ME, BEFORE_AFTER_ITEMS, HERO_DESCRIPTION, LINKS, MAX_CARD_CATEGORIES, MAX_CATEGORY_FILTERS, SERVICES } from './helpers/AppSettings';
import { getImages, getLatestBackup } from './helpers/apiClient';
import React, { useState, useEffect, useMemo } from 'react';
import useOfflineSync from './hooks/useOfflineSync';
import useLazyMedia from './hooks/useLazyMedia';
import { dbAPI } from './helpers/database';
import { Instagram } from "lucide-brands";

// Helper to safely format ISO dateAdded strings for display
function formatDate(dateStr) {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const ServiceMap = () => (
  <div className="mt-12 rounded-2xl overflow-hidden border border-amber-400/30 bg-black/50 grid grid-cols-1 md:grid-cols-5 items-center">
    <div className="md:col-span-2 p-6 sm:p-8">
      <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
        <MapPin className="w-4 h-4" />
        TaskRabbit Service Area
      </div>
      <h3 className="text-2xl font-bold text-white">
        Local & Reliable Coverage
      </h3>
      <p className="text-sm text-stone-300 mt-3 leading-relaxed">
        Checkout the map for my primary work coverage zone.
      </p>
    </div>
    <div className="md:col-span-3 h-64 sm:h-72 relative bg-stone-900">
      <img
        src={ABOUT_ME.serviceArea.map}
        alt="TaskRabbit Service Area Map Placeholder"
        className="w-full h-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-black/70 border border-amber-400/40 text-amber-300">
          {ABOUT_ME.serviceArea.area}
        </span>
      </div>
    </div>
  </div>
)

// ============================================================================
// 3. MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [serviceFilter, setServiceFilter] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [mediaFilter, setMediaFilter] = useState('All');
  const [activePage, setActivePage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');

  // Brief shimmer state on initial mount (ready to hook into real API loading later)
  const [isLoading, setIsLoading] = useState(true);

  // Active project opened in the detail lightbox modal
  const [activeProject, setActiveProject] = useState(null);
  const LensAssemblyDBNames = {
    categories: 'categories',
    galleries: 'galleries',
    media: 'media',
    faqs: 'faqs'
  }

  const { data, refresh } = useOfflineSync({
    stores: Object.keys(LensAssemblyDBNames),
    getLatest: async () => await getLatestBackup(),
    isOnline: navigator.onLine
  });

  useEffect(() => { refresh() }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);

  // Pre-index sub-gallery media by galleryId in O(n) for instant lookups
  const subGalleryMap = useMemo(() => {
    const map = new Map();

    for (const media of data?.media ?? []) {
      if (!media.visibility || !media.galleryId) continue;

      if (!map.has(media.galleryId)) {
        map.set(media.galleryId, []);
      }

      map.get(media.galleryId).push(media);
    }

    // Sort media by sortOrder
    for (const mediaList of map.values()) {
      mediaList.sort(
        (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
      );
    }

    return map;
  }, [data?.media]);

  const topLevelServices = useMemo(
    () => (data?.galleries ?? []).filter(
      service => service.visibility && !service.parentId
    ),
    [data?.galleries]
  );

  const serviceMap = useMemo(
    () => new Map(topLevelServices.map(service => [service.id, service])),
    [topLevelServices]
  );

  const categoryMap = useMemo(
    () => new Map((data?.categories ?? []).map(category => [category.id, category])),
    [data?.categories]
  );

  // Available categories dynamically remove any already selected category
  const availableCategories = useMemo(
    () => (data.categories ?? []).filter(
      cat => (cat.galleryId === serviceFilter || serviceFilter === 'All') && !selectedCategories.some(selected => selected.id === cat.id)
    ),
    [data.categories, selectedCategories, serviceFilter],
  );

  // Only show top-level visible projects belonging to ROOT_GALLERY_ID in the grid
  const rootProjects = useMemo(() => (data?.media ?? []).filter(item =>
    item.visibility &&
    item.type !== 'none' &&
    serviceMap.has(item.galleryId)).sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)), [data?.media, serviceMap]);
  const services = useMemo(() => (data.galleries ?? []).filter((item) => item.visibility && !item.parentId), [data.galleries]);

  // Read ?project=<id> on initial load so shared links open directly to that build
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get('project');
      if (sharedId) {
        const match = rootProjects.find((p) => p.id === sharedId);
        if (match) {
          setActivePage('work');
          setActiveProject(match);
        }
      }
    } catch {
      // Safe fallback if window.location is restricted
    }
  }, [rootProjects]);

  // Keep URL synced with the currently open project for easy sharing
  const handleSelectProject = (project) => {
    setActiveProject(project);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('project', project.id);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history restrictions in sandboxed previews
    }
  };

  const handleCloseProject = () => {
    setActiveProject(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history restrictions in sandboxed previews
    }
  };

  // Media array shown inside the lightbox when a project is clicked
  // Combines the project's cover media + all items where item.galleryId === project.subGalleryId
  const activeProjectMediaList = useMemo(() => {
    if (!activeProject) return [];
    const children = subGalleryMap.get(activeProject.subGalleryId) ?? [];
    // activeProject.galleryId
    return [activeProject, ...children];
  }, [activeProject, subGalleryMap]);

  // Scroll to top when switching pages
  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };



  // Add a category filter (respecting MAX_CATEGORY_FILTERS)
  const handleAddCategory = (category) => {
    if (
      !category ||
      selectedCategories.includes(category) ||
      selectedCategories.length >= MAX_CATEGORY_FILTERS
    ) {
      return;
    }
    setSelectedCategories((prev) => [...prev, category]);
  };

  // Remove a selected category pill
  const handleRemoveCategory = (category) => {
    setSelectedCategories((prev) => prev.filter((c) => c !== category));
  };

  const handleResetFilters = () => {
    setMediaFilter('All');
    setServiceFilter('All');
    setSelectedCategories([]);
    setSearchQuery('');
    setFavoritesOnly(false);
  };

  // Filter top-level project cards based on active filters (title-only search)
  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return rootProjects.filter((item) => {
      if (query && !item.title?.toLowerCase().includes(query)) return false;
      if (favoritesOnly && !item.favorite) return false;
      if (mediaFilter === 'Photos' && item.type !== 'image') return false;
      if (mediaFilter === 'Videos' && item.type !== 'video') return false;
      if (serviceFilter !== 'All' && item.galleryId !== serviceFilter) return false;

      if (selectedCategories.length > 0) {
        const matchesAll = selectedCategories.every((cat) =>
          item.categories?.includes(cat)
        );
        if (!matchesAll) return false;
      }

      return true;
    });
  }, [
    rootProjects,
    searchQuery,
    favoritesOnly,
    mediaFilter,
    serviceFilter,
    selectedCategories,
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2b0509] via-[#120305] to-[#050505] text-stone-100 font-sans selection:bg-amber-400 selection:text-black flex flex-col pb-20 sm:pb-0">
      {/* Subtle animated ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-red-900/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-black/60 border-b border-amber-500/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 flex items-center justify-center text-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="text-left leading-tight">
              <span className="block font-bold text-base sm:text-lg tracking-wide text-white">
                Lens<span className="text-amber-400">Assembly</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-stone-400">
                Crafted Precision
              </span>
            </div>
          </button>

          {/* Navigation Buttons (Home & My Work on both mobile and desktop) */}
          <nav className="flex items-center gap-1.5 sm:gap-2 bg-white/5 p-1 rounded-full border border-white/10">
            <button
              onClick={() => navigateTo('home')}
              className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all active:scale-95 ${activePage === 'home'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'text-stone-300 hover:text-white'
                }`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('work')}
              className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all active:scale-95 ${activePage === 'work'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'text-stone-300 hover:text-white'
                }`}
            >
              My Work
            </button>
          </nav>

          <a
            href={LINKS.taskrabbit}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border border-amber-400/50 text-amber-300 hover:bg-amber-400 hover:text-black transition-all active:scale-95"
          >
            Book Now
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Mobile Sticky Bottom Booking CTA */}
      {!activeProject && (
        <div
          className="sm:hidden fixed bottom-3 inset-x-3 z-40"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <a
            href={LINKS.taskrabbit}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-black text-sm font-bold shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-amber-200/50 active:scale-95 transition-transform"
          >
            <CheckCircle2 className="w-5 h-5" />
            Book on TaskRabbit
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activePage === 'home' ? (
          <LandingPage
            onExploreWork={() => navigateTo('work')}
            data={data}
            favoritesCount={rootProjects.filter((i) => i.favorite).length}
          />
        ) : (
          <WorkShowcasePage
            items={filteredProjects}
            totalCount={rootProjects.length}
            subGalleryMap={subGalleryMap}
            categoryMap={categoryMap}
            isLoading={isLoading}
            serviceMap={serviceMap}
            services={services}
            data={data}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            favoritesOnly={favoritesOnly}
            setFavoritesOnly={setFavoritesOnly}
            mediaFilter={mediaFilter}
            setMediaFilter={setMediaFilter}
            serviceFilter={serviceFilter}
            setServiceFilter={setServiceFilter}
            selectedCategories={selectedCategories}
            availableCategories={availableCategories}
            onAddCategory={handleAddCategory}
            onRemoveCategory={handleRemoveCategory}
            onResetFilters={handleResetFilters}
            onSelectItem={handleSelectProject}
          />
        )}
      </main>

      {/* Footer / Contact */}
      <footer className="mt-16 border-t border-amber-500/20 bg-black/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <p className="font-bold text-lg text-white">
              Lens<span className="text-amber-400">Assembly</span>.com
            </p>
            <p className="text-sm text-stone-400 mt-1">
              Built around quality and attention to detail.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${LINKS.email}`}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/5 border border-amber-400/30 text-amber-300 hover:bg-amber-400 hover:text-black transition-all active:scale-95 text-sm font-medium"
            >
              <Mail className="w-4 h-4" />
              {LINKS.email}
            </a>

            <a
              href={LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-amber-400/30 text-amber-300 hover:bg-amber-400 hover:text-black transition-all active:scale-95 text-sm font-medium"
              aria-label="Follow LensAssembly on Instagram"
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </a>
          </div>

          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} LensAssembly. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Project Sub-Gallery Lightbox Modal */}
      {activeProject && (
        <LightboxModal
          project={activeProject}
          selectedService={serviceFilter}
          serviceMap={serviceMap}
          categoryMap={categoryMap}
          mediaList={activeProjectMediaList}
          onClose={handleCloseProject}
        />
      )}
    </div>
  );
}

// ============================================================================
// 5. PAGE 1: MAIN LANDING PAGE
// ============================================================================
function LandingPage({ data, onExploreWork, favoritesCount }) {
  return (
    <div>
      {/* HERO SECTION with Looping Video Background */}
      <section className="relative min-h-[calc(100svh-4rem)] flex items-center justify-center overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1600&q=80"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        >
          <source
            src="https://www.w3schools.com/html/mov_bbb.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0 bg-gradient-to-b from-[#3a070d]/80 via-black/70 to-[#120305]" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-amber-400/40 text-amber-300 text-xs font-medium tracking-wider uppercase mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Brand Showcase & Verified Tasker
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white drop-shadow-lg">
            Lens
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
              Assembly
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-xl text-stone-300 max-w-2xl mx-auto leading-relaxed">
            {HERO_DESCRIPTION}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onExploreWork}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold shadow-lg shadow-amber-500/25 hover:brightness-110 transition-all active:scale-95"
            >
              View My Work ({favoritesCount} Featured)
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={LINKS.taskrabbit}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white/5 border border-amber-400/50 text-amber-200 font-semibold hover:bg-amber-400/10 transition-all active:scale-95"
            >
              Book on TaskRabbit
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT ME SECTION + Marketing Video Placeholder */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-3">
              About Me
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              {ABOUT_ME.title}
            </h2>
            <p className="mt-5 text-stone-300 leading-relaxed">
              {ABOUT_ME.description}
            </p>
            <a
              href={LINKS.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-semibold group"
            >
              Visit My Full Portfolio Website
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>

          <div className="relative aspect-video rounded-2xl overflow-hidden border border-amber-400/40 bg-gradient-to-br from-red-950/60 to-black shadow-2xl shadow-black/60 flex flex-col items-center justify-center text-center group">
            <video
              className="w-full h-full object-cover"
              controls
              playsInline
              preload="metadata"
              poster={ABOUT_ME.thumbnail}
            >
              <source
                src={ABOUT_ME.video}
                type="video/mp4"
              />
              Your browser does not support HTML video.
            </video>
          </div>

        </div>

      </section>

      {/* SERVICES SECTION + TaskRabbit Service Area Map Image */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-3">
            Map
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Service Area
          </h2>
        </div>
        <ServiceMap />
      </section>
      {/* <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-3">
            Services
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            What I Can Help You With
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="group relative flex flex-col items-center justify-center text-center px-6 py-9 rounded-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/10 hover:border-amber-400/60 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_14px_34px_-12px_rgba(251,191,36,0.28)] active:scale-[0.98] overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-amber-400/10 via-transparent to-transparent" />
              <div className="relative w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-400 mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-amber-400 group-hover:text-black group-hover:shadow-lg group-hover:shadow-amber-500/30">
                <service.icon className="w-7 h-7" />
              </div>
              <h3 className="relative text-base sm:text-lg font-bold text-white tracking-wide transition-colors duration-300 group-hover:text-amber-300">
                {service.title}
              </h3>
            </div>
          )
          )}
        </div>
        <ServiceMap />
      </section> */}

      {/* BEFORE & AFTER PAIRING (Interactive Slider) */}
      {/* <BeforeAfterSection /> */}

      {/* QUICK FAQ ACCORDION */}
      <FaqSection faqs={data.faqs} />

      {/* CUSTOMER REVIEWS & BOOKING CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-[#4a0b12] via-[#260609] to-black border border-amber-400/40 text-center shadow-2xl">
          <div className="flex justify-center gap-1 text-amber-400 mb-4">
            {[...Array(5)].map((_, idx) => (
              <Star key={idx} className="w-6 h-6 fill-current" />
            ))}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Verified Reviews & Instant Booking
          </h2>
          <p className="text-stone-300 mt-3 max-w-xl mx-auto leading-relaxed">
            Ready to get started? Visit my TaskRabbit Tasker profile to read
            verified customer ratings, check my real-time availability, and book
            your project securely.
          </p>
          <a
            href={LINKS.taskrabbit}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-base shadow-lg shadow-amber-500/25 hover:brightness-110 transition-all active:scale-95"
          >
            <CheckCircle2 className="w-5 h-5" />
            View Profile & Book on TaskRabbit
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 5b. BEFORE & AFTER COMPARISON + QUICK FAQ ACCORDION
// ============================================================================
function BeforeAfterSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);

  const current = BEFORE_AFTER_ITEMS[activeIndex];
  const hasMultiple = BEFORE_AFTER_ITEMS.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev > 0 ? prev - 1 : BEFORE_AFTER_ITEMS.length - 1
    );
    setSliderPos(50);
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev < BEFORE_AFTER_ITEMS.length - 1 ? prev + 1 : 0
    );
    setSliderPos(50);
  };

  // Hide the opposite label smoothly when slid all the way to one side
  const showBeforeLabel = sliderPos > 12;
  const showAfterLabel = sliderPos < 88;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-3">
          Transformation
        </p>
        <h2 className="text-2xl sm:text-4xl font-bold text-white">
          Before & After Craftsmanship
        </h2>
        <p className="mt-3 text-sm sm:text-base text-stone-400">
          <span className="text-white font-medium">{current.title}</span> —{' '}
          {current.subtitle}
        </p>

        {/* Service Badge Above the Slider (always clearly visible) */}
        {current.service && (
          <div className="mt-4">
            <span className="inline-flex items-center px-4 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold tracking-wide">
              {current.service}
            </span>
          </div>
        )}
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-amber-400/40 shadow-2xl select-none bg-black">
          {/* After Image (Full background) */}
          <img
            key={`after-${current.id}`}
            src={current.afterUrl}
            alt={`After: ${current.title}`}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Before Image (Clipped to sliderPos%) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPos}%` }}
          >
            <img
              key={`before-${current.id}`}
              src={current.beforeUrl}
              alt={`Before: ${current.title}`}
              className="absolute inset-0 w-full h-full object-cover grayscale brightness-75 max-w-none"
              style={{ width: '100vw', maxWidth: '56rem' }}
            />
          </div>

          {/* Smart Labels (fade out when slid all the way to the opposite edge) */}
          <span
            className={`absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1 rounded-full bg-black/75 border border-white/20 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-stone-200 pointer-events-none transition-opacity duration-200 ${showBeforeLabel ? 'opacity-100' : 'opacity-0'
              }`}
          >
            Before
          </span>
          <span
            className={`absolute top-3 right-3 sm:top-4 sm:right-4 px-3 py-1 rounded-full bg-amber-400 text-black text-[11px] sm:text-xs font-bold uppercase tracking-wider pointer-events-none transition-opacity duration-200 ${showAfterLabel ? 'opacity-100' : 'opacity-0'
              }`}
          >
            After
          </span>

          {/* Divider Line & Handle */}
          <div
            className="absolute inset-y-0 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg border-2 border-black">
              <ChevronLeft className="w-4 h-4 -mr-1" />
              <ChevronRight className="w-4 h-4 -ml-1" />
            </div>
          </div>

          {/* Accessible Range Input Overlay */}
          <input
            type="range"
            min={0}
            max={100}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Before and after comparison slider"
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
          />

          {/* Service Badge overlaid on the bottom-center of the slider */}
          {current.service && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1 rounded-full bg-black/80 backdrop-blur-sm border border-amber-400/50 text-amber-300 text-xs sm:text-sm font-semibold tracking-wide pointer-events-none shadow-lg whitespace-nowrap">
              {current.service}
            </span>
          )}
        </div>

        {/* Carousel Controls */}
        {hasMultiple && (
          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              onClick={handlePrev}
              aria-label="Previous transformation"
              className="p-2.5 rounded-full bg-white/5 border border-white/15 text-stone-200 hover:border-amber-400 hover:text-amber-300 transition-all active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {BEFORE_AFTER_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveIndex(idx);
                    setSliderPos(50);
                  }}
                  aria-label={`View transformation ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === activeIndex
                    ? 'w-7 bg-amber-400'
                    : 'w-2 bg-white/25 hover:bg-white/50'
                    }`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              aria-label="Next transformation"
              className="p-2.5 rounded-full bg-white/5 border border-white/15 text-stone-200 hover:border-amber-400 hover:text-amber-300 transition-all active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function FaqSection({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-8 sm:mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-3">
          Quick FAQ
        </p>
        <h2 className="text-2xl sm:text-4xl font-bold text-white">
          Common Questions
        </h2>
      </div>

      <div className="space-y-3">
        {faqs?.map((faq, idx) => {
          if (!faq.visibility) return;
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden transition-colors hover:border-amber-400/40"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <span className="text-sm sm:text-base font-semibold text-white">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-amber-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {/* Smooth CSS grid-row collapse/expand animation */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${isOpen
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
                  }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-4 text-xs sm:text-sm text-stone-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ProjectCard({ item, categoryMap, serviceName, onSelectItem, subGalleryMap, totalProjectMedia, mobileColumns, onSelect }) {
  const isVideo = item.type === 'video';
  const { ref, src, className, onLoad } = useLazyMedia({
    db: dbAPI,
    download: getImages,
    key: isVideo ? item.thumbnailKey : item.key,
  });

  const resolvedCategories = (item.categories ?? [])
    .map(categoryId => categoryMap.get(categoryId))
    .filter(Boolean)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  return (
    <button
      key={item.id}
      onClick={() => onSelectItem(item)}
      className="group text-left rounded-2xl overflow-hidden bg-white/[0.04] border border-white/10 hover:border-amber-400/60 transition-all hover:-translate-y-1 flex flex-col focus:outline-none focus:ring-2 focus:ring-amber-400"
    >
      {/* Thumbnail */}
      <div ref={ref} className="relative aspect-[4/3] w-full overflow-hidden bg-stone-900">
        <img
          src={src}
          onLoad={onLoad}
          alt={item.id}
          loading="lazy"
          className={`w-full h-full object-cover group-hover:scale-105 ${className}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {/* Media Type Badge */}
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 font-semibold text-white ${mobileColumns === 2
            ? 'px-2 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-[11px]'
            : 'px-2.5 py-1 text-[11px]'
            }`}
        >
          {item.type === 'video' ? (
            <>
              <Video className="w-3 h-3 text-amber-400" />
              <span className={mobileColumns === 2 ? 'hidden sm:inline' : ''}>
                Video
              </span>
            </>
          ) : (
            <>
              <ImageIcon className="w-3 h-3 text-amber-400" />
              <span className={mobileColumns === 2 ? 'hidden sm:inline' : ''}>
                Photo
              </span>
            </>
          )}
        </span>

        {/* Favorite Badge */}
        {item.favorite && (
          <span
            className={`absolute top-2 right-2 sm:top-3 sm:right-3 inline-flex items-center gap-1 rounded-full bg-amber-400 text-black font-bold shadow-md ${mobileColumns === 2
              ? 'px-1.5 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-[11px]'
              : 'px-2.5 py-1 text-[11px]'
              }`}
            title="Favorite Project"
          >
            <Star className="w-3 h-3 fill-current" />
            <span className={mobileColumns === 2 ? 'hidden sm:inline' : ''}>
              Favorite
            </span>
          </span>
        )}

        {/* Center Play Icon for Videos */}
        {item.type === 'video' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`rounded-full bg-black/60 border border-amber-400/80 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform ${mobileColumns === 2 ? 'w-9 h-9 sm:w-12 sm:h-12' : 'w-12 h-12'
                }`}
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
            </div>
          </div>
        )}

        <div className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5">
          <span
            className={`font-medium text-amber-300 truncate ${mobileColumns === 2 ? 'text-[10px] sm:text-xs' : 'text-xs'
              }`}
          >
            {/* {services.map(s => {
              if (s.id === item.galleryId) return s.name
            })} */}
            {serviceName}
          </span>

          {/* Sub-gallery Media Count Badge */}
          {totalProjectMedia > 1 && (
            <span className="inline-flex shrink-0 items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-black/80 border border-amber-400/50 text-amber-200 text-[10px] sm:text-[11px] font-semibold">
              <Layers className="w-3 h-3" />
              {totalProjectMedia}
              <span className={mobileColumns === 2 ? 'hidden sm:inline' : ''}>
                {' '}
                items
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Card Text */}
      <div className={`${mobileColumns === 2 ? 'p-3 sm:p-4' : 'p-4'} flex-1 flex flex-col`}>
        <h3
          className={`font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1 ${mobileColumns === 2 ? 'text-xs sm:text-base' : 'text-base'
            }`}
        >
          {item.title}
        </h3>
        <p
          className={`text-stone-400 mt-1 line-clamp-2 leading-relaxed ${mobileColumns === 2 ? 'text-[11px] sm:text-xs' : 'text-xs'
            }`}
        >
          {item.description}
        </p>

        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/5 flex flex-wrap gap-1 sm:gap-1.5">
          {resolvedCategories?.slice(0, MAX_CARD_CATEGORIES).map((cat, idx) => (
            <span
              key={`${cat.id}-${idx}`}
              className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-stone-300"
            >
              {cat.name}
            </span>
          ))}
          {resolvedCategories?.length > MAX_CARD_CATEGORIES && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 font-semibold"
              title={`${resolvedCategories.length - MAX_CARD_CATEGORIES} more categories — click to view all`}
            >
              ...
            </span>
          )}
        </div>
      </div>
    </button>
  );
}


// ============================================================================
// 6. PAGE 2: WORK SHOWCASE GALLERY
// ============================================================================
function WorkShowcasePage({
  items,
  totalCount,
  subGalleryMap,
  isLoading,
  searchQuery,
  setSearchQuery,
  data,
  categoryMap,
  services,
  favoritesOnly,
  serviceMap,
  setFavoritesOnly,
  mediaFilter,
  setMediaFilter,
  serviceFilter,
  setServiceFilter,
  selectedCategories,
  availableCategories,
  onAddCategory,
  onRemoveCategory,
  onResetFilters,
  onSelectItem,
}) {
  const maxReached = selectedCategories.length >= MAX_CATEGORY_FILTERS;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileColumns, setMobileColumns] = useState(1); // 1 | 2

  const activeFilterCount =
    (mediaFilter !== 'All' ? 1 : 0) +
    (serviceFilter !== 'All' ? 1 : 0) +
    selectedCategories.length +
    (searchQuery.trim() !== '' ? 1 : 0) +
    (favoritesOnly ? 1 : 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-2">
            Portfolio Gallery
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Completed Work
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Showing {items.length} of {totalCount} projects. Tap any card to
            view all photos & videos for that project.
          </p>
        </div>

        {activeFilterCount > 0 && (
          <button
            onClick={onResetFilters}
            className="self-start sm:self-auto text-xs font-semibold px-4 py-2 rounded-full border border-white/15 text-stone-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
          >
            Reset All Filters
          </button>
        )}
      </div>

      {/* Compact Toolbar: Collapsible Filters Toggle + Mobile 1/2 Col Switch */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          onClick={() => setFiltersOpen((prev) => !prev)}
          aria-expanded={filtersOpen}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/60 border border-amber-500/35 text-sm font-semibold text-white hover:border-amber-400 transition-all active:scale-95"
        >
          <Filter className="w-4 h-4 text-amber-400" />
          <span>{filtersOpen ? 'Hide Filters' : 'Filters'}</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-amber-400 text-black text-[11px] font-bold">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${filtersOpen ? 'rotate-180' : ''
              }`}
          />
        </button>

        {/* Mobile-only 1-column / 2-column grid toggle */}
        <div
          className="inline-flex sm:hidden items-center p-1 rounded-full bg-black/60 border border-white/15"
          role="group"
          aria-label="Mobile grid layout"
        >
          <button
            onClick={() => setMobileColumns(1)}
            aria-label="1 column view"
            className={`p-2 rounded-full transition-all active:scale-95 ${mobileColumns === 1
              ? 'bg-amber-400 text-black shadow-sm'
              : 'text-stone-400 hover:text-white'
              }`}
          >
            <Rows3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileColumns(2)}
            aria-label="2 column view"
            className={`p-2 rounded-full transition-all active:scale-95 ${mobileColumns === 2
              ? 'bg-amber-400 text-black shadow-sm'
              : 'text-stone-400 hover:text-white'
              }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Filter Controls Card */}
      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out ${filtersOpen
          ? 'grid-rows-[1fr] opacity-100 mb-8'
          : 'grid-rows-[0fr] opacity-0 mb-4 pointer-events-none'
          }`}
      >
        <div className="overflow-hidden">
          <div className="p-5 sm:p-6 rounded-2xl bg-black/50 border border-amber-500/25 backdrop-blur-md space-y-5">
            {/* Title-only Search Bar + Favorites Toggle */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by title..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-stone-900 border border-white/15 text-white text-sm placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                onClick={() => setFavoritesOnly((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all active:scale-95 ${favoritesOnly
                  ? 'bg-amber-400 text-black border-amber-400 shadow-md shadow-amber-500/20'
                  : 'bg-white/5 text-stone-300 border-white/15 hover:border-amber-400/50 hover:text-amber-300'
                  }`}
              >
                <Star className={`w-4 h-4 ${favoritesOnly ? 'fill-current' : ''}`} />
                Favorites Only
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center gap-5 pt-4 border-t border-white/10">
              {/* Media Type Toggle */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-amber-400" />
                  Media Type
                </label>
                <div className="inline-flex p-1 rounded-full bg-white/5 border border-white/10">
                  {['All', 'Photos', 'Videos'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setMediaFilter(type)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all active:scale-95 ${mediaFilter === type
                        ? 'bg-amber-400 text-black font-semibold'
                        : 'text-stone-300 hover:text-white'
                        }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Service Select */}
              <div className="flex-1 space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 block">
                  Service
                </label>
                <select
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2.5 rounded-xl bg-stone-900 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
                >
                  <option value='All'>
                    All
                  </option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Multi-Category Dropdown */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="category-select"
                  className="text-xs font-semibold uppercase tracking-wider text-stone-400"
                >
                  Assembly Categories (Select up to {MAX_CATEGORY_FILTERS})
                </label>
                <span className="text-xs text-amber-400 font-medium">
                  {selectedCategories.length}/{MAX_CATEGORY_FILTERS} selected
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <select
                  id="category-select"
                  value=""
                  disabled={maxReached || availableCategories.length === 0}
                  onChange={(e) => {
                    if (e.target.value) {
                      onAddCategory(e.target.value);
                    }
                  }}
                  className={`w-full sm:w-72 px-4 py-2.5 rounded-xl bg-stone-900 border text-sm focus:outline-none transition-colors ${maxReached
                    ? 'border-white/10 text-stone-500 cursor-not-allowed'
                    : 'border-white/15 text-white focus:border-amber-400 cursor-pointer'
                    }`}
                >
                  <option value="">
                    {maxReached
                      ? `Limit reached (${MAX_CATEGORY_FILTERS}/${MAX_CATEGORY_FILTERS})`
                      : availableCategories.length ? '+ Add a category filter...' : 'No filters available'}
                  </option>
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                {selectedCategories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedCategories.map((catId) => {
                      const category = categoryMap.get(catId);

                      return (
                        <button
                          key={catId}
                          onClick={() => onRemoveCategory(catId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 text-black text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all"
                          title="Click to remove filter"
                        >
                          {category.name}
                          <X className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      {isLoading ? (
        <div
          className={`grid ${mobileColumns === 2 ? 'grid-cols-2 gap-3' : 'grid-cols-1 gap-6'
            } sm:grid-cols-2 lg:grid-cols-3 sm:gap-6`}
        >
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden bg-white/[0.04] border border-white/10 animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-white/10" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-2/3 bg-white/10 rounded" />
                <div className="h-3 w-full bg-white/5 rounded" />
                <div className="h-3 w-4/5 bg-white/5 rounded" />
                <div className="flex gap-2 pt-2">
                  <div className="h-5 w-16 bg-white/10 rounded-full" />
                  <div className="h-5 w-14 bg-white/10 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 px-4 rounded-2xl border border-dashed border-white/15 bg-black/30">
          <p className="text-lg font-semibold text-white">
            No matching projects found
          </p>
          <p className="text-sm text-stone-400 mt-1">
            Try removing a category or switching your service filter.
          </p>
          <button
            onClick={onResetFilters}
            className="mt-5 px-6 py-2.5 rounded-full bg-amber-400 text-black font-semibold text-sm hover:brightness-110 transition-all"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div
          className={`grid ${mobileColumns === 2 ? 'grid-cols-2 gap-3' : 'grid-cols-1 gap-6'
            } sm:grid-cols-2 lg:grid-cols-3 sm:gap-6`}
        >
          {items.map((item) => {
            const service = serviceMap.get(item.galleryId);

            const childMedia = item.subGalleryId
              ? subGalleryMap.get(item.subGalleryId) ?? []
              : [];

            const totalProjectMedia = 1 + childMedia.length;


            return (
              <ProjectCard
                key={item.id}
                item={item}
                categoryMap={categoryMap}
                serviceName={service?.name}
                onSelectItem={onSelectItem}
                totalProjectMedia={totalProjectMedia}
                mobileColumns={mobileColumns}
              />
            );

          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. LIGHTBOX / SUB-GALLERY DETAIL MODAL
// ============================================================================
function LightboxModal({ project, selectedService, serviceMap, categoryMap, mediaList, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const touchStartXRef = React.useRef(null);
  const thumbStripRef = React.useRef(null);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    progress: 0,
    thumbWidth: 100,
  });

  // Reset to first item whenever a different project is opened
  useEffect(() => {
    setCurrentIndex(0);
  }, [project?.id]);

  // Measure horizontal overflow and calculate custom gold scroll indicator
  const updateScrollIndicator = () => {
    const el = thumbStripRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 2) {
      setScrollState({ hasOverflow: false, progress: 0, thumbWidth: 100 });
    } else {
      const thumbWidth = Math.max((clientWidth / scrollWidth) * 100, 15);
      const progress = (scrollLeft / maxScroll) * (100 - thumbWidth);
      setScrollState({ hasOverflow: true, progress, thumbWidth });
    }
  };

  useEffect(() => {
    updateScrollIndicator();
    window.addEventListener('resize', updateScrollIndicator);
    return () => window.removeEventListener('resize', updateScrollIndicator);
  }, [mediaList.length, project?.id]);

  // Auto-scroll active thumbnail into view when navigating with arrows/keys
  useEffect(() => {
    const el = thumbStripRef.current;
    if (!el) return;
    const activeChild = el.children[currentIndex];
    if (activeChild) {
      activeChild.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [currentIndex]);

  // Lock background scroll while modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const hasMultiple = mediaList.length > 1;
  const activeMedia = mediaList[currentIndex] || project;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
  };

  // Touch swipe handlers for mobile navigation
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (!hasMultiple || touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
    touchStartXRef.current = null;
  };

  // Copy shareable link for this project
  const handleCopyShareLink = async () => {
    try {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('project', project.id);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl.toString());
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Keyboard navigation (Escape, Left Arrow, Right Arrow)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (hasMultiple && e.key === 'ArrowLeft') handlePrev();
      if (hasMultiple && e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasMultiple, mediaList.length, onClose]);

  const { ref, src, className, onLoad } = useLazyMedia({
    db: dbAPI,
    download: getImages,
    key: activeMedia.key,
  });

  return (
    <div
      className="fixed inset-0 z-50 w-screen h-screen flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full overflow-y-auto scrollbar-hide max-w-none max-h-none overflow-y-auto rounded-2xl bg-gradient-to-b from-[#1f0609] to-black border border-amber-400/40 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar with Counter & Close */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
          {hasMultiple ? (
            <span className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 border border-amber-400/40 text-amber-300 text-xs font-semibold">
              <Layers className="w-3.5 h-3.5" />
              {currentIndex + 1} / {mediaList.length}
            </span>
          ) : (
            <span />
          )}

          <button
            onClick={onClose}
            className="pointer-events-auto p-2 rounded-full bg-black/75 border border-white/20 text-white hover:border-amber-400 hover:text-amber-300 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Display with Prev/Next controls & Touch Swipe */}
        <div
          ref={ref}
          className="relative w-full h-[52vh] sm:h-[62vh] bg-black/95 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {hasMultiple && (
            <button
              onClick={handlePrev}
              className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-black/70 border border-white/20 text-white hover:border-amber-400 hover:text-amber-300 transition-all active:scale-95"
              aria-label="Previous media"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {activeMedia.type === 'video' ? (
            <video
              key={activeMedia.id}
              controls
              onLoadedMetadata={onLoad}
              preload='metadata'
              src={src}
              autoPlay
              playsInline
              className={`w-auto h-auto max-w-full max-h-[62vh] rounded-lg object-contain shadow-2xl ${className}`}
            >
            </video>
          ) : (
            <img
              key={activeMedia.id}
              src={src}
              onLoad={onLoad}
              alt={activeMedia.title}
              className={`w-auto h-auto max-w-full max-h-[62vh] rounded-lg object-contain shadow-2xl ${className}`}
            />
          )}

          {hasMultiple && (
            <button
              onClick={handleNext}
              className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-black/70 border border-white/20 text-white hover:border-amber-400 hover:text-amber-300 transition-all active:scale-95"
              aria-label="Next media"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Thumbnail Strip (only shown when project has multiple media items) */}
        {hasMultiple && (
          <div className="bg-black/80 border-t border-white/10">
            <div
              ref={thumbStripRef}
              onScroll={updateScrollIndicator}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              className="px-4 py-3 flex items-center gap-2.5 overflow-x-auto [&::-webkit-scrollbar]:hidden"
            >
              {mediaList.map((media, idx) => {
                const isSelected = idx === currentIndex;
                return <MediaList key={idx} media={media} idx={idx} isSelected={isSelected} setCurrentIndex={setCurrentIndex} />
              })}
            </div>

            {/* Custom Gold Scroll Progress Indicator (shown only when scrollable) */}
            {scrollState.hasOverflow && (
              <div className="px-4 pb-2.5">
                <div className="relative h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.5)] transition-all duration-100"
                    style={{
                      width: `${scrollState.thumbWidth}%`,
                      left: `${scrollState.progress}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Item Details */}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                {serviceMap.get(project.galleryId).name}
              </span>
              {(activeMedia.favorite || project.favorite) && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-black text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  One of My Favorites
                </span>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-stone-400">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Added {formatDate(activeMedia.dateAdded || project.dateAdded)}
            </div>
          </div>

          <div>
            {hasMultiple && currentIndex > 0 && activeMedia.title && (
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                {project.title}
              </p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {activeMedia.title || project.title}
            </h2>
          </div>

          <p className="text-stone-300 leading-relaxed">
            {activeMedia.description || project.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {project.categories?.map((catId) => {
              const category = categoryMap.get(catId);

              return (
                <span
                  key={catId}
                  className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-stone-200"
                >
                  {category?.name}
                </span>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-stone-400">
              Need something similar assembled or mounted?
            </p>
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2.5">
              <button
                onClick={handleCopyShareLink}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-amber-400/40 text-amber-300 font-semibold text-sm hover:bg-amber-400/10 transition-all"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4" />
                    Link Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    Share Project
                  </>
                )}
              </button>

              <a
                href={LINKS.taskrabbit}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-amber-400 text-black font-bold text-sm hover:brightness-110 transition-all"
              >
                Book on TaskRabbit
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export function MediaList({ media, idx, isSelected, setCurrentIndex }) {
  const isVideo = media.type === 'video';
  const { ref, src, className, onLoad } = useLazyMedia({
    db: dbAPI,
    download: getImages,
    key: isVideo ? media.thumbnailKey : media.key,
  });
  return (
    <button
      key={media.id}
      ref={ref}
      onClick={() => setCurrentIndex(idx)}
      className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-16 rounded-lg overflow-hidden border-2 transition-all ${isSelected
        ? 'border-amber-400 scale-105 shadow-md shadow-amber-500/30'
        : 'border-white/15 opacity-60 hover:opacity-100'
        }`}
    >
      <img
        src={src}
        onLoad={onLoad}
        alt={media.title}
        className={`w-full h-full object-cover ${className}`}
      />
      {media.type === 'video' && (
        <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
          <Play className="w-4 h-4 text-amber-300 fill-current" />
        </div>
      )}
    </button>
  )
}