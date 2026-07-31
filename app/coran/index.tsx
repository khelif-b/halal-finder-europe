// app/coran/index.tsx
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";

// Liste des 114 sourates : numéro, arabe, translittération
const SURAHS = [
  { number: 1, arabic: "الفاتحة", translit: "Al-Fatiha" },
  { number: 2, arabic: "البقرة", translit: "Al-Baqarah" },
  { number: 3, arabic: "آل عمران", translit: "Aal-Imran" },
  { number: 4, arabic: "النساء", translit: "An-Nisa" },
  { number: 5, arabic: "المائدة", translit: "Al-Ma'idah" },
  { number: 6, arabic: "الأنعام", translit: "Al-An'am" },
  { number: 7, arabic: "الأعراف", translit: "Al-A'raf" },
  { number: 8, arabic: "الأنفال", translit: "Al-Anfal" },
  { number: 9, arabic: "التوبة", translit: "At-Tawbah" },
  { number: 10, arabic: "يونس", translit: "Yunus" },
  { number: 11, arabic: "هود", translit: "Hud" },
  { number: 12, arabic: "يوسف", translit: "Yusuf" },
  { number: 13, arabic: "الرعد", translit: "Ar-Ra'd" },
  { number: 14, arabic: "ابراهيم", translit: "Ibrahim" },
  { number: 15, arabic: "الحجر", translit: "Al-Hijr" },
  { number: 16, arabic: "النحل", translit: "An-Nahl" },
  { number: 17, arabic: "الإسراء", translit: "Al-Isra" },
  { number: 18, arabic: "الكهف", translit: "Al-Kahf" },
  { number: 19, arabic: "مريم", translit: "Maryam" },
  { number: 20, arabic: "طه", translit: "Ta-Ha" },
  { number: 21, arabic: "الأنبياء", translit: "Al-Anbiya" },
  { number: 22, arabic: "الحج", translit: "Al-Hajj" },
  { number: 23, arabic: "المؤمنون", translit: "Al-Mu'minun" },
  { number: 24, arabic: "النور", translit: "An-Nur" },
  { number: 25, arabic: "الفرقان", translit: "Al-Furqan" },
  { number: 26, arabic: "الشعراء", translit: "Ash-Shu'ara" },
  { number: 27, arabic: "النمل", translit: "An-Naml" },
  { number: 28, arabic: "القصص", translit: "Al-Qasas" },
  { number: 29, arabic: "العنكبوت", translit: "Al-Ankabut" },
  { number: 30, arabic: "الروم", translit: "Ar-Rum" },
  { number: 31, arabic: "لقمان", translit: "Luqman" },
  { number: 32, arabic: "السجدة", translit: "As-Sajdah" },
  { number: 33, arabic: "الأحزاب", translit: "Al-Ahzab" },
  { number: 34, arabic: "سبإ", translit: "Saba" },
  { number: 35, arabic: "فاطر", translit: "Fatir" },
  { number: 36, arabic: "يس", translit: "Ya-Sin" },
  { number: 37, arabic: "الصافات", translit: "As-Saffat" },
  { number: 38, arabic: "ص", translit: "Sad" },
  { number: 39, arabic: "الزمر", translit: "Az-Zumar" },
  { number: 40, arabic: "غافر", translit: "Ghafir" },
  { number: 41, arabic: "فصلت", translit: "Fussilat" },
  { number: 42, arabic: "الشورى", translit: "Ash-Shura" },
  { number: 43, arabic: "الزخرف", translit: "Az-Zukhruf" },
  { number: 44, arabic: "الدخان", translit: "Ad-Dukhan" },
  { number: 45, arabic: "الجاثية", translit: "Al-Jathiyah" },
  { number: 46, arabic: "الأحقاف", translit: "Al-Ahqaf" },
  { number: 47, arabic: "محمد", translit: "Muhammad" },
  { number: 48, arabic: "الفتح", translit: "Al-Fath" },
  { number: 49, arabic: "الحجرات", translit: "Al-Hujurat" },
  { number: 50, arabic: "ق", translit: "Qaf" },
  { number: 51, arabic: "الذاريات", translit: "Adh-Dhariyat" },
  { number: 52, arabic: "الطور", translit: "At-Tur" },
  { number: 53, arabic: "النجم", translit: "An-Najm" },
  { number: 54, arabic: "القمر", translit: "Al-Qamar" },
  { number: 55, arabic: "الرحمن", translit: "Ar-Rahman" },
  { number: 56, arabic: "الواقعة", translit: "Al-Waqi'ah" },
  { number: 57, arabic: "الحديد", translit: "Al-Hadid" },
  { number: 58, arabic: "المجادلة", translit: "Al-Mujadila" },
  { number: 59, arabic: "الحشر", translit: "Al-Hashr" },
  { number: 60, arabic: "الممتحنة", translit: "Al-Mumtahanah" },
  { number: 61, arabic: "الصف", translit: "As-Saff" },
  { number: 62, arabic: "الجمعة", translit: "Al-Jumu'ah" },
  { number: 63, arabic: "المنافقون", translit: "Al-Munafiqun" },
  { number: 64, arabic: "التغابن", translit: "At-Taghabun" },
  { number: 65, arabic: "الطلاق", translit: "At-Talaq" },
  { number: 66, arabic: "التحريم", translit: "At-Tahrim" },
  { number: 67, arabic: "الملك", translit: "Al-Mulk" },
  { number: 68, arabic: "القلم", translit: "Al-Qalam" },
  { number: 69, arabic: "الحاقة", translit: "Al-Haqqah" },
  { number: 70, arabic: "المعارج", translit: "Al-Ma'arij" },
  { number: 71, arabic: "نوح", translit: "Nuh" },
  { number: 72, arabic: "الجن", translit: "Al-Jinn" },
  { number: 73, arabic: "المزمل", translit: "Al-Muzzammil" },
  { number: 74, arabic: "المدثر", translit: "Al-Muddaththir" },
  { number: 75, arabic: "القيامة", translit: "Al-Qiyamah" },
  { number: 76, arabic: "الإنسان", translit: "Al-Insan" },
  { number: 77, arabic: "المرسلات", translit: "Al-Mursalat" },
  { number: 78, arabic: "النبأ", translit: "An-Naba" },
  { number: 79, arabic: "النازعات", translit: "An-Nazi'at" },
  { number: 80, arabic: "عبس", translit: "'Abasa" },
  { number: 81, arabic: "التكوير", translit: "At-Takwir" },
  { number: 82, arabic: "الانفطار", translit: "Al-Infitar" },
  { number: 83, arabic: "المطففين", translit: "Al-Mutaffifin" },
  { number: 84, arabic: "الانشقاق", translit: "Al-Inshiqaq" },
  { number: 85, arabic: "البروج", translit: "Al-Buruj" },
  { number: 86, arabic: "الطارق", translit: "At-Tariq" },
  { number: 87, arabic: "الأعلى", translit: "Al-A'la" },
  { number: 88, arabic: "الغاشية", translit: "Al-Ghashiyah" },
  { number: 89, arabic: "الفجر", translit: "Al-Fajr" },
  { number: 90, arabic: "البلد", translit: "Al-Balad" },
  { number: 91, arabic: "الشمس", translit: "Ash-Shams" },
  { number: 92, arabic: "الليل", translit: "Al-Layl" },
  { number: 93, arabic: "الضحى", translit: "Ad-Duha" },
  { number: 94, arabic: "الشرح", translit: "Ash-Sharh" },
  { number: 95, arabic: "التين", translit: "At-Tin" },
  { number: 96, arabic: "العلق", translit: "Al-'Alaq" },
  { number: 97, arabic: "القدر", translit: "Al-Qadr" },
  { number: 98, arabic: "البينة", translit: "Al-Bayyinah" },
  { number: 99, arabic: "الزلزلة", translit: "Az-Zalzalah" },
  { number: 100, arabic: "العاديات", translit: "Al-'Adiyat" },
  { number: 101, arabic: "القارعة", translit: "Al-Qari'ah" },
  { number: 102, arabic: "التكاثر", translit: "At-Takathur" },
  { number: 103, arabic: "العصر", translit: "Al-'Asr" },
  { number: 104, arabic: "الهمزة", translit: "Al-Humazah" },
  { number: 105, arabic: "الفيل", translit: "Al-Fil" },
  { number: 106, arabic: "قريش", translit: "Quraysh" },
  { number: 107, arabic: "الماعون", translit: "Al-Ma'un" },
  { number: 108, arabic: "الكوثر", translit: "Al-Kawthar" },
  { number: 109, arabic: "الكافرون", translit: "Al-Kafirun" },
  { number: 110, arabic: "النصر", translit: "An-Nasr" },
  { number: 111, arabic: "المسد", translit: "Al-Masad" },
  { number: 112, arabic: "الإخلاص", translit: "Al-Ikhlas" },
  { number: 113, arabic: "الفلق", translit: "Al-Falaq" },
  { number: 114, arabic: "الناس", translit: "An-Nas" },
];

// Récitateurs disponibles pour l'audio (CDN islamic.network)
// IDs présents dans https://cdn.islamic.network/quran/audio-surah/128/ [page:0]
const RECITERS = [
  { id: "ar.alafasy", label: "Mishary Alafasy" },
  { id: "ar.abdulbasitmujawwad", label: "Abdulbasit (Mujawwad)" },
  { id: "ar.abdullahbasfar", label: "Abdullah Basfar" },
];

export default function CoranScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [selectedReciter, setSelectedReciter] = useState(RECITERS[0]);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const renderItem = ({ item }: { item: (typeof SURAHS)[number] }) => {
    const isAr = i18n.language === "ar";
    const mainLabel = isAr ? item.arabic : item.translit;

    return (
      <TouchableOpacity
        style={styles.surahItem}
        activeOpacity={0.7}
        onPress={() =>
          router.push({
            pathname: "/coran/[id]",
            params: {
              id: item.number.toString(),
              reciter: selectedReciter.id,
            },
          })
        }
      >
        <View style={styles.surahNumberCircle}>
          <Text style={styles.surahNumberText}>{item.number}</Text>
        </View>
        <View style={styles.surahTextContainer}>
          <Text style={styles.surahMain} numberOfLines={1}>
            {mainLabel}
          </Text>
          <Text style={styles.surahSub} numberOfLines={1}>
            {isAr ? item.translit : item.arabic}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.pageContainer}>
      <View style={[styles.headerOuter, isTablet && { alignItems: "center" }]}>
        <View
          style={[
            styles.header,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <Text style={styles.title}>{t("quran.title")}</Text>
          <Text style={styles.warningTitle}>{t("quran.warning_title")}</Text>
          <Text style={styles.warningText}>{t("quran.warning_body")}</Text>
        </View>
      </View>

      {/* Sélecteur de réciteur */}
      <View
        style={[
          styles.reciterOuter,
          isTablet && { alignItems: "center" },
        ]}
      >
        <View
          style={[
            styles.reciterInner,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <Text style={styles.reciterLabel}>Récitateur audio :</Text>
          <View style={styles.reciterRow}>
            {RECITERS.map((r) => {
              const selected = r.id === selectedReciter.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    styles.reciterChip,
                    selected && styles.reciterChipSelected,
                  ]}
                  onPress={() => setSelectedReciter(r)}
                >
                  <Text
                    style={[
                      styles.reciterChipText,
                      selected && styles.reciterChipTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {r.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      <View
        style={[
          styles.listHeaderOuter,
          isTablet && { alignItems: "center" },
        ]}
      >
        <View
          style={[
            styles.listHeader,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <Text style={styles.listHeaderText}>
            {t("quran.surah_list_title")}
          </Text>
        </View>
      </View>

      <FlatList
        data={SURAHS}
        keyExtractor={(item) => item.number.toString()}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          isTablet && {
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          },
        ]}
      />

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  headerOuter: {},
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#b71c1c",
    textAlign: "center",
    marginBottom: 4,
  },
  warningText: {
    fontSize: 14,
    color: "#b71c1c",
    backgroundColor: "#fff7cf",
    borderColor: "#FFD700",
    borderWidth: 1,
    borderRadius: 10,
    padding: 8,
    textAlign: "center",
  },
  // bloc récitateurs
  reciterOuter: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  reciterInner: {
    paddingBottom: 4,
  },
  reciterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1b5e20",
    marginBottom: 4,
  },
  reciterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reciterChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#379e66",
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: "#ffffff",
  },
  reciterChipSelected: {
    backgroundColor: "#379e66",
  },
  reciterChipText: {
    fontSize: 13,
    color: "#379e66",
    fontWeight: "600",
  },
  reciterChipTextSelected: {
    color: "#ffffff",
  },
  listHeaderOuter: {},
  listHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  listHeaderText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1b5e20",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 100,
  },
  surahItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#379e66",
  },
  surahNumberCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#379e66",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  surahNumberText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 14,
  },
  surahTextContainer: {
    flex: 1,
  },
  surahMain: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2d3352",
    marginBottom: 2,
  },
  surahSub: {
    fontSize: 14,
    color: "#555",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#181c24",
  },
});