// app/duas/carte-fete/[type].tsx
import React, { useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Share,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

// IMPORTANT : chemin corrigé vers assets
const LOGO = require("../../../assets/halal_finder_logo.png");

type FeteConfig = {
  title: string;
  titleAr?: string;
  mainText: string;
  arabicText?: string;
};

const FETES_CONFIG: Record<string, FeteConfig> = {
  "aid-fitr": {
    title: "Aïd al-Fitr",
    titleAr: "عيد الفطر",
    mainText:
      "Halal Vibe vous souhaite une joyeuse fête de l’Aïd al-Fitr. Qu’Allah accepte votre jeûne, vos prières et vos invocations, et qu’Il remplisse vos foyers de paix et de miséricorde.",
    arabicText:
      "تقبّل الله منّا ومنكم صالح الأعمال، وجعل هذا العيد عيد خيرٍ وبركةٍ عليكم وعلى جميع المسلمين.",
  },
  "aid-adha": {
    title: "Aïd al-Adha",
    titleAr: "عيد الأضحى",
    mainText:
      "Halal Vibe vous souhaite une bénie fête de l’Aïd al-Adha. Qu’Allah accepte vos sacrifices, vos prières et vos bonnes actions, et qu’Il accorde Sa miséricorde à toute la communauté.",
    arabicText:
      "عيد أضحى مبارك، جعله الله عيد خيرٍ ورحمةٍ لكم ولعائلاتكم وسائر المسلمين.",
  },
  "mawlid-nabi": {
    title: "Mawlid an-Nabi",
    titleAr: "المولد النبوي",
    mainText:
      "À l’occasion de la naissance du Prophète Muhammad (paix et bénédictions sur lui), Halal Vibe vous souhaite une fête emplie de lumière, de miséricorde et de rappel de sa noble Sunna.",
    arabicText:
      "نهنّئكم بمولد النبي محمد ﷺ، ونسأل الله أن يملأ قلوبنا بحبّه واتباع سنّته.",
  },
  "fatima-zahra": {
    title: "Fête de Fatima az-Zahra",
    titleAr: "فاطمة الزهراء",
    mainText:
      "En ce jour béni en l’honneur de Sayyida Fatima az-Zahra (paix sur elle), Halal Vibe prie pour que vos foyers soient remplis de pudeur, de pureté et de lumière.",
    arabicText:
      "سلامٌ على فاطمة الزهراء عليها السلام، نسأل الله أن يرزقنا شفاعتها ونورها.",
  },
  "imam-ali": {
    title: "Fête de l’Imam Ali",
    titleAr: "الإمام علي",
    mainText:
      "Halal Vibe vous souhaite une heureuse fête en l’honneur de l’Imam Ali (paix sur lui). Qu’Allah nous accorde une part de sa science, de son courage et de sa justice.",
    arabicText:
      "سلامٌ على أمير المؤمنين علي عليه السلام، نسأل الله أن يثبّتنا على ولايته.",
  },
  "imam-hassan": {
    title: "Fête de l’Imam Hassan",
    titleAr: "الإمام الحسن",
    mainText:
      "En ce jour dédié à l’Imam Hassan (paix sur lui), Halal Vibe invoque pour vous douceur, réconciliation et bénédiction dans vos familles.",
    arabicText:
      "سلامٌ على الإمام الحسن المجتبى عليه السلام، نسأل الله أن يملأ قلوبنا بحبّه.",
  },
  "imam-hussein": {
    title: "Fête de l’Imam Hussein",
    titleAr: "الإمام الحسين",
    mainText:
      "Halal Vibe honore avec vous la mémoire de l’Imam Hussein (paix sur lui). Qu’Allah nous accorde la fidélité à la vérité et la patience face aux épreuves.",
    arabicText:
      "سلامٌ على الحسين الشهيد عليه السلام، نسأل الله أن يرزقنا شفاعته يوم القيامة.",
  },
  "imam-sajjid": {
    title: "Fête de l’Imam Ali Zayn al-Abidin",
    titleAr: "الإمام علي زين العابدين",
    mainText:
      "En ce jour en l’honneur de l’Imam Ali Zayn al-Abidin (paix sur lui), Halal Vibe vous souhaite une foi sincère, une adoration profonde et une proximité avec Allah.",
    arabicText:
      "سلامٌ على زين العابدين عليه السلام، نسأل الله أن يرزقنا خلوص العبادة.",
  },
  "imam-baqir": {
    title: "Fête de l’Imam Muhammad al-Baqir",
    titleAr: "الإمام محمد الباقر",
    mainText:
      "Halal Vibe vous souhaite une fête bénie en souvenir de l’Imam Muhammad al-Baqir (paix sur lui), source de science et de compréhension du Coran.",
    arabicText:
      "سلامٌ على الباقر عليه السلام، نسأل الله أن يرزقنا فقهاً في الدين.",
  },
  "imam-sadiq": {
    title: "Fête de l’Imam Ja‘far as-Sadiq",
    titleAr: "الإمام جعفر الصادق",
    mainText:
      "En ce jour de l’Imam Ja‘far as-Sadiq (paix sur lui), Halal Vibe invoque pour vous lumière dans la science, certitude dans la foi et droiture dans la pratique.",
    arabicText:
      "سلامٌ على الصادق عليه السلام، نسأل الله أن يهدينا به إلى صراط مستقيم.",
  },
  "imam-kadhim": {
    title: "Fête de l’Imam Musa al-Kadhim",
    titleAr: "الإمام موسى الكاظم",
    mainText:
      "Halal Vibe vous souhaite une fête pleine de patience et de sérénité en l’honneur de l’Imam Musa al-Kadhim (paix sur lui), exemple de maîtrise de soi.",
    arabicText:
      "سلامٌ على الكاظم عليه السلام، نسأل الله أن يرزقنا كظم الغيظ والحلم.",
  },
  "imam-rida": {
    title: "Fête de l’Imam Ali ar-Rida",
    titleAr: "الإمام علي الرضا",
    mainText:
      "En ce jour béni de l’Imam Ali ar-Rida (paix sur lui), Halal Vibe invoque pour vous contentement, satisfaction du décret divin et largesse de miséricorde.",
    arabicText:
      "سلامٌ على الإمام الرضا عليه السلام، نسأل الله أن يرزقنا رضاه ورضوانه.",
  },
  "imam-jawad": {
    title: "Fête de l’Imam Muhammad al-Jawad",
    titleAr: "الإمام محمد الجواد",
    mainText:
      "Halal Vibe vous souhaite une fête emplie de générosité et de bien en mémoire de l’Imam Muhammad al-Jawad (paix sur lui), symbole de largesse.",
    arabicText:
      "سلامٌ على الجواد عليه السلام، نسأل الله أن يفيض علينا من جوده.",
  },
  "imam-hadi": {
    title: "Fête de l’Imam Ali al-Hadi",
    titleAr: "الإمام علي الهادي",
    mainText:
      "En l’honneur de l’Imam Ali al-Hadi (paix sur lui), Halal Vibe invoque pour vous guidée, droiture et protection contre l’égarement.",
    arabicText:
      "سلامٌ على الهادي عليه السلام، نسأل الله أن يهدينا به إلى صراطه.",
  },
  "imam-askari": {
    title: "Fête de l’Imam Hassan al-Askari",
    titleAr: "الإمام الحسن العسكري",
    mainText:
      "Halal Vibe vous souhaite une fête bénie pour l’Imam Hassan al-Askari (paix sur lui), modèle de piété, de patience et de confiance en Allah.",
    arabicText:
      "سلامٌ على العسكري عليه السلام، نسأل الله أن يثبّتنا على ولايته.",
  },
  "imam-mahdi": {
    title: "Fête de l’Imam al-Mahdi",
    titleAr: "الإمام المهدي",
    mainText:
      "En ce jour dédié à l’Imam al-Mahdi (qu’Allah hâte sa délivrance), Halal Vibe invoque pour vous espoir, justice et lumière dans vos vies.",
    arabicText:
      "اللهم عجّل لوليّك الفرج واجعلنا من أنصاره وأعوانه والمستشهدين بين يديه.",
  },
};

export default function CarteFeteScreen() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const cardRef = useRef<View | null>(null);

  const config = useMemo<FeteConfig>(() => {
    if (type && FETES_CONFIG[type]) return FETES_CONFIG[type];
    return {
      title: "Fête religieuse",
      mainText:
        "Halal Vibe vous souhaite une fête religieuse pleine de bénédictions, de paix et de miséricorde pour vous et vos proches.",
    };
  }, [type]);

  const buildMessage = () => {
    const lignes = [
      `Halal Vibe – ${config.title}`,
      "",
      config.mainText,
      config.arabicText ? "" : undefined,
      config.arabicText,
      "",
      "Envoyé à partir de l'application Halal Vibe",
    ].filter(Boolean) as string[];

    return lignes.join("\n");
  };

  const handleCopyText = async () => {
    try {
      await Clipboard.setStringAsync(buildMessage());
      Alert.alert("Copié", "Le message a été copié dans le presse-papiers.");
    } catch {
      Alert.alert("Erreur", "Impossible de copier le message.");
    }
  };

  const handleShareText = async () => {
    try {
      await Share.share({ message: buildMessage() });
    } catch {
      Alert.alert("Erreur", "Impossible de partager le message.");
    }
  };

  const handleShareImage = async () => {
    try {
      if (!cardRef.current) {
        Alert.alert(
          "Erreur",
          "Impossible de capturer la carte pour le moment."
        );
        return;
      }

      const uri = await captureRef(cardRef, {
        format: "png",
        quality: 1,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          "Partage indisponible",
          "Le partage d'image n'est pas disponible sur cet appareil."
        );
        return;
      }

      await Sharing.shareAsync(uri);
    } catch (e) {
      console.log("Erreur partage image carte fête:", e);
      Alert.alert(
        "Erreur",
        "Impossible de partager l'image de la carte pour le moment."
      );
    }
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingBottom: insets.bottom || 8 },
      ]}
    >
      <View
        style={[
          styles.header,
          { paddingTop: (insets.top || 20) + 8, paddingBottom: 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.headerBackText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Carte {config.title}</Text>
      </View>

      <View style={styles.content}>
        <View ref={cardRef} collapsable={false} style={styles.card}>
          <View style={styles.logoRow}>
            <Image source={LOGO} style={styles.logo} />
          </View>

          <Text style={styles.appName}>Halal Vibe</Text>

          <Text style={styles.titleFr}>{config.title}</Text>
          {config.titleAr ? (
            <Text style={styles.titleAr}>{config.titleAr}</Text>
          ) : null}

          <Text style={styles.mainText}>{config.mainText}</Text>

          {config.arabicText ? (
            <Text style={styles.mainTextAr}>{config.arabicText}</Text>
          ) : null}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCopyText}>
            <Text style={styles.actionText}>Copier texte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShareText}>
            <Text style={styles.actionText}>Partager texte</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShareImage}>
            <Text style={styles.actionText}>Partager l'image</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    backgroundColor: "#4E342E",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  headerBackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: "#FFD700",
    borderRadius: 18,
    marginRight: 8,
  },
  headerBackText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  card: {
    width: "100%",
    borderRadius: 20,
    backgroundColor: "#FFFDE7",
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    elevation: 4,
  },
  logoRow: {
    marginBottom: 8,
  },
  logo: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },
  appName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
    marginBottom: 8,
  },
  titleFr: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
  },
  titleAr: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 8,
  },
  mainText: {
    fontSize: 13,
    color: "#333",
    textAlign: "center",
    marginTop: 8,
  },
  mainTextAr: {
    fontSize: 15,
    color: "#333",
    textAlign: "center",
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  actionBtn: {
    backgroundColor: "#4E342E",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 22,
    marginHorizontal: 8,
  },
  actionText: {
    color: "#FFFDE7",
    fontWeight: "600",
    fontSize: 14,
  },
});
