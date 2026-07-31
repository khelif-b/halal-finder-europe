import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { db } from "../firebaseConfig";
import { getAuth } from "firebase/auth";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const auth = getAuth();

export default function AjoutAvis() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [nom, setNom] = useState<string>("");
  const [dateRepas, setDateRepas] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [note, setNote] = useState<number>(0);
  const [commentaire, setCommentaire] = useState<string>("");

  const choisirNote = (val: number) => setNote(val);

  const onDateChange = (_: DateTimePickerEvent, newDate?: Date) => {
    setShowDatePicker(false);
    if (newDate) setDateRepas(newDate);
  };

  const envoyerAvis = async () => {
    if (!restaurantId || !nom || !note) {
      Alert.alert("Champs requis", "Nom et nombre d'étoiles obligatoires.");
      return;
    }
    try {
      await addDoc(collection(db, "avis"), {
        commentaire,
        nom_utilisateur: nom,
        restaurant_id: restaurantId,
        date: dateRepas.toISOString().slice(0, 10),
        Note: note,
        valide: false,
        createdAt: serverTimestamp(),
      });
      Alert.alert(
        "Avis envoyé",
        "Votre avis sera affiché après validation."
      );
      setTimeout(() => router.back(), 1200);
    } catch (err: any) {
      Alert.alert(
        "Erreur",
        "Impossible d'envoyer l'avis : " + err.message
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "rgb(222,241,237)" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={70}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingBottom: (insets.bottom || 16) + 72 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Votre nom*</Text>
          <TextInput
            placeholder="Nom / Pseudo"
            value={nom}
            onChangeText={setNom}
            style={styles.input}
          />

          <Text style={styles.label}>Date du repas</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Text style={styles.input}>
              {dateRepas.toISOString().slice(0, 10)}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={dateRepas}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onDateChange}
            />
          )}

          <Text style={styles.label}>Note (étoiles)*</Text>
          <View style={{ flexDirection: "row", marginVertical: 8 }}>
            {[1, 2, 3, 4, 5].map((val) => (
              <TouchableOpacity key={val} onPress={() => choisirNote(val)}>
                <Text
                  style={{
                    fontSize: 32,
                    color: val <= note ? "#f4511e" : "#ddd",
                    marginHorizontal: 2,
                  }}
                >
                  {val <= note ? "★" : "☆"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Commentaire</Text>
          <TextInput
            placeholder="Votre commentaire"
            value={commentaire}
            onChangeText={setCommentaire}
            style={[styles.input, { minHeight: 80 }]}
            multiline
            blurOnSubmit={false}
          />

          <View style={{ marginTop: 28 }}>
            <Button
              title="Envoyer l'avis"
              onPress={envoyerAvis}
              color="#f4511e"
            />
          </View>
        </ScrollView>

        {/* Bouton Retour en bas à droite, au-dessus de la barre système */}
        <View
          style={[
            styles.bottomRightContainer,
            { bottom: (insets.bottom || 16) + 8 },
          ]}
        >
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => router.back()}
          >
            <Text style={styles.returnButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    justifyContent: "center",
    backgroundColor: "rgb(222,241,237)",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
    backgroundColor: "#fff",
    fontSize: 15,
  },
  label: {
    marginBottom: 4,
    fontWeight: "bold",
    color: "#181c24",
    fontSize: 15,
  },
  bottomRightContainer: {
    position: "absolute",
    right: 16,
  },
  returnButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  returnButtonText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 15,
  },
});
