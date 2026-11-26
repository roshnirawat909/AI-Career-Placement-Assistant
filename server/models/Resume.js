import mongoose from 'mongoose';

const recommendedRoleSchema = new mongoose.Schema(
  {
    role: String,
    matchPercentage: { type: Number, min: 0, max: 100 },
    reason: String
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    extractedText: { type: String, default: '' },
    atsScore: { type: Number, min: 0, max: 100 },
    detectedSkills: [{ type: String, trim: true }],
    missingSkills: [{ type: String, trim: true }],
    strengths: [{ type: String, trim: true }],
    suggestions: [{ type: String, trim: true }],
    recommendedRoles: [recommendedRoleSchema],
    improvedBulletPoints: [{ type: String, trim: true }],
    analysisStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' }
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);