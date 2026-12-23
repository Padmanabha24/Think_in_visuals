// routes/courses.js
const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const mongoose = require('mongoose');

const verifyAdmin = require("../middleware/authMiddleware");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET all courses (for homepage)
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find()
      .select('-lessons')     // don't send full lesson list in overview
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET courses with search (for homepage search bar)
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (typeof q !== 'string' || !q.trim() || q.length > 100) {
    return res.json([]);
  }
  const safeQuery = escapeRegex(q.trim());
  try {
    const courses = await Course.find({
      $or: [
        { title: { $regex: safeQuery, $options: 'i' } },
        { category: { $regex: safeQuery, $options: 'i' } },
      ],
    }).select('-lessons').lean();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET single course + all lessons (for course detail / lessons page)
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid Course ID format' });
  }

  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/courses  → Create a new course
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      category,
      level,
      thumbnail,
      description,
      lessons = [],           // array of lesson objects
    } = req.body;

    // Basic validation
    if (!title || !category || !level || !description) {
      return res.status(400).json({ 
        message: 'Missing required fields: title, category, level, description' 
      });
    }

    if (!Array.isArray(lessons)) {
      return res.status(400).json({ message: 'lessons must be an array' });
    }

    // Optional: validate level and category enums
    const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
    if (!validLevels.includes(level)) {
      return res.status(400).json({ 
        message: `Invalid level. Must be one of: ${validLevels.join(', ')}` 
      });
    }

    const validCategories = [
      "Web Development",
      "Frontend",
      "Backend",
      "Mobile Development",
      "Data Science",
      "Machine Learning",
      "UI/UX Design",
      "DevOps",
      "Cybersecurity",
      "Cloud Computing",
      "Other",
    ];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ 
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}` 
      });
    }

    // Validate lessons
    for (let i = 0; i < lessons.length; i++) {
      const lesson = lessons[i];
      if (!lesson.title || !lesson.duration || !lesson.order) {
        return res.status(400).json({ 
          message: `Lesson ${i+1} missing required fields: title, duration, order` 
        });
      }
    }

    // Create new course document
    const newCourse = new Course({
      title,
      category,
      level,
      thumbnail,
      description,
      lessons: lessons.map((lesson, index) => ({
        title: lesson.title,
        duration: lesson.duration,
        order: lesson.order ?? (index + 1),
        videoUrl: lesson.videoUrl,
        description: lesson.description,
      })),
    });

    const savedCourse = await newCourse.save();

    // Return the created course (with lessons included)
    res.status(201).json(savedCourse);
  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ 
      message: 'Server error while creating course', 
      message: "Internal server error" 
    });
  }
});

// PUT update course by ID
router.put('/:id',verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Update fields and call .save() so your pre('save') hook
    // keeps `slug` and `lessonsCount` in sync
    const allowedFields = [
      'title',
      'category',
      'level',
      'thumbnail',
      'description',
      'lessons',
      'published',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    const updatedCourse = await course.save();
    res.status(200).json(updatedCourse);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE course by ID
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const deletedCourse = await Course.findByIdAndDelete(id);
    if (!deletedCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.status(200).json({
      message: 'Course deleted successfully',
      course: deletedCourse,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE a specific lesson from a course
router.delete('/:courseId/lessons/:lessonId', verifyAdmin, async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({ message: 'Invalid course or lesson ID' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const lesson = course.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.deleteOne();
    await course.save(); // Triggers pre('save') hook to update lessonsCount

    res.status(200).json({
      message: 'Lesson deleted successfully',
      course,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;