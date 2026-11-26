import mongoose from 'mongoose';

const careerRoleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true, trim: true },
    requiredSkills: [{ type: String, trim: true }],
    preferredSkills: [{ type: String, trim: true }],
    responsibilities: [{ type: String, trim: true }],
    learningTopics: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

export default mongoose.model('CareerRole', careerRoleSchema);