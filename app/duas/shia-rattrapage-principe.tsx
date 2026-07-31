// app/duas/shia-rattrapage-principe.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShiaRattrapagePrincipe() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Principe général du qadâ'</Text>

        <Text style={styles.paragraph}>
          « La prière a été prescrite aux croyants à des temps déterminés. »
          (Sourate 4, Verset 103).
        </Text>
        <Text style={styles.paragraph}>
          Ce verset souligne l&apos;importance de la ponctualité dans la
          prière, mais également l&apos;obligation de rattrapage en cas de
          manquement.
        </Text>
        <Text style={styles.paragraph}>
          Les prières sont les piliers de la journée d&apos;un musulman,
          structurant le temps autour de moments de recueillement et de
          connexion avec le Divin.
        </Text>
        <Text style={styles.paragraph}>
          Ensuite, il faut savoir que la prière, c&apos;est comme un rendez-vous
          qu&apos;on ne peut pas manquer avec quelqu&apos;un de très important.
        </Text>
        <Text style={styles.paragraph}>
          Dès qu&apos;on est assez grand pour comprendre cela, on doit essayer
          de ne pas rater ce rendez-vous, cinq fois par jour.
        </Text>
        <Text style={styles.paragraph}>
          Mais, si jamais ça arrive, on doit vite faire ce qu&apos;il faut pour
          corriger ça.
        </Text>
        <Text style={styles.paragraph}>
          C&apos;est parce que ne pas parler à Dieu quand on doit le faire,
          c&apos;est grave.
        </Text>
        <Text style={styles.paragraph}>
          Mais Dieu sait qu&apos;on n&apos;est pas parfait, donc il nous donne
          une chance de réparer nos erreurs.
        </Text>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 40,
    marginBottom: 16,
    textAlign: "center",
  },
  paragraph: {
    fontSize: 15,
    color: "#f5f5f5",
    lineHeight: 22,
    marginBottom: 8,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 46,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});
