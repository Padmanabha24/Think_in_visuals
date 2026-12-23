// src/pages/Article.jsx
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  FileText,
  Clock,
  Calendar,
  User,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  Copy,
  Check,
  ArrowLeft,
  Eye,
} from "lucide-react";

// const API_URL = "http://localhost:8000/api/article";

import { API_URL } from "../../config";

const getLabel = (article) =>
  (article?.label || article?.lable || article?.category || "General").trim() ||
  "General";

const getArticleKey = (article) => article?.slug || article?._id || article?.id;

const formatDate = (value) => {
  if (!value) return "Recently added";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function Article() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [articles, setArticles] = useState([]);
  const [articleDetail, setArticleDetail] = useState(
    location.state?.article || null
  );
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);

  

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  // 1. Fetch all articles for the sidebar & Prev/Next navigation
  useEffect(() => {
    const controller = new AbortController();

    const fetchArticles = async () => {
      try {
        setLoadingList(true);
        setError("");
        const response = await fetch(`${API_URL}/api/article`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Could not load articles.");
        }
        const data = await response.json();
        setArticles(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingList(false);
        }
      }
    };

    fetchArticles();
    return () => controller.abort();
  }, []);

  const decodedSlug = slug ? decodeURIComponent(slug) : null;

  // Match the current URL slug against the fetched list
  const matchedFromList = useMemo(() => {
    if (!articles.length) return null;
    if (!decodedSlug) return articles[0];
    return (
      articles.find(
        (a) =>
          a.slug === decodedSlug ||
          a._id === decodedSlug ||
          String(a.id) === decodedSlug
      ) || null
    );
  }, [articles, decodedSlug]);

  // 2. Fetch full article details by slug (if backend supports GET /api/article/:slug)
// Inside Article.jsx — replace the fetchSingleArticle useEffect:
useEffect(() => {
  if (!decodedSlug) {
    if (matchedFromList) setArticleDetail(matchedFromList);
    return;
  }

  const controller = new AbortController();

  const fetchSingleArticle = async () => {
    try {
      setLoadingDetail(true);
      const response = await fetch(
        `${API_URL}/api/article/${encodeURIComponent(decodedSlug)}`,
        { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch article (${response.status})`);
      }
      const data = await response.json();
      // Handles: { ...article }, { article: {...} }, { data: {...} }, or [{ ...article }]
      const resolved =
        data?.article || data?.data || (Array.isArray(data) ? data[0] : data);

      if (resolved && typeof resolved === "object") {
        setArticleDetail(resolved);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        // Fallback to list item if single-article endpoint isn't available
        if (matchedFromList) {
          setArticleDetail(matchedFromList);
        } else {
          setError("Unable to load this article.");
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingDetail(false);
      }
    }
  };

  fetchSingleArticle();
  return () => controller.abort();
}, [decodedSlug, matchedFromList]);

  const selectedArticle = articleDetail || matchedFromList;

  const filteredArticles = useMemo(() => {
    if (!searchQuery.trim()) return articles;
    const q = searchQuery.toLowerCase();
    return articles.filter(
      (article) =>
        (article.title || "").toLowerCase().includes(q) ||
        getLabel(article).toLowerCase().includes(q) ||
        (article.codeLang || "").toLowerCase().includes(q)
    );
  }, [articles, searchQuery]);

  const currentIndex = articles.findIndex(
    (a) => getArticleKey(a) === getArticleKey(selectedArticle)
  );
  const prevArticle = currentIndex > 0 ? articles[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < articles.length - 1
      ? articles[currentIndex + 1]
      : null;

  const handleSelectArticle = (article) => {
    const key = getArticleKey(article);
    setArticleDetail(article);
    navigate(`/article/${encodeURIComponent(key)}`, { state: { article } });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleCopyCode = (code, key) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };


const rawBody = selectedArticle?.body || "";
const topLevelCode = selectedArticle?.sourceCode || "";

  // Support both `sections` array and plain `content`/`body` text from the API
  // const rawBody =
  //   selectedArticle?.content ||
  //   selectedArticle?.body ||
  //   selectedArticle?.description ||
  //   "";
  // const topLevelCode = selectedArticle?.code || selectedArticle?.codeSnippet || "";

  

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Sub-Navbar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-gray-900 text-white px-4 h-11 border-b border-gray-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="p-1.5 rounded hover:bg-gray-800 transition flex items-center gap-1.5 text-sm font-medium"
            aria-label="Toggle article sidebar"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
            <span className="hidden sm:inline">Articles</span>
          </button>

          <span className="text-gray-600">|</span>

          <Link
            to="/ArticleList"
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-300 hover:text-white transition shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden md:inline">All Articles</span>
          </Link>

          <span className="text-gray-600 hidden md:inline">|</span>

          <span className="text-sm font-medium truncate text-gray-200">
            {selectedArticle?.title || (loadingList ? "Loading..." : "Article")}
          </span>
        </div>

        {currentIndex >= 0 && (
          <span className="text-xs text-gray-400 shrink-0 hidden sm:inline">
            {currentIndex + 1} / {articles.length}
          </span>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-1 relative">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          />
        )}

        {/* Left Sidebar - Article List */}
        {sidebarOpen && (
          <aside className="fixed lg:sticky top-11 left-0 z-20 w-72 shrink-0 h-[calc(100vh-2.75rem)] bg-gray-100 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-900 font-bold text-base">
                  <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
                  <h2>Articles</h2>
                </div>
                <span className="text-xs text-gray-500">
                  {filteredArticles.length}
                </span>
              </div>

              {/* Search Filter */}
              <div className="relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-8 pr-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {loadingList ? (
              <div className="p-4 space-y-3 animate-pulse">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 rounded bg-gray-200" />
                ))}
              </div>
            ) : filteredArticles.length > 0 ? (
              <nav className="flex-1 overflow-y-auto py-2">
                {filteredArticles.map((article) => {
                  const key = getArticleKey(article);
                  const isActive = getArticleKey(selectedArticle) === key;
                  return (
                    <button
                      key={key}
                      onClick={() => handleSelectArticle(article)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition block ${
                        isActive
                          ? "bg-indigo-600 text-white font-medium"
                          : "text-gray-800 hover:bg-gray-200"
                      }`}
                    >
                      <p className="line-clamp-2 leading-snug">
                        {article.title}
                      </p>
                      <div
                        className={`flex items-center gap-2 text-xs mt-1 ${
                          isActive ? "text-indigo-100" : "text-gray-500"
                        }`}
                      >
                        <span className="truncate">{getLabel(article)}</span>
                        {article.codeLang && (
                          <>
                            <span>•</span>
                            <span className="uppercase">{article.codeLang}</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </nav>
            ) : (
              <div className="p-6 text-center text-sm text-gray-500">
                No matching articles found.
              </div>
            )}
          </aside>
        )}

        {/* Right Side - Article Reader */}
        <main className="flex-1 min-w-0 bg-white">
          <div className="max-w-3xl mx-auto px-5 sm:px-10 py-8 sm:py-10">
            {(loadingList || loadingDetail) && !selectedArticle ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-5 w-24 rounded bg-gray-200" />
                <div className="h-10 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
                <div className="mt-8 space-y-3">
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-5/6 rounded bg-gray-100" />
                </div>
              </div>
            ) : !selectedArticle ? (
              <div className="py-20 text-center">
                <h1 className="text-2xl font-bold text-gray-900">
                  Article not found
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                  {error ||
                    "We couldn't find the article you were looking for."}
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to all articles
                </Link>
              </div>
            ) : (
              <article>
                {/* Category & Language */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-block px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 bg-indigo-50 rounded-md">
                    {getLabel(selectedArticle)}
                  </span>
                  {selectedArticle.codeLang && (
                    <span className="inline-block px-2.5 py-1 text-xs font-mono font-medium uppercase text-gray-700 bg-gray-100 rounded-md">
                      {selectedArticle.codeLang}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight">
                  {selectedArticle.title}
                </h1>

                {/* Summary */}
                {(selectedArticle.summary || selectedArticle.excerpt) && (
                  <p className="text-lg text-gray-600 mt-3 leading-relaxed">
                    {selectedArticle.summary || selectedArticle.excerpt}
                  </p>
                )}

                {/* Meta Row */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500 mt-4">
                  {selectedArticle.author && (
                    <span className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      {selectedArticle.author}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {formatDate(
                      selectedArticle.createdAt || selectedArticle.date
                    )}
                  </span>
                  {selectedArticle.readTime && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {selectedArticle.readTime}
                    </span>
                  )}
                  {typeof selectedArticle.views === "number" && (
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Eye className="h-4 w-4" />
                      {selectedArticle.views.toLocaleString()} reads
                    </span>
                  )}
                </div>

                {/* Top Previous / Next Buttons */}
                <div className="flex items-center justify-between my-6 pb-6 border-b border-gray-200">
                  <button
                    onClick={() =>
                      prevArticle && handleSelectArticle(prevArticle)
                    }
                    disabled={!prevArticle}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    onClick={() =>
                      nextArticle && handleSelectArticle(nextArticle)
                    }
                    disabled={!nextArticle}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Structured Sections (if provided by API) */}
                {Array.isArray(selectedArticle.sections) &&
                selectedArticle.sections.length > 0 ? (
                  <div className="space-y-8 mb-10">
                    {selectedArticle.sections.map((section, idx) => {
                      const codeKey = `${getArticleKey(selectedArticle)}-${idx}`;
                      return (
                        <section key={idx} className="space-y-4">
                          {section.heading && (
                            <h2 className="text-2xl font-bold text-gray-900">
                              {section.heading}
                            </h2>
                          )}
                          {section.body && (
                            <p className="text-gray-700 leading-8 text-base sm:text-lg whitespace-pre-line">
                              {section.body}
                            </p>
                          )}

                          {section.code && (
                            <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-900 text-gray-100">
                              <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 text-xs text-gray-300">
                                <span>
                                  {section.codeLang ||
                                    selectedArticle.codeLang ||
                                    "Example"}
                                </span>
                                <button
                                  onClick={() =>
                                    handleCopyCode(section.code, codeKey)
                                  }
                                  className="inline-flex items-center gap-1 hover:text-white transition"
                                >
                                  {copiedKey === codeKey ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                                      <span className="text-emerald-400">
                                        Copied
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="p-4 overflow-x-auto text-sm leading-relaxed">
                                <code>{section.code}</code>
                              </pre>
                            </div>
                          )}

                          {section.note && (
                            <div className="bg-amber-50 border-l-4 border-amber-400 px-5 py-4 text-sm sm:text-base text-amber-950 rounded-r-md">
                              <strong className="font-semibold">Note: </strong>
                              {section.note}
                            </div>
                          )}
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  /* Plain content / body + optional top-level code block */
                  <div className="space-y-6 mb-10">
                    {rawBody && (
                      <div className="space-y-4 text-gray-700 leading-8 text-base sm:text-lg whitespace-pre-line">
                        {rawBody}
                      </div>
                    )}

                    {topLevelCode && (
                      <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-900 text-gray-100">
                        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 text-xs text-gray-300">
                          <span className="uppercase">
                            {selectedArticle.codeLang || "Code"}
                          </span>
                          <button
                            onClick={() =>
                              handleCopyCode(topLevelCode, "main-code")
                            }
                            className="inline-flex items-center gap-1 hover:text-white transition"
                          >
                            {copiedKey === "main-code" ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-sm leading-relaxed">
                          <code>{topLevelCode}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* Tags */}
                {selectedArticle.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedArticle.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom Previous / Next Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <button
                    onClick={() =>
                      prevArticle && handleSelectArticle(prevArticle)
                    }
                    disabled={!prevArticle}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    onClick={() =>
                      nextArticle && handleSelectArticle(nextArticle)
                    }
                    disabled={!nextArticle}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}