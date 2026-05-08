import React, { useState, useEffect } from 'react';
import { StyleSheet, Pressable, View as RNView, Animated, Dimensions, ActivityIndicator } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useWordsStore } from '@/hooks/useWordsStore';
import { X, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function QuizScreen() {
  const { words, updateWordStats } = useWordsStore();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizWords, setQuizWords] = useState<any[]>([]);
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'dark'];

  const [quizInitialized, setQuizInitialized] = useState(false);

  useEffect(() => {
    if (words.length > 0 && !quizInitialized) {
      const shuffled = [...words].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 10);
      setQuizWords(selected);
      generateOptions(selected[0]);
      setQuizInitialized(true);
    }
  }, [words, quizInitialized]);

  const generateOptions = (currentWord: any) => {
    if (!currentWord) return;
    
    // Get 3 random decoys from all words
    const decoys = words
      .filter(w => w.id !== currentWord.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
      .map(w => w.translation);
      
    // If we dont have enough words, add some dummy ones
    while (decoys.length < 3) {
      decoys.push(`Decoy ${decoys.length}`);
    }
    
    const allOptions = [...decoys, currentWord.translation].sort(() => 0.5 - Math.random());
    setOptions(allOptions);
  };

  const handleAnswer = (option: string) => {
    if (answered) return;
    
    const isCorrect = option === quizWords[currentWordIndex].translation;
    setSelectedOption(option);
    setAnswered(true);
    
    if (isCorrect) {
      setScore(score + 1);
    }
    
    updateWordStats(quizWords[currentWordIndex].id, isCorrect);
  };

  const nextQuestion = () => {
    if (currentWordIndex < quizWords.length - 1) {
      const nextIndex = currentWordIndex + 1;
      setCurrentWordIndex(nextIndex);
      setAnswered(false);
      setSelectedOption(null);
      generateOptions(quizWords[nextIndex]);
    } else {
      setQuizFinished(true);
    }
  };

  if (words.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
        <RNView style={{ alignItems: 'center' }}>
          <AlertCircle size={64} color={theme.notification} />
          <Text style={[styles.resultTitle, { marginTop: 20 }]}>Empty Dictionary</Text>
          <Text style={[styles.resultDetails, { marginTop: 10 }]}>Add some words first to start a quiz!</Text>
          <Pressable 
            style={[styles.finishBtn, { backgroundColor: theme.primary, marginTop: 20 }]}
            onPress={() => router.back()}
          >
            <Text style={styles.finishBtnText}>Go Back</Text>
          </Pressable>
        </RNView>
      </View>
    );
  }

  if (quizWords.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (quizFinished) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <RNView style={styles.resultContainer}>
          <Text style={styles.resultEmoji}>{score > 7 ? '🌟' : '📚'}</Text>
          <Text style={styles.resultTitle}>Quiz Completed!</Text>
          <Text style={styles.resultScore}>{score} / {quizWords.length}</Text>
          <Text style={styles.resultDetails}>You've improved your vocabulary stats!</Text>
          
          <Pressable 
            style={[styles.finishBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.finishBtnText}>Back to Dashboard</Text>
          </Pressable>
        </RNView>
      </View>
    );
  }

  const currentWord = quizWords[currentWordIndex];
  const progress = (currentWordIndex / quizWords.length) * 100;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <RNView style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <X color={theme.text} size={28} />
        </Pressable>
        <RNView style={styles.progressContainer}>
          <RNView style={[styles.progressBar, { width: `${progress}%`, backgroundColor: theme.primary }]} />
        </RNView>
        <Text style={styles.scoreText}>{score}</Text>
      </RNView>

      <RNView style={styles.quizArea}>
        <Text style={styles.questionLabel}>What is the translation of:</Text>
        <Text style={styles.wordText}>{currentWord.word}</Text>
      </RNView>

      <RNView style={styles.optionsArea}>
        {options.map((option, index) => {
          const isCorrect = option === currentWord.translation;
          const isSelected = selectedOption === option;
          
          let bgColor = theme.card;
          let borderColor = theme.border;
          
          if (answered) {
            if (isCorrect) {
              bgColor = theme.success + '20';
              borderColor = theme.success;
            } else if (isSelected) {
              bgColor = theme.notification + '20';
              borderColor = theme.notification;
            }
          }

          return (
            <Pressable
              key={index}
              style={[styles.optionBtn, { backgroundColor: bgColor, borderColor: borderColor }]}
              onPress={() => handleAnswer(option)}
              disabled={answered}
            >
              <Text style={[styles.optionText, answered && isCorrect && { color: theme.success, fontWeight: 'bold' }]}>
                {option}
              </Text>
              {answered && isCorrect && <CheckCircle2 size={20} color={theme.success} />}
              {answered && isSelected && !isCorrect && <AlertCircle size={20} color={theme.notification} />}
            </Pressable>
          );
        })}
      </RNView>

      {answered && (
        <RNView style={styles.footer}>
          <Pressable style={[styles.nextBtn, { backgroundColor: theme.primary }]} onPress={nextQuestion}>
            <Text style={styles.nextBtnText}>
              {currentWordIndex === quizWords.length - 1 ? 'Finish' : 'Next Word'}
            </Text>
            <ArrowRight color="#fff" size={20} />
          </Pressable>
        </RNView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  progressContainer: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(150,150,150,0.1)',
    borderRadius: 4,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  quizArea: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  questionLabel: {
    fontSize: 16,
    opacity: 0.6,
    marginBottom: 10,
  },
  wordText: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  optionsArea: {
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 22,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 15,
  },
  optionText: {
    fontSize: 18,
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    left: 20,
    right: 20,
    backgroundColor: 'transparent',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 20,
    gap: 10,
  },
  nextBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  resultEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  resultScore: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#5E5CE6',
    marginVertical: 10,
  },
  resultDetails: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 40,
  },
  finishBtn: {
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 30,
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
