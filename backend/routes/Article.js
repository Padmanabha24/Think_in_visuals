const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const mongoose = require('mongoose');
const verifyAdmin = require("../middleware/authMiddleware");

// GET all articles (include slug & createdAt)
router.get('/article', async (req, res) => {
  try {
    const articles = await Article.find()
      .select('title lable codeLang slug createdAt')
      .sort({ createdAt: -1 });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single article by slug (with _id fallback for older docs)
router.get('/article/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(slug)
      ? { $or: [{ slug }, { _id: slug }] }
      : { slug };

    const article = await Article.findOne(query);
    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }
    res.status(200).json(article);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST new article
router.post('/article', verifyAdmin, async (req, res) => {
  try {
    const { title, body, lable, codeLang, sourceCode } = req.body;
    const newArticle = new Article({
      title,
      body,
      lable,
      codeLang,
      sourceCode,
    });

    const saveArticle = await newArticle.save();
    res.status(200).json(saveArticle);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

/// PUT update article by ID
router.put('/article/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, body, lable, codeLang, sourceCode } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid article ID' });
    }

    const updatedArticle = await Article.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedArticle) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.status(200).json(updatedArticle);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE article by ID
router.delete('/article/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid article ID' });
    }

    const deletedArticle = await Article.findByIdAndDelete(id);

    if (!deletedArticle) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.status(200).json({ message: 'Article deleted successfully', article: deletedArticle });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;