// src/pages/CourseDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Play, Clock, AlertCircle, ChevronLeft } from 'lucide-react';
import Navbar from '../components/Navbar'; // adjust path if needed

// Uncomment and import when you have it
// import LexicalReader from '../components/LexicalReader';

const API_BASE = "http://localhost:8000";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id || id === 'undefined') {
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
      const response = await axios.get(`${API_BASE}/api/courses/${id}`);
      const courseData = response.data;
      setCourse(courseData);

      // Auto-select first lesson if available
      if (courseData?.lessons?.length > 0) {
        setSelectedLesson(courseData.lessons[0]);
      }
    } catch (err) {
      console.error("Course fetch error:", err);
      let message = "Could not load course";
      if (err.response?.status === 404) message = "Course not found";
      if (err.response?.status === 500) message = "Server error – check backend";
      if (!err.response) message = "Cannot connect to server";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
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
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Go Back
            </button>
            <button
              onClick={loadCourse}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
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
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-indigo-600 hover:text-indigo-800 mb-6 font-medium"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          Back to all courses
        </button>

        {/* Main layout: sidebar + content */}
        <div className="flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-180px)]">
          {/* Left Sidebar - Lesson List */}
          <div className="w-full lg:w-80 xl:w-96 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="p-6 border-b bg-gray-50">
              <h2 className="font-bold text-xl text-gray-900">
                {course.title}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {course.lessons?.length || 0} lessons
              </p>
            </div>

            {course.lessons?.length > 0 ? (
              <div className="max-h-[60vh] lg:max-h-[calc(100vh-220px)] overflow-y-auto">
                {course.lessons
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((lesson, index) => (
                    <button
                      key={lesson._id || index}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`w-full text-left p-5 border-b last:border-b-0 hover:bg-gray-50 transition flex items-start gap-4 ${
                        selectedLesson?._id === lesson._id
                          ? 'bg-indigo-50 border-l-4 border-indigo-600'
                          : ''
                      }`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-medium text-sm">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 line-clamp-2">
                          {lesson.title}
                        </p>
                        <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                          <Clock className="h-3.5 w-3.5" />
                          {lesson.duration}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            ) : (
              <div className="p-10 text-center text-gray-500">
                No lessons added to this course yet
              </div>
            )}
          </div>

          {/* Right Side - Selected Lesson Content */}
          <div className="flex-1 bg-white rounded-xl shadow-sm p-6 lg:p-8">
            {selectedLesson ? (
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                  {selectedLesson.title}
                </h1>

                <div className="flex items-center text-gray-600 mb-6">
                  <Clock className="h-5 w-5 mr-2" />
                  <span className="font-medium">{selectedLesson.duration}</span>
                </div>

                {/* Video Player */}
                {selectedLesson.videoUrl && (
                  <div className="aspect-video w-full mb-10 rounded-xl overflow-hidden shadow-md">
                    <iframe
                      src={selectedLesson.videoUrl.replace('watch?v=', 'embed/')}
                      title={selectedLesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}

                {/* Lesson Readable Content */}
                {selectedLesson.description ? (
                  <div className="prose prose-indigo max-w-none leading-relaxed">
                    {/* Replace with your actual Lexical reader component */}
                    {/* <LexicalReader content={selectedLesson.description} /> */}

                    {/* Temporary fallback display (remove once LexicalReader is ready) */}
                    <div className="text-gray-700">
                      {typeof selectedLesson.description === 'string'
                        ? selectedLesson.description
                        : JSON.stringify(selectedLesson.description, null, 2)}
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 italic border-t pt-6 mt-6">
                    No detailed notes or content added for this lesson yet.
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                <Play className="h-16 w-16 mb-4 opacity-50" />
                <p className="text-xl font-medium">Select a lesson to start learning</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}