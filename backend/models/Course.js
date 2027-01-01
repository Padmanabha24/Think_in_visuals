// models/Course.js
const mongoose = require("mongoose");
const crypto = require("crypto");

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      required: true, // e.g. "10 min", "1h 25m", "45 min"
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    sourceCode: {
      type: String,
      default: "",
    },
    // Optional future fields
    videoUrl: String,
    description: mongoose.Schema.Types.Mixed,
    codeLang: {
      type: String,
      enum: [
        "javascript",
        "python",
        "java",
        "c",
        "cpp",
        "html",
        "css",
        "bash",
        "",
      ],
      default: "javascript",
    }, // can also be Lexical JSON if needed per lesson
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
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
      ],
      default: "Web Development",
    },
    level: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    thumbnail: {
      // ← renamed from image → more semantic
      type: String,
      required: false,
    },
    description: {
      // ← rich text from LexicalEditor
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    lessons: [lessonSchema],
    lessonsCount: {
      type: Number,
      default: 0,
    },

    published: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug from title
// models/Course.js

courseSchema.pre("save", function () {
  if (this.isModified("title")) {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const suffix = crypto.randomBytes(3).toString("hex");
    this.slug = `${baseSlug}-${suffix}`;
  }

  if (this.isModified("lessons") || this.isNew) {
    this.lessonsCount = this.lessons ? this.lessons.length : 0;
  }
});

module.exports = mongoose.model("Course", courseSchema);
