import React from "react";
import { Text, Linking, TouchableOpacity } from "react-native";

interface ExternalLinkProps {
  href: string;
  children: React.ReactNode;
}

const ExternalLink = ({ href, children }: ExternalLinkProps) => {
  return (
    <TouchableOpacity onPress={() => Linking.openURL(href)}>
      <Text style={{ color: "#3578e5", textDecorationLine: "underline" }}>
        {children}
      </Text>
    </TouchableOpacity>
  );
};

export default ExternalLink;
