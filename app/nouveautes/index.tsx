// app/nouveautes/index.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

function NouveautesScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const router = useRouter();

  return (
    <View style={styles.pageContainer}>
      {/* Bouton retour */}
      <View
        style={[
          styles.backContainer,
          {
            top: (insets.top || 0) + 20,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backBtnText}>◀ Retour</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: (insets.top || 20) + 40,
            paddingBottom: (insets.bottom || 20) + 40,
            minHeight: height,
          },
        ]}
      >
        <View style={styles.card}>
          {/* Formule d'ouverture */}
          <Text style={styles.openingArabic}>
            بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
          </Text>
          <Text style={styles.openingText}>
            Louange à Allah, Seigneur des mondes, que la paix et la bénédiction
            soient sur le Prophète Muhammad ﷺ, sur sa famille, ses compagnons
            et tous ceux qui le suivent avec bienfaisance.
          </Text>

          {/* Titre principal */}
          <Text style={styles.title}>Nouveautés</Text>

          {/* Sous‑titre */}
          <Text style={styles.subtitle}>
            7 nouveaux audios ajoutés dans le menu Religion et Duas.
          </Text>

          {/* Paragraphe pour les 3 nouveaux audios sunni */}
          <Text
            style={[
              styles.sectionText,
              { textAlign: "center", marginBottom: 20 },
            ]}
          >
            3 nouveaux audios ont également été ajoutés : « 100 faits rares sur
            le Coran qui approfondiront votre foi », « 100 SAGESSES DU
            PROPHÈTE DE L&apos;ISLAM » et « La croyance des gens de la Sunna et
            du consensus (hadith de l&apos;imam An-Nawawi) ».
          </Text>

          {/* Section Évolutions de l'application */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Évolutions de l&apos;application
            </Text>

            <Text style={styles.sectionText}>
              Un nouveau menu &quot;Listes des janazas et pompes funèbres&quot;
              a été ajouté. Dans la liste des janazas apparaîtront tous les
              défunts et défuntes ainsi que le lieu où se dérouleront leurs
              prières funéraires (janazas).
            </Text>

            <Text style={[styles.sectionText, { marginTop: 8 }]}>
              Les pompes funèbres pourront enrichir cette liste en ajoutant les
              janazas dont elles ont la charge, afin d&apos;informer la
              communauté de façon simple et centralisée.
            </Text>

            <Text style={[styles.sectionText, { marginTop: 8 }]}>
              Dans le menu &quot;Mosquées&quot;, il est désormais possible
              d&apos;ajouter les liens des lives des mosquées (par exemple pour
              le prêche du Joumou&apos;a ou les prières de Tarawih). Cela
              permettra aux personnes ne pouvant pas se rendre à la mosquée
              d&apos;écouter les sermons et de rester connectées à leur
              communauté.
            </Text>

            <Text style={[styles.sectionText, { marginTop: 8 }]}>
              Toujours dans la partie mosquées, vous pouvez aussi choisir de
              n&apos;afficher que les janazas liées à une mosquée donnée, afin
              de suivre plus facilement ce qui concerne votre mosquée
              habituelle.
            </Text>

            <Text style={[styles.sectionText, { marginTop: 12 }]}>
              • Lecture du Coran avec 3 récitateurs : Mishary Alafasy, Maher
              Al‑Muaiqly, Abdur Rahman As‑Sudais.
            </Text>
          </View>

          {/* Nouvelle section Associations */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Associations</Text>
            <Text style={styles.sectionText}>
              Cette section présentera les associations que l’application va
              suivre et aider grâce aux dons. Vous y trouverez des informations
              sur leurs projets, leurs besoins et la façon dont vos
              contributions, par le biais de l&apos;application, pourront les
              soutenir concrètement.
            </Text>
          </View>

          <View style={styles.sectionHighlight}>
            <Text style={styles.sectionTitleCenter}>
              À l&apos;écoute des utilisateurs
            </Text>
            <Text style={styles.sectionTextCenter}>
              Je suis à l&apos;écoute de vos besoins. Si vous avez des idées, des
              souhaits de nouvelles fonctionnalités ou des propositions de
              modifications, vous pouvez me contacter à l&apos;adresse suivante :
            </Text>
            <Text style={styles.mailText}>
              [contact@halal-finder-europe.com](mailto:contact@halal-finder-europe.com)
            </Text>
          </View>

          <Text style={styles.closingText}>
            Qu’Allah accepte nos efforts, nous facilite ce projet et en fasse un
            bien pour la communauté. Amîn.
          </Text>

          <Text style={styles.footerNote}>
            Merci pour votre confiance et votre aide pour améliorer cette
            application au service de la communauté.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  backContainer: {
    position: "absolute",
    left: 8,
    zIndex: 10,
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#FFD700",
  },
  backBtnText: {
    fontSize: 14,
    color: "#181c24",
    fontWeight: "bold",
  },
  scrollContent: {
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 720,
    backgroundColor: "#020617",
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  openingArabic: {
    fontSize: 18,
    textAlign: "center",
    color: "#e5e7eb",
    marginBottom: 6,
  },
  openingText: {
    fontSize: 13,
    textAlign: "center",
    color: "#9ca3af",
    marginBottom: 18,
    lineHeight: 19,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    color: "#f9fafb",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#9ca3af",
    marginBottom: 12,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#e5e7eb",
    flex: 1,
  },
  sectionText: {
    fontSize: 14,
    color: "#9ca3af",
    lineHeight: 20,
  },
  newButton: {
    backgroundColor: "#FFD700",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginLeft: 8,
  },
  newButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#181c24",
  },
  sectionHighlight: {
    marginTop: 8,
    marginBottom: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#374151",
  },
  sectionTitleCenter: {
    fontSize: 16,
    fontWeight: "700",
    color: "#facc15",
    textAlign: "center",
    marginBottom: 6,
  },
  sectionTextCenter: {
    fontSize: 14,
    color: "#e5e7eb",
    textAlign: "center",
    lineHeight: 20,
  },
  mailText: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: "700",
    color: "#fef9c3",
    textAlign: "center",
  },
  closingText: {
    fontSize: 13,
    textAlign: "center",
    color: "#e5e7eb",
    marginTop: 8,
    marginBottom: 4,
    lineHeight: 19,
  },
  footerNote: {
    fontSize: 13,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 4,
  },
});

export default NouveautesScreen;