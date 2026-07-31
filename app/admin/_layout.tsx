import React from "react";
import { Stack } from "expo-router";

export default function AdminLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="calendars"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ramadan-start"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ramadan-calendar-shia"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ramadan-calendar-sunnite"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="month-calendar-shia"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="month-calendar-sunni"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}