import { useState, useEffect } from "react";
import LexicalEditor from "./LexicalEditor";
import { Plus, Search } from "lucide-react";

function AdminPanel() {
  const [showEditor, setShowEditor] = useState(false);
  const [search, setSearch] = useState("");

  // This holds the list of all fetched courses
  const [courses, setCourses] = useState([]);

  // This holds the form data for a single new course
  const [course, setCourse] = useState({
    title: "",
    category: "Web Development",
    level: "Beginner",
    thumbnail: "",
    description: null,
    lessons: [],
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/courses');
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const handlePublish = async () => {
    if (!course.title || !course.description) {
      alert("Title and Description are required ❌");
      return;
    }

    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(course),
      });
      if (res.ok) {
        await fetchCourses();
        setCourse({
          title: "",
          category: "Web Development",
          level: "Beginner",
          thumbnail: "",
          description: null,
          lessons: [],
        });
        setShowEditor(false);
      } else {
        alert('Error creating course');
      }
    } catch (err) {
      console.error('Error:', err);
    }
  };


  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Admin – Courses</h1>

          <button
            onClick={() => setShowEditor(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={18} /> Add Course
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            placeholder="Search courses..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* COURSE LIST */}
        <div className="text-semibold bg-blue-700 text-white mb-3 px-3 font-semibold border border-0  rounded-md w-fit">
  <span>Courses</span>
</div>
        {!showEditor && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredCourses.length === 0 && (
              <p className="text-gray-500 col-span-full text-center">
                No courses yet. Click “Add Course” 🚀
              </p>
            )}

            {filteredCourses.map((c) => (
              <div
                key={c._id}
                className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
              >
                <h3 className="font-semibold text-lg">
                  {c.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {c.level}
                </p>

                <div className="mt-4 flex justify-between">
                  <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
                    {c.category}
                  </span>
                  <button className="text-indigo-600 text-sm hover:underline">
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* COURSE EDITOR */}
        {showEditor && (
          <div className="bg-white rounded-xl shadow-xl p-8">
            <h2 className="text-xl font-semibold mb-6">
              Create New Course
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <input
                placeholder="Course Title"
                className="input"
                value={course.title}
                onChange={(e) =>
                  setCourse({ ...course, title: e.target.value })
                }
              />

              <input
                placeholder="Thumbnail URL"
                className="input"
                value={course.thumbnail}
                onChange={(e) =>
                  setCourse({ ...course, thumbnail: e.target.value })
                }
              />

              <select
                className="input"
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
                className="input"
                value={course.level}
                onChange={(e) =>
                  setCourse({ ...course, level: e.target.value })
                }
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>

            <h3 className="font-semibold mb-2">
              Course Description
            </h3>

            <LexicalEditor
              onChange={(json) =>
                setCourse({ ...course, description: json })
              }
            />

            <div className="flex gap-4 mt-8">
              <button
                onClick={handlePublish}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:scale-105 transition"
              >
                Publish
              </button>

              <button
                onClick={() => setShowEditor(false)}
                className="px-6 py-2 rounded-lg border hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;