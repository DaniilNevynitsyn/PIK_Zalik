import { useState } from 'react';
import { Level } from '../constants/WordPacks';

interface Question {
  id: number;
  word: string;
  options: string[];
  correctAnswer: string;
  level: Level;
}

const PLACEMENT_QUESTIONS: Question[] = [
  { id: 1, word: 'Book', options: ['Книга', 'Ручка', 'Стіл', 'Вікно'], correctAnswer: 'Книга', level: 'A1' },
  { id: 2, word: 'Kitchen', options: ['Кухня', 'Ванна', 'Сад', 'Гараж'], correctAnswer: 'Кухня', level: 'A2' },
  { id: 3, word: 'Experience', options: ['Досвід', 'Надія', 'Страх', 'Радість'], correctAnswer: 'Досвід', level: 'B1' },
  { id: 4, word: 'Analyze', options: ['Аналізувати', 'Будувати', 'Мріяти', 'Співати'], correctAnswer: 'Аналізувати', level: 'B2' },
  { id: 5, word: 'Ubiquitous', options: ['Всюдисущий', 'Рідкісний', 'Новий', 'Сумний'], correctAnswer: 'Всюдисущий', level: 'C1' },
  { id: 6, word: 'Ethereal', options: ['Ефірний', 'Важкий', 'Гучний', 'Яскравий'], correctAnswer: 'Ефірний', level: 'C2' },
];

export const usePlacementTest = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const answerQuestion = (answer: string) => {
    if (answer === PLACEMENT_QUESTIONS[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
    }

    if (currentQuestionIndex < PLACEMENT_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setIsFinished(true);
    }
  };

  const getRecommendedLevel = (): Level => {
    if (score <= 1) return 'A1';
    if (score === 2) return 'A2';
    if (score === 3) return 'B1';
    if (score === 4) return 'B2';
    if (score === 5) return 'C1';
    return 'C2';
  };

  return {
    currentQuestion: PLACEMENT_QUESTIONS[currentQuestionIndex],
    isFinished,
    score,
    totalQuestions: PLACEMENT_QUESTIONS.length,
    answerQuestion,
    getRecommendedLevel,
    reset: () => {
      setCurrentQuestionIndex(0);
      setScore(0);
      setIsFinished(false);
    }
  };
};
