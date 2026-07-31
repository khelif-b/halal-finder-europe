// app/duas/shia-zakat-khoms.tsx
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

export default function ShiaZakatKhoms() {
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
        <Text style={styles.title}>La Zakat et le Khoms</Text>

        <Text style={styles.paragraph}>
          « Et sachez que, de tout butin que vous avez ramassé, le cinquième
          appartient à Allah, au messager, à ses proches parents, aux orphelins,
          aux pauvres, et aux voyageurs (en détresse), si vous croyez en Allah
          et en ce que Nous avons fait descendre sur Notre serviteur, le jour du
          Discernement : le jour où les deux groupes s’étaient rencontrés, et
          Allah est Omnipotent. » (Al Anfâl 5 : 41)
        </Text>
        <Text style={styles.paragraph}>
          « Et accomplissez la Salât, et acquittez la Zakât, et inclinez-vous
          avec ceux qui s’inclinent. » (Al Baqara, 2 : 43)
        </Text>
        <Text style={styles.paragraph}>
          « Et (rappelle-toi), lorsque Nous avons pris l’engagement des enfants
          d’Israël de n’adorer qu’Allah, de faire le bien envers les pères, les
          mères, les proches parents, les orphelins et les nécessiteux, d’avoir
          de bonnes paroles avec les gens; d’accomplir régulièrement la Salât et
          d’acquitter la Zakât – Mais à l’exception d’un petit nombre de vous,
          vous manquiez à vos engagements en vous détournant de Nos
          commandements. » (Al Baqara, 2 : 83)
        </Text>
        <Text style={styles.paragraph}>
          « Et accomplissez la Salât et acquittez la Zakât. Et tout ce que vous
          avancez de bien pour vous-mêmes, vous le retrouverez auprès d’Allah,
          car Allah voit parfaitement ce que vous faites. » (Al Baqara, 2 :
          110)
        </Text>
        <Text style={styles.paragraph}>
          Vingt neuf (29) autres versets du Saint Coran, soit 32 au total,
          enjoignent au musulman de s’acquitter de la Zakât.
        </Text>
        <Text style={styles.paragraph}>
          L’Islam a bien déterminé les moyens légaux de satisfaire les besoins
          d’un individu, d’une société ou d’un Etat.
        </Text>
        <Text style={styles.paragraph}>
          Si ces deux obligations (Zakât et Khoms) seules, avaient été
          acquittées, i1 n’y aurait plus aucun pauvre, aucun nécessiteux dans la
          société islamique, la cause de l’Islam n’aurait jamais souffert, et
          toutes les questions de bien-être public auraient été réglées ; comme
          cela se passait à l’époque où les Musulmans pratiquaient sincèrement
          les dogmes de l’Islam.
        </Text>
        <Text style={styles.paragraph}>
          Et si ces deux obligations ne s’avéraient pas suffisantes pour le
          bien-être de l’Islam et le progrès des Musulmans, l’Etat Islamique
          devrait faire appel à d’autres sources de revenus, telles que
          l’agriculture et les mines. Il est illégal pour les musulmans de
          s’emparer de la propriété des autres, comme l’a bien précisé le Coran
          :
        </Text>
        <Text style={styles.paragraph}>
          « Et ne dévorez pas mutuellement et illicitement vos biens; et ne vous
          en servez pas pour corrompre des juges pour vous permettre de dévorer
          une partie des biens des gens, injustement et sciemment. » (Al Baqara,
          2 : 188)
        </Text>
        <Text style={styles.paragraph}>
          C’est là d’ailleurs le fondement du droit musulman. On ne saurait
          appliquer la rigueur de la chari’ah à un fauteur lorsque celui-ci est
          exposé à la faute par le fait de la non application des règles
          élémentaires de partage en Islam. L’Islam est un tout entrelacé et
          l’on ne peut en tirer un fil sans tirer le reste.
        </Text>
        <Text style={styles.paragraph}>
          Cependant, si la Zakât semble être bien connue des musulmans, il n’en
          est pas du tout de même du Khoms. En effet peu de membres de la Umma
          connaissent et pratiquent cette prescription d’Allah. Le fait de ne
          pas vivre dans un Etat islamique ne saurait constituer une excuse à ce
          manquement car le Khoms, tout comme la Zakât, est un élément clé de
          l’équilibre spirituel et économique donc social, juridique et culturel
          de la société musulmane.
        </Text>

        <Text style={styles.sectionTitle}>Rappel des règles de la Zakât</Text>
        <Text style={styles.paragraph}>
          La Zakât est obligatoire pour neuf articles :
        </Text>
        <Text style={styles.paragraph}>• les dattes</Text>
        <Text style={styles.paragraph}>• les raisins / les vignes</Text>
        <Text style={styles.paragraph}>• le blé</Text>
        <Text style={styles.paragraph}>• l’orge</Text>
        <Text style={styles.paragraph}>• les chameaux</Text>
        <Text style={styles.paragraph}>• les chèvres et les moutons</Text>
        <Text style={styles.paragraph}>• le bétail (vaches et buffles)</Text>
        <Text style={styles.paragraph}>• la monnaie en or</Text>
        <Text style={styles.paragraph}>• la monnaie en argent</Text>
        <Text style={styles.paragraph}>
          Il est aussi recommandé de payer la Zakât sur le capital de travail,
          ainsi que sur les bénéfices réalisés dans les affaires. Une telle aide
          favorise l’augmentation de la richesse de la personne qui l’offre.
        </Text>
        <Text style={styles.paragraph}>
          Il est obligatoire de formuler l’intention en donnant la Zakât.
          L’intention est formulée comme suit : « Je donne la Zakât pour
          m’approcher d’Allah ».
        </Text>

        <Text style={styles.sectionTitle}>Répartition de la Zakât</Text>
        <Text style={styles.paragraph}>
          La Zakât est redistribuée comme suit :
        </Text>
        <Text style={styles.paragraph}>• pour les nécessiteux</Text>
        <Text style={styles.paragraph}>• pour les pauvres</Text>
        <Text style={styles.paragraph}>
          • pour le salaire de ceux qui collectent la Zakât,
        </Text>
        <Text style={styles.paragraph}>
          • pour ceux qui parmi les non-croyants dont le Prophète, l’Imam ou
          leur Représentant pensent qu’ils seraient susceptibles de sympathiser
          avec l’Islam et les musulmans en recevant l’aide de la Zakât.
        </Text>
        <Text style={styles.paragraph}>
          • pour émanciper ceux qui ont été asservis
        </Text>
        <Text style={styles.paragraph}>
          • pour payer les dettes de ceux qui sont incapables de s’acquitter
          eux-mêmes de leurs dettes
        </Text>
        <Text style={styles.paragraph}>
          • pour subventionner les affaires religieuses : aider les moudjahidine
          dans leur djihad, construire des Madrasa (école), etc.
        </Text>
        <Text style={styles.paragraph}>
          • pour aider le voyageur à court d’argent, même s’il s’agit de
          quelqu’un qui est riche dans son pays.
        </Text>

        <Text style={styles.sectionTitle}>Zakât al-Fitr</Text>
        <Text style={styles.paragraph}>
          Il existe également une Zakât spéciale appelée Zakât al-Fitr. Il est
          obligatoire pour toute personne saine d’esprit et adulte (à partir de
          l’âge de la puberté) de payer la Zakât al-Fitr, le jour de la fête de
          l’Aïd el fitr (1er Chawwâl, lendemain de la fin du mois de jeûne ou
          encore Korité en Afrique de l’Ouest). Elle doit être donnée par le
          chef de famille pour lui-même et pour sa famille, à raison de 3 Kg
          d’aliments par personne.
        </Text>
        <Text style={styles.paragraph}>
          Il est préférable de donner du blé, des dattes, des raisins, du riz
          ou tout autre aliment de base consommé habituellement par le donneur
          ou les gens de la région. Il est permis d’offrir l’équivalent de ces
          portions prescrites d’alimentation en argent.
        </Text>
        <Text style={styles.paragraph}>
          Cette Zakât doit être offerte à un croyant nécessiteux qui ne possède
          pas de moyens de subsistance pour un an.
        </Text>

        <Text style={styles.sectionTitle}>
          Sur qui et comment prélever le Khoms ?
        </Text>
        <Text style={styles.paragraph}>
          Nous allons essayer d’y répondre de façon succincte car bien des
          développements ont être faits à ce propos, que l’on pourra trouver
          dans d’autres ouvrages.
        </Text>
        <Text style={styles.paragraph}>
          Le Khoms signifie le cinquième. Il doit être prélevé sur sept sortes
          d’articles :
        </Text>
        <Text style={styles.paragraph}>
          • les butins de guerre que l’on acquiert à la suite d’une guerre
          légale contre les infidèles.
        </Text>
        <Text style={styles.paragraph}>
          • les minéraux : tels que l’or, l’argent, le pétrole, le fer, le sel,
          etc.
        </Text>
        <Text style={styles.paragraph}>
          • les trésors enterrés : quiconque exhume un trésor enterré, par ses
          propres moyens, est obligé d’en payer le Khoms.
        </Text>
        <Text style={styles.paragraph}>
          • la richesse extraite de la mer, telle que les perles.
        </Text>
        <Text style={styles.paragraph}>
          • si un homme honnête acquiert légalement une richesse mélangée à une
          richesse illégale dont le propriétaire et le montant sont inconnus,
          l’acquéreur doit payer en Khoms le cinquième de la richesse acquise,
          pour que le reste devienne légal pour lui.
        </Text>
        <Text style={styles.paragraph}>
          • tout bénéfice réalisé dans les affaires, l’agriculture, l’industrie,
          le loyer de la propriété, ou sur toutes autres sources de revenu ‑
          après déduction des dépenses annuelles pour soi-même et sa famille.
        </Text>
        <Text style={styles.paragraph}>
          • les parcelles de terrains achetés par un Kafir Dimmi (un non
          musulman vivant dans un Etat islamique sous la Protection du
          Gouvernement, conformément à la Chari’ah islamique) à un Musulman.
        </Text>
        <Text style={styles.paragraph}>
          Il n’est pas obligatoire de payer le Khoms sur la dot (mahr) qu’une
          femme obtient de son mari, ni sur le bien qu’un mari obtient de sa
          femme à titre d’indemnité de divorce (khula’h) demandé par la femme,
          et la même règle s’applique aux biens dont on hérite. Si on hérite un
          bien d’un parent dont on n’attendait pas un héritage, on devrait, par
          précaution obligatoire, payer le Khoms sur l’excédent du bien ainsi
          hérité.
        </Text>

        <Text style={styles.sectionTitle}>Destination du Khoms</Text>
        <Text style={styles.paragraph}>
          Le Khoms se divise en deux parties :
        </Text>
        <Text style={styles.paragraph}>
          • La moitié revient à l’Imâm infaillible et, en son absence, à notre
          époque par exemple, elle doit être confiée à un Mujtahid hautement
          qualifié ou utilisée pour la promotion de l’Islam.
        </Text>
        <Text style={styles.paragraph}>
          • Les fidèles Seyyed (les descendants du noble Prophète (p)) sont
          attitrés pour recevoir l’autre moitié, qui doit être offerte à ceux
          d’entre eux qui sont indigents ou orphelins, ou qui sont à court de
          moyens de subsistance pendant le voyage.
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
