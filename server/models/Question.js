import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['dsa', 'technical'], required: true },
    topic: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    examples: [{ input: String, output: String, explanation: String }],
    hints: [String],
    explanation: String,
    expectedComplexity: { time: String, space: String },
    generatedBy: { type: String, enum: ['ai', 'admin', 'system'], default: 'ai' }
  },
  { timestamps: true }
);

export default mongoose.model('Question', questionSchema);