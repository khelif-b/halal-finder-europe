import React from 'react';
import { ScrollView, StyleSheet, View, ViewProps } from 'react-native';

interface ParallaxScrollViewProps extends ViewProps {
  children: React.ReactNode;
}

const ParallaxScrollView = ({ children, style, ...props }: ParallaxScrollViewProps) => {
  return (
    <ScrollView style={[styles.scrollView, style]} {...props}>
      <View style={styles.container}>{children}</View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 10,
  },
});

export default ParallaxScrollView;
