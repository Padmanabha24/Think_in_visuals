// src/pages/CourseLessons.jsx
import { useState, useEffect } from "react";
import { Play, Clock, AlertCircle } from "lucide-react";
// import Navbar from "./Navbar";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import CourseDetail from "./CourseDetail";

const API_BASE = "http://localhost:8000"; // ← your confirmed backend port

export default function CourseLessons() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id || id === "undefined") {
      setError("Invalid or missing course ID in the URL");
      setLoading(false);
      return;
    }

    fetchCourse();
  }, [id]);

// In CourseLessons.jsx
const handleCourseDetailPage = (courseId) => {
  if (!courseId || courseId === "undefined") {
    console.error("Navigation blocked: Course ID is missing.");
    return;
  }
  navigate(`/CourseDetail/${courseId}`);
};

  const fetchCourse = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log(`Fetching: ${API_BASE}/api/courses/${id}`);

      const response = await axios.get(`${API_BASE}/api/courses/${id}`);

      console.log("Course data received:", response.data);

      setCourse(response.data);
    } catch (err) {
      console.error("Failed to fetch course:", err);

      let message = "Could not load course details";

      if (err.response) {
        if (err.response.status === 404) {
          message = "Course not found";
        } else if (err.response.status === 500) {
          message = "Server error – check backend logs";
        } else {
          message = err.response.data?.message || message;
        }
      } else if (err.request) {
        message = "Cannot connect to backend (is server running on port 8000?)";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Go Back
            </button>
            <button
              onClick={fetchCourse}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">No course data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* <Navbar /> */}

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Course Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex flex-wrap gap-3 mb-3">
            <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              {course.category}
            </span>
            <span className="text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              {course.level}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {course.title}
          </h1>

          {course.lessonsCount !== undefined && (
            <p className="text-gray-600 mt-2">
              {course.lessonsCount} lesson{course.lessonsCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Lessons List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden divide-y divide-gray-100">
          <div className="p-6 bg-gray-50">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-600" />
              Course Content
            </h2>
          </div>

          {course.lessons?.length > 0 ? (
            course.lessons
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((lesson, index) => (
                <div
                  key={lesson._id || index}
                  className="flex items-center justify-between p-5 hover:bg-slate-50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Play className="text-indigo-600 w-6 h-6 flex-shrink-0" />

                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        {index + 1}. {lesson.title}
                      </p>
                    </div>
                  </div>
                  <button
                    className="text-sm text-indigo-600 font-medium whitespace-nowrap"
                    onClick={() => handleCourseDetailPage(id)}
                  >
                    Read →
                  </button>
                </div>
              ))
          ) : (
            <div className="p-10 text-center text-gray-500">
              No lessons have been added to this course yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
