import React from "react";
import { Text, TextProps, StyleSheet, useColorScheme } from "react-native";

const Colors = {
  light: {
    text: "#000",
  },
  dark: {
    text: "#fff",
  },
};

interface ThemedTextProps extends TextProps {
  children: React.ReactNode;
}

const ThemedText = ({ style, children, ...props }: ThemedTextProps) => {
  const colorScheme = useColorScheme();
  const color = Colors[colorScheme ?? "light"].text;

  return (
    <Text style={[{ color }, styles.text, style]} {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 16,
  },
});

export default ThemedText;
