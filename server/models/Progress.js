import mongoose from 'mongoose';

const skillProgressSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true, trim: true },
    progress: { type: Number, default: 0, min: 0, max: 100 }
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    resumeScore: { type: Number, default: 0, min: 0, max: 100 },
    completedRoadmapTopics: { type: Number, default: 0, min: 0 },
    interviewAttempts: { type: Number, default: 0, min: 0 },
    averageInterviewScore: { type: Number, default: 0, min: 0, max: 100 },
    dsaSolved: { type: Number, default: 0, min: 0 },
    dsaByTopic: { type: Map, of: Number, default: {} },
    skillProgress: [skillProgressSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Progress', progressSchema);