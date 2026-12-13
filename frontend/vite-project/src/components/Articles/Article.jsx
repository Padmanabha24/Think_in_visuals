// src/pages/Article.jsx
import { useState, useEffect, useMemo } from "react";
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
} from "lucide-react";
// import Navbar from "../components/Navbar";

// Local frontend-only article data — add or edit articles here
const ARTICLES = [
  {
    id: "react-hooks-intro",
    title: "Introduction to React Hooks",
    category: "React",
    author: "Editorial Team",
    date: "Dec 8, 2026",
    readTime: "4 min read",
    summary:
      "Learn how useState and useEffect let you manage state and side effects in functional components without writing classes.",
    tags: ["React", "Hooks", "JavaScript"],
    sections: [
      {
        heading: "What are Hooks?",
        body: "Hooks are functions that let you 'hook into' React state and lifecycle features from function components. They were introduced in React 16.8 to make stateful logic easier to reuse across components.",
      },
      {
        heading: "Basic useState Example",
        body: "The useState hook returns a pair: the current state value and a function that lets you update it.",
        code: `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,
        note: "Always call Hooks at the top level of your React function—never inside loops, conditions, or nested functions.",
      },
    ],
  },
  {
    id: "tailwind-layout-basics",
    title: "Building Responsive Layouts with Tailwind CSS",
    category: "CSS",
    author: "Editorial Team",
    date: "Dec 5, 2026",
    readTime: "5 min read",
    summary:
      "Master Flexbox, Grid, and mobile-first breakpoints in Tailwind CSS to build clean documentation and dashboard layouts.",
    tags: ["Tailwind", "CSS", "Responsive"],
    sections: [
      {
        heading: "Mobile-First Breakpoints",
        body: "Tailwind uses a mobile-first breakpoint system. Unprefixed utilities (like flex-col) take effect on all screen sizes, while prefixed utilities (like lg:flex-row) apply at that breakpoint and above.",
        code: `<div className="flex flex-col lg:flex-row gap-6">
  <aside className="w-full lg:w-72">Sidebar</aside>
  <main className="flex-1">Main Content</main>
</div>`,
      },
      {
        heading: "Sticky Sidebars",
        body: "Combine sticky with a top offset and a fixed viewport height (h-screen or calc) so the navigation stays visible while the reader scrolls through long articles.",
        note: "Make sure no parent container has overflow-hidden, or position: sticky will not work.",
      },
    ],
  },
  {
    id: "js-array-methods",
    title: "Essential JavaScript Array Methods",
    category: "JavaScript",
    author: "Editorial Team",
    date: "Dec 1, 2026",
    readTime: "6 min read",
    summary:
      "A practical reference for map, filter, and reduce—the three array methods you will use daily in React apps.",
    tags: ["JavaScript", "Arrays", "ES6"],
    sections: [
      {
        heading: "Transforming Lists with map()",
        body: "map() creates a new array by calling a function on every element in the original array. In React, it is the standard way to render lists of components.",
        code: `const topics = ["HTML", "CSS", "JavaScript"];

const listItems = topics.map((topic) => (
  <li key={topic}>{topic}</li>
));`,
      },
      {
        heading: "Filtering Data with filter()",
        body: "filter() returns a new array containing only the elements that pass a given condition, without mutating the original array.",
        code: `const published = articles.filter((item) => item.isPublished);`,
      },
    ],
  },
];

export default function Article() {
  const [selectedArticle, setSelectedArticle] = useState(ARTICLES[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  const filteredArticles = useMemo(() => {
    if (!searchQuery.trim()) return ARTICLES;
    const q = searchQuery.toLowerCase();
    return ARTICLES.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const currentIndex = ARTICLES.findIndex((a) => a.id === selectedArticle?.id);
  const prevArticle = currentIndex > 0 ? ARTICLES[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < ARTICLES.length - 1
      ? ARTICLES[currentIndex + 1]
      : null;

  const handleSelectArticle = (article) => {
    setSelectedArticle(article);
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

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* <Navbar /> */}

      {/* W3Schools-style Sub-Navbar */}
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

          <span className="text-sm font-medium truncate text-gray-200">
            {selectedArticle?.title}
          </span>
        </div>

        <span className="text-xs text-gray-400 shrink-0 hidden sm:inline">
          {currentIndex + 1} / {ARTICLES.length}
        </span>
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

            {filteredArticles.length > 0 ? (
              <nav className="flex-1 overflow-y-auto py-2">
                {filteredArticles.map((article) => {
                  const isActive = selectedArticle?.id === article.id;
                  return (
                    <button
                      key={article.id}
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
                        <span>{article.category}</span>
                        <span>•</span>
                        <span>{article.readTime}</span>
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
            {selectedArticle && (
              <article>
                {/* Category */}
                <span className="inline-block px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 bg-indigo-50 rounded-md mb-3">
                  {selectedArticle.category}
                </span>

                {/* Title */}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight">
                  {selectedArticle.title}
                </h1>

                {/* Summary */}
                <p className="text-lg text-gray-600 mt-3 leading-relaxed">
                  {selectedArticle.summary}
                </p>

                {/* Meta Row */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500 mt-4">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {selectedArticle.author}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {selectedArticle.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {selectedArticle.readTime}
                  </span>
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

                {/* Article Sections */}
                <div className="space-y-8 mb-10">
                  {selectedArticle.sections.map((section, idx) => {
                    const codeKey = `${selectedArticle.id}-${idx}`;
                    return (
                      <section key={idx} className="space-y-4">
                        <h2 className="text-2xl font-bold text-gray-900">
                          {section.heading}
                        </h2>
                        <p className="text-gray-700 leading-8 text-base sm:text-lg">
                          {section.body}
                        </p>

                        {/* Optional Code Example Box */}
                        {section.code && (
                          <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-900 text-gray-100">
                            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 text-xs text-gray-300">
                              <span>Example</span>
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

                        {/* Optional W3Schools-style Note Callout */}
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