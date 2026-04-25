// import { useState, useEffect } from "react";
// import {
//   Star,
//   Clock,
//   BookOpen,
//   Users,
//   Play,
//   Search,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import Navbar from "./Navbar";

// // Removed static courses, will fetch from API


// export default function HomePage() {
//   const navigate = useNavigate();
//   const [search, setSearch] = useState("");
//   const [courses, setCourses] = useState([]);
//   const [filteredCourses, setFilteredCourses] = useState([]);

//   useEffect(() => {
//     fetchCourses();
//   }, []);

//   const fetchCourses = async () => {
//     try {
//       const res = await fetch('/api/courses');
//       const data = await res.json();
//       setCourses(data);
//       setFilteredCourses(data);
//     } catch (err) {
//       console.error('Error fetching courses:', err);
//     }
//   };

//   useEffect(() => {
//     if (search) {
//       const filter = async () => {
//         try {
//           const res = await fetch(`/api/courses/search?q=${encodeURIComponent(search)}`);
//           const data = await res.json();
//           setFilteredCourses(data);
//         } catch (err) {
//           console.error('Error searching courses:', err);
//         }
//       };
//       filter();
//     } else {
//       setFilteredCourses(courses);
//     }
//   }, [search, courses]);

//   return (
//     <>
//       <Navbar />

//       <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
//         {/* HERO */}
//         <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-20 px-6">
//           <div className="max-w-5xl mx-auto text-center">
//             <h1 className="text-4xl md:text-6xl font-bold mb-6">
//               Learn Without Limits
//             </h1>
//             <p className="text-lg md:text-2xl text-indigo-100 mb-10">
//               Discover world-class courses and transform your career
//             </p>

//             {/* Search */}
//             <div className="relative max-w-2xl mx-auto">
//               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
//               <input
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search courses, instructors, topics..."
//                 className="w-full pl-12 pr-4 py-4 rounded-full text-gray-800 shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-300"
//               />
//             </div>
//           </div>
//         </div>

//         {/* COURSES GRID */}
//         <div className="max-w-7xl mx-auto px-6 py-16">
//           <h2 className="text-3xl font-bold mb-10 text-gray-800">
//             Popular Courses
//           </h2>

//           {filteredCourses.length === 0 ? (
//             <p className="text-center text-gray-600 text-lg">No courses found</p>
//           ) : (
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//               {filteredCourses.map((course) => (
//                 <div
//                   key={course._id}
//                   className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-2"
//                 >
//                   <img
//                     src={course.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600"}
//                     alt={course.title}
//                     className="w-full h-48 object-cover"
//                   />

//                   <div className="p-6">
//                     <span className="text-sm font-semibold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full">
//                       {course.category}
//                     </span>

//                     <h3 className="text-xl font-bold text-gray-800 mt-3 mb-2">
//                       {course.title}
//                     </h3>

//                     <div className="flex items-center justify-between text-sm text-gray-600 mt-4">
//                       <div className="flex items-center gap-1">
//                         <BookOpen className="w-4 h-4" />
//                         <span>{course.lessonsCount} lessons</span>
//                       </div>

//                       <div className="flex items-center gap-1">
//                         <Users className="w-4 h-4" />
//                         <span>{course.level}</span>
//                       </div>
//                     </div>

//                     <button
//                       onClick={() => navigate(`/courselessons/${course._id}`)} // Updated to pass ID
//                       className="mt-5 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 rounded-lg font-semibold hover:scale-[1.03] transition"
//                     >
//                       Go to Course
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//         <footer className="bg-gray-900 text-white py-10 lg:py-12">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8">
//             <div>
//               <div className="flex items-center space-x-2 mb-4">
//                 <BookOpen className="w-7 lg:w-8 h-7 lg:h-8 text-indigo-400" />
//                 <span className="text-xl lg:text-2xl font-bold">EduLearn</span>
//               </div>
//               <p className="text-gray-400 text-sm lg:text-base">Empowering learners worldwide with quality education.</p>
//             </div>
//             <div>
//               <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Courses</h4>
//               <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
//                 <li><a href="#" className="hover:text-white transition">Web Development</a></li>
//                 <li><a href="#" className="hover:text-white transition">Data Science</a></li>
//                 <li><a href="#" className="hover:text-white transition">Design</a></li>
//                 <li><a href="#" className="hover:text-white transition">Business</a></li>
//               </ul>
//             </div>
//             <div>
//               <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Company</h4>
//               <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
//                 <li><a href="#" className="hover:text-white transition">About Us</a></li>
//                 <li><a href="#" className="hover:text-white transition">Careers</a></li>
//                 <li><a href="#" className="hover:text-white transition">Blog</a></li>
//                 <li><a href="#" className="hover:text-white transition">Contact</a></li>
//               </ul>
//             </div>
//             <div>
//               <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Support</h4>
//               <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
//                 <li><a href="#" className="hover:text-white transition">Help Center</a></li>
//                 <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
//                 <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
//                 <li><a href="#" className="hover:text-white transition">FAQ</a></li>
//               </ul>
//             </div>
//           </div>
//           <div className="border-t border-gray-800 mt-6 lg:mt-8 pt-6 lg:pt-8 text-center text-gray-400 text-sm lg:text-base">
//             <p>&copy; 2024 EduLearn. All rights reserved.</p>
//           </div>
//         </div>
//       </footer>
//       </div>
//     </>
//   );

// }


import { useState, useEffect } from "react";
import {
  Star,
  Clock,
  BookOpen,
  Users,
  Play,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import axios from "axios"; // ← make sure this is installed: npm install axios

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      // Option A: relative path (needs proxy in package.json)
      // const response = await axios.get("/api/courses");

      // Option B: full URL – recommended while debugging
      const response = await axios.get("http://localhost:8000/api/courses");

      console.log("GET /api/courses → status:", response.status);
      console.log("GET /api/courses → data:", response.data);

      const data = response.data || [];
      setCourses(data);
      setFilteredCourses(data);
    } catch (err) {
      console.error("Failed to load courses:", err);
      const message =
        err.response?.data?.message ||
        err.message ||
        "Could not connect to the server";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  // Search handling
  useEffect(() => {
    if (!search.trim()) {
      setFilteredCourses(courses);
      return;
    }

    const searchTimeout = setTimeout(async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/api/courses/search?q=${encodeURIComponent(search.trim())}`
        );
        console.log("Search result:", response.data);
        setFilteredCourses(response.data || []);
      } catch (err) {
        console.error("Search failed:", err);
        setFilteredCourses([]);
      }
    }, 400);

    return () => clearTimeout(searchTimeout);
  }, [search, courses]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading courses...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* HERO section – unchanged */}
  {/* HERO */}
  <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-20 px-6">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Learn Without Limits
            </h1>
            <p className="text-lg md:text-2xl text-indigo-100 mb-10">
              Discover world-class courses and transform your career
            </p>

            {/* Search */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, instructors, topics..."
                className="w-full pl-12 pr-4 py-4 rounded-full text-gray-800 shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-300"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold mb-10 text-gray-800">
            Popular Courses
          </h2>

          {errorMsg && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {errorMsg}
              <button
                onClick={loadCourses}
                className="ml-4 underline hover:text-red-800"
              >
                Try again
              </button>
            </div>
          )}

          {filteredCourses.length === 0 ? (
            <p className="text-center text-gray-600 text-lg py-10">
              {search.trim()
                ? "No courses match your search"
                : "No courses available yet"}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => (
                <div
                  key={course._id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-2"
                >
                  <img
                    src={
                      course.thumbnail ||
                      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600"
                    }
                    alt={course.title}
                    className="w-full h-48 object-cover"
                  />

                  <div className="p-6">
                    <span className="text-sm font-semibold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full">
                      {course.category}
                    </span>

                    <h3 className="text-xl font-bold text-gray-800 mt-3 mb-2">
                      {course.title}
                    </h3>

                    <div className="flex items-center justify-between text-sm text-gray-600 mt-4">
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        <span>{course.lessonsCount || 0} lessons</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{course.level}</span>
                      </div>
                    </div>

                    <button
                     onClick={() => {
    if (course._id) {
      navigate(`/courselessons/${course._id}`);
    } else {
      console.warn("Missing course _id");
    }
  }}
                      className="mt-5 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 rounded-lg font-semibold hover:scale-[1.03] transition"
                    >
                      Go to Course
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer – unchanged */}
        <footer className="bg-gray-900 text-white py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="w-7 lg:w-8 h-7 lg:h-8 text-indigo-400" />
                <span className="text-xl lg:text-2xl font-bold">EduLearn</span>
              </div>
              <p className="text-gray-400 text-sm lg:text-base">Empowering learners worldwide with quality education.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Courses</h4>
              <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
                <li><a href="#" className="hover:text-white transition">Web Development</a></li>
                <li><a href="#" className="hover:text-white transition">Data Science</a></li>
                <li><a href="#" className="hover:text-white transition">Design</a></li>
                <li><a href="#" className="hover:text-white transition">Business</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 lg:mb-4 text-base lg:text-lg">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm lg:text-base">
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">FAQ</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-6 lg:mt-8 pt-6 lg:pt-8 text-center text-gray-400 text-sm lg:text-base">
            <p>&copy; 2024 EduLearn. All rights reserved.</p>
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}