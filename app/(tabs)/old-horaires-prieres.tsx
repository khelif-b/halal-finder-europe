import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export default function HorairePriereScreen() {
  const [pays, setPays] = useState("France");
  const [ville, setVille] = useState("");
  const [horaires, setHoraires] = useState<PrayerTimes | null>(null);
  const [erreur, setErreur] = useState("");
  const [methode, setMethode] = useState("sunnite");

  async function getHoraires() {
    setErreur("");
    setHoraires(null);

    // validation basique de la saisie
    if (!ville.trim()) {
      setErreur("Veuillez renseigner une ville.");
      return;
    }

    try {
      let methodId = 2; // ISNA (standard sunnite)
      if (methode === "jafarite") {
        methodId = 7; // Institut de géophysique, Université de Téhéran
      } else if (methode === "mecque") {
        methodId = 4; // Umm al-Qura, La Mecque
      }

      const url = `https://api.aladhan.com/v1/timingsByCity?city=${ville.trim()}&country=${pays.trim()}&method=${methodId}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.code !== 200 || !data.data?.timings) {
        setErreur("Ville inconnue ou horaires non trouvés.");
        return;
      }

      setHoraires(data.data.timings);
      Keyboard.dismiss();
    } catch (e) {
      console.error(e);
      setErreur("Erreur lors de la récupération des horaires.");
    }
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView style={styles.container}>
        <Text style={styles.titre}>Horaires des prières</Text>

        <TextInput
          placeholder="Entrez le pays"
          value={pays}
          onChangeText={setPays}
          style={styles.input}
        />

        <TextInput
          placeholder="Entrez la ville"
          value={ville}
          onChangeText={setVille}
          style={styles.input}
        />

        <Picker
          selectedValue={methode}
          onValueChange={(val) => setMethode(val)}
          style={styles.picker}
        >
          <Picker.Item label="Sunnite (ISNA)" value="sunnite" />
          <Picker.Item label="Jafarite (Université de Téhéran)" value="jafarite" />
          <Picker.Item label="Umm al-Qura (La Mecque)" value="mecque" />
        </Picker>

        <Button title="Voir les horaires" onPress={getHoraires} />

        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

        {horaires && (
          <View style={styles.horaires}>
            <Text style={styles.horaireText}>Fajr : {horaires.Fajr}</Text>
            <Text style={styles.horaireText}>Dhuhr : {horaires.Dhuhr}</Text>
            <Text style={styles.horaireText}>Asr : {horaires.Asr}</Text>
            <Text style={styles.horaireText}>Maghrib : {horaires.Maghrib}</Text>
            <Text style={styles.horaireText}>Isha : {horaires.Isha}</Text>
          </View>
        )}
      </ScrollView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff" },
  titre: { fontSize: 22, marginBottom: 15, fontWeight: "bold", textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#fafafa",
  },
  picker: {
    marginBottom: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
  },
  horaires: {
    marginTop: 20,
    backgroundColor: "#fdf6e3",
    padding: 15,
    borderRadius: 8,
    elevation: 1,
  },
  horaireText: { fontSize: 16, marginBottom: 4, color: "#333" },
  erreur: { color: "red", marginTop: 10, textAlign: "center" },
});
