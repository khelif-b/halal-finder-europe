// app/admin/ramadan-start.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import {
  setRamadanStartDateKhamenei,
  getRamadanStartDateKhamenei,
  setRamadanStartDateSistani,
  getRamadanStartDateSistani,
  setRamadanStartDateSunniMwl,
  getRamadanStartDateSunniMwl,
  setRamadanCity,
  getRamadanCity,
  setRamadanCountry,
  getRamadanCountry,
  setRamadanMonth,
  getRamadanMonth,
} from "../../lib/ramadanStorage";
import { frToIso, isoToFr } from "../../lib/dateFormat";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



// Formatte "JJMMYYYY" au fur et à mesure en "JJ/MM/AAAA"
function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function AdminRamadanStartScreen() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [khameneiInput, setKhameneiInput] = useState("");
  const [sistaniInput, setSistaniInput] = useState("");
  const [sunniMwlInput, setSunniMwlInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [countryInput, setCountryInput] = useState("");
  const [monthInput, setMonthInput] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (!ok) return;

      try {
        const [
          isoK,
          isoS,
          isoSunni,
          storedCity,
          storedCountry,
          storedMonth,
        ] = await Promise.all([
          getRamadanStartDateKhamenei(),
          getRamadanStartDateSistani(),
          getRamadanStartDateSunniMwl(),
          getRamadanCity(),
          getRamadanCountry(),
          getRamadanMonth(),
        ]);

        if (isoK) setKhameneiInput(isoToFr(isoK));
        if (isoS) setSistaniInput(isoToFr(isoS));
        if (isoSunni) setSunniMwlInput(isoToFr(isoSunni));
        if (storedCity) setCityInput(storedCity);
        if (storedCountry) setCountryInput(storedCountry);
        if (storedMonth) setMonthInput(storedMonth);
      } catch (e) {
        console.log("ERROR LOADING RAMADAN DATES", e);
        setStatus("Erreur de chargement des paramètres.");
      }
    };
    load();
  }, []);

  const save = async () => {
    console.log("SAVE RAMADAN DATES PRESSED", {
      khameneiInput,
      sistaniInput,
      sunniMwlInput,
      cityInput,
      countryInput,
      monthInput,
    });

    try {
      if (khameneiInput.trim()) {
        const iso = frToIso(khameneiInput);
        if (!iso) {
          setStatus("Date Khamenei invalide. Utilise le format JJ/MM/AAAA.");
          return;
        }
        await setRamadanStartDateKhamenei(iso);
      }

      if (sistaniInput.trim()) {
        const iso = frToIso(sistaniInput);
        if (!iso) {
          setStatus("Date Sistani invalide. Utilise le format JJ/MM/AAAA.");
          return;
        }
        await setRamadanStartDateSistani(iso);
      }

      if (sunniMwlInput.trim()) {
        const iso = frToIso(sunniMwlInput);
        if (!iso) {
          setStatus(
            "Date Sunnite (MWL) invalide. Utilise le format JJ/MM/AAAA."
          );
          return;
        }
        await setRamadanStartDateSunniMwl(iso);
      }

      if (!cityInput.trim()) {
        setStatus("Merci d’indiquer une ville pour le calendrier.");
        return;
      }

      await setRamadanCity(cityInput.trim());
      await setRamadanCountry(countryInput.trim() || "");
      await setRamadanMonth(monthInput.trim() || "");

      setStatus("Dates, ville/pays et mois de Ramadan enregistrés.");

      setTimeout(() => {
        router.back();
      }, 800);
    } catch (e) {
      console.log("ERROR SAVING RAMADAN DATES", e);
      setStatus("Erreur lors de l'enregistrement des paramètres.");
    }
  };

  if (isAdmin === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Dates de début de Ramadan</Text>

        <Text style={styles.label}>Suivant Sayyid Ali Khamenei</Text>
        <TextInput
          style={styles.input}
          placeholder="JJ/MM/AAAA"
          keyboardType="numeric"
          value={khameneiInput}
          onChangeText={(text) => setKhameneiInput(formatDateInput(text))}
          maxLength={10}
        />

        <Text style={styles.label}>Suivant Ayatollah Ali al‑Sistani</Text>
        <TextInput
          style={styles.input}
          placeholder="JJ/MM/AAAA"
          keyboardType="numeric"
          value={sistaniInput}
          onChangeText={(text) => setSistaniInput(formatDateInput(text))}
          maxLength={10}
        />

        <Text style={styles.label}>
          Début Ramadan (Sunnite – Muslim World League)
        </Text>
        <TextInput
          style={styles.input}
          placeholder="JJ/MM/AAAA"
          keyboardType="numeric"
          value={sunniMwlInput}
          onChangeText={(text) => setSunniMwlInput(formatDateInput(text))}
          maxLength={10}
        />

        <Text style={styles.title}>Ville, pays et mois pour le calendrier</Text>

        <Text style={styles.label}>Ville</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex. Givors"
          value={cityInput}
          onChangeText={setCityInput}
        />

        <Text style={styles.label}>Pays</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex. France"
          value={countryInput}
          onChangeText={setCountryInput}
        />

        <Text style={styles.label}>
          Mois (ex. 3 pour Ramadan, ou "Ramadan 2026")
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Ex. 3 ou Ramadan 2026"
          value={monthInput}
          onChangeText={setMonthInput}
        />

        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>

      {/* Bloc de boutons en bas, au-dessus de la barre de navigation */}
      <View style={styles.bottomButtons}>
        <View style={styles.buttonWrapper}>
          <Button title="Enregistrer" onPress={save} />
        </View>
        <View style={styles.buttonWrapper}>
          <Button title="Retour" onPress={() => router.back()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: "#FFFDE7",
    paddingBottom: 24, // un peu de marge pour la barre Android
  },
  content: {
    flex: 1,
  },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  label: { fontSize: 16, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    marginTop: 4,
  },
  status: {
    marginTop: 12,
    fontSize: 14,
    textAlign: "center",
  },
  bottomButtons: {
    marginTop: 16,
    gap: 8,
  },
  buttonWrapper: {
    marginBottom: 4,
  },
});