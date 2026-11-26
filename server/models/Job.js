import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String, trim: true }],
    experienceLevel: { type: String, enum: ['entry', 'junior', 'mid', 'senior'], default: 'entry' },
    location: { type: String, required: true, trim: true },
    workMode: { type: String, enum: ['onsite', 'hybrid', 'remote'], default: 'onsite' },
    salaryRange: { type: String, trim: true },
    applicationUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);