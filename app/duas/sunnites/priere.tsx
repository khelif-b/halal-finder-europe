// app/duas/sunnites/priere.tsx
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PDF_URL =
  "https://www.halal-finder-europe.com/view/priere-sunnite.pdf";

export default function PrièreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const systemScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [forceDark, setForceDark] = useState<boolean | null>(null);
  const effectiveDark =
    forceDark === null ? systemScheme === "dark" : forceDark;
  const isDark = effectiveDark;

  const bgColor = isDark ? "#020617" : "rgb(222,241,237)";
  const cardColor = isDark ? "#0b1220" : "#ffffff";
  const textColor = isDark ? "#e5e7eb" : "#111827";
  const subTextColor = isDark ? "#9ca3af" : "#374151";
  const borderColor = isDark ? "#4b5563" : "#d1d5db";
  const buttonBg = isDark ? "#facc15" : "#FFD700";
  const buttonTextColor = "#181c24";

  const handleOpenVisual = () => {
    router.push({
      pathname: "/duas/visualiser-pdf-priere",
      params: { url: PDF_URL, title: "Prière Fajr (visuel)" },
    });
  };

  const toggleTheme = () => {
    setForceDark((prev) => {
      if (prev === null) {
        return !(systemScheme === "dark");
      }
      return !prev;
    });
  };

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: bgColor,
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {/* Barre supérieure : Retour (gauche) | Visuel (milieu) | Mode (droite) */}
      <View
        style={[
          styles.topBar,
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        {/* Retour gauche */}
        <View style={styles.topBarSide}>
          <TouchableOpacity
            style={[styles.chipBtn, { backgroundColor: buttonBg }]}
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.chipText, { color: buttonTextColor }]}>
              Retour
            </Text>
          </TouchableOpacity>
        </View>

        {/* Visuel au centre */}
        <View style={styles.topBarCenter}>
          <TouchableOpacity
            style={[styles.chipBtn, { backgroundColor: buttonBg }]}
            onPress={handleOpenVisual}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.chipText, { color: buttonTextColor }]}>
              Visuel
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mode sombre/clair à droite */}
        <View style={styles.topBarSideRight}>
          <TouchableOpacity
            style={[styles.chipBtn, { backgroundColor: buttonBg }]}
            onPress={toggleTheme}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.chipText, { color: buttonTextColor }]}>
              {isDark ? "Mode clair" : "Mode sombre"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Titre sous la barre */}
      <View
        style={[
          styles.titleRow,
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        <Text style={[styles.mainTitle, { color: textColor }]}>
          Apprendre à prier – Fajr
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingBottom: Math.max(insets.bottom + 24, 40),
          },
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: cardColor,
              borderColor,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Je fais ma première prière du Fajar (salat)
          </Text>

          {/* 1 - Préparation */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            1 - Se préparer à la prière  أهيّئ نفسي للصّلاة
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Les ablutions mineures : il faut être propre, avoir fait ses
            ablutions mineures comme il faut, porter des vêtements propres, sans
            dessins.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Les vêtements : il faut porter des vêtements qui couvrent
            correctement notre corps. Les filles portent des vêtements amples,
            couvrant l&apos;ensemble du corps sauf le visage et les mains.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Se diriger vers la « qiblah » : il te faudra un tapis (ou le sol, ou
            autre) propre orienté vers la « qiblah », c&apos;est à dire la
            direction de la Ka&apos;bah (Kaaba).
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            L&apos;intention : il faut avoir l&apos;intention de faire une
            prière précise (comme dans cet exemple la prière du « witr » ou
            « watr »).
          </Text>

          {/* 2 - Takbira */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            2 - Takbîratou lihrâm  تكبيرة الإحرام
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            En levant les deux mains jusqu&apos;au niveau des oreilles, paumes
            des mains vers l&apos;avant, et en disant :{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            À partir de ce moment tu es entré en communication avec ton
            Créateur, il faut penser à Lui seul, te concentrer sur ce que tu dis
            et ne penser qu&apos;à la prière. Aucun geste ni parole ne sont
            permis en dehors de ceux de la prière.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Concentre ton regard sur l&apos;endroit de la prosternation, et ne
            regarde jamais autour de toi, pense à ce que tu dis et à ce que tu
            t&apos;adresses à ton Seigneur.
          </Text>

          {/* 3 - Fatiha */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            3 - Al Fatihah  الفاتحة
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu lis la Fatiha, puis tu dis à la fin :{" "}
            <Text style={styles.arabic}>amine</Text>.
          </Text>

          {/* 4 - Sourate */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            4 - Une sourate  قراءة سورة
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu lis une sourate.
          </Text>

          {/* 5 - Roukou' */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            5 - Tu t&apos;inclines (roukoû&apos;)  الرّكوع
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu t&apos;inclines tout en disant{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>,
            jusqu&apos;à ce que tu arrives à avoir le dos parallèle au sol, en
            étant bien droit, en posant tes mains sur les genoux.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Là tu dis trois fois :{" "}
            <Text style={styles.arabic}>
              SoubHana Rabbya L&apos;aDhîme  سبحان ربّي العظيم
            </Text>
            .
          </Text>

          {/* 6 - Relevé */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            6 - Tu te relèves vers la position debout  القيام من الرّكوع
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu te relèves tout en disant :{" "}
            <Text style={styles.arabic}>
              Sami&apos;a Llâhou liman Hamidah, Rabbanê wa laka lHamd   سمع الله
              لمن حمده ربّنا و لك الحمد
            </Text>
            .
          </Text>

          {/* 7 - Premier soujoud */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            7 - Première prosternation (Soujoûd)  السّجود الأوّل
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu te penches vers la position de prosternation tout en disant :{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            En position de prosternation le front et le nez, ainsi que les dos
            de tes orteils, les genoux et les paumes des mains touchent le sol.
            Tu poses tes mains au même niveau que ta tête, les doigts
            non-écartés, les pieds se touchent, et tu dis trois fois :{" "}
            <Text style={styles.arabic}>
              SoubHêna Rabbyal a&apos;lê   سبحان ربّي الأعلى
            </Text>
            .
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Ensuite, tout en disant{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>, tu te
            relèves vers une position assise : tu t&apos;assieds sur ta jambe
            gauche, que tu gardes bien plate, la jambe droite sort du côté droit
            de ton corps, le dos de ses orteils touchant le sol. Le pied gauche
            vient un peu en dessous du creux du pied droit.
          </Text>

          {/* 8 - Deuxième soujoud */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            8 - Deuxième prosternation (Soujoûd)  السّجود الثّاني
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Tu refais une deuxième prosternation identique à la première, tout
            en disant :{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            En position de prosternation le front et le nez, ainsi que les dos
            de tes orteils, les genoux et les paumes des mains touchent le sol.
            Tu poses tes mains au même niveau que ta tête, les doigts
            non-écartés et tu dis trois fois :{" "}
            <Text style={styles.arabic}>
              SoubHêna Rabbyal a&apos;lê   سبحان ربّي الأعلى
            </Text>
            .
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Ensuite tu te relèves vers une position assise, en disant :{" "}
            <Text style={styles.arabic}>Allâhou Akbar  الله أكبر</Text>.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Ensuite tu te remets debout et tu refais du point 3 au point 8.
          </Text>

          {/* 9 - Tachahhoud */}
          <Text style={[styles.stepTitle, { color: textColor }]}>
            9 - Tachahhoud (chahada)  التّشهّد
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Cette fois tu t&apos;apprêtes à faire la chahada, donc tu
            t&apos;assieds sur ta jambe gauche, que tu gardes bien plate, la
            jambe droite sort du côté droit de ton corps, le dos de ses orteils
            touchant le sol. Le pied gauche vient un peu en dessous du creux du
            pied droit.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Maintenant tu plies tous les doigts de la main droite et tu gardes
            l&apos;index bien droit. Tu prononces le « tachahhoud » ou la
            « chahada » en le bougeant doucement de haut en bas au rythme
            d&apos;une fois par phrase à peu près.
          </Text>
          <Text style={[styles.quote, { color: textColor }]}>
            « At-tahiyyatou lillah, az-zakiyyatou lillah, at-tayyibatou lillah,
            assalamou &apos;alayka ayyouha nabiyyou wa rahmatoullahi wa
            barakatouh, assalamou &apos;alayna wa &apos;ala &apos;ibadillahi
            assalihin, ashhadou an la ilaha illallah wa ashhadou anna
            mouhammadan &apos;abdouhou wa rasoulouh. »
          </Text>
          <Text style={[styles.quote, { color: textColor }]}>
            « Allahouma salli ‘ala Seydina Muhammad wa ‘ala ali Seydina
            Muhammad. Kama salayta ‘ala Seydina Ibrahim wa ‘ala ali Seydina
            Ibrahim. Allahouma barik ‘ala Seydina Muhammad wa ‘ala ali Seydina
            Muhammad kama barakata ‘ala Seydina Ibrahim wa ‘ala ali Seydina
            Ibrahim fil &apos;alamine. Inaka hamidoun majid. »
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Puis, la prière est conclue en disant « as salamu aleykoum » en
            tournant la tête vers la droite. La salutation peut être répétée une
            seconde fois en tournant la tête à gauche ou bien trois fois (à
            droite, en face et à gauche).
          </Text>

          {/* Récap selon chaque prière */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Détail selon chaque prière
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Prière de Fajr (الفجر, 2 rak&apos;at) : un seul Tachahoud (final)
            après la 2e rak&apos;a.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Prière de Dhouhr (الظهر, 4 rak&apos;at) : Tachahoud intermédiaire
            après la 2e rak&apos;a + Tachahoud final après la 4e.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Prière de Asr (العصر, 4 rak&apos;at) : Tachahoud intermédiaire après
            la 2e rak&apos;a + Tachahoud final après la 4e.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Prière du Maghreb (المغرب, 3 rak&apos;at) : Tachahoud intermédiaire
            après la 2e rak&apos;a + Tachahoud final après la 3e.
          </Text>
          <Text style={[styles.paragraph, { color: subTextColor }]}>
            Prière de Icha (العشاء, 4 rak&apos;at) : Tachahoud intermédiaire
            après la 2e rak&apos;a + Tachahoud final après la 4e.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  topBarSide: {
    flex: 1,
    alignItems: "flex-start",
  },
  topBarCenter: {
    flex: 1,
    alignItems: "center",
  },
  topBarSideRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  chipBtn: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  titleRow: {
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  quote: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    fontStyle: "italic",
  },
  arabic: {
    fontWeight: "700",
  },
});