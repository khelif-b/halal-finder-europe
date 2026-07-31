// app/admin/seed-duas.tsx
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
import { useRouter, useLocalSearchParams } from "expo-router";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type Category = "general" | "sunnite" | "jafarite";

const duasSeed = [
  {
    context: "going_to_mosque",
    order: 1,
    text: {
      ar: "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَفِي سَمْعِي نُورًا، وَفِي بَصَرِي نُورًا، وَمِنْ فَوْقِي نُورًا، وَمِنْ تَحْتِي نُورًا، وَعَنْ يَمِينِي نُورًا، وَعَنْ شِمَالِي نُورًا، وَمِنْ أَمَامِي نُورًا، وَمِنْ خَلْفِي نُورًا، وَاجْعَلْ لِي نُورًا.",
      fr: "Ô Allah, mets une lumière dans mon cœur, sur ma langue, dans mon ouïe, dans ma vue, au‑dessus de moi, au‑dessous de moi, à ma droite, à ma gauche, devant moi et derrière moi, et fais de moi une lumière.",
    },
    transliteration: {
      fr: "Allahumma-j‘al fî qalbî nûran, wa fî lisânî nûran, wa fî sam‘î nûran, wa fî basarî nûran, wa min fawqî nûran, wa min taḥtî nûran, wa ‘an yamînî nûran, wa ‘an shimâlî nûran, wa min amâmî nûran, wa min khalfî nûran, waj‘al lî nûran.",
    },
    reference: "Hadith – invocation en allant à la mosquée",
    active: true,
  },
  {
    context: "going_to_mosque",
    order: 2,
    text: {
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَعَمَلًا مُتَقَبَّلًا وَقَلْبًا خَاشِعًا.",
      fr: "Ô Allah, je Te demande une science utile, une œuvre acceptée et un cœur humble.",
    },
    transliteration: {
      fr: "Allahumma innî as’aluka ‘ilman nâfi‘an, wa ‘amalan mutaqabbalan, wa qalban khâshi‘an.",
    },
    reference: "Formule pieuse inspirée des invocations prophétiques",
    active: true,
  },
  {
    context: "entering_mosque",
    order: 1,
    text: {
      ar: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.",
      fr: "Ô Allah, ouvre pour moi les portes de Ta miséricorde.",
    },
    transliteration: {
      fr: "Allahumma iftaḥ lî abwâba raḥmatik.",
    },
    reference: "Hadith – invocation en entrant dans la mosquée",
    active: true,
  },
  {
    context: "entering_mosque",
    order: 2,
    text: {
      ar: "بِسْمِ اللهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.",
      fr: "Au nom d’Allah, que la prière et la paix soient sur le Messager d’Allah. Ô Allah, ouvre pour moi les portes de Ta miséricorde.",
    },
    transliteration: {
      fr: "Bismillâh, waṣ‑ṣalâtu wa‑s‑salâmu ‘alâ Rasûlillâh, Allahumma iftaḥ lî abwâba raḥmatik.",
    },
    reference: "Hadith – étiquette d’entrée dans la mosquée",
    active: true,
  },
  {
    context: "leaving_mosque",
    order: 1,
    text: {
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.",
      fr: "Ô Allah, je Te demande Ta faveur.",
    },
    transliteration: {
      fr: "Allahumma innî as’aluka min faḍlik.",
    },
    reference: "Hadith – invocation en quittant la mosquée",
    active: true,
  },
  {
    context: "leaving_mosque",
    order: 2,
    text: {
      ar: "بِسْمِ اللهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.",
      fr: "Au nom d’Allah, que la prière et la paix soient sur le Messager d’Allah. Ô Allah, je Te demande Ta faveur.",
    },
    transliteration: {
      fr: "Bismillâh, waṣ‑ṣalâtu wa‑s‑salâmu ‘alâ Rasûlillâh, Allahumma innî as’aluka min faḍlik.",
    },
    reference: "Hadith – étiquette de sortie de la mosquée",
    active: true,
  },
];

export default function SeedDuasScreen() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const router = useRouter();

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const params = useLocalSearchParams<{
    category?: string;
    subCategory?: string;
  }>();

  const selectedCategory: Category =
    params.category === "sunnite" || params.category === "jafarite"
      ? (params.category as Category)
      : "general";

  const selectedSubCategory =
    typeof params.subCategory === "string" ? params.subCategory : "";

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
      for (const dua of duasSeed) {
        await addDoc(colRef, {
          ...dua,
          category: selectedCategory,
          subCategory: selectedSubCategory || null,
        });
      }
      setStatus("done");
    } catch (e: any) {
      console.error("Erreur seed duas:", e);
      setErrorMsg(String(e?.message || e));
      setStatus("error");
    }
  };

  const categoryLabel =
    selectedCategory === "general"
      ? "Général / Neutre"
      : selectedCategory === "sunnite"
      ? "Tradition sunnite"
      : "Jafarites";

  const selectedSubCategoryLabel =
    selectedSubCategory === "duas_diverses"
      ? "Duas diverses"
      : selectedSubCategory || "";

  const fullLabel =
    selectedSubCategoryLabel.length > 0
      ? `${categoryLabel} → ${selectedSubCategoryLabel}`
      : categoryLabel;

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
        <Text style={styles.title}>Insertion de Duas</Text>

        <Text style={styles.info}>Destination : {fullLabel}</Text>

        {status === "idle" && (
          <Text style={styles.info}>
            Appuie sur le bouton ci‑dessous pour insérer les duas dans Firestore
            (collection "duas") avec cette catégorie / sous‑menu.
          </Text>
        )}

        {status === "running" && (
          <View style={styles.row}>
            <ActivityIndicator size="small" color="#FFD700" />
            <Text style={styles.info}>Insertion en cours...</Text>
          </View>
        )}

        {status === "done" && (
          <Text style={styles.success}>✅ Duas insérées avec succès.</Text>
        )}

        {status === "error" && (
          <Text style={styles.error}>Erreur : {errorMsg}</Text>
        )}

        <TouchableOpacity style={styles.btn} onPress={handleSeed}>
          <Text style={styles.btnText}>
            {status === "running" ? "En cours..." : "Insérer ces duas"}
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
