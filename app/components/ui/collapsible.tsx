import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface CollapsibleProps {
  label: string;
  children: React.ReactNode;
}

const Collapsible = ({ label, children }: CollapsibleProps) => {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <View>
      <TouchableOpacity onPress={() => setCollapsed(!collapsed)}>
        <Text>{collapsed ? "►" : "▼"} {label}</Text>
      </TouchableOpacity>
      {!collapsed && <View style={{ paddingLeft: 10 }}>{children}</View>}
    </View>
  );
};

export default Collapsible;
