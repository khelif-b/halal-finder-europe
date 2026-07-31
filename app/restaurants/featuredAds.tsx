// app/restaurants/featuredAds.tsx
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";

export type RestaurantFeaturedAd = {
  id: string;
  active: boolean;
  priority: number;
  title: string;
  slogan: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  website: string;
  restaurantId: string | null;
  mediaType: "none" | "image" | "video";
  mediaUrl: string | null;
  cities: string[];
  departments: string[];
};

const FeaturedBadge: React.FC = () => {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.featuredBadge, { opacity }]}>
      <Text style={styles.featuredBadgeText}>Mise en avant</Text>
    </Animated.View>
  );
};

export function FeaturedAdCard({
  ad,
  onPressDetails,
}: {
  ad: RestaurantFeaturedAd;
  onPressDetails?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.featuredCard}
      onPress={onPressDetails}
    >
      <View style={styles.featuredContent}>
        <Text style={styles.featuredTitle} numberOfLines={1}>
          {ad.title}
        </Text>
        {ad.slogan ? (
          <Text style={styles.featuredSlogan} numberOfLines={2}>
            {ad.slogan}
          </Text>
        ) : null}
        {(ad.address || ad.postalCode || ad.city) && (
          <Text style={styles.featuredAddress} numberOfLines={1}>
            {ad.address} {ad.postalCode} {ad.city}
          </Text>
        )}
        {ad.phone ? (
          <Text style={styles.featuredMeta} numberOfLines={1}>
            {ad.phone}
          </Text>
        ) : null}
        {ad.website ? (
          <Text style={styles.featuredMeta} numberOfLines={1}>
            {ad.website}
          </Text>
        ) : null}

        <View style={styles.featuredBadgeRow}>
          <FeaturedBadge />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: "#29404e",
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
  },
  featuredContent: {
    flex: 1,
  },
  featuredTitle: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  featuredSlogan: {
    color: "#e5e7eb",
    fontSize: 13,
    marginBottom: 4,
  },
  featuredAddress: {
    color: "#cbd5f5",
    fontSize: 12,
    marginBottom: 2,
  },
  featuredMeta: {
    color: "#9ca3af",
    fontSize: 11,
  },
  featuredBadgeRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "flex-end", // badge en bas à droite
  },
  featuredBadge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  featuredBadgeText: {
    color: "#111827",
    fontSize: 10,
    fontWeight: "bold",
  },
});