import { useState, useCallback, useRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Modal, Animated } from 'react-native';
import { FlatList } from 'react-native';
import { ArrowLeft, Check, Search } from 'lucide-react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '@/constants/theme';
import { LANGUAGES, type LanguageInfo, type LanguageCode } from '@/constants/translations';
import { useTranslation } from '@/services/i18n';

interface LanguagePickerProps {
  visible: boolean;
  onClose: () => void;
}

interface LanguageRowProps {
  item: LanguageInfo;
  isSelected: boolean;
  onSelect: (code: LanguageCode) => void;
}

function LanguageRow({ item, isSelected, onSelect }: LanguageRowProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={[styles.languageRow, isSelected && styles.languageRowSelected]}
        onPress={() => onSelect(item.code)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        testID={`language-${item.code}`}
      >
        <Text style={styles.flag}>{item.flag}</Text>
        <View style={styles.languageInfo}>
          <Text style={styles.nativeName}>{item.nativeName}</Text>
          <Text style={styles.englishName}>{item.englishName}</Text>
        </View>
        {isSelected && (
          <View style={styles.checkContainer}>
            <Check size={20} color={COLORS.red} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function LanguagePicker({ visible, onClose }: LanguagePickerProps) {
  const { t, language, changeLanguage } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(false);
  const toastAnim = useRef(new Animated.Value(0)).current;

  const filteredLanguages = searchQuery.length > 0
    ? LANGUAGES.filter(
        (lang) =>
          lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          lang.englishName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : LANGUAGES;

  const showToast = useCallback(() => {
    setToast(true);
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(1500),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setToast(false));
  }, [toastAnim]);

  const handleSelect = useCallback(
    async (code: LanguageCode) => {
      if (code === language) return;
      await changeLanguage(code);
      showToast();
    },
    [language, changeLanguage, showToast]
  );

  const renderItem = useCallback(
    ({ item }: { item: LanguageInfo }) => (
      <LanguageRow
        item={item}
        isSelected={item.code === language}
        onSelect={handleSelect}
      />
    ),
    [language, handleSelect]
  );

  const handleClose = useCallback(() => {
    setSearchQuery('');
    onClose();
  }, [onClose]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={handleClose} hitSlop={8}>
            <ArrowLeft size={22} color={COLORS.white} />
          </Pressable>
          <Text style={styles.headerTitle}>{t('profile.chooseLanguage')}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.searchContainer}>
          <Search size={18} color={COLORS.grayDark} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('profile.searchLanguage')}
            placeholderTextColor={COLORS.grayDark}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            testID="language-search-input"
          />
        </View>

        <FlatList
          data={filteredLanguages}
          renderItem={renderItem}
          keyExtractor={(item) => item.code}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          style={styles.listContainer}
        />

        {toast && (
          <Animated.View
            style={[
              styles.toast,
              {
                opacity: toastAnim,
                transform: [
                  {
                    translateY: toastAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Check size={16} color={COLORS.green} />
            <Text style={styles.toastText}>{t('profile.languageChanged')}</Text>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.pageTitle,
    color: COLORS.white,
    fontWeight: 'bold' as const,
  },
  headerSpacer: {
    width: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 48,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 15,
    marginLeft: SPACING.sm,
    paddingVertical: 0,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  listContent: {
    paddingBottom: 40,
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  languageRowSelected: {
    borderColor: COLORS.red,
    backgroundColor: 'rgba(229,9,20,0.08)',
  },
  flag: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  languageInfo: {
    flex: 1,
  },
  nativeName: {
    fontSize: FONTS.section,
    color: COLORS.white,
    fontWeight: '600' as const,
  },
  englishName: {
    fontSize: FONTS.body,
    color: COLORS.gray,
    marginTop: 2,
  },
  checkContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(229,9,20,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toast: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    fontSize: FONTS.body,
    color: COLORS.white,
    fontWeight: '600' as const,
  },
});
