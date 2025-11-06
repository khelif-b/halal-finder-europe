import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#4CAF50",
        tabBarInactiveTintColor: "gray",
        headerShown: true,
        tabBarStyle: {
          backgroundColor: "#FFFDE7",
        },
      }}
    >
      <Tabs.Screen
        name="restaurants"
        options={{
          title: "Restaurants",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <FontAwesome name="cutlery" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mosquees"
        options={{
          title: "Mosquées",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <FontAwesome name="building" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
