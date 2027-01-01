// src/pages/CourseDetail.jsx
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Play,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  BookOpen,
  Code,
  Copy,
  Check,
} from "lucide-react";
// import Navbar from "../components/Navbar";
// Uncomment and import when you have it
// import LexicalReader from "../components/LexicalReader";

import { API_URL } from "../../config";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Collapse sidebar by default on smaller screens
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  useEffect(() => {
    if (!id || id === "undefined") {
      setError("Invalid or missing course ID");
      setLoading(false);
      return;
    }
    loadCourse();
  }, [id]);

  const loadCourse = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_URL}/api/courses/${id}`);
      const courseData = response.data;
      setCourse(courseData);

      if (courseData?.lessons?.length > 0) {
        const sorted = [...courseData.lessons].sort(
          (a, b) => (a.order || 0) - (b.order || 0)
        );
        setSelectedLesson(sorted[0]);
      }
    } catch (err) {
      console.error("Course fetch error:", err);
      let message = "Could not load course";
      if (err.response?.status === 404) message = "Course not found";
      if (err.response?.status === 500)
        message = "Server error – check backend";
      if (!err.response) message = "Cannot connect to server";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Safe non-mutating sort
  const sortedLessons = useMemo(() => {
    if (!course?.lessons) return [];
    return [...course.lessons].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [course]);

  const currentIndex = sortedLessons.findIndex(
    (lesson) => lesson._id === selectedLesson?._id
  );
  const prevLesson = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < sortedLessons.length - 1
      ? sortedLessons[currentIndex + 1]
      : null;

  const handleSelectLesson = (lesson) => {
    setSelectedLesson(lesson);
    setCopied(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleCopyCode = async () => {
    if (!selectedLesson?.sourceCode) return;
    try {
      await navigator.clipboard.writeText(selectedLesson.sourceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition"
            >
              Go Back
            </button>
            <button
              onClick={loadCourse}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600 text-lg">No course data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* <Navbar /> */}

      {/* W3Schools-style Secondary Sub-Navbar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-gray-900 text-white px-4 h-11 border-b border-gray-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="p-1.5 rounded hover:bg-gray-800 transition flex items-center gap-1.5 text-sm font-medium"
            aria-label="Toggle lesson menu"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
            <span className="hidden sm:inline">Lessons</span>
          </button>

          <span className="text-gray-600">|</span>

          <span className="text-sm font-medium truncate text-gray-200">
            {course.title}
          </span>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-xs sm:text-sm text-gray-300 hover:text-white transition shrink-0"
        >
          <ChevronLeft className="h-4 w-4 mr-0.5" />
          All Courses
        </button>
      </div>

      {/* Main Split Container */}
      <div className="flex flex-1 relative">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          />
        )}

        {/* Left Sidebar - Lesson List */}
        {sidebarOpen && (
          <aside className="fixed lg:sticky top-11 left-0 z-20 w-72 shrink-0 h-[calc(100vh-2.75rem)] bg-gray-100 border-r border-gray-200 flex flex-col">
            <div className="px-4 py-4 border-b border-gray-200 bg-gray-100">
              <div className="flex items-center gap-2 text-gray-900 font-bold text-base">
                <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
                <h2 className="truncate">{course.title}</h2>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {sortedLessons.length}{" "}
                {sortedLessons.length === 1 ? "Lesson" : "Lessons"}
              </p>
            </div>

            {sortedLessons.length > 0 ? (
              <nav className="flex-1 overflow-y-auto py-2">
                {sortedLessons.map((lesson, index) => {
                  const isActive = selectedLesson?._id === lesson._id;
                  return (
                    <button
                      key={lesson._id || index}
                      onClick={() => handleSelectLesson(lesson)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition flex items-start gap-3 ${
                        isActive
                          ? "bg-indigo-600 text-white font-medium"
                          : "text-gray-800 hover:bg-gray-200"
                      }`}
                    >
                      <span
                        className={`text-xs font-semibold mt-0.5 shrink-0 ${
                          isActive ? "text-indigo-200" : "text-gray-400"
                        }`}
                      >
                        {index + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="line-clamp-2 leading-snug">
                          {lesson.title}
                        </p>
                        {lesson.duration && (
                          <p
                            className={`text-xs flex items-center gap-1 mt-1 ${
                              isActive ? "text-indigo-100" : "text-gray-500"
                            }`}
                          >
                            <Clock className="h-3 w-3" />
                            {lesson.duration}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </nav>
            ) : (
              <div className="p-6 text-center text-sm text-gray-500">
                No lessons added to this course yet.
              </div>
            )}
          </aside>
        )}

        {/* Right Side - Selected Lesson Content */}
        <main className="flex-1 min-w-0 bg-white">
          <div className="max-w-4xl mx-auto px-5 sm:px-10 py-8">
            {selectedLesson ? (
              <article>
                {/* Lesson Title & Meta */}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                  {selectedLesson.title}
                </h1>

                {selectedLesson.duration && (
                  <div className="flex items-center text-sm text-gray-500 mt-2">
                    <Clock className="h-4 w-4 mr-1.5" />
                    <span>{selectedLesson.duration}</span>
                  </div>
                )}

                {/* Top Previous / Next Buttons (W3Schools Style) */}
                <div className="flex items-center justify-between my-6 pb-6 border-b border-gray-200">
                  <button
                    onClick={() => prevLesson && handleSelectLesson(prevLesson)}
                    disabled={!prevLesson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                    disabled={!nextLesson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Video Player */}
                {selectedLesson.videoUrl && (
                  <div className="aspect-video w-full mb-8 rounded-lg overflow-hidden border border-gray-200 shadow-sm bg-black">
                    <iframe
                      src={selectedLesson.videoUrl.replace(
                        "watch?v=",
                        "embed/"
                      )}
                      title={selectedLesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}

                {/* Lesson Readable Content */}
                <section className="mb-8">
                  {selectedLesson.description ? (
                    <div className="prose prose-indigo max-w-none leading-relaxed text-gray-800">
                      {/* Replace with your actual Lexical reader component */}
                      {/* <LexicalReader content={selectedLesson.description} /> */}

                      <div className="whitespace-pre-wrap bg-gray-50 border border-gray-200 rounded-lg p-6">
                        {typeof selectedLesson.description === "string"
                          ? selectedLesson.description
                          : JSON.stringify(selectedLesson.description, null, 2)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500 italic bg-gray-50 border border-gray-200 rounded-lg p-6">
                      No detailed notes or content added for this lesson yet.
                    </div>
                  )}
                </section>

                {/* Separate Code Example Section */}
                {selectedLesson.sourceCode?.trim() && (
                  <section className="mb-10">
                    <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950 shadow-sm">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                          <Code className="h-4 w-4 text-indigo-400" />
                          <span className="uppercase tracking-wider">
                            {selectedLesson.codeLang || "code"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleCopyCode}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy Code
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="p-5 overflow-x-auto text-sm font-mono text-slate-100 leading-relaxed">
                        <code>{selectedLesson.sourceCode}</code>
                      </pre>
                    </div>
                  </section>
                )}

                {/* Bottom Previous / Next Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <button
                    onClick={() => prevLesson && handleSelectLesson(prevLesson)}
                    disabled={!prevLesson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                    disabled={!nextLesson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                <Play className="h-14 w-14 mb-4 opacity-40" />
                <p className="text-lg font-medium">
                  Select a lesson from the sidebar to start learning
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}