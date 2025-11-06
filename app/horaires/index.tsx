import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  Keyboard,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";

interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

// Coordonnées de la Kaaba, La Mecque
const MECCA_LAT = 21.4225;
const MECCA_LON = 39.8262;

// Calcul azimut entre GPS utilisateur et La Mecque
function calculateQiblaAngle(lat1: number, lon1: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1Rad = toRad(lat1);
  const lon1Rad = toRad(lon1);
  const lat2Rad = toRad(MECCA_LAT);
  const lon2Rad = toRad(MECCA_LON);

  const y = Math.sin(lon2Rad - lon1Rad) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(lon2Rad - lon1Rad);

  let brng = Math.atan2(y, x);
  brng = toDeg(brng);
  return (brng + 360) % 360; // Normaliser 0-360
}

export default function HorairePriereScreen() {
  const router = useRouter();
  const [pays, setPays] = useState("France");
  const [ville, setVille] = useState("");
  const [horaires, setHoraires] = useState<PrayerTimes | null>(null);
  const [erreur, setErreur] = useState("");
  const [methode, setMethode] = useState("sunnite");
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission refusée",
            "Pour afficher la direction de La Mecque, autorisez l'accès à la localisation."
          );
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      }
    })();
  }, []);

  async function getHoraires() {
    setErreur("");
    setHoraires(null);
    setQiblaAngle(null);

    if (!ville.trim()) {
      setErreur("Veuillez renseigner une ville.");
      return;
    }

    try {
      let methodId = 2;
      if (methode === "jafarite") methodId = 7;
      else if (methode === "mecque") methodId = 4;

      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
        ville.trim()
      )}&country=${encodeURIComponent(pays.trim())}&method=${methodId}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.code !== 200 || !data.data?.timings) {
        setErreur("Ville inconnue ou horaires non trouvés.");
        return;
      }
      setHoraires(data.data.timings);
      Keyboard.dismiss();

      if (location) {
        const angle = calculateQiblaAngle(location.latitude, location.longitude);
        setQiblaAngle(angle);
      } else {
        setQiblaAngle(null);
      }
    } catch (e) {
      console.error(e);
      setErreur("Erreur lors de la récupération des horaires.");
    }
  }

  return (
    <View style={styles.pageContainer}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titre}>Horaires des prières</Text>

        <TextInput
          placeholder="Entrez le pays"
          value={pays}
          onChangeText={setPays}
          style={styles.input}
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="Entrez la ville"
          value={ville}
          onChangeText={setVille}
          style={styles.input}
          placeholderTextColor="#aaa"
        />

        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={methode}
            onValueChange={(val) => setMethode(val)}
            style={styles.picker}
            dropdownIconColor="#FFD700"
          >
            <Picker.Item label="Sunnite (ISNA)" value="sunnite" color="#fff" />
            <Picker.Item label="Jafarite (Université de Téhéran)" value="jafarite" color="#fff" />
            <Picker.Item label="Umm al-Qura (La Mecque)" value="mecque" color="#fff" />
          </Picker>
        </View>

        <View style={{ marginVertical: 20 }}>
          <Button title="Voir les horaires" color="#FFD700" onPress={getHoraires} />
        </View>

        {erreur ? <Text style={styles.error}>{erreur}</Text> : null}

        {horaires && (
          <View style={styles.horaires}>
            <Text style={styles.horaireText}>Fajr : {horaires.Fajr}</Text>
            <Text style={styles.horaireText}>Dhuhr : {horaires.Dhuhr}</Text>
            <Text style={styles.horaireText}>Asr : {horaires.Asr}</Text>
            <Text style={styles.horaireText}>Maghrib : {horaires.Maghrib}</Text>
            <Text style={styles.horaireText}>Isha : {horaires.Isha}</Text>
          </View>
        )}

        {qiblaAngle !== null && (
          <View style={styles.qiblaBox}>
            <Text style={styles.qiblaText}>
              Direction de La Mecque : {Math.round(qiblaAngle)}°
            </Text>
            <View style={styles.arrowContainer}>
              <Image
                source={require("../../assets/compass_arrow.png")}
                style={[styles.arrow, { transform: [{ rotate: `${qiblaAngle}deg` }] }]}
              />
            </View>
          </View>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.returnBtn} onPress={() => router.replace("/accueil")}>
          <Text style={styles.returnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "#181c24",
    justifyContent: "space-between",
  },
  container: {
    padding: 20,
    paddingBottom: 100,
  },
  titre: {
    fontSize: 22,
    marginBottom: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFD700",
  },
  input: {
    borderWidth: 1,
    borderColor: "#379e66",
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#222944",
    color: "#fff",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#379e66",
    borderRadius: 8,
    backgroundColor: "#222944",
    marginBottom: 12,
    overflow: "hidden",
  },
  picker: {
    color: "#fff",
    backgroundColor: "#222944",
    fontWeight: "bold",
    width: "100%",
    paddingHorizontal: 8,
  },
  horaires: {
    marginTop: 15,
    backgroundColor: "#2d3352",
    padding: 15,
    borderRadius: 8,
    elevation: 1,
  },
  horaireText: {
    fontSize: 18,
    marginBottom: 6,
    color: "#FFD700",
    textAlign: "center",
    fontWeight: "500",
  },
  qiblaBox: {
    marginTop: 14,
    backgroundColor: "#222944",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#379e66",
  },
  qiblaText: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
  },
  arrowContainer: {
    marginTop: 10,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  arrow: {
    width: 50,
    height: 50,
  },
  error: {
    color: "red",
    marginTop: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  returnBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 70,
    borderRadius: 28,
  },
  returnText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});
