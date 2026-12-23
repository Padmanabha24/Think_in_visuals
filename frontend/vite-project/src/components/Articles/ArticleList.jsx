import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';

// const API_URL = 'http://localhost:8000/api/article';

import { API_URL } from "../../config";

const BATCH_SIZE = 6;

const formatDate = (value) => {
  if (!value) return 'Recently added';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently added';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getLabel = (article) => (article.label || article.lable || 'General').trim() || 'General';

// Deterministic subtle editorial palettes for cards without cover images
const COVER_THEMES = [
  'from-[#0f172a] via-[#1e3a8a] to-[#2563eb]',
  'from-[#0f172a] via-[#1e293b] to-[#334155]',
  'from-[#172554] via-[#1d4ed8] to-[#0ea5e9]',
  'from-[#0f172a] via-[#134e4a] to-[#0d9488]',
  'from-[#1e1b4b] via-[#312e81] to-[#4f46e5]',
  'from-[#0c4a6e] via-[#0369a1] to-[#0284c7]',
];

const getThemeIndex = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % COVER_THEMES.length;
};

function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function ArrowUpRight({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EyeIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function CloseIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ChevronDownIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArticleCover({ article, aspectClass = 'h-40' }) {
  const imageUrl = article.image || article.coverImage || article.thumbnail;
  const label = getLabel(article);
  const gradient = COVER_THEMES[getThemeIndex(`${label}-${article.title || ''}`)];

  if (imageUrl) {
    return (
      <div className={`relative w-full overflow-hidden bg-slate-100 ${aspectClass}`}>
        <img
          src={imageUrl}
          alt={article.title || 'Article cover'}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
      </div>
    );
  }
  

  return (
    <div className={`relative w-full overflow-hidden bg-gradient-to-br ${gradient} ${aspectClass}`}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.35) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-110" />
      <div className="pointer-events-none absolute -bottom-12 left-6 h-36 w-36 rounded-full bg-sky-300/15 blur-2xl" />

      <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
            <span className="max-w-[160px] truncate">{label}</span>
          </span>
          {article.codeLang && (
            <span className="rounded-md border border-white/20 bg-slate-950/25 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white/90 backdrop-blur-sm">
              {article.codeLang}
            </span>
          )}
        </div>

        <div className="flex items-end justify-between">
          <span className="select-none text-2xl font-semibold tracking-tight text-white/20">
            {(article.codeLang || label).slice(0, 12)}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition duration-300 group-hover:bg-white group-hover:text-slate-900">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  );
}

function NewsArticleCard({ article, rank }) {
  const label = getLabel(article);
  const views = typeof article.views === 'number' ? article.views : null;
  const targetSlug = encodeURIComponent(article.slug || article._id);

  return (
    <Link
    to={`/article/${targetSlug}`}
    state={{ article }}
    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition duration-300 hover:-translate-y-0.5 hover:border-blue-300/80 hover:shadow-[0_16px_32px_-20px_rgba(15,23,42,0.16)]"
  >
      <ArticleCover article={article} aspectClass="h-40" />

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex max-w-[75%] items-center rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 transition group-hover:bg-blue-50 group-hover:text-blue-700">
            <span className="truncate">{label}</span>
          </span>
          {rank && (
            <span className="font-mono text-[11px] font-semibold text-slate-400">
              #{String(rank).padStart(2, '0')}
            </span>
          )}
        </div>

        <h3 className="line-clamp-3 text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] text-slate-900 transition group-hover:text-blue-700">
          {article.title}
        </h3>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-5 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{formatDate(article.createdAt)}</span>
            {views !== null && (
              <span className="inline-flex items-center gap-1 tabular-nums text-slate-400">
                <EyeIcon className="h-3 w-3" />
                {views.toLocaleString()}
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 transition group-hover:text-blue-600">
            Read
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
      </Link> 
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 animate-pulse sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading articles">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="h-40 bg-slate-200/75" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-24 rounded bg-slate-100" />
            <div className="h-5 w-full rounded bg-slate-200" />
            <div className="h-5 w-3/4 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState('All');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'popular'
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [refreshKey, setRefreshKey] = useState(0);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchArticles = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(`${API_URL}/api/article`, { signal: controller.signal });
        if (!response.ok) throw new Error('We could not load the articles. Please try again.');
        const data = await response.json();
        setArticles(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message || 'Something went wrong.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchArticles();
    return () => controller.abort();
  }, [refreshKey]);

  const labels = useMemo(() => {
    const unique = new Set(
      articles.map((article) => (article.label || article.lable || '').trim()).filter(Boolean)
    );
    return [
      'All',
      ...Array.from(unique).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })),
    ];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const label = (article.label || article.lable || '').trim();
      const matchesLabel =
        selectedLabel === 'All' || label.toLowerCase() === selectedLabel.toLowerCase();
      const matchesSearch =
        !query ||
        (article.title || '').toLowerCase().includes(query) ||
        label.toLowerCase().includes(query) ||
        (article.codeLang || '').toLowerCase().includes(query);
      return matchesLabel && matchesSearch;
    });
  }, [articles, searchQuery, selectedLabel]);

  const feedArticles = useMemo(() => {
    if (sortBy === 'popular') {
      return [...filteredArticles].sort(
        (a, b) => (b.views ?? b.likes ?? 0) - (a.views ?? a.likes ?? 0)
      );
    }
    return [...filteredArticles].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [filteredArticles, sortBy]);

  const visibleArticles = feedArticles.slice(0, visibleCount);
  const hasMore = visibleCount < feedArticles.length;

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchQuery, selectedLabel, sortBy, articles.length]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((current) => Math.min(current + BATCH_SIZE, feedArticles.length));
        }
      },
      { root: null, rootMargin: '200px 0px', threshold: 0.01 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [feedArticles.length, hasMore]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLabel('All');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      <main id="article-library" className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Editorial Page Header */}
        <section className="mb-8 border-b border-slate-200/80 pb-8">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Insights &amp; Articles
            </div>
            <h1 className="text-3xl font-bold tracking-[-0.035em] text-slate-900 sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
              Ideas &amp; technical perspectives.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Curated reads on technology, programming, and modern engineering—organized so you can scan fast and dive deep.
            </p>
          </div>
        </section>

        {/* Controls Bar: Search + Alphabetical Label Dropdown + Sort */}
        <section className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1 lg:max-w-md">
              <label htmlFor="article-search" className="sr-only">
                Search articles
              </label>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="article-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search titles, topics, or languages..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <CloseIcon />
                </button>
              )}
            </div>

            {/* Alphabetical Label Dropdown */}
            <div className="relative sm:w-56">
              <label htmlFor="label-filter" className="sr-only">
                Filter by label
              </label>
              <select
                id="label-filter"
                value={selectedLabel}
                onChange={(event) => setSelectedLabel(event.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              >
                {labels.map((label) => (
                  <option key={label} value={label}>
                    {label === 'All' ? 'All Labels' : label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 lg:border-0 lg:pt-0">
            {!loading && !error && (
              <p className="text-xs font-medium text-slate-500" aria-live="polite">
                Showing <span className="font-semibold text-slate-900">{filteredArticles.length}</span> of{' '}
                {articles.length}
              </p>
            )}

            {/* Sort Segmented Control */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
              <button
                type="button"
                onClick={() => setSortBy('recent')}
                aria-pressed={sortBy === 'recent'}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  sortBy === 'recent'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                aria-pressed={sortBy === 'popular'}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  sortBy === 'popular'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Most Read
              </button>
            </div>
          </div>
        </section>

        {/* Loading State */}
        {loading && <LoadingSkeleton />}

        {/* Error State */}
        {error && !loading && (
          <div className="rounded-2xl border border-red-200/80 bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-900">Unable to load articles</p>
            <p className="mt-1.5 text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => setRefreshKey((k) => k + 1)}
              className="mt-5 inline-flex items-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600"
            >
              Try again
            </button>
          </div>
        )}

        {/* Uniform Article Grid */}
        {!loading && !error && (
          <section id="article-feed" className="scroll-mt-24" aria-label="Article feed">
            {visibleArticles.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <SearchIcon className="h-5 w-5" />
                </span>
                <p className="text-sm font-semibold text-slate-900">No matching articles found</p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Try adjusting your search keywords or switching back to all labels.
                </p>
                {(searchQuery || selectedLabel !== 'All') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visibleArticles.map((article, index) => (
                  <NewsArticleCard
                    key={article._id || article.slug || `${article.title}-${index}`}
                    article={article}
                    rank={sortBy === 'popular' ? index + 1 : undefined}
                  />
                ))}

                {hasMore && (
                  <div
                    ref={sentinelRef}
                    className="col-span-full flex items-center justify-center py-6"
                    aria-live="polite"
                  >
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-500 shadow-sm">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
                      Loading more articles...
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-slate-900">Think in Visuals</span>
            <span className="text-slate-300">•</span>
            <span>Stay curious. Keep building.</span>
          </div>
          <a
            href="#article-library"
            className="font-semibold text-blue-600 transition hover:text-blue-800"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
}