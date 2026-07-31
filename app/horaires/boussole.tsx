// app/horaires/boussole.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Alert,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from "react-native";
import * as Location from "expo-location";
import { Magnetometer } from "expo-sensors";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MECCA_LAT = 21.4225;
const MECCA_LON = 39.8262;

function calculateQiblaAngle(lat1: number, lon1: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1Rad = toRad(lat1);
  const lon1Rad = toRad(lon1);
  const lat2Rad = toRad(MECCA_LAT);
  const lon2Rad = toRad(MECCA_LON);

  const y = Math.sin(lon2Rad - lon1Rad) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(lon2Rad - lon1Rad);

  let brng = Math.atan2(y, x);
  brng = toDeg(brng);
  return (brng + 360) % 360;
}

export default function BoussoleScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const isTablet = screenWidth >= 768;

  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            t("prayer.permission_title"),
            t("prayer.permission_message")
          );
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        const angle = calculateQiblaAngle(
          loc.coords.latitude,
          loc.coords.longitude
        );
        setQiblaAngle(angle);
      }
    })();
  }, [t]);

  useEffect(() => {
    const subscription = Magnetometer.addListener((data) => {
      const { x, y } = data;
      let angle = (Math.atan2(y, x) * 180) / Math.PI;
      angle = angle >= 0 ? angle : angle + 360;
      setHeading(Math.round(angle));
    });
    Magnetometer.setUpdateInterval(250);
    return () => subscription && subscription.remove();
  }, []);

  const isAligned = () => {
    if (qiblaAngle !== null && heading !== null) {
      let diff = Math.abs((qiblaAngle - heading + 360) % 360);
      if (diff > 180) diff = 360 - diff;
      return diff < 10;
    }
    return false;
  };

  return (
    <View style={styles.pageContainer}>
      <Text style={styles.warning}>
        <Text style={styles.underline}>
          {t("prayer.qibla_warning_title", "Attention :")}
        </Text>
        <Text style={styles.italic}>
          {" "}
          {t(
            "prayer.qibla_warning_body",
            "veuillez quand même vérifier cette direction car ce module est en cours de test."
          )}
        </Text>
      </Text>

      <View
        style={[
          styles.centerBlock,
          isTablet && { maxWidth: 600, alignSelf: "center", width: "100%" },
        ]}
      >
        {qiblaAngle !== null && heading !== null ? (
          <>
            <View style={styles.compassContainer}>
              {/* Si tu as un cadran de boussole statique, tu peux le mettre en fond ici */}
              {/* <Image
                source={require("../../assets/compass_background.png")}
                style={styles.compassBackground}
              /> */}

              {/* Flèche unique qui tourne */}
              <Image
                source={require("../../assets/compass_arrow.png")}
                style={[
                  styles.compassArrow,
                  { transform: [{ rotate: `${qiblaAngle - heading}deg` }] },
                ]}
              />
            </View>

            <Text style={styles.qiblaText}>
              {t(
                "prayer.qibla_instruction",
                "Tournez le téléphone pour aligner la flèche avec la direction de la Mecque."
              )}
            </Text>

            {isAligned() ? (
              <>
                <Text style={styles.aligned}>
                  {t(
                    "prayer.qibla_ok",
                    "OK, vous êtes bien orienté !"
                  )}
                </Text>
                <Text style={styles.bigOk}>OK</Text>
              </>
            ) : (
              <Text style={styles.notAligned}>
                {t(
                  "prayer.qibla_not_aligned",
                  "Tournez encore pour viser précisément la Mecque"
                )}
              </Text>
            )}
          </>
        ) : (
          <Text style={styles.error}>
            {t(
              "prayer.qibla_error",
              "Localisation ou capteur non disponible"
            )}
          </Text>
        )}
      </View>

      <View
        style={[
          styles.footerCenter,
          { bottom: (insets.bottom || 20) + 0 },
        ]}
      >
        <TouchableOpacity
          style={styles.returnBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.returnText}>{t("restaurants.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "space-between",
  },
  warning: {
    color: "#e1402a",
    fontWeight: "bold",
    fontSize: 15,
    backgroundColor: "#fff7cf",
    borderColor: "#FFD700",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 60,
    marginBottom: 10,
    marginHorizontal: 10,
    textAlign: "center",
  },
  underline: {
    textDecorationLine: "underline",
    fontWeight: "bold",
    color: "#e1402a",
  },
  italic: {
    fontStyle: "italic",
    color: "#e1402a",
    fontWeight: "400",
  },
  centerBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  compassContainer: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#ffffff", // fond uniforme
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  // Si tu ajoutes une image de fond, décommente :
  // compassBackground: {
  //   ...StyleSheet.absoluteFillObject,
  //   width: undefined,
  //   height: undefined,
  //   resizeMode: "contain",
  // },
  compassArrow: {
    width: 160,
    height: 160,
    resizeMode: "contain",
  },
  qiblaText: {
    marginTop: 22,
    color: "#388e3c",
    fontSize: 19,
    fontWeight: "bold",
    textAlign: "center",
  },
  aligned: {
    marginTop: 18,
    fontWeight: "bold",
    fontSize: 20,
    color: "green",
    textAlign: "center",
  },
  bigOk: {
    marginTop: 10,
    fontSize: 100,
    fontWeight: "900",
    color: "green",
    textAlign: "center",
  },
  notAligned: {
    marginTop: 18,
    fontWeight: "bold",
    fontSize: 19,
    color: "#e1402a",
    textAlign: "center",
  },
  error: {
    color: "red",
    marginTop: 22,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 17,
  },
  footerCenter: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  returnBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 46,
    borderRadius: 28,
  },
  returnText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});
