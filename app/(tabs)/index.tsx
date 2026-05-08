import React, { useState } from 'react';
import { StyleSheet, Pressable, ScrollView, View as RNView, Modal } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useWordsStore } from '@/hooks/useWordsStore';
import { usePlacementTest } from '@/hooks/usePlacementTest';
import { Trophy, BookOpen, Target, Play, Brain, Award, Zap, AlertCircle, X } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

export default function DashboardScreen() {
  const { userLevel, setLevel, resetLevel, getStats, words } = useWordsStore();
  const { currentQuestion, isFinished, answerQuestion, getRecommendedLevel, reset } = usePlacementTest();
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'dark'];
  const stats = getStats();

  const handleConfirmReset = () => {
    resetLevel();
    reset();
    setIsConfirmModalVisible(false);
  };

  const renderPlacementTest = () => {
    if (!isFinished) {
      return (
        <View style={[styles.quizCard, { backgroundColor: theme.card }]}>
          <RNView style={styles.quizHeader}>
            <Trophy color={theme.primary} size={24} />
            <Text style={styles.quizHeaderText}>Placement Test</Text>
          </RNView>
          <Text style={styles.questionText}>Translate this word:</Text>
          <Text style={styles.wordToTranslate}>{currentQuestion.word}</Text>
          
          <RNView style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.optionButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  pressed && { opacity: 0.7 }
                ]}
                onPress={() => answerQuestion(option)}
              >
                <Text style={styles.optionText}>{option}</Text>
              </Pressable>
            ))}
          </RNView>
        </View>
      );
    } else {
      return (
        <View style={[styles.resultCard, { backgroundColor: theme.card }]}>
          <Text style={styles.resultEmoji}>🎉</Text>
          <Text style={styles.resultTitle}>Test Finished!</Text>
          <Text style={styles.recommendedLevelText}>Recommended Level:</Text>
          <Text style={[styles.levelBadge, { backgroundColor: theme.primary }]}>
            {getRecommendedLevel()}
          </Text>
          <Pressable
            style={[styles.startButton, { backgroundColor: theme.primary }]}
            onPress={() => setLevel(getRecommendedLevel())}
          >
            <Text style={styles.startButtonText}>Apply Level</Text>
          </Pressable>
        </View>
      );
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>Hello, Explorer!</Text>
        {userLevel ? (
          <RNView style={styles.levelInfoRow}>
            <Text style={styles.welcomeSubtitle}>Current level: <Text style={{ color: theme.primary, fontWeight: 'bold' }}>{userLevel}</Text></Text>
            <Pressable 
              style={styles.retakeButton} 
              onPress={() => setIsConfirmModalVisible(true)}
            >
              <Text style={[styles.retakeText, { color: theme.primary }]}>Retake Level Test</Text>
            </Pressable>
          </RNView>
        ) : (
          <Text style={styles.welcomeSubtitle}>Start by taking the placement test below!</Text>
        )}
      </View>

      {!userLevel ? (
        renderPlacementTest()
      ) : (
        <>
          <RNView style={styles.statsGrid}>
            <RNView style={[styles.statCard, { backgroundColor: theme.card }]}>
              <BookOpen color={theme.primary} size={24} />
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Words</Text>
            </RNView>
            <RNView style={[styles.statCard, { backgroundColor: theme.card }]}>
              <Target color={theme.success} size={24} />
              <Text style={styles.statValue}>{stats.accuracy}%</Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </RNView>
          </RNView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mastery Status</Text>
          </View>
          <RNView style={styles.masteryContainer}>
            <RNView style={[styles.masteryItem, { backgroundColor: theme.card }]}>
              <Zap color={theme.notification} size={20} />
              <Text style={styles.masteryValue}>{stats.newWords}</Text>
              <Text style={styles.masteryLabel}>New</Text>
            </RNView>
            <RNView style={[styles.masteryItem, { backgroundColor: theme.card }]}>
              <Brain color={theme.primary} size={20} />
              <Text style={styles.masteryValue}>{stats.learning}</Text>
              <Text style={styles.masteryLabel}>Learning</Text>
            </RNView>
            <RNView style={[styles.masteryItem, { backgroundColor: theme.card }]}>
              <Award color={theme.success} size={20} />
              <Text style={styles.masteryValue}>{stats.learned}</Text>
              <Text style={styles.masteryLabel}>Mastered</Text>
            </RNView>
          </RNView>

          <Pressable 
            style={styles.practiceCardWrapper}
            onPress={() => router.push('/quiz')}
          >
            <LinearGradient
              colors={[theme.primary, theme.notification]}
              style={styles.practiceCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={{ backgroundColor: 'transparent' }}>
                <Text style={styles.practiceTitle}>Daily Practice</Text>
                <Text style={styles.practiceSubtitle}>Test your knowledge now</Text>
              </View>
              <RNView style={styles.playButton}>
                <Play color="#fff" size={24} fill="#fff" />
              </RNView>
            </LinearGradient>
          </Pressable>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Level Breakdown</Text>
          </View>
          <RNView style={[styles.cefrContainer, { backgroundColor: theme.card }]}>
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => (
              <RNView key={level} style={styles.cefrItem}>
                <Text style={styles.cefrLabel}>{level}</Text>
                <RNView style={styles.barBackground}>
                  <RNView 
                    style={[
                      styles.barFill, 
                      { 
                        backgroundColor: theme.primary,
                        width: `${Math.min(100, (stats.cefrDist[level as any] / (stats.total || 1)) * 300)}%` 
                      }
                    ]} 
                  />
                </RNView>
                <Text style={styles.cefrCount}>{stats.cefrDist[level as any]}</Text>
              </RNView>
            ))}
          </RNView>
        </>
      )}

      {userLevel && stats.weakest.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Need Attention</Text>
            <AlertCircle color={theme.notification} size={18} />
          </View>
          {stats.weakest.map(word => (
            <RNView key={word.id} style={[styles.wordRow, { backgroundColor: theme.card }]}>
              <RNView style={{ flex: 1, backgroundColor: 'transparent' }}>
                <Text style={styles.wordText}>{word.word}</Text>
                <Text style={styles.translationText}>{word.translation}</Text>
              </RNView>
              <RNView style={styles.accuracyTag}>
                <Text style={[styles.accuracyText, { color: theme.notification }]}>
                  {Math.round((word.correctAnswers / (word.totalAttempts || 1)) * 100)}%
                </Text>
              </RNView>
            </RNView>
          ))}
        </>
      )}

      <Modal
        visible={isConfirmModalVisible}
        transparent={true}
        animationType="fade"
      >
        <RNView style={styles.modalOverlay}>
          <RNView style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <RNView style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Level?</Text>
              <Pressable onPress={() => setIsConfirmModalVisible(false)}>
                <X size={24} color={theme.text} />
              </Pressable>
            </RNView>
            <Text style={styles.modalText}>
              Are you sure you want to reset your level? This will start the placement test again.
            </Text>
            <RNView style={styles.modalButtons}>
              <Pressable 
                style={[styles.modalButton, { backgroundColor: theme.background }]}
                onPress={() => setIsConfirmModalVisible(false)}
              >
                <Text style={[styles.modalButtonText, { color: theme.text }]}>Cancel</Text>
              </Pressable>
              <Pressable 
                style={[styles.modalButton, { backgroundColor: theme.notification }]}
                onPress={handleConfirmReset}
              >
                <Text style={[styles.modalButtonText, { color: '#fff' }]}>Yes, Reset</Text>
              </Pressable>
            </RNView>
          </RNView>
        </RNView>
      </Modal>

      <RNView style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  welcomeSection: {
    padding: 25,
    backgroundColor: 'transparent',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  welcomeSubtitle: {
    fontSize: 16,
    opacity: 0.6,
  },
  levelInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'transparent',
  },
  retakeButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: 'transparent',
  },
  retakeText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  quizCard: {
    margin: 20,
    padding: 20,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  quizHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  questionText: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
  wordToTranslate: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  optionButton: {
    width: '48%',
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  resultCard: {
    margin: 20,
    padding: 30,
    borderRadius: 25,
    alignItems: 'center',
  },
  resultEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  recommendedLevelText: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 20,
  },
  levelBadge: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    paddingHorizontal: 25,
    paddingVertical: 8,
    borderRadius: 15,
    marginTop: 10,
    overflow: 'hidden',
  },
  startButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    marginTop: 30,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.5,
  },
  masteryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  masteryItem: {
    width: '31%',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  masteryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  masteryLabel: {
    fontSize: 12,
    opacity: 0.5,
  },
  cefrContainer: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },
  cefrItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  cefrLabel: {
    width: 30,
    fontSize: 14,
    fontWeight: 'bold',
    opacity: 0.7,
  },
  barBackground: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 4,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  cefrCount: {
    width: 25,
    fontSize: 12,
    textAlign: 'right',
    opacity: 0.5,
  },
  practiceCardWrapper: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 25,
    overflow: 'hidden',
  },
  practiceCard: {
    padding: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  practiceTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  practiceSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginTop: 5,
  },
  playButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    marginBottom: 15,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  wordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },
  wordText: {
    fontSize: 18,
    fontWeight: '600',
  },
  translationText: {
    fontSize: 14,
    opacity: 0.6,
  },
  accuracyTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(255,0,0,0.05)',
  },
  accuracyText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    borderRadius: 25,
    padding: 25,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: 'transparent',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalText: {
    fontSize: 16,
    opacity: 0.7,
    lineHeight: 22,
    marginBottom: 25,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  modalButton: {
    flex: 0.48,
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
