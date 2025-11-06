import React from "react";
import { View, ViewProps, StyleSheet, useColorScheme } from "react-native";

const Colors = {
  light: "#fff",
  dark: "#000",
};

const ThemedView = ({ style, children, ...props }: ViewProps & {children: React.ReactNode}) => {
  const colorScheme = useColorScheme();
  return (
    <View style={[{backgroundColor: Colors[colorScheme ?? "light"]}, style, styles.container]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({container: {flex: 1}});

export default ThemedView;
