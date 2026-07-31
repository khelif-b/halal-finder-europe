import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { useRouter } from "expo-router";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



const duasMealsSeed = [
  {
    context: "before_eating",
    order: 1,
    text: {
      ar: "بِسْمِ اللهِ",
      fr: "Au nom d’Allah.",
    },
    transliteration: {
      fr: "Bismillâh.",
    },
    reference: "Hadith – invocation avant de manger",
    active: true,
  },
  {
    context: "before_eating",
    order: 2,
    text: {
      ar: "بِسْمِ اللهِ، اللَّهُمَّ بَارِكْ لَنَا فِيهِ، وَارْزُقْنَا خَيْرًا مِنْهُ.",
      fr: "Au nom d’Allah. Ô Allah, bénis‑nous dans ce que Tu nous as accordé et accorde‑nous mieux que cela.",
    },
    transliteration: {
      fr: "Bismillâh, Allâhumma bârik lanâ fîhi, warzuqnâ khayran minhu.",
    },
    reference: "Invocation rapportée dans les livres de fiqh",
    active: true,
  },
  {
    context: "after_eating",
    order: 1,
    text: {
      ar: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا، وَرَزَقَنِيهِ، مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
      fr: "Louange à Allah qui m’a nourri de ce mets et me l’a accordé, sans force ni puissance de ma part.",
    },
    transliteration: {
      fr: "Al‑ḥamdu lillâhi alladhî aṭ‘amanî hâdhâ, wa razaqanîhi, min ghayri ḥawlin minnî wa lâ quwwah.",
    },
    reference: "Hadith – invocation après avoir mangé",
    active: true,
  },
  {
    context: "after_eating",
    order: 2,
    text: {
      ar: "الْحَمْدُ لِلَّهِ كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ.",
      fr: "Louange à Allah, abondante, pure et bénie.",
    },
    transliteration: {
      fr: "Al‑ḥamdu lillâhi kathîran ṭayyiban mubârakan fîh.",
    },
    reference: "Formule de louange rapportée dans les hadiths",
    active: true,
  },
];

export default function SeedDuasMealsScreen() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const router = useRouter();

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const check = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
    };
    check();
  }, []);

  const handleSeed = async () => {
    if (status === "running") return;
    setStatus("running");
    setErrorMsg(null);

    try {
      const colRef = collection(db, "duas");
      for (const dua of duasMealsSeed) {
        await addDoc(colRef, dua);
      }
      setStatus("done");
    } catch (e: any) {
      console.error("Erreur seed duas repas:", e);
      setErrorMsg(String(e?.message || e));
      setStatus("error");
    }
  };

  if (isAdmin === null) {
    return (
      <View style={styles.root}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.root}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Seed des duas avant / après manger</Text>

        {status === "idle" && (
          <Text style={styles.info}>
            Appuie sur le bouton ci‑dessous pour insérer les duas de repas dans
            Firestore (collection "duas").
          </Text>
        )}

        {status === "running" && (
          <View style={styles.row}>
            <ActivityIndicator size="small" color="#FFD700" />
            <Text style={styles.info}>Insertion en cours...</Text>
          </View>
        )}

        {status === "done" && (
          <Text style={styles.success}>
            ✅ Duas repas insérées avec succès.
          </Text>
        )}

        {status === "error" && (
          <Text style={styles.error}>Erreur : {errorMsg}</Text>
        )}

        <TouchableOpacity style={styles.btn} onPress={handleSeed}>
          <Text style={styles.btnText}>
            {status === "running" ? "En cours..." : "Seed duas repas"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.backBtn]}
          onPress={() => router.back()}
        >
          <Text style={styles.btnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  inner: {
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#181c24",
    textAlign: "center",
  },
  info: {
    fontSize: 14,
    color: "#29404e",
    textAlign: "center",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  success: {
    color: "green",
    marginBottom: 10,
    textAlign: "center",
  },
  error: {
    color: "red",
    marginBottom: 10,
    textAlign: "center",
  },
  btn: {
    marginTop: 8,
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 24,
  },
  backBtn: {
    marginTop: 14,
    backgroundColor: "#FFE082",
  },
  btnText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#181c24",
  },
});
