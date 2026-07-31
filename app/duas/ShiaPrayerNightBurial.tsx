// app/duas/ShiaPrayerNightBurial.tsx
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";

export default function ShiaPrayerNightBurial() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    // pas de pubs sur la prière de la nuit de l’enterrement
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 72 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          Prière la nuit de l’enterrement
        </Text>

        <Text style={styles.intro}>
          Selon un hadith du Prophète (P), cité par Ibn Tâwûs : « Le mort ne
          connaît pas une nuit plus dure que la première nuit de son
          enterrement. Faites donc miséricorde à vos morts en faisant
          l’aumône en leur faveur. Si vous n’en avez pas les moyens,
          accomplissez deux rak‘ah de prière… »
        </Text>

        <Text style={styles.sectionTitle}>
          Première version de la prière
        </Text>

        <Text style={styles.text}>
          Cette prière consiste en deux rak‘ah :
        </Text>

        <Text style={styles.text}>
          - Dans la première rak‘ah : réciter la sourate al‑Fâtihah, puis deux
          fois la sourate al‑Tawhîd (Qoul Houwa‑llâhou Aḥad).{"\n"}
          - Dans la deuxième rak‘ah : réciter la sourate al‑Fâtihah, puis dix
          fois la sourate al‑Takâthur (chapitre 102).
        </Text>

        <Text style={styles.text}>
          Une fois la prière terminée, on dit :
        </Text>

        <Text style={styles.duaArab}>
          Allâhumma çalli ‘alâ Muhammadin wa Âle Muhammadin wa‑b‘ath thawâbihâ
          ilâ qabri …(prononcez le nom complet du mort).
        </Text>

        <Text style={styles.text}>
          O mon Dieu ! Prie sur Muhammad et sur la Famille de Muhammad et
          envoie la récompense spirituelle (thawâb) de cette prière à la
          tombe de… (prononcez le nom complet du mort).
        </Text>

        <Text style={styles.text}>
          Allah enverra alors tout de suite à sa tombe mille Anges dont
          chacun lui apportera une chemise et un manteau, et Il élargira
          l’étroitesse de la tombe, et ce jusqu’au Jour où l’on soufflera
          dans la Trompe (Jour de la Résurrection). En outre, Allah mettra
          au crédit de celui qui fait cette prière la récompense d’un
          nombre de bonnes actions égal au nombre des levers du soleil,
          et l’élèvera de quarante degrés.
        </Text>

        <Text style={styles.sectionTitle}>
          Deuxième version de la prière
        </Text>

        <Text style={styles.text}>
          Il existe une autre version de cette prière, également composée de
          deux rak‘ah :
        </Text>

        <Text style={styles.text}>
          - Dans la première rak‘ah : réciter la sourate al‑Fâtihah, puis
          Âyat al‑Kursî.{"\n"}
          - Dans la deuxième rak‘ah : réciter la sourate al‑Fâtihah, puis dix
          fois la sourate al‑Qadr (chapitre 97).
        </Text>

        <Text style={styles.text}>
          Une fois la prière terminée, on dit :
        </Text>

        <Text style={styles.duaArab}>
          Allâhumma çalli ‘alâ Muhammadin wa Âle Muhammadin wa‑b‘ath thawâbihâ
          ilâ qabri …(prononcez le nom complet du mort).
        </Text>

        <Text style={styles.text}>
          O mon Dieu ! Prie sur Muhammad et sur la Famille de Muhammad et
          envoie la récompense spirituelle (thawâb) de cette prière à la
          tombe de… (prononcez le nom complet du mort).
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 0) + 12 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            {t("restaurants.back", "Retour")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#181c24",
    marginBottom: 10,
    textDecorationLine: "underline",
  },
  intro: {
    fontSize: 15,
    fontStyle: "italic",
    marginBottom: 10,
    color: "#181c24",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#181c24",
    marginTop: 16,
    marginBottom: 8,
    textDecorationLine: "underline",
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
    color: "#181c24",
  },
  duaArab: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
    color: "#181c24",
    fontStyle: "italic",
  },
  footer: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
