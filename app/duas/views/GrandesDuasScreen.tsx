// C:\Autoentrepreneur\halal_finder-eu\app\duas\views\GrandesDuasScreen.tsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import shiaGrandesDuas from "../../../data/shiaGrandesDuasData";

type GrandesDuasScreenProps = {
  navigation: {
    navigate: (route: string, params?: any) => void;
  };
};

function GrandesDuasScreen({ navigation }: GrandesDuasScreenProps) {
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {shiaGrandesDuas.map((dua: any) => (
          <TouchableOpacity
            key={dua.id}
            style={styles.item}
            onPress={() =>
              navigation.navigate("DuaPdf", {
                duaId: dua.id, // ex: "dua_kumayl", "ziyarat-achoura"
              })
            }
          >
            <Text style={styles.itemText}>{dua.title?.fr ?? dua.id}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

// Export par défaut requis par Expo Router
export default GrandesDuasScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "rgb(222,241,237)",
  },
  content: {
    paddingBottom: 32,
  },
  item: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  itemText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a2132",
  },
});