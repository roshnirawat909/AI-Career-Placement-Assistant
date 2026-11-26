import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: '' },
    score: { type: Number, min: 0, max: 100 },
    feedback: { type: String, default: '' }
  },
  { _id: true }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mode: { type: String, enum: ['hr', 'technical', 'project', 'dsa', 'full'], required: true },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    questions: [interviewQuestionSchema],
    technicalScore: { type: Number, min: 0, max: 100 },
    communicationScore: { type: Number, min: 0, max: 100 },
    overallScore: { type: Number, min: 0, max: 100 },
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    startedAt: { type: Date, default: Date.now },
    completedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Interview', interviewSchema);