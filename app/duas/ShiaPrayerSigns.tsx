// app/duas/ShiaPrayerSigns.tsx

import React from "react";
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShiaPrayerSigns() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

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
          La prière des signes (Salât al‑Âyât)
        </Text>

        <Text style={styles.intro}>
          La prière des signes suivant Seyyed Ali Khamenei et Sayed Ali Al
          Hossaini Al Sistani :
        </Text>

        <Text style={styles.text}>
          La Prière des Signes (Âyât) est obligatoire dans les situations
          suivantes : L&apos;éclipse solaire et lunaire : même si l&apos;éclipse
          du soleil ou de lune est partielle, et même si cet événement ne
          provoque aucune peur. Le tremblement de terre : même s&apos;il ne
          provoque aucune peur, par mesure de précaution obligatoire. Le
          tonnerre et les éclairs, les cyclones rouges et noirs, et d&apos;autres
          événements célestes semblables qui effraient habituellement la
          plupart des gens. Et la précaution recommandée veut qu&apos;on ne
          néglige pas de faire la Prière des Signes à l&apos;occasion de certains
          événements terrestres (par exemple, si l&apos;eau de mer s&apos;éloigne, ou
          que la montagne s&apos;effondre, ce qui provoque normalement une
          certaine peur chez les gens).
        </Text>

        <Text style={styles.text}>
          Si plus d&apos;un événement qui commande l&apos;obligation de la
          Prière des Signes survient en même temps, on doit faire une Prière
          des Signes pour chacun d&apos;eux. Par exemple, si un tremblement de
          terre se produit en même temps qu&apos;une éclipse solaire, on doit
          faire une Prière des Signes pour chacun de ces deux événements.
        </Text>

        <Text style={styles.text}>
          S&apos;il devient obligatoire pour une personne de faire un certain
          nombre de Prières des Signes, à titre de qadhâ&apos; (obligation
          retardée), il n&apos;est pas nécessaire qu&apos;elle spécifie, lorsqu&apos;elle
          accomplit les Prières manquées, pour quel événement particulier
          cette Prière est faite.
        </Text>

        <Text style={styles.text}>
          L&apos;accomplissement de la Prière des Signes n&apos;est obligatoire
          que pour les résidents (les personnes qui ont leur domicile dans la
          ville où se produit l&apos;événement qui rend obligatoire cette
          Prière); il n&apos;est pas obligatoire pour les habitants des autres
          villes.
        </Text>

        <Text style={styles.text}>
          L&apos;horaire de la Prière des Signes commence avec le début de
          l&apos;éclipse et continue jusqu&apos;à ce qu&apos;elle prenne fin. Mais, par
          mesure de précaution recommandée, on ne doit pas retarder
          l&apos;accomplissement de cette Prière jusqu&apos;à ce que l&apos;éclipse
          commence à disparaître, lors même qu&apos;on pourra la terminer avant
          sa disparition totale.
        </Text>

        <Text style={styles.text}>
          Si une personne retarde l&apos;accomplissement de la Prière des
          Signes jusqu&apos;à ce que le soleil ou la lune commence à sortir de
          l&apos;éclipse, elle peut l&apos;accomplir avec l&apos;intention de adâ&apos; (à
          temps), mais si elle accomplit cette Prière après que l&apos;éclipse
          aura complètement disparu, elle devra le faire avec l&apos;intention de
          qadhâ&apos; (à titre tardif).
        </Text>

        <Text style={styles.text}>
          Si une femme se trouve en période de lochies (nifâs) ou de règles
          (haydh) au moment où se produit une éclipse de soleil ou de lune,
          tonnerre, un éclair, ou tout autre phénomène semblable, il n&apos;est
          pas obligatoire pour elle d&apos;accomplir la Prière des Signes, ni à
          temps (adâ&apos;), ni ultérieurement (qadhâ).
        </Text>

        <Text style={styles.text}>
          La Prière des Signes consiste en deux rak&apos;ah (unités) dont
          chacune comporte cinq inclinations (rukû&apos;). Voici le mode
          d&apos;accomplissement de cette Prière : Après avoir formulé
          l&apos;intention d&apos;accomplir la Prière, on doit prononcer le takbîr
          (dire &quot;Allâhu Akbar&quot;), réciter ensuite la Sourate al-Hamd,
          suivie d&apos;une autre Sourate complète, et s&apos;incliner. Puis on doit se
          redresser, et réciter la Sourate al-Hamd suivie de n&apos;importe quelle
          autre Sourate, puis s&apos;incliner à nouveau. On doit répéter ceci à
          cinq reprises, et à la suite de la cinquième inclination, on doit
          accomplir deux Prosternations, puis se relever pour faire la
          seconde rak&apos;ah de la même façon que la première. Puis on récite le
          tachahhud et le salâm.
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
    textDecorationLine: "underline",
    marginBottom: 10,
    color: "#181c24",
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
