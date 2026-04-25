import { useState } from 'react'
import './App.css'
// import Navbar from './components/Navbar'
import HomePage from './components/HomePage'
// import { Home } from 'lucide-react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import ConceptVisualizer from './components/ConceptVisualizer'
import AdminPanel from './Admin_panel/AdminPanel';
import CourseLessons from './components/courselessons';
import CourseDetail from './components/CourseDetail';
import AllCourses from './components/AllCourses'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     
      <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* <Route path="/ConceptVisualizer" element={<ConceptVisualizer />} /> */}
        <Route path="/AdminPanel" element={<AdminPanel  />} />
        <Route path="/courselessons/:id" element={<CourseLessons />} />
        <Route path='/CourseDetail' element={<CourseDetail />} />
        <Route path='/AllCourses' element={<AllCourses />} />
        <Route path="/courselessons/:id" element={<CourseLessons />} />
        <Route path="/courselessons/:id" element={<CourseDetail />} />

      </Routes>
    </Router>
    </>
  )
}

export default App
