import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Word, Level, INITIAL_WORDS } from '../constants/WordPacks';

const STORAGE_KEY = '@lingolift_words';
const LEVEL_KEY = '@lingolift_user_level';

export const useWordsStore = () => {
  const [words, setWords] = useState<Word[]>([]);
  const [userLevel, setUserLevel] = useState<Level | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedWords = await AsyncStorage.getItem(STORAGE_KEY);
      const storedLevel = await AsyncStorage.getItem(LEVEL_KEY);
      
      if (storedWords) {
        setWords(JSON.parse(storedWords));
      } else {
        setWords(INITIAL_WORDS);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_WORDS));
      }
      
      if (storedLevel) {
        setUserLevel(storedLevel as Level);
      }
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  const saveWords = async (newWords: Word[]) => {
    setWords(newWords);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newWords));
  };

  const addWord = async (word: string, translation: string, level: Level = 'A1') => {
    const newWord: Word = {
      id: Date.now().toString(),
      word,
      translation,
      level,
      correctAnswers: 0,
      totalAttempts: 0,
      isCustom: true,
      lastTested: Date.now(), // Use as initial creation time
    };
    
    const updatedWords = [newWord, ...words];
    await saveWords(updatedWords);
  };

  const updateWordStats = async (id: string, isCorrect: boolean) => {
    const updatedWords = words.map(w => {
      if (w.id === id) {
        return {
          ...w,
          totalAttempts: w.totalAttempts + 1,
          correctAnswers: w.correctAnswers + (isCorrect ? 1 : 0),
          lastTested: Date.now(),
        };
      }
      return w;
    });
    await saveWords(updatedWords);
  };

  const setLevel = async (level: Level) => {
    setUserLevel(level);
    await AsyncStorage.setItem(LEVEL_KEY, level);
  };

  const resetLevel = async () => {
    setUserLevel(null);
    await AsyncStorage.removeItem(LEVEL_KEY);
  };

  const deleteWord = async (id: string) => {
    const newWords = words.filter(w => w.id !== id);
    await saveWords(newWords);
  };

  const updateWord = async (id: string, word: string, translation: string) => {
    const newWords = words.map(w => 
      w.id === id ? { ...w, word, translation, lastTested: Date.now() } : w
    );
    await saveWords(newWords);
  };

  const getStats = () => {
    const total = words.length;
    const learned = words.filter(w => w.totalAttempts >= 3 && w.correctAnswers / w.totalAttempts >= 0.8).length;
    const learning = words.filter(w => w.totalAttempts > 0 && (w.totalAttempts < 3 || w.correctAnswers / w.totalAttempts < 0.8)).length;
    const newWords = total - learned - learning;

    const accuracy = words.reduce((acc, w) => acc + (w.totalAttempts > 0 ? w.correctAnswers / w.totalAttempts : 0), 0) / (words.filter(w => w.totalAttempts > 0).length || 1);
    
    // CEFR distribution
    const cefrDist = {
      'A1': words.filter(w => w.level === 'A1').length,
      'A2': words.filter(w => w.level === 'A2').length,
      'B1': words.filter(w => w.level === 'B1').length,
      'B2': words.filter(w => w.level === 'B2').length,
      'C1': words.filter(w => w.level === 'C1').length,
      'C2': words.filter(w => w.level === 'C2').length,
    };

    // Weakest words
    const weakest = [...words]
      .filter(w => w.totalAttempts > 0)
      .sort((a, b) => (a.correctAnswers / a.totalAttempts) - (b.correctAnswers / b.totalAttempts))
      .slice(0, 5);
    
    return {
      total,
      learned,
      learning,
      newWords,
      accuracy: Math.round(accuracy * 100),
      cefrDist,
      weakest
    };
  };

  return {
    words,
    userLevel,
    loading,
    addWord,
    updateWord,
    updateWordStats,
    setLevel,
    resetLevel,
    deleteWord,
    getStats,
  };
};
