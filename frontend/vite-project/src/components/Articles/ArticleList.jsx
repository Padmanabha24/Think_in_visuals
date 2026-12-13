import React, { useState, useEffect, useMemo, useRef } from 'react';

const API_URL = 'http://localhost:8000/api/article';
const BATCH_SIZE = 6;

function InfiniteArticleSection({ title, subtitle, articles, badgeType }) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const containerRef = useRef(null);
  const sentinelRef = useRef(null);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [articles]);

  useEffect(() => {
    const container = containerRef.current;
    const sentinel = sentinelRef.current;
    if (!container || !sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, articles.length));
        }
      },
      {
        root: container,
        rootMargin: '100px',
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [articles.length]);

  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Section Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-0.5 truncate text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium tabular-nums text-slate-600">
          {articles.length}
        </span>
      </div>

      {/* Scrollable Content */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto scroll-smooth p-4"
      >
        {visibleArticles.length === 0 ? (
          <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-1.5 text-center">
            <p className="text-sm font-medium text-slate-600">No matching articles</p>
            <p className="text-xs text-slate-400">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleArticles.map((article) => {
              const articleLabel = article.label || article.lable || 'General';
              return (
                <a
                  key={article._id}
                  href={`/article/${article.slug}`}
                  className="group relative flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/50"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
                      {articleLabel}
                    </span>
                    {article.codeLang && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600">
                        {article.codeLang}
                      </span>
                    )}
                  </div>

                  <h3 className="mb-3 line-clamp-2 flex-1 text-[13px] font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">
                    {article.title}
                  </h3>

                  <div className="mt-auto flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {article.createdAt
                        ? new Date(article.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : 'Recently added'}
                    </span>
                    {badgeType === 'popular' && typeof article.views === 'number' && (
                      <span className="tabular-nums">{article.views.toLocaleString()} views</span>
                    )}
                  </div>
                </a>
              );
            })}

            {/* Sentinel */}
            <div
              ref={sentinelRef}
              className="col-span-full flex items-center justify-center py-3"
            >
              <span className="text-[11px] font-medium text-slate-400">
                {hasMore ? 'Loading more…' : 'End of list'}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState('All');

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Failed to load articles');
        const data = await res.json();
        setArticles(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const labels = useMemo(() => {
    const unique = new Set(
      articles.map((a) => (a.label || a.lable || '').trim()).filter(Boolean)
    );
    return ['All', ...Array.from(unique)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return articles.filter((article) => {
      const articleLabel = (article.label || article.lable || '').trim();

      const matchesLabel =
        selectedLabel === 'All' ||
        articleLabel.toLowerCase() === selectedLabel.toLowerCase();

      const matchesSearch =
        !q ||
        (article.title || '').toLowerCase().includes(q) ||
        articleLabel.toLowerCase().includes(q) ||
        (article.codeLang || '').toLowerCase().includes(q);

      return matchesLabel && matchesSearch;
    });
  }, [articles, searchQuery, selectedLabel]);

  const recentArticles = useMemo(() => {
    return [...filteredArticles].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [filteredArticles]);

  const popularArticles = useMemo(() => {
    return [...filteredArticles].sort(
      (a, b) => (b.views ?? b.likes ?? 0) - (a.views ?? a.likes ?? 0)
    );
  }, [filteredArticles]);

  return (
    <div className="mx-auto flex h-screen max-w-7xl flex-col overflow-hidden bg-slate-50/50 px-4 py-5 sm:px-6 lg:px-8">
      {/* Header / Controls */}
      <header className="mb-5 shrink-0 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Articles
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Browse, filter, and discover recent & popular posts
            </p>
          </div>
          {!loading && !error && (
            <p className="text-xs tabular-nums text-slate-400">
              {filteredArticles.length} of {articles.length} shown
            </p>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
            <svg
              className="h-4 w-4 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            placeholder="Search by title, label, or language…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-medium text-slate-500 transition hover:text-slate-800"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter pills */}
        <div
          className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none"
          role="group"
          aria-label="Filter by label"
        >
          {labels.map((label) => {
            const isActive = selectedLabel === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setSelectedLabel(label)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {/* States */}
      {loading && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Loading articles…</p>
        </div>
      )}

      {error && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <p className="text-xs text-slate-500">Please try refreshing the page</p>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <main className="flex min-h-0 flex-1 flex-col gap-4">
          <InfiniteArticleSection
            title="Recent"
            subtitle="Latest articles added"
            articles={recentArticles}
            badgeType="recent"
          />

          <InfiniteArticleSection
            title="Most Popular"
            subtitle="Top read articles"
            articles={popularArticles}
            badgeType="popular"
          />
        </main>
      )}

      {/* Bottom reserved area */}
      <div
        id="article-bottom-section"
        className="mt-4 h-14 shrink-0 rounded-xl border border-dashed border-slate-200 bg-white/50"
      >
        {/* Add footer / CTA here */}
      </div>
    </div>
  );
}