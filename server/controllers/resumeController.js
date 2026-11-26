import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import Resume from '../models/Resume.js';

const uploadDirectory = path.resolve(
  process.env.RESUME_UPLOAD_DIR || 'uploads/resumes'
);
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, uploadDirectory),
  filename: (request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${request.user._id}-${Date.now()}${extension}`);
  }
});

function fileFilter(_request, file, callback) {
  const allowedExtensions = ['.pdf', '.doc', '.docx'];
  const extension = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(extension)) {
    return callback(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'resume'));
  }
  return callback(null, true);
}

export const uploadResumeFile = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
}).single('resume');

const skillKeywords = [
  'javascript', 'typescript', 'react', 'node.js', 'python', 'java', 'c++', 'sql',
  'mongodb', 'express', 'html', 'css', 'git', 'docker', 'aws', 'figma', 'excel',
  'machine learning', 'data structures', 'project management'
];

async function extractResumeText(file) {
  const buffer = await fs.promises.readFile(file.path);
  const extension = path.extname(file.originalname).toLowerCase();

  if (extension === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const parsed = await parser.getText();
      return parsed.text;
    } finally {
      await parser.destroy();
    }
  }

  const parsed = await mammoth.extractRawText({ buffer });
  return parsed.value;
}

function analyzeResume(text) {
  const normalizedText = text.toLowerCase();
  const detectedSkills = skillKeywords.filter((skill) => normalizedText.includes(skill));
  const sections = ['experience', 'education', 'skills', 'projects'];
  const sectionsFound = sections.filter((section) => normalizedText.includes(section));
  const suggestions = [];

  if (!sectionsFound.includes('experience')) suggestions.push('Add an experience section with measurable outcomes.');
  if (!sectionsFound.includes('projects')) suggestions.push('Add relevant projects that show how you used your skills.');
  if (!sectionsFound.includes('skills')) suggestions.push('Add a clearly labeled skills section for ATS readability.');
  if (!normalizedText.includes('email') && !normalizedText.includes('@')) suggestions.push('Add a professional email address.');
  if (text.trim().length < 500) suggestions.push('Add more detail to demonstrate your experience and impact.');

  const atsScore = Math.min(100, Math.max(0, Math.round(
    sectionsFound.length * 15 + Math.min(detectedSkills.length * 4, 28) + (text.trim().length >= 500 ? 12 : 0) + (suggestions.length === 0 ? 20 : 0)
  )));

  return {
    extractedText: text,
    atsScore,
    detectedSkills,
    missingSkills: [],
    strengths: sectionsFound.map((section) => `Includes a ${section} section.`),
    suggestions,
    analysisStatus: 'completed'
  };
}

export async function uploadResume(request, response, next) {
  try {
    if (!request.file) {
      return response.status(400).json({ message: 'Choose a PDF or DOCX resume to upload' });
    }

    const resume = await Resume.create({
      userId: request.user._id,
      fileName: request.file.originalname,
      filePath: request.file.path,
      analysisStatus: 'pending'
    });

    try {
      const text = await extractResumeText(request.file);
      Object.assign(resume, analyzeResume(text));
    } catch (error) {
      resume.analysisStatus = 'failed';
      resume.suggestions = ['We could not read this file. Try exporting it again as a PDF or DOCX.'];
    }

    await resume.save();

    return response.status(201).json({ resume });
  } catch (error) {
    if (request.file?.path) fs.rmSync(request.file.path, { force: true });
    return next(error);
  }
}

export async function getLatestResume(request, response, next) {
  try {
    const resume = await Resume.findOne({ userId: request.user._id }).sort({ createdAt: -1 });
    if (resume && (!resume.extractedText || !resume.suggestions?.length || resume.analysisStatus === 'pending')) {
      try {
        const text = await extractResumeText({ path: resume.filePath, originalname: resume.fileName });
        Object.assign(resume, analyzeResume(text));
        await resume.save();
      } catch (error) {
        resume.analysisStatus = 'failed';
        resume.suggestions = ['We could not read this file. Try replacing it with a PDF or DOCX resume.'];
        await resume.save();
      }
    }
    return response.json({ resume });
  } catch (error) {
    return next(error);
  }
}
