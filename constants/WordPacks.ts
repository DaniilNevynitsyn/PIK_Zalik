export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface Word {
  id: string;
  word: string;
  translation: string;
  level: Level;
  correctAnswers: number;
  totalAttempts: number;
  lastTested?: number;
  isCustom: boolean;
}

export const INITIAL_WORDS: Word[] = [
  // A1 - Basic
  { id: 'a1_1', word: 'Hello', translation: 'Привіт', level: 'A1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a1_2', word: 'Apple', translation: 'Яблуко', level: 'A1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a1_3', word: 'Water', translation: 'Вода', level: 'A1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a1_4', word: 'Book', translation: 'Книга', level: 'A1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a1_5', word: 'School', translation: 'Школа', level: 'A1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  
  // A2 - Pre-intermediate
  { id: 'a2_1', word: 'Travel', translation: 'Подорожувати', level: 'A2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a2_2', word: 'Kitchen', translation: 'Кухня', level: 'A2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'a2_3', word: 'Health', translation: 'Здоров\'я', level: 'A2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  
  // B1 - Intermediate
  { id: 'b1_1', word: 'Experience', translation: 'Досвід', level: 'B1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'b1_2', word: 'Challenge', translation: 'Виклик', level: 'B1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  
  // B2 - Upper-intermediate
  { id: 'b2_1', word: 'Analyze', translation: 'Аналізувати', level: 'B2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'b2_2', word: 'Significant', translation: 'Значний', level: 'B2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  
  // C1 - Advanced
  { id: 'c1_1', word: 'Ubiquitous', translation: 'Всюдисущий', level: 'C1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'c1_2', word: 'Pragmatic', translation: 'Прагматичний', level: 'C1', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  
  // C2 - Mastery
  { id: 'c2_1', word: 'Ethereal', translation: 'Ефірний', level: 'C2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
  { id: 'c2_2', word: 'Quintessential', translation: 'Найбільш типовий', level: 'C2', correctAnswers: 0, totalAttempts: 0, isCustom: false },
];
