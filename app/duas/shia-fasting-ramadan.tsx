// app/duas/shia-fasting-ramadan.tsx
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

export default function ShiaFastingRamadan() {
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
        <Text style={styles.title}>Le Jeûne</Text>

        <Text style={styles.sectionTitle}>Définition</Text>
        <Text style={styles.paragraph}>
          Chez les jurisconsultes, le mot «jeûne» veut dire la privation
          volontaire de certaines choses bien précises (comme la nourriture et
          l'acte sexuel) pendant une durée bien déterminée (de l'aube jusqu'au
          coucher du soleil) et dans l'intention de se rapprocher de Dieu et
          d'exécuter son ordre.
        </Text>

        <Text style={styles.sectionTitle}>
          Les différents types de jeûne
        </Text>
        <Text style={styles.paragraph}>
          D'après la loi islamique, il y a quatre types de jeûne :
        </Text>
        <Text style={styles.paragraph}>
          1. Le jeûne obligatoire, comme celui qu'on observe pendant le mois de
          Ramadhan.
        </Text>
        <Text style={styles.paragraph}>
          2. Le jeûne interdit, comme le jeûne observé le jour de l'Aïd.
        </Text>
        <Text style={styles.paragraph}>
          3. Le jeûne recommandé, comme le jeûne qu'on observe pendant le
          treizième, le quatorzième et le quinzième jour du mois lunaire.
        </Text>
        <Text style={styles.paragraph}>
          4. Le jeûne déconseillé (c'est–à–dire qui n'est pas bien rétribué),
          comme le jeûne observé pendant les trois premiers jours qui viennent
          juste après le jour de l'Aïd.
        </Text>

        <Text style={styles.sectionTitle}>
          L'observation du jeûne doit être accompagnée d'an–niyya
        </Text>
        <Text style={styles.paragraph}>
          Comme toute 'ibada, l'observation du jeûne doit être accompagnée
          d'an–niyya (l'intention de se rapprocher de Dieu), c'est–à–dire il
          faut avoir cette intention de l'aube (ou juste avant l'aube)
          jusqu'au moment de la rupture du jeûne (c'est–à–dire après le coucher
          du soleil).
        </Text>
        <Text style={styles.paragraph}>
          À ce propos, le Prophète (a.s.s) a dit dans un hadith célèbre : «Si
          quelqu'un observe le jeûne sans avoir eu, pendant la nuit,
          l'intention de le faire, son jeûne ne sera pas accepté.»
        </Text>
        <Text style={styles.paragraph}>
          Donc, en principe, si quelqu'un observe le jeûne sans avoir eu, avant
          l'aube, l'intention de le faire (que ce soit volontairement ou par
          oubli), son jeûne sera incorrect. Mais d'après certains hadiths, ce
          précepte ne concerne pas les cas suivants :
        </Text>

        <Text style={styles.paragraph}>
          1. Lorsque une personne rentrant du voyage arrive avant midi
          (c'est–à–dire avant que le soleil commence à décliner vers l'ouest)
          à l'endroit où elle ne pourra pas écourter la prière.
        </Text>
        <Text style={styles.paragraph}>
          2. Lorsqu'un malade se rétablit avant midi (c'est–à–dire s'il est
          encore à jeun, il devra observer le jeûne ce jour–là).
        </Text>
        <Text style={styles.paragraph}>
          3. Lorsque quelqu'un ignore ou oublie qu'il est au mois de Ramadhan.
        </Text>
        <Text style={styles.paragraph}>
          4. Lorsque quelqu'un veut compenser un jeûne manqué pendant le mois
          de Ramadhan.
        </Text>

        <Text style={styles.paragraph}>
          De ce qui précède, découle ceci :
        </Text>
        <Text style={styles.paragraph}>
          1. Si quelqu'un décide pendant la première nuit du mois de Ramadhan
          d'observer le jeûne pendant tout ce mois, il n'aura pas besoin de
          renouveler son intention chaque nuit.
        </Text>
        <Text style={styles.paragraph}>
          2. Si quelqu'un décide pendant la nuit de ne pas observer le jeûne et
          revient sur sa décision le matin et se repentit, son jeûne sera
          incorrect. En cela, les jurisconsultes sont tous d'un même avis.
        </Text>

        <Text style={styles.sectionTitle}>Le moment du jeûne</Text>
        <Text style={styles.paragraph}>
          Dieu a dit dans le Coran : «Mangez et buvez jusqu'au moment où le fil
          blanc de l'aube se distingue clairement à vos [yeux] du fil noir [de
          la nuit]; ensuite accomplissez le jeûne jusqu'à la nuit…» (2:87)
        </Text>
        <Text style={styles.paragraph}>
          La plupart des jurisconsultes n'ont pas cité le moment du jeûne dans
          leurs ouvrages, car tous les musulmans le connaissent. En outre, le
          verset précédent l'a déterminé d'une manière précise.
        </Text>

        <Text style={styles.sectionTitle}>
          Qui doit obligatoirement observer le jeûne?
        </Text>
        <Text style={styles.paragraph}>
          L'observation du jeûne est obligatoire pour toute personne remplissant
          les conditions suivantes :
        </Text>
        <Text style={styles.paragraph}>1. Être sain d'esprit.</Text>
        <Text style={styles.paragraph}>
          2. Ne pas être en période de règles ou de lochies.
        </Text>
        <Text style={styles.paragraph}>3. Être en bonne santé.</Text>
        <Text style={styles.paragraph}>
          4. Ne pas être en voyage, sauf dans les cas suivants : voyage
          illicite, voyage professionnel (chauffeur), intention de rester 10
          jours, promesse à Dieu, pèlerinage avec jeûne obligatoire.
        </Text>

        <Text style={styles.sectionTitle}>
          Les conditions nécessaires pour pouvoir accomplir le jeûne
        </Text>
        <Text style={styles.paragraph}>
          Pour qu'une personne puisse accomplir correctement le jeûne, elle
          doit être musulmane et elle doit réunir toutes les conditions
          précédentes.
        </Text>

        <Text style={styles.sectionTitle}>
          Lorsque quelqu'un perd connaissance ou dort toute la journée
        </Text>
        <Text style={styles.paragraph}>
          Si quelqu'un décide avant l'aube d'observer le jeûne puis dort
          jusqu'à la nuit, son jeûne sera correct. Si quelqu'un ne décide pas
          avant l'aube d'observer le jeûne et dort jusqu'à l'après–midi, il
          devra compenser le jeûne de ce jour–là.
        </Text>

        <Text style={styles.sectionTitle}>
          Les choses qui rompent le jeûne
        </Text>
        <Text style={styles.paragraph}>
          Si quelqu'un observe le jeûne, il devra s'abstenir de faire les
          choses suivantes :
        </Text>
        <Text style={styles.paragraph}>1. Boire</Text>
        <Text style={styles.paragraph}>
          2. Manger ou avaler quelque chose qui n'est pas comestible
        </Text>
        <Text style={styles.paragraph}>3. Avoir des rapports sexuels</Text>
        <Text style={styles.paragraph}>4. Se masturber</Text>
        <Text style={styles.paragraph}>
          5. Attribuer volontairement un mensonge à Dieu ou au Prophète (a.s.s)
        </Text>
        <Text style={styles.paragraph}>6. Plonger sa tête dans l'eau</Text>
        <Text style={styles.paragraph}>
          7. Avaler volontairement une poussière épaisse
        </Text>
        <Text style={styles.paragraph}>8. S'injecter un liquide</Text>
        <Text style={styles.paragraph}>9. Vomir volontairement</Text>
        <Text style={styles.paragraph}>
          10. Rester volontairement en état d'al–janaba
        </Text>

        <Text style={styles.sectionTitle}>
          Les choses déconseillées pendant l'observation du jeûne
        </Text>
        <Text style={styles.paragraph}>
          Pendant l'observation du jeûne, il est déconseillé de faire les
          choses suivantes :
        </Text>
        <Text style={styles.paragraph}>
          1. Flirter avec sa femme, notamment lorsqu'on est jeune
        </Text>
        <Text style={styles.paragraph}>
          2. Se mettre du kohol sur les paupières
        </Text>
        <Text style={styles.paragraph}>
          3. Prendre une douche tout en sachant qu'on risque de s'affaiblir
        </Text>
        <Text style={styles.paragraph}>
          4. L'extraction d'une grande quantité de sang
        </Text>
        <Text style={styles.paragraph}>
          5. Aspirer du tabac par le nez
        </Text>
        <Text style={styles.paragraph}>
          6. Humer le parfum des plantes aromatiques
        </Text>
        <Text style={styles.paragraph}>
          7. L'injection d'une chose solide par l'anus
        </Text>
        <Text style={styles.paragraph}>
          8. Rester en position assise dans l'eau (pour les femmes)
        </Text>
        <Text style={styles.paragraph}>9. Extraire une dent</Text>
        <Text style={styles.paragraph}>
          10. Se curer les dents avec un cure–dents vert
        </Text>
        <Text style={styles.paragraph}>
          11. Se rincer la bouche
        </Text>
        <Text style={styles.paragraph}>
          12. Polémiquer contre quelqu'un ou se disputer avec lui
        </Text>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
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
