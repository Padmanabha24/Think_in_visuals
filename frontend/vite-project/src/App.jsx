import './App.css';
import Navbar from './components/Navbar.jsx';
import HomePage from './components/HomePage';
import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";

import CourseLessons from './components/course_components/CourseLessons.jsx';
import CourseDetail from './components/course_components/CourseDetail.jsx';
import AllCourses from './components/course_components/AllCourses.jsx';
import Article from './components/Articles/Article.jsx';
import ArticleList from './components/Articles/ArticleList.jsx';

import AdminPanel from "./Admin_panel/AdminPanel";
import AdminLogin from "./Admin_panel/AdminLogin";
import ProtectedRoute from "./components/ProtectedRoute";

// Only routes nested inside this will show the Navbar
function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages WITH Navbar */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courselessons/:id" element={<CourseLessons />} />
          <Route path="/CourseDetail/:id" element={<CourseDetail />} />
          <Route path="/AllCourses" element={<AllCourses />} />
          <Route path="/Article" element={<Article />} />
          <Route path="/ArticleList" element={<ArticleList />} />
          <Route path="/article/:slug" element={<Article />} />
        </Route>

        {/* Admin pages WITHOUT Navbar */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/AdminPanel" element={<AdminPanel />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;