import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";

const Collapsible = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <View>
      <TouchableOpacity onPress={() => setCollapsed(!collapsed)}>
        <Text>{collapsed ? "►" : "▼"} {label}</Text>
      </TouchableOpacity>
      {!collapsed && <View>{children}</View>}
    </View>
  );
};

export default Collapsible;
