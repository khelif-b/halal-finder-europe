// app/(tabs)/_layout.tsx
import React from "react";
import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

export default function Layout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#4CAF50",
        tabBarInactiveTintColor: "gray",
        headerShown: true,
        headerStyle: {
          backgroundColor: "#FFFDE7",
        },
        headerTitleAlign: "center",
        tabBarStyle: {
          backgroundColor: "#FFFDE7",
        },
      }}
    >
      <Tabs.Screen
        name="restaurants"
        options={{
          title: t("menu.restaurants"),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <FontAwesome name="cutlery" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mosquees"
        options={{
          title: t("menu.mosques"),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <FontAwesome name="building" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
