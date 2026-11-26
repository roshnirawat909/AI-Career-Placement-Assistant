import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, trim: true },
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    startDate: Date,
    endDate: Date
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    description: { type: String, trim: true },
    technologies: [{ type: String, trim: true }],
    projectUrl: { type: String, trim: true }
  },
  { _id: true }
);

const profileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    college: { type: String, trim: true },
    degree: { type: String, trim: true },
    branch: { type: String, trim: true },
    graduationYear: { type: Number, min: 2000, max: 2100 },
    skills: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    experience: [experienceSchema],
    projects: [projectSchema],
    preferredJobRole: { type: String, trim: true },
    preferredLocation: { type: String, trim: true },
    profileCompletion: { type: Number, default: 0, min: 0, max: 100 }
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);