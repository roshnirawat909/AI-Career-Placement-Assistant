import mongoose from 'mongoose';

const roadmapTopicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    resources: [{ type: String, trim: true }]
  },
  { _id: true }
);

const roadmapWeekSchema = new mongoose.Schema(
  {
    weekNumber: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    topics: [roadmapTopicSchema]
  },
  { _id: true }
);

const learningRoadmapSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true, trim: true },
    durationInWeeks: { type: Number, required: true, min: 1 },
    weeks: [roadmapWeekSchema],
    overallProgress: { type: Number, default: 0, min: 0, max: 100 }
  },
  { timestamps: true }
);

export default mongoose.model('LearningRoadmap', learningRoadmapSchema);