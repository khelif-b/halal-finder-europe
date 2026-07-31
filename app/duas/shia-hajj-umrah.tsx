// app/duas/shia-hajj-umrah.tsx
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

export default function ShiaHajjUmrah() {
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
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>Pèlerinage : Hajj et Umra</Text>

        <Text style={styles.sectionTitle}>
          Qu'est-ce que le pèlerinage à La Mecque (Hajj) ?
        </Text>
        <Text style={styles.paragraph}>
          Le pèlerinage à La Mecque, appelé Hajj, est une pratique religieuse
          obligatoire considérée comme l'un des piliers essentiels de l'islam.
          Chaque musulman qui en a la capacité physique et financière doit
          accomplir cette obligation au moins une fois dans sa vie.
        </Text>
        <Text style={styles.paragraph}>
          Le Hajj consiste en une série d'actes de culte spécifiques réalisés
          dans des lieux sacrés précis de La Mecque durant le mois de
          Dhul-Hijjah. Les actes principaux comprennent l'entrée en état de
          sacralité (Ihrâm), la circumambulation autour de la Kaaba (Tawâf), le
          parcours entre Safa et Marwa (Sa'y), la station sur le mont Arafat, la
          station à Muzdalifa, le jet des pierres, le sacrifice d'une bête à
          Mina, ainsi que d'autres rites spécifiques.
        </Text>

        <Text style={styles.sectionTitle}>Vertus du pèlerinage</Text>
        <Text style={styles.paragraph}>
          Le pèlerinage apporte la santé, accroît la subsistance, assure les
          besoins des familles. Le pèlerin est pardonné, le paradis lui est
          promis, ses actions recommencent à zéro et il est protégé dans sa
          famille et dans ses biens.
        </Text>
        <Text style={styles.paragraph}>
          Celui qui visite la Kaaba purifié de l'orgueil revient exempt de ses
          péchés, comme au jour où sa mère l'a mis au monde. Le pèlerin est sous
          la garantie d'Allah : s'Il le garde en vie, Il le ramène auprès des
          siens, et s'Il le fait mourir, Il le fait entrer au paradis.
        </Text>

        <Text style={styles.sectionTitle}>Obligation du pèlerinage</Text>
        <Text style={styles.paragraph}>
          Le pèlerinage est une obligation religieuse majeure, conditionnée par
          la capacité physique, financière (Istita'a), et la sécurité du
          voyage. Tout chiite adulte, libre, sain d'esprit, possédant les moyens
          nécessaires doit accomplir le Hajj une fois dans sa vie.
        </Text>

        <Text style={styles.sectionTitle}>
          Les 13 rites du Hajj at-Tamattu'
        </Text>
        <Text style={styles.paragraph}>
          1. Entrer en état d'Ihrâm à La Mecque
        </Text>
        <Text style={styles.paragraph}>
          2. Station (wuquf) à Arafat le 9 Dhul-Hijjah
        </Text>
        <Text style={styles.paragraph}>
          3. Station à Muzdalifa la nuit de l'Aïd
        </Text>
        <Text style={styles.paragraph}>
          4. Lapidation de Jamarat al-'Aqaba
        </Text>
        <Text style={styles.paragraph}>5. Sacrifice (Qurbânî) d'un animal</Text>
        <Text style={styles.paragraph}>
          6. Rasage (Halaq) ou raccourcissement (Taqsir)
        </Text>
        <Text style={styles.paragraph}>
          7. Tawâf al-Ziyârah autour de la Kaaba
        </Text>
        <Text style={styles.paragraph}>
          8. Prière de deux Rak'ats derrière Maqâm Ibrahim
        </Text>
        <Text style={styles.paragraph}>
          9. Parcours (Sa'y) entre Safa et Marwa
        </Text>
        <Text style={styles.paragraph}>10. Tawâf an-Nisâ'</Text>
        <Text style={styles.paragraph}>
          11. Prière après Tawâf an-Nisâ'
        </Text>
        <Text style={styles.paragraph}>
          12. Séjour à Mina les nuits du 11 et 12
        </Text>
        <Text style={styles.paragraph}>
          13. Lapidation des trois stèles (Jamarât)
        </Text>

        <Text style={styles.sectionTitle}>
          Les 8 rites de la Umra Mufrada
        </Text>
        <Text style={styles.paragraph}>
          1. Entrer en état d'Ihrâm à partir d'un Miqât
        </Text>
        <Text style={styles.paragraph}>
          2. Prononciation de la Talbiya
        </Text>
        <Text style={styles.paragraph}>3. Tawâf autour de la Kaaba</Text>
        <Text style={styles.paragraph}>
          4. Deux Rak'ats derrière Maqâm Ibrahim
        </Text>
        <Text style={styles.paragraph}>
          5. Sa'y entre Safa et Marwa
        </Text>
        <Text style={styles.paragraph}>6. Raccourcissement (Taqsir)</Text>
        <Text style={styles.paragraph}>7. Tawâf an-Nisâ'</Text>
        <Text style={styles.paragraph}>
          8. Deux Rak'ats après Tawâf an-Nisâ'
        </Text>

        <Text style={styles.paragraph}>
          Le véritable objectif du pèlerinage réside dans la réalisation du
          Tawhid (unicité divine), la purification du cœur et le renforcement de
          l'amour envers les Ahl al-Bayt.
        </Text>

        <Text style={styles.sectionTitle}>Guides visuels pratiques</Text>
        <View style={styles.pdfButtonsContainer}>
          <TouchableOpacity
            style={styles.pdfButton}
            onPress={() =>
              router.push({
                pathname: "/duas/hajj-pdf/[id]",
                params: { id: "hajj-complet" },
              })
            }
          >
            <Text style={styles.pdfButtonText}>📄 Hajj complet</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pdfButton}
            onPress={() =>
              router.push({
                pathname: "/duas/hajj-pdf/[id]",
                params: { id: "hajj-femmes" },
              })
            }
          >
            <Text style={styles.pdfButtonText}>📄 Hajj Femmes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pdfButton}
            onPress={() =>
              router.push({
                pathname: "/duas/hajj-pdf/[id]",
                params: { id: "jour-jour" },
              })
            }
          >
            <Text style={styles.pdfButtonText}>📄 Jour/jour</Text>
          </TouchableOpacity>
        </View>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 24,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    color: "#f5f5f5",
    lineHeight: 22,
    marginBottom: 8,
  },
  pdfButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 20,
  },
  pdfButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    width: "31%",
    alignItems: "center",
  },
  pdfButtonText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#181c24",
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
