// app/duas/shia-rattrapage-compteur.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const STORAGE_KEY_PRAYERS_DAYS = "@rattrapage_prayers_days";
const STORAGE_KEY_RAMADAN = "@rattrapage_ramadan_days";

const DAYS_PER_YEAR = 365;
const MONTHS_PER_YEAR = 12;
const DAYS_PER_MONTH = DAYS_PER_YEAR / MONTHS_PER_YEAR;

function computeDaysFromMonths(months: number): number {
  if (months <= 0) return 0;
  const raw = months * DAYS_PER_MONTH;
  const entier = Math.floor(raw);
  const decimal = raw - entier;
  if (decimal >= 0.1) {
    return entier + 1;
  }
  return entier;
}

export default function ShiaRattrapageCompteur() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [prayersMonthsInput, setPrayersMonthsInput] = useState("");
  const [prayersDaysRemaining, setPrayersDaysRemaining] = useState(0);

  const [ramadanDays, setRamadanDays] = useState(0);
  const [inputRamadan, setInputRamadan] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const prayersDays = await AsyncStorage.getItem(STORAGE_KEY_PRAYERS_DAYS);
      const ramadan = await AsyncStorage.getItem(STORAGE_KEY_RAMADAN);

      if (prayersDays !== null) {
        setPrayersDaysRemaining(parseInt(prayersDays, 10) || 0);
      }
      if (ramadan !== null) {
        setRamadanDays(parseInt(ramadan, 10) || 0);
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
    }
  };

  const savePrayersDays = async (days: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_PRAYERS_DAYS, days.toString());
    } catch (error) {
      console.error("Erreur sauvegarde prières:", error);
    }
  };

  const saveRamadanDays = async (days: number) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_RAMADAN, days.toString());
    } catch (error) {
      console.error("Erreur sauvegarde ramadan:", error);
    }
  };

  const handleSetPrayersMonths = () => {
    const value = parseInt(prayersMonthsInput, 10);
    if (isNaN(value) || value < 0) {
      Alert.alert("Erreur", "Entrez un nombre de mois valide.");
      return;
    }
    const days = computeDaysFromMonths(value);
    setPrayersDaysRemaining(days);
    savePrayersDays(days);
    setPrayersMonthsInput("");
  };

  const handleSetRamadan = () => {
    const value = parseInt(inputRamadan, 10);
    if (isNaN(value) || value < 0) {
      Alert.alert("Erreur", "Entrez un nombre de jours valide.");
      return;
    }
    setRamadanDays(value);
    saveRamadanDays(value);
    setInputRamadan("");
  };

  const adjustPrayersDays = (delta: number) => {
    const newValue = Math.max(0, prayersDaysRemaining + delta);
    setPrayersDaysRemaining(newValue);
    savePrayersDays(newValue);
  };

  const adjustRamadan = (delta: number) => {
    const newValue = Math.max(0, ramadanDays + delta);
    setRamadanDays(newValue);
    saveRamadanDays(newValue);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Compteur Rattrapage</Text>

        <Text style={styles.sectionTitle}>Prières à rattraper</Text>
        <Text style={styles.helperText}>
          Indique le nombre de mois de prières à rattraper, le compteur
          calculera le nombre de jours restants.
        </Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nombre de mois"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={prayersMonthsInput}
            onChangeText={setPrayersMonthsInput}
          />
          <TouchableOpacity
            style={styles.setBtn}
            onPress={handleSetPrayersMonths}
          >
            <Text style={styles.setBtnText}>Définir</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.counterContainer}>
          <Text style={styles.counterLabel}>Jours restants :</Text>
          <View style={styles.counterControls}>
            <TouchableOpacity
              style={styles.btnMinus}
              onPress={() => adjustPrayersDays(-1)}
            >
              <Text style={styles.btnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{prayersDaysRemaining}</Text>
            <TouchableOpacity
              style={styles.btnPlus}
              onPress={() => adjustPrayersDays(1)}
            >
              <Text style={styles.btnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ramadan à rattraper</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nombre de jours"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={inputRamadan}
            onChangeText={setInputRamadan}
          />
          <TouchableOpacity style={styles.setBtn} onPress={handleSetRamadan}>
            <Text style={styles.setBtnText}>Définir</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.counterContainer}>
          <Text style={styles.counterLabel}>Jours restants :</Text>
          <View style={styles.counterControls}>
            <TouchableOpacity
              style={styles.btnMinus}
              onPress={() => adjustRamadan(-1)}
            >
              <Text style={styles.btnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{ramadanDays}</Text>
            <TouchableOpacity
              style={styles.btnPlus}
              onPress={() => adjustRamadan(1)}
            >
              <Text style={styles.btnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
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
  helperText: {
    fontSize: 13,
    color: "#f5f5f5",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: "#262b36",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#3a3f4b",
    marginRight: 12,
  },
  setBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  setBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#181c24",
  },
  counterContainer: {
    backgroundColor: "#262b36",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#3a3f4b",
  },
  counterLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 12,
  },
  counterControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  btnMinus: {
    backgroundColor: "#FFD700",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  btnPlus: {
    backgroundColor: "#FFD700",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#181c24",
  },
  counterValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFD700",
    marginHorizontal: 30,
    minWidth: 60,
    textAlign: "center",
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
