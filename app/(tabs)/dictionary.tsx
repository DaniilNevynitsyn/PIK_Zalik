import React, { useState } from 'react';
import { StyleSheet, Pressable, FlatList, TextInput, View as RNView, Modal, ActivityIndicator } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useWordsStore } from '@/hooks/useWordsStore';
import { Search, Plus, Trash2, X, ArrowDownAz, Clock, Languages } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function DictionaryScreen() {
  const { words, addWord, deleteWord, updateWord, userLevel } = useWordsStore();
  const [search, setSearch] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'time' | 'alphabet'>('time');
  const [isTranslating, setIsTranslating] = useState(false);
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'dark'];

  const getFilteredData = () => {
    const filtered = words
      .filter(w => 
        w.word.toLowerCase().includes(search.toLowerCase()) || 
        w.translation.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'alphabet') {
          return a.word.localeCompare(b.word);
        }
        const timeA = a.lastTested || parseInt(a.id);
        const timeB = b.lastTested || parseInt(b.id);
        return timeB - timeA;
      });

    if (sortBy === 'alphabet' && !search) {
      const withHeaders: any[] = [];
      let lastLetter = '';
      filtered.forEach(item => {
        const firstLetter = item.word.charAt(0).toUpperCase();
        if (firstLetter !== lastLetter) {
          withHeaders.push({ type: 'header', id: `header-${firstLetter}`, letter: firstLetter });
          lastLetter = firstLetter;
        }
        withHeaders.push({ ...item, type: 'item' });
      });
      return withHeaders;
    }
    
    return filtered.map(item => ({ ...item, type: 'item' }));
  };

  const finalData = getFilteredData();

  const translateWord = async () => {
    if (!newWord.trim()) return;
    setIsTranslating(true);
    try {
      const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(newWord)}&langpair=en|uk`);
      const data = await response.json();
      if (data.responseData?.translatedText) {
        setNewTranslation(data.responseData.translatedText);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSaveWord = () => {
    if (newWord && newTranslation) {
      if (editingId) {
        updateWord(editingId, newWord, newTranslation);
      } else {
        addWord(newWord, newTranslation, userLevel || 'A1');
      }
      closeModal();
    }
  };

  const openEditModal = (item: any) => {
    setEditingId(item.id);
    setNewWord(item.word);
    setNewTranslation(item.translation);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setNewWord('');
    setNewTranslation('');
    setEditingId(null);
    setIsModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <RNView style={styles.header}>
        <RNView style={[styles.searchContainer, { backgroundColor: theme.card, flex: 1 }]}>
          <Search size={20} color={theme.text} opacity={0.5} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search..."
            placeholderTextColor={theme.tabIconDefault}
            value={search}
            onChangeText={setSearch}
          />
        </RNView>
        <RNView style={styles.sortControls}>
          <Pressable 
            style={[styles.sortBtn, sortBy === 'time' && { backgroundColor: theme.primary + '30' }]} 
            onPress={() => setSortBy('time')}
          >
            <Clock size={20} color={sortBy === 'time' ? theme.primary : theme.text} />
          </Pressable>
          <Pressable 
            style={[styles.sortBtn, sortBy === 'alphabet' && { backgroundColor: theme.primary + '30' }]} 
            onPress={() => setSortBy('alphabet')}
          >
            <ArrowDownAz size={24} color={sortBy === 'alphabet' ? theme.primary : theme.text} />
          </Pressable>
        </RNView>
      </RNView>

      <FlatList
        data={finalData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <RNView style={styles.sectionHeader}>
                <Text style={[styles.sectionHeaderText, { color: theme.primary }]}>{item.letter}</Text>
                <RNView style={[styles.sectionLine, { backgroundColor: theme.primary + '30' }]} />
              </RNView>
            );
          }
          return (
            <Pressable 
              style={[styles.wordCard, { backgroundColor: theme.card }]}
              onPress={() => openEditModal(item)}
            >
              <RNView style={{ flex: 1, backgroundColor: 'transparent' }}>
                <Text style={styles.wordText}>{item.word}</Text>
                <Text style={styles.translationText}>{item.translation}</Text>
              </RNView>
              <RNView style={styles.cardRight}>
                <RNView style={[styles.levelBadge, { backgroundColor: item.isCustom ? theme.notification + '15' : theme.background }]}>
                  <Text style={[styles.levelBadgeText, item.isCustom && { color: theme.notification, fontSize: 10 }]}>
                    {item.isCustom ? 'CUSTOM' : item.level}
                  </Text>
                </RNView>
                <Pressable onPress={() => deleteWord(item.id)} style={styles.deleteBtn}>
                  <Trash2 size={18} color={theme.notification} />
                </Pressable>
              </RNView>
            </Pressable>
          );
        }}
      />

      <Pressable 
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => setIsModalVisible(true)}
      >
        <Plus color="#fff" size={30} />
      </Pressable>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
      >
        <RNView style={styles.modalOverlay}>
          <RNView style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <RNView style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? 'Edit Word' : 'Add New Word'}</Text>
              <Pressable onPress={closeModal}>
                <X size={24} color={theme.text} />
              </Pressable>
            </RNView>

            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              placeholder="Word"
              placeholderTextColor={theme.tabIconDefault}
              value={newWord}
              onChangeText={setNewWord}
            />
            
            <RNView style={styles.translationWrapper}>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, flex: 1, marginBottom: 0 }]}
                placeholder="Translation"
                placeholderTextColor={theme.tabIconDefault}
                value={newTranslation}
                onChangeText={setNewTranslation}
              />
              <Pressable 
                style={[styles.translateBtn, { backgroundColor: theme.primary + '20' }]} 
                onPress={translateWord}
                disabled={isTranslating}
              >
                {isTranslating ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Languages size={20} color={theme.primary} />
                )}
              </Pressable>
            </RNView>

            <Pressable 
              style={[styles.saveButton, { backgroundColor: theme.primary, marginTop: 20 }]}
              onPress={handleSaveWord}
            >
              <Text style={styles.saveButtonText}>{editingId ? 'Update' : 'Save'}</Text>
            </Pressable>
          </RNView>
        </RNView>
      </Modal>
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
    paddingRight: 15,
    backgroundColor: 'transparent',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 15,
    paddingHorizontal: 15,
    borderRadius: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  sortControls: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'transparent',
  },
  sortBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 5,
    backgroundColor: 'transparent',
  },
  sectionHeaderText: {
    fontSize: 22,
    fontWeight: 'bold',
    width: 30,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    marginLeft: 10,
    borderRadius: 1,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 100,
  },
  wordCard: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  wordText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  translationText: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 2,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 15,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteBtn: {
    padding: 5,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  input: {
    height: 55,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  translationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'transparent',
  },
  translateBtn: {
    height: 55,
    paddingHorizontal: 15,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    height: 55,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
