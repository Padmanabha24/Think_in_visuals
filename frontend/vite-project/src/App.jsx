import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar.jsx'
import HomePage from './components/HomePage'
// import { Home } from 'lucide-react'
import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
// import ConceptVisualizer from './components/ConceptVisualizer'
import AdminPanel from './Admin_panel/AdminPanel';
import CourseLessons from './components/course_components/CourseLessons.jsx';
import CourseDetail from './components/course_components/CourseDetail.jsx';
import AllCourses from './components/course_components/AllCourses.jsx'
import Article from './components/Articles/Article.jsx';
import ArticleList from './components/Articles/ArticleList.jsx'

function App() {
  const [count, setCount] = useState(0)
     
  return (
    <>
      
        

      <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* <Route path="/ConceptVisualizer" element={<ConceptVisualizer />} /> */}
        <Route path="/AdminPanel" element={<AdminPanel  />} />
        <Route path="/courselessons/:id" element={<CourseLessons />} />
        <Route path="/CourseDetail/:id" element={<CourseDetail />} />
        <Route path='/AllCourses' element={<AllCourses />} />
        <Route path='/Article' element={<Article />} />
        <Route path='/ArticleList' element={<ArticleList />} />
        <Route path="/article/:slug" element={<Article />} />
       

      </Routes>
    </Router>
    </>
  )
}

export default App
