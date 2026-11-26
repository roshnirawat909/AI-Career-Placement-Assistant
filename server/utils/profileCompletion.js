const completionFields = [
  'college',
  'degree',
  'branch',
  'graduationYear',
  'skills',
  'interests',
  'experience',
  'projects',
  'preferredJobRole',
  'preferredLocation'
];

function hasValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return value !== undefined && value !== null && String(value).trim() !== '';
}

export function calculateProfileCompletion(profile) {
  const completedFields = completionFields.filter((field) => hasValue(profile[field])).length;
  return Math.round((completedFields / completionFields.length) * 100);
}

export const editableProfileFields = completionFields;