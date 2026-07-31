// app/duas/shia-rattrapage-ramadans.tsx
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

export default function ShiaRattrapageRamadans() {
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
        <Text style={styles.title}>Rattrapage des Ramadans</Text>

        <Text style={styles.paragraph}>
          Dans la jurisprudence chiite duodécimaine, le jeûne du mois de Ramadan
          devient une obligation divine dès la puberté (bulûgh).
        </Text>
        <Text style={styles.paragraph}>
          Selon l&apos;Ayatollah Sistani et l&apos;Ayatollah Khamenei, toute
          personne pubère qui n&apos;a pas jeûné un ou plusieurs Ramadans sans
          excuse valable reste tenue, devant Allah, de rattraper chaque jour
          manqué (qaḍâ&apos;), même après de nombreuses années.
        </Text>
        <Text style={styles.paragraph}>
          Le temps qui passe n&apos;efface pas cette responsabilité.
        </Text>
        <Text style={styles.paragraph}>
          Lorsque l&apos;abandon du jeûne a été volontaire et conscient, le
          rattrapage est obligatoire et peut s&apos;accompagner d&apos;une
          expiation (kaffâra).
        </Text>
        <Text style={styles.paragraph}>
          Si le retard dans le rattrapage se prolonge jusqu&apos;au Ramadan
          suivant sans excuse, une fidya (don de nourriture à un pauvre pour
          chaque jour) s&apos;ajoute au qaḍâ&apos;.
        </Text>
        <Text style={styles.paragraph}>
          Ces règles sont clairement mentionnées dans les Risâla &apos;Amaliyya
          des deux marja&apos;.
        </Text>
        <Text style={styles.paragraph}>
          Rattraper ces jeûnes n&apos;est pas seulement une dette juridique,
          mais un acte de repentance et de retour vers Allah.
        </Text>
        <Text style={styles.paragraph}>
          C&apos;est une occasion de réparer le passé, de purifier son âme et de
          rétablir le lien avec Dieu.
        </Text>
        <Text style={styles.paragraph}>
          Allah est Miséricordieux envers celui qui reconnaît ses manquements et
          s&apos;efforce sincèrement de les corriger.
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
