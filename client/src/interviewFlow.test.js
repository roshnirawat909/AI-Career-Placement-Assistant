import test from 'node:test';
import assert from 'node:assert/strict';
import { isQuestionComplete, getNextQuestionIndex, interviewQuestions } from './interviewFlow.js';

test('interview questions are loaded in sequence', () => {
  assert.ok(interviewQuestions.length >= 2);
  assert.equal(interviewQuestions[0].length > 0, true);
});

test('short answers stay incomplete', () => {
  assert.equal(isQuestionComplete('short'), false);
  assert.equal(isQuestionComplete('This answer is long enough to submit.'), true);
});

test('next question advances until the final item', () => {
  assert.equal(getNextQuestionIndex(0, 3), 1);
  assert.equal(getNextQuestionIndex(2, 3), 2);
});
