const mongoose = require('mongoose');

const watchedRangeSchema = new mongoose.Schema(
  {
    start: { type: Number, required: true, min: 0 },
    end: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const lessonProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      required: [true, 'Lesson reference is required'],
      index: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    watchTimeSeconds: {
      type: Number,
      default: 0,
    },
    lastPositionSeconds: {
      type: Number,
      default: 0,
    },
    maxWatchedPosition: {
      type: Number,
      default: 0,
    },
    watchedRanges: {
      type: [watchedRangeSchema],
      default: [],
    },
    lastHeartbeatAt: {
      type: Date,
      default: null,
    },
    lastHeartbeatPosition: {
      type: Number,
      default: null,
    },
    activeWatchNonce: {
      type: String,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Guarantee single progress record per student per lesson
lessonProgressSchema.index({ studentId: 1, lessonId: 1 }, { unique: true });
lessonProgressSchema.index({ studentId: 1, courseId: 1, isCompleted: 1 });

const LessonProgress = mongoose.model('LessonProgress', lessonProgressSchema);

module.exports = LessonProgress;
