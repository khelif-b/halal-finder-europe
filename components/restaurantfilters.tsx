import React, { useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";

type FilterProps = {
  filters: {
    porkfree: boolean;
    alcoholfree: boolean;
    halalcertified: boolean;
    prayerroom: boolean;
  };
  onChange: (newFilters: any) => void;
};

export default function RestaurantFilters({ filters, onChange }: FilterProps) {
  const handleToggle = (key: keyof typeof filters) => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Sans porc :</Text>
        <Switch value={filters.porkfree} onValueChange={() => handleToggle("porkfree")} />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Sans alcool :</Text>
        <Switch value={filters.alcoholfree} onValueChange={() => handleToggle("alcoholfree")} />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Certifié halal :</Text>
        <Switch value={filters.halalcertified} onValueChange={() => handleToggle("halalcertified")} />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Salle de prière :</Text>
        <Switch value={filters.prayerroom} onValueChange={() => handleToggle("prayerroom")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 10, backgroundColor: "white", borderRadius: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 6 },
  label: { fontSize: 16, color: "#333" },
});
