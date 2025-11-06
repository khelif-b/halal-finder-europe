import { useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";

export default function HorairePriere() {
  const [ville, setVille] = useState("");
  const [horaires, setHoraires] = useState(null);
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  async function getHoraires() {
    if (!ville.trim()) {
      setErreur("Veuillez entrer une ville.");
      return;
    }

    setErreur("");
    setHoraires(null);
    setLoading(true);

    try {
      const url = `https://api.pray.zone/v2/times/today.json?city=${ville}&country=France`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.results) {
        setErreur("Ville inconnue ou horaires non disponibles.");
        setLoading(false);
        return;
      }

      setHoraires(data.results.datetime[0].times);
    } catch (e) {
      setErreur("Erreur lors de la récupération des données.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titre}>Horaires des prières 🕌</Text>

      <TextInput
        placeholder="Entrez la ville (ex : Paris)"
        value={ville}
        onChangeText={setVille}
        style={styles.input}
      />

      <Button title="Voir les horaires" onPress={getHoraires} color="#4CAF50" />

      {loading && (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />
      )}

      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

      {horaires && (
        <View style={styles.horaires}>
          <Text>Fajr : {horaires.Fajr}</Text>
          <Text>Dhuhr : {horaires.Dhuhr}</Text>
          <Text>Asr : {horaires.Asr}</Text>
          <Text>Maghrib : {horaires.Maghrib}</Text>
          <Text>Isha : {horaires.Isha}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFDE7", padding: 20 },
  titre: {
    fontSize: 22,
    marginBottom: 15,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
  },
  input: {
    borderWidth: 1,
    borderColor: "#BDBDBD",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    backgroundColor: "#FFF",
  },
  horaires: {
    marginTop: 20,
    backgroundColor: "#F9FBE7",
    padding: 15,
    borderRadius: 10,
  },
  erreur: { color: "red", marginTop: 15, textAlign: "center" },
});
