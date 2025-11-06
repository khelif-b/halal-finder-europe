import React from "react";
import { Text, Linking, TouchableOpacity } from "react-native";

const ExternalLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <TouchableOpacity onPress={() => Linking.openURL(href)} >
    <Text style={{color:"#3578e5", textDecorationLine:"underline"}}>{children}</Text>
  </TouchableOpacity>
);

export default ExternalLink;
