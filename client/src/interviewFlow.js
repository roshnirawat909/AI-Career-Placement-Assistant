export const interviewQuestions = [
  'Tell me about a project where you solved a difficult problem.',
  'Describe a time you worked with a team to deliver a project under pressure.',
  'How do you explain a technical concept to a non-technical audience?'
];

export function isQuestionComplete(answer) {
  return typeof answer === 'string' && answer.trim().length >= 20;
}

export function getNextQuestionIndex(currentIndex, totalQuestions) {
  if (!Number.isInteger(currentIndex) || !Number.isInteger(totalQuestions) || totalQuestions <= 0) {
    return 0;
  }

  return currentIndex + 1 < totalQuestions ? currentIndex + 1 : currentIndex;
}
