import { useState, useEffect, useMemo } from "react";
import LexicalEditor from "./LexicalEditor";
import {
  Plus,
  Search,
  BookOpen,
  FileText,
  Trash2,
  Edit3,
  Code,
  ArrowLeft,
  Clock,
  Video,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import LogoutButton from "./LogoutButton";
import { apiFetch } from "./apiFetch";
import { API_URL } from "../config";

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800";

const INITIAL_COURSE = {
  title: "",
  category: "Web Development",
  level: "Beginner",
  thumbnail: "",
  description: null,
  lessons: [],
  published: false,
};

const INITIAL_LESSON = {
  title: "",
  duration: "",
  order: 1,
  videoUrl: "",
  description: "",
  codeLang: "javascript",
  sourceCode: "",
};

const INITIAL_ARTICLE = {
  title: "",
  lable: "",
  codeLang: "javascript",
  body: "",
  sourceCode: "",
};

function AdminPanel() {
  const [activeTab, setActiveTab] = useState("courses");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  // Courses state
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [showCourseEditor, setShowCourseEditor] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [course, setCourse] = useState(INITIAL_COURSE);

  // Lesson sub-form state (inside Course Editor)
  const [lessonForm, setLessonForm] = useState(INITIAL_LESSON);
  const [editingLessonIndex, setEditingLessonIndex] = useState(null);

  // Articles state
  const [articles, setArticles] = useState([]);
  const [showArticleEditor, setShowArticleEditor] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [article, setArticle] = useState(INITIAL_ARTICLE);

  useEffect(() => {
    fetchCourses();
    fetchArticles();
  }, []);

  // ================= API CALLS: COURSES =================
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await fetch(`${API_URL}/api/courses`);
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleEditCourse = async (item) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${item._id}`);
      const fullCourse = res.ok ? await res.json() : item;

      const sortedLessons = [...(fullCourse.lessons || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      );

      setCourse({
        title: fullCourse.title || "",
        category: fullCourse.category || "Web Development",
        level: fullCourse.level || "Beginner",
        thumbnail: fullCourse.thumbnail || "",
        description: fullCourse.description || null,
        lessons: sortedLessons,
        published: Boolean(fullCourse.published),
      });
      setLessonForm({
        ...INITIAL_LESSON,
        order: sortedLessons.length + 1,
      });
      setEditingLessonIndex(null);
      setEditingCourseId(fullCourse._id);
      setShowCourseEditor(true);
    } catch (err) {
      console.error("Error loading course:", err);
      alert("Could not load course details");
    }
  };

  const handleSaveCourse = async () => {
    if (!course.title || !course.description) {
      alert("Title and Description are required");
      return;
    }

    const isEditing = Boolean(editingCourseId);
    const endpoint = isEditing
      ? `/api/courses/${editingCourseId}`
      : `/api/courses`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(course),
      });
      if (res.ok) {
        await fetchCourses();
        setCourse(INITIAL_COURSE);
        setEditingCourseId(null);
        setShowCourseEditor(false);
      } else {
        alert(`Error ${isEditing ? "updating" : "creating"} course`);
      }
    } catch (err) {
      console.error("Error saving course:", err);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Delete this course and all its lessons?")) return;

    try {
      const res = await apiFetch(`/api/courses/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCourses((prev) => prev.filter((c) => c._id !== id));
      } else {
        alert("Failed to delete course");
      }
    } catch (err) {
      console.error("Error deleting course:", err);
    }
  };

  // --- LESSON HANDLERS (INSIDE COURSE EDITOR) ---
  const handleSaveLesson = () => {
    if (!lessonForm.title.trim() || !lessonForm.duration.trim()) {
      alert("Lesson title and duration are required");
      return;
    }

    const normalizedLesson = {
      ...lessonForm,
      order: Number(lessonForm.order) || course.lessons.length + 1,
    };

    const updatedLessons = [...course.lessons];
    if (editingLessonIndex !== null) {
      updatedLessons[editingLessonIndex] = normalizedLesson;
    } else {
      updatedLessons.push(normalizedLesson);
    }

    updatedLessons.sort((a, b) => (a.order || 0) - (b.order || 0));

    setCourse((prev) => ({ ...prev, lessons: updatedLessons }));
    setLessonForm({ ...INITIAL_LESSON, order: updatedLessons.length + 1 });
    setEditingLessonIndex(null);
  };

  const handleEditLesson = (lesson, index) => {
    setLessonForm({
      _id: lesson._id,
      title: lesson.title || "",
      duration: lesson.duration || "",
      order: lesson.order || index + 1,
      videoUrl: lesson.videoUrl || "",
      description:
        typeof lesson.description === "string"
          ? lesson.description
          : lesson.description
          ? JSON.stringify(lesson.description)
          : "",
      codeLang: lesson.codeLang || "javascript",
      sourceCode: lesson.sourceCode || "",
    });
    setEditingLessonIndex(index);
  };

  const handleDeleteLesson = async (index) => {
    const lessonToDelete = course.lessons[index];

    if (editingCourseId && lessonToDelete?._id) {
      if (!window.confirm(`Delete lesson "${lessonToDelete.title}"?`)) return;

      try {
        const res = await apiFetch(
          `/api/courses/${editingCourseId}/lessons/${lessonToDelete._id}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          alert("Failed to delete lesson");
          return;
        }
        await fetchCourses();
      } catch (err) {
        console.error("Error deleting lesson:", err);
        return;
      }
    }

    const updated = course.lessons.filter((_, i) => i !== index);
    setCourse((prev) => ({ ...prev, lessons: updated }));

    if (editingLessonIndex === index) {
      setEditingLessonIndex(null);
      setLessonForm({ ...INITIAL_LESSON, order: updated.length + 1 });
    }
  };

  // ================= API CALLS: ARTICLES =================
  const fetchArticles = async () => {
    try {
      const res = await fetch(`${API_URL}/api/article`);
      const data = await res.json();
      setArticles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching articles:", err);
    }
  };

  const handleEditArticle = async (item) => {
    try {
      const res = await fetch(`${API_URL}/api/article/${item.slug || item._id}`);
      if (!res.ok) throw new Error("Failed to load article");
      const fullArticle = await res.json();

      setArticle({
        title: fullArticle.title || "",
        lable: fullArticle.lable || "",
        codeLang: fullArticle.codeLang || "javascript",
        body: fullArticle.body || "",
        sourceCode: fullArticle.sourceCode || "",
      });
      setEditingArticleId(fullArticle._id);
      setShowArticleEditor(true);
    } catch (err) {
      console.error("Error loading article:", err);
      alert("Could not load article for editing");
    }
  };

  const handleSaveArticle = async () => {
    if (!article.title || !article.lable || !article.body) {
      alert("Title, Label, and Body are required");
      return;
    }

    const isEditing = Boolean(editingArticleId);
    const endpoint = isEditing
      ? `/api/article/${editingArticleId}`
      : `/api/article`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(article),
      });

      if (res.ok) {
        await fetchArticles();
        setArticle(INITIAL_ARTICLE);
        setEditingArticleId(null);
        setShowArticleEditor(false);
      } else {
        alert(`Error ${isEditing ? "updating" : "creating"} article`);
      }
    } catch (err) {
      console.error("Error saving article:", err);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm("Delete this article?")) return;

    try {
      const res = await apiFetch(`/api/article/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => a._id !== id));
      } else {
        alert("Failed to delete article");
      }
    } catch (err) {
      console.error("Error deleting article:", err);
    }
  };

  // ================= FILTERS & HELPERS =================
  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setSelectedCategory("All");
    setSelectedLevel("All");
    setShowCourseEditor(false);
    setEditingCourseId(null);
    setShowArticleEditor(false);
    setEditingArticleId(null);
  };

  const categories = useMemo(() => {
    const cats = new Set(["All"]);
    courses.forEach((c) => c.category && cats.add(c.category));
    return Array.from(cats);
  }, [courses]);

  const levels = useMemo(() => {
    const lvls = new Set(["All"]);
    courses.forEach((c) => c.level && lvls.add(c.level));
    return Array.from(lvls);
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch =
        !search.trim() ||
        c.title?.toLowerCase().includes(search.toLowerCase()) ||
        c.category?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || c.category === selectedCategory;
      const matchesLevel =
        selectedLevel === "All" || c.level === selectedLevel;
      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [courses, search, selectedCategory, selectedLevel]);

  const filteredArticles = articles.filter(
    (a) =>
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.lable?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold tracking-tight">Admin Panel</h2>
          <p className="text-xs text-slate-400 mt-1">Content Management</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => switchTab("courses")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === "courses"
                ? "bg-indigo-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <BookOpen size={18} />
            <span>Courses</span>
            <span className="ml-auto text-xs bg-slate-800/80 px-2 py-0.5 rounded-full">
              {courses.length}
            </span>
          </button>

          <button
            onClick={() => switchTab("articles")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === "articles"
                ? "bg-indigo-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <FileText size={18} />
            <span>Articles</span>
            <span className="ml-auto text-xs bg-slate-800/80 px-2 py-0.5 rounded-full">
              {articles.length}
            </span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <LogoutButton />
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* ================= COURSES TAB ================= */}
          {activeTab === "courses" && (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold">Courses</h1>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Manage your {courses.length} course
                    {courses.length !== 1 ? "s" : ""} and lessons
                  </p>
                </div>

                {!showCourseEditor && (
                  <button
                    onClick={() => {
                      setCourse(INITIAL_COURSE);
                      setLessonForm(INITIAL_LESSON);
                      setEditingLessonIndex(null);
                      setEditingCourseId(null);
                      setShowCourseEditor(true);
                    }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Plus size={18} /> Add Course
                  </button>
                )}
              </div>

              {!showCourseEditor ? (
                <>
                  {/* Search & Filters */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-8">
                    <div className="flex flex-col md:flex-row gap-4 md:items-end">
                      <div className="flex-1 relative">
                        <Search
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type="text"
                          placeholder="Search by title or category..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="md:w-48">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Category
                        </label>
                        <select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:w-44">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Level
                        </label>
                        <select
                          value={selectedLevel}
                          onChange={(e) => setSelectedLevel(e.target.value)}
                          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {levels.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-500">
                      Showing {filteredCourses.length} of {courses.length}{" "}
                      courses
                    </div>
                  </div>

                  {/* Course Cards Grid */}
                  {loadingCourses ? (
                    <div className="flex justify-center py-20">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
                    </div>
                  ) : filteredCourses.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-slate-500">
                      No courses match your filters.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredCourses.map((c) => (
                        <div
                          key={c._id}
                          className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                        >
                          <div>
                            <div className="relative h-44 bg-slate-100">
                              <img
                                src={c.thumbnail || DEFAULT_THUMBNAIL}
                                alt={c.title}
                                className="w-full h-full object-cover"
                              />
                              <span
                                className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                  c.published
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {c.published ? (
                                  <>
                                    <CheckCircle2 size={12} /> Published
                                  </>
                                ) : (
                                  <>
                                    <XCircle size={12} /> Draft
                                  </>
                                )}
                              </span>
                            </div>

                            <div className="p-5">
                              <div className="flex flex-wrap gap-2 mb-2.5">
                                <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
                                  {c.category}
                                </span>
                                <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-full">
                                  {c.level}
                                </span>
                              </div>

                              <h3 className="font-bold text-lg text-slate-900 line-clamp-2">
                                {c.title}
                              </h3>

                              <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                                <span className="flex items-center gap-1">
                                  <BookOpen size={14} />
                                  {c.lessonsCount ?? c.lessons?.length ?? 0}{" "}
                                  lessons
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-4">
                            <button
                              onClick={() => handleEditCourse(c)}
                              className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                              <Edit3 size={15} /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(c._id)}
                              className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-800 font-medium"
                            >
                              <Trash2 size={15} /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* COURSE & LESSONS EDITOR */
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">
                      {editingCourseId ? "Edit Course" : "Create New Course"}
                    </h2>
                    <button
                      onClick={() => {
                        setShowCourseEditor(false);
                        setEditingCourseId(null);
                      }}
                      className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
                    >
                      <ArrowLeft size={16} /> Back to Courses
                    </button>
                  </div>

                  {/* Course Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input
                      placeholder="Course Title"
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      value={course.title}
                      onChange={(e) =>
                        setCourse({ ...course, title: e.target.value })
                      }
                    />

                    <input
                      placeholder="Thumbnail URL"
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      value={course.thumbnail}
                      onChange={(e) =>
                        setCourse({ ...course, thumbnail: e.target.value })
                      }
                    />

                    <select
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      value={course.category}
                      onChange={(e) =>
                        setCourse({ ...course, category: e.target.value })
                      }
                    >
                      <option>Web Development</option>
                      <option>Frontend</option>
                      <option>Backend</option>
                      <option>Mobile Development</option>
                      <option>Data Science</option>
                      <option>Machine Learning</option>
                      <option>UI/UX Design</option>
                      <option>DevOps</option>
                      <option>Cybersecurity</option>
                      <option>Cloud Computing</option>
                      <option>Other</option>
                    </select>

                    <select
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      value={course.level}
                      onChange={(e) =>
                        setCourse({ ...course, level: e.target.value })
                      }
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>

                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={course.published}
                        onChange={(e) =>
                          setCourse({ ...course, published: e.target.checked })
                        }
                        className="h-4 w-4 accent-indigo-600"
                      />
                      Published (visible to students)
                    </label>
                  </div>

                  {/* Course Description */}
                  <div>
                    <h3 className="font-semibold mb-2">Course Description</h3>
                    <LexicalEditor
                      key={editingCourseId || "new-course"}
                      initialValue={course.description}
                      onChange={(json) =>
                        setCourse((prev) => ({ ...prev, description: json }))
                      }
                    />
                  </div>

                  {/* Lessons Manager */}
                  <div className="pt-6 border-t border-slate-200">
                    <h3 className="font-semibold text-lg mb-4">
                      Lessons ({course.lessons.length})
                    </h3>

                    {course.lessons.length > 0 && (
                      <div className="space-y-2 mb-6">
                        {course.lessons.map((lesson, idx) => (
                          <div
                            key={lesson._id || idx}
                            className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-sm text-slate-900 truncate">
                                {lesson.order}. {lesson.title}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                                <span className="flex items-center gap-1">
                                  <Clock size={12} /> {lesson.duration}
                                </span>
                                {lesson.videoUrl && (
                                  <span className="flex items-center gap-1 text-indigo-600">
                                    <Video size={12} /> Video attached
                                  </span>
                                )}
                                {lesson.sourceCode?.trim() && (
                                  <span className="flex items-center gap-1 text-emerald-600 font-mono">
                                    <Code size={12} /> {lesson.codeLang || "code"}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0 ml-4">
                              <button
                                type="button"
                                onClick={() => handleEditLesson(lesson, idx)}
                                className="text-xs text-indigo-600 hover:underline font-medium"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLesson(idx)}
                                className="text-xs text-red-600 hover:underline font-medium"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add / Edit Lesson Sub-Form */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                      <p className="text-sm font-semibold text-slate-700">
                        {editingLessonIndex !== null
                          ? "Edit Lesson"
                          : "Add New Lesson"}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <input
                          placeholder="Lesson Title *"
                          className="md:col-span-2 px-3 py-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                          value={lessonForm.title}
                          onChange={(e) =>
                            setLessonForm({
                              ...lessonForm,
                              title: e.target.value,
                            })
                          }
                        />
                        <input
                          placeholder="Duration (e.g. 15 min) *"
                          className="px-3 py-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                          value={lessonForm.duration}
                          onChange={(e) =>
                            setLessonForm({
                              ...lessonForm,
                              duration: e.target.value,
                            })
                          }
                        />
                        <input
                          type="number"
                          min={1}
                          placeholder="Order"
                          className="px-3 py-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                          value={lessonForm.order}
                          onChange={(e) =>
                            setLessonForm({
                              ...lessonForm,
                              order: e.target.value,
                            })
                          }
                        />
                      </div>

                      <input
                        placeholder="Video URL (optional)"
                        className="w-full px-3 py-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        value={lessonForm.videoUrl}
                        onChange={(e) =>
                          setLessonForm({
                            ...lessonForm,
                            videoUrl: e.target.value,
                          })
                        }
                      />

                      <textarea
                        rows={3}
                        placeholder="Lesson notes / content (optional)"
                        className="w-full px-3 py-2 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        value={lessonForm.description}
                        onChange={(e) =>
                          setLessonForm({
                            ...lessonForm,
                            description: e.target.value,
                          })
                        }
                      />

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-600">
                            Lesson Code Snippet (optional)
                          </label>
                          <select
                            className="px-3 py-1 border rounded-lg bg-white text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                            value={lessonForm.codeLang}
                            onChange={(e) =>
                              setLessonForm({
                                ...lessonForm,
                                codeLang: e.target.value,
                              })
                            }
                          >
                            <option value="javascript">JavaScript</option>
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="c">C</option>
                            <option value="cpp">C++</option>
                            <option value="html">HTML</option>
                            <option value="css">CSS</option>
                            <option value="bash">Bash</option>
                          </select>
                        </div>

                        <textarea
                          rows={5}
                          placeholder="// Paste lesson code snippet here..."
                          className="w-full px-3 py-2 border rounded-lg font-mono text-sm bg-slate-900 text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
                          value={lessonForm.sourceCode}
                          onChange={(e) =>
                            setLessonForm({
                              ...lessonForm,
                              sourceCode: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleSaveLesson}
                          className="px-4 py-1.5 bg-slate-800 text-white text-sm rounded-lg hover:bg-slate-900 transition"
                        >
                          {editingLessonIndex !== null
                            ? "Update Lesson"
                            : "+ Add Lesson"}
                        </button>
                        {editingLessonIndex !== null && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLessonIndex(null);
                              setLessonForm({
                                ...INITIAL_LESSON,
                                order: course.lessons.length + 1,
                              });
                            }}
                            className="px-4 py-1.5 border text-sm rounded-lg hover:bg-slate-100"
                          >
                            Cancel Lesson Edit
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Save / Cancel Course */}
                  <div className="flex gap-4 pt-4 border-t border-slate-200">
                    <button
                      onClick={handleSaveCourse}
                      className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                      {editingCourseId ? "Update Course" : "Publish Course"}
                    </button>
                    <button
                      onClick={() => {
                        setShowCourseEditor(false);
                        setEditingCourseId(null);
                      }}
                      className="px-6 py-2.5 rounded-lg border hover:bg-gray-100 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ================= ARTICLES TAB ================= */}
          {activeTab === "articles" && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Articles</h1>
                {!showArticleEditor && (
                  <button
                    onClick={() => {
                      setArticle(INITIAL_ARTICLE);
                      setEditingArticleId(null);
                      setShowArticleEditor(true);
                    }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Plus size={18} /> Add Article
                  </button>
                )}
              </div>

              {!showArticleEditor ? (
                <>
                  <div className="relative mb-8">
                    <Search
                      className="absolute left-3 top-3 text-gray-400"
                      size={18}
                    />
                    <input
                      placeholder="Search articles by title or label..."
                      className="w-full pl-10 pr-4 py-2 rounded-lg border bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredArticles.length === 0 && (
                      <p className="text-gray-500 col-span-full text-center py-10">
                        No articles yet. Click “Add Article” to create one.
                      </p>
                    )}

                    {filteredArticles.map((a) => (
                      <div
                        key={a._id}
                        className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between hover:shadow-md transition"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium">
                              {a.lable}
                            </span>
                            {a.codeLang && (
                              <span className="flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                                <Code size={12} /> {a.codeLang}
                              </span>
                            )}
                          </div>
                          <h3 className="font-semibold text-lg line-clamp-2">
                            {a.title}
                          </h3>
                          {a.createdAt && (
                            <p className="text-xs text-slate-400 mt-2">
                              {new Date(a.createdAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleEditArticle(a)}
                            className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                          >
                            <Edit3 size={15} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteArticle(a._id)}
                            className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-medium"
                          >
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">
                      {editingArticleId ? "Edit Article" : "Create New Article"}
                    </h2>
                    <button
                      onClick={() => {
                        setShowArticleEditor(false);
                        setEditingArticleId(null);
                      }}
                      className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
                    >
                      <ArrowLeft size={16} /> Back
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <input
                      placeholder="Article Title"
                      className="md:col-span-2 w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      value={article.title}
                      onChange={(e) =>
                        setArticle({ ...article, title: e.target.value })
                      }
                    />

                    <select
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      value={article.codeLang}
                      onChange={(e) =>
                        setArticle({ ...article, codeLang: e.target.value })
                      }
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                      <option value="c">C</option>
                    </select>

                    <input
                      placeholder="Label / Topic (e.g. Arrays, Hooks)"
                      className="md:col-span-3 w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      value={article.lable}
                      onChange={(e) =>
                        setArticle({ ...article, lable: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block font-semibold mb-2">
                      Article Body
                    </label>
                    <textarea
                      rows={6}
                      placeholder="Write your article content..."
                      className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      value={article.body}
                      onChange={(e) =>
                        setArticle({ ...article, body: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block font-semibold mb-2">
                      Source Code (Optional)
                    </label>
                    <textarea
                      rows={6}
                      placeholder="// Paste code snippet here..."
                      className="w-full px-4 py-3 border rounded-lg font-mono text-sm bg-slate-900 text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
                      value={article.sourceCode}
                      onChange={(e) =>
                        setArticle({ ...article, sourceCode: e.target.value })
                      }
                    />
                  </div>

                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={handleSaveArticle}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                      {editingArticleId ? "Update Article" : "Publish Article"}
                    </button>
                    <button
                      onClick={() => {
                        setShowArticleEditor(false);
                        setEditingArticleId(null);
                      }}
                      className="px-6 py-2 rounded-lg border hover:bg-gray-100 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminPanel;