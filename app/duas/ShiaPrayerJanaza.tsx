// app/duas/ShiaPrayerJanaza.tsx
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

export default function ShiaPrayerJanaza() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    // pas de pubs sur la prière de Janaza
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
        <Text style={styles.title}>Prière du mort (Salât al‑Mayyit)</Text>

        <Text style={styles.intro}>
          Cette prière est wadjib à accomplir devant le corps d&apos;une personne
          décédée, avant l&apos;inhumation.
        </Text>
        <Text style={styles.intro}>
          Niyyate : &quot;je fais Prière du mort pour ce corps Wàdjib Kourbatan
          Illallàh.&quot;
        </Text>

        <Text style={styles.sectionTitle}>Texte de la prière</Text>

        <Text style={styles.text}>
          1 - Allahou Akbar{"\n\n"}
          Ash hadou ann là ilàhà illallàh wah dahou là sharika lahou, wa ash
          hadou anna Mohammadann ‘abdouhou wa rasouloullàh, arssalahou bil
          haqqi bashyrann wa nazyrann bayna yadayiss sà’ah.
        </Text>

        <Text style={styles.text}>
          2 - Allahou Akbar{"\n\n"}
          Allahoumma swalli ‘alà Mohammadinw wa àlé Mohammad, wa bàrika ‘alà
          Mohammadinw wa àlé Mohammad, war-ham Mohammadinw wa àlé Mohammad, ka
          afzali mà çallayta wa bàrakta wa tarah-hamta ‘alà Ibràhima wa àlé
          Ibràhima, innaka hamidoun majid, wa çalli ‘alà djamy-il ambyà-î wal
          moursaline.
        </Text>

        <Text style={styles.text}>
          3 - Allahou Akbar{"\n\n"}
          Allahoummaghfir lil mo&apos;minina wal mo&apos;minàti, wal mousslimina wal
          mousslimàti, al ahyà-î minehoum wal amwàti, Tàbi’ baynanà wa
          baynahoum bil khayràti, innakà ‘alà koulli shayîne qadir.
        </Text>

        <Text style={styles.text}>
          4 - Allahou Akbar{"\n\n"}
          Allahou umma inna hàzà abdouka, wabno abdika, wabno amatika. Nazala
          bika wa annta khayro manzoulîne béhi, Allahou umma inna là na’lamo
          minhou illà khayrann wa annta a’lamo béhi minna. Allahou umma inn
          kàna mouhssinann fazid fi ihssànihi, wa innkàna moussyî’ann fa
          tadjàwaz ‘annhou waghfir lahou, Allahou ummadj ‘alhou inndaka fi a’là
          illiyîna, wakhlouf ‘alà ahlihi fil ghàbirina, war ham-hou bi
          rahmatika yà arhamar ràhimine.
        </Text>

        <Text style={styles.text}>
          5 - Allahou Akbar{"\n\n"}
          Sourat Fâtiha.
        </Text>

        <Text style={styles.sectionTitle}>Traduction et rappel</Text>

        <Text style={styles.text}>
          (NB : la prière doit être accomplie en arabe.){"\n\n"}
          Intention : &quot;je fais Prière du mort pour ce corps Wàdjib Kourbatan
          Illallàh.&quot;
        </Text>

        <Text style={styles.text}>
          1 - Allàh est le plus grand{"\n"}
          J’atteste qu’il n’y a pas de dieu qu’Allàh, Il est Un et n’a pas de
          partenaire. Et j’atteste que Mohammad (saw) est Son serviteur et Son
          Prophète. Allàh l’a envoyé avec la Vérité avant le jour du Jugement
          pour annoncer de bonnes nouvelles et pour prévenir contre la punition
          d’Allàh.
        </Text>

        <Text style={styles.text}>
          2 - Allàh est le plus grand{"\n"}
          Ô Allàh, prie sur Mohammad et sa Sainte Famille, et accorde Ta
          bénédiction à Mohammad et à sa Sainte Famille et couvre de Ta
          Miséricorde Mohammad et sa Sainte Famille d’une façon meilleure que
          Tu as accordé Prière, Bénédiction et Miséricorde à Ibràhim (saw) et sa
          sainte famille. Tu es assurément Louable et Glorifié. Et prie sur tous
          les Prophètes et les Envoyés.
        </Text>

        <Text style={styles.text}>
          3 - Allàh est le plus grand{"\n"}
          Ô Allàh, pardonne à tous les croyants hommes et femmes, et à tous les
          musulmans, hommes et femmes, ceux qui sont vivants et ceux qui sont
          morts. Accorde‑nous et accorde‑leur Tes bienfaits. Tu es certainement
          Celui qui exauce les prières et Tu as vraiment pouvoir sur toutes
          choses.
        </Text>

        <Text style={styles.text}>
          4 - Allàh est le plus grand{"\n"}
          Ô Allàh, Celui‑ci est Ton serviteur et le fils de Ton serviteur
          (homme et femme), il est retourné vers Toi et Tu es le meilleur lieu
          de retour pour lui. Ô Allàh, nous ne savons de lui que du bien et Tu
          le connais mieux que nous. Ô Allàh, s’il était pécheur, ignore ses
          péchés et pardonne‑lui. Ô Allàh, place‑le auprès de Toi dans les plus
          hauts rangs, et place ses proches parmi les bienfaisants. Ô Toi, le
          plus miséricordieux des miséricordieux, couvre‑le de Ta miséricorde.
        </Text>

        <Text style={styles.text}>5 - Allàh est le plus grand.</Text>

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
