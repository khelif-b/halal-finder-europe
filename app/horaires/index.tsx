// app/horaires/index.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";


// ================== types ==================


interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}


type PrayerSoundType = "none" | "adhan" | "bip";


type PrayerSoundPrefs = {
  Fajr: PrayerSoundType;
  Dhuhr: PrayerSoundType;
  Asr: PrayerSoundType;
  Maghrib: PrayerSoundType;
  Isha: PrayerSoundType;
};


const PRAYER_SOUND_PREFS_KEY = "prayer_sound_prefs";


// localisation globale (partagée avec signup / restaurants / mosquées)
const LOCATION_CITY_KEY = "@hf_city";
const LOCATION_COORDS_KEY = "@hf_coords";


// ================== qibla ==================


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


// ================== méthodes ==================


type MethodeId =
  | "isna"
  | "mecque"
  | "jafarite"
  | "mwl"
  | "egypt"
  | "karachi"
  | "gulf"
  | "kuwait"
  | "qatar"
  | "singapore"
  | "turkey"
  | "moonsighting"
  | "dubai"
  | "jordan";


const methodeToAladhanId: Record<MethodeId, number> = {
  isna: 2,
  mecque: 4,
  jafarite: 7,
  mwl: 3,
  egypt: 5,
  karachi: 1,
  gulf: 8,
  kuwait: 9,
  qatar: 10,
  singapore: 11,
  turkey: 13,
  moonsighting: 12,
  dubai: 14,
  jordan: 6,
};


const PRAYER_METHOD_KEY = "prayer_calc_method";
const PRAYER_CITY_KEY = "prayer_city_input";
const PRAYER_COUNTRY_KEY = "prayer_country_input";


// ================== Notifications helpers ==================


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


async function askNotificationPermission() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    return newStatus === "granted";
  }
  return true;
}


function timeStringToDateToday(time: string): Date | null {
  const clean = time.split(" ")[0];
  const [hh, mm] = clean.split(":").map(Number);
  if (isNaN(hh) || isNaN(mm)) return null;
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d;
}


function todayDateForTimeIfFuture(time: string): Date | null {
  const base = timeStringToDateToday(time);
  if (!base) return null;
  const now = new Date();
  if (base.getTime() <= now.getTime()) return null;
  return base;
}


async function schedulePrayerNotifications(
  horaires: PrayerTimes,
  prefs: PrayerSoundPrefs
) {
  const granted = await askNotificationPermission();
  if (!granted) return;


  const entries: Array<keyof PrayerTimes> = [
    "Fajr",
    "Dhuhr",
    "Asr",
    "Maghrib",
    "Isha",
  ];


  for (const key of entries) {
    const pref = prefs[key];
    if (pref === "none") continue;


    const date = todayDateForTimeIfFuture(horaires[key]);
    if (!date) continue;


    let soundName: string | undefined = undefined;


    if (Platform.OS === "ios") {
      // iOS : garder les sons personnalisés
      if (pref === "adhan") {
        soundName = "adhan.mp3";
      } else if (pref === "bip") {
        soundName = "bip.mp3";
      } else {
        soundName = "default";
      }
    } else {
      // Android : utiliser le son système de notification (bip système)
      // quel que soit le choix adhan / bip
      soundName = undefined;
    }


    const channelId =
      Platform.OS === "android"
        ? "default"
        : undefined;


    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Heure de ${key}`,
        body: `C'est l'heure de la prière de ${key}.`,
        sound: soundName,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId,
      },
    });
  }
}


// ================== Composant principal ==================


export default function HorairePriereScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { setAdsEnabled } = useAds();


  const isTablet = screenWidth >= 768;


  const [horaires, setHoraires] = useState<PrayerTimes | null>(null);
  const [erreur, setErreur] = useState("");
  const [methode, setMethode] = useState<MethodeId>("isna");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);


  const [cityInput, setCityInput] = useState<string>("");
  const [countryInput, setCountryInput] = useState<string>("");


  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);


  const [soundPrefs, setSoundPrefs] = useState<PrayerSoundPrefs>({
    Fajr: "none",
    Dhuhr: "none",
    Asr: "none",
    Maghrib: "none",
    Isha: "none",
  });


  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);


  // charger prefs (méthode, ville, pays, sons + ville/coords globales si dispo)
  useEffect(() => {
    const loadStoredPrefs = async () => {
      try {
        const [
          storedMethod,
          storedCity,
          storedCountry,
          storedSoundPrefs,
          globalCity,
          globalCoords,
        ] = await Promise.all([
          AsyncStorage.getItem(PRAYER_METHOD_KEY),
          AsyncStorage.getItem(PRAYER_CITY_KEY),
          AsyncStorage.getItem(PRAYER_COUNTRY_KEY),
          AsyncStorage.getItem(PRAYER_SOUND_PREFS_KEY),
          AsyncStorage.getItem(LOCATION_CITY_KEY),
          AsyncStorage.getItem(LOCATION_COORDS_KEY),
        ]);


        if (storedMethod) setMethode(storedMethod as MethodeId);
        if (storedCity) {
          setCityInput(storedCity);
        } else if (globalCity) {
          setCityInput(globalCity);
        }
        if (storedCountry) setCountryInput(storedCountry);


        if (storedSoundPrefs) {
          try {
            const parsed = JSON.parse(storedSoundPrefs) as PrayerSoundPrefs;
            setSoundPrefs(parsed);
          } catch (e) {
            console.warn("Erreur parse prefs son prière", e);
          }
        }


        if (globalCoords) {
          try {
            const parsed = JSON.parse(globalCoords) as {
              lat: number;
              lng: number;
            };
            if (
              typeof parsed.lat === "number" &&
              typeof parsed.lng === "number"
            ) {
              const coords = {
                latitude: parsed.lat,
                longitude: parsed.lng,
              };
              setLocation(coords);
              const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
              setQiblaAngle(angle);
            }
          } catch (e) {
            console.warn("Erreur parse coords globales prière", e);
          }
        }
      } catch (e) {
        console.warn("Erreur chargement prefs prière", e);
      } finally {
        setPrefsLoaded(true);
      }
    };
    loadStoredPrefs();
  }, []);


  const setPrayerSound = async (
    key: keyof PrayerSoundPrefs,
    value: PrayerSoundType
  ) => {
    const updated = { ...soundPrefs, [key]: value };
    setSoundPrefs(updated);
    try {
      await AsyncStorage.setItem(
        PRAYER_SOUND_PREFS_KEY,
        JSON.stringify(updated)
      );
    } catch (e) {
      console.warn("Erreur sauvegarde prefs son prière", e);
    }
  };


  const fetchLocation = async () => {
    try {
      setLoadingLocation(true);
      setLocationDenied(false);
      setErreur("");


      if (Platform.OS === "web") {
        setErreur(
          t(
            "prayer.error_web_location",
            "Localisation non supportée sur le web."
          )
        );
        return;
      }


      const storedCoords = await AsyncStorage.getItem(LOCATION_COORDS_KEY);
      if (storedCoords) {
        try {
          const parsed = JSON.parse(storedCoords) as {
            lat: number;
            lng: number;
          };
          if (
            typeof parsed.lat === "number" &&
            typeof parsed.lng === "number"
          ) {
            const coords = {
              latitude: parsed.lat,
              longitude: parsed.lng,
            };
            setLocation(coords);
            const angle = calculateQiblaAngle(
              coords.latitude,
              coords.longitude
            );
            setQiblaAngle(angle);


            const globalCity = await AsyncStorage.getItem(LOCATION_CITY_KEY);
            if (globalCity && !cityInput) {
              setCityInput(globalCity);
            }


            return;
          }
        } catch (e) {
          console.warn("Erreur parse storedCoords dans fetchLocation", e);
        }
      }


      const { status, canAskAgain } =
        await Location.requestForegroundPermissionsAsync();


      if (status !== "granted") {
        setLocationDenied(!canAskAgain);
        Alert.alert(
          t("prayer.permission_title"),
          t("prayer.permission_message")
        );
        return;
      }


      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setLocation(coords);


      const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
      setQiblaAngle(angle);


      const addresses = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });


      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        const detectedCity =
          addr.city || addr.subregion || addr.region || "";
        const detectedCountry = addr.country || "";


        setCity(detectedCity || null);


        if (!cityInput && detectedCity) {
          setCityInput(detectedCity);
          try {
            await AsyncStorage.setItem(PRAYER_CITY_KEY, detectedCity);
          } catch (e) {
            console.warn("Erreur sauvegarde ville auto", e);
          }
        }
        if (!countryInput && detectedCountry) {
          setCountryInput(detectedCountry);
          try {
            await AsyncStorage.setItem(PRAYER_COUNTRY_KEY, detectedCountry);
          } catch (e) {
            console.warn("Erreur sauvegarde pays auto", e);
          }
        }
      }
    } catch (e) {
      console.error(e);
      setErreur(
        t(
          "prayer.error_fetch_location",
          "Impossible de récupérer la position."
        )
      );
    } finally {
      setLoadingLocation(false);
    }
  };


  useEffect(() => {
    if (!prefsLoaded) return;


    if (!location) {
      fetchLocation();
    } else {
      setLoadingLocation(false);
    }
  }, [prefsLoaded, t]);


  const handleChangeMethode = async (val: MethodeId) => {
    try {
      setMethode(val);
      await AsyncStorage.setItem(PRAYER_METHOD_KEY, val);
    } catch (e) {
      console.warn("Erreur sauvegarde méthode prière", e);
    }
  };


  const handleChangeCity = async (value: string) => {
    setCityInput(value);
    try {
      await AsyncStorage.setItem(PRAYER_CITY_KEY, value);
    } catch (e) {
      console.warn("Erreur sauvegarde ville prière", e);
    }
  };


  const handleChangeCountry = async (value: string) => {
    setCountryInput(value);
    try {
      await AsyncStorage.setItem(PRAYER_COUNTRY_KEY, value);
    } catch (e) {
      console.warn("Erreur sauvegarde pays prière", e);
    }
  };


  async function getHoraires() {
    setErreur("");
    setHoraires(null);


    const methodId = methodeToAladhanId[methode];


    try {
      setLoadingTimes(true);


      let url: string;


      if (cityInput.trim().length > 0) {
        const cityParam = encodeURIComponent(cityInput.trim());
        const countryParam = encodeURIComponent(countryInput.trim());


        if (countryParam) {
          url = `https://api.aladhan.com/v1/timingsByCity?city=${cityParam}&country=${countryParam}&method=${methodId}`;
        } else {
          url = `https://api.aladhan.com/v1/timingsByAddress?address=${cityParam}&method=${methodId}`;
        }
      } else {
        if (!location) {
          setErreur(
            t(
              "prayer.error_no_location",
              "Position non disponible. Vérifiez vos permissions de localisation."
            )
          );
          return;
        }


        url = `https://api.aladhan.com/v1/timings?latitude=${location.latitude}&longitude=${location.longitude}&method=${methodId}`;
      }


      const response = await fetch(url);
      const data = await response.json();


      if (data.code !== 200 || !data.data?.timings) {
        setErreur(t("prayer.error_not_found"));
        return;
      }


      const timings = data.data.timings as PrayerTimes;
      setHoraires(timings);


      await schedulePrayerNotifications(timings, soundPrefs);
    } catch (e) {
      console.error(e);
      setErreur(t("prayer.error_fetch"));
    } finally {
      setLoadingTimes(false);
    }
  }


  useEffect(() => {
    if (!prefsLoaded) return;
    if (loadingLocation) return;
    if (loadingTimes) return;
    if (horaires) return;
    if (erreur) return;


    if (cityInput.trim().length > 0 || location) {
      getHoraires();
    }
  }, [
    prefsLoaded,
    loadingLocation,
    loadingTimes,
    cityInput,
    location,
    horaires,
    erreur,
  ]);


  const handleRetryLocation = async () => {
    if (locationDenied) {
      Alert.alert(
        t("prayer.permission_title"),
        t(
          "prayer.permission_open_settings",
          "Pour réactiver la géolocalisation, ouvrez les paramètres de l'application."
        ),
        [
          {
            text: t("common.cancel", "Annuler"),
            style: "cancel",
          },
          {
            text: t("prayer.open_settings", "Ouvrir les paramètres"),
            onPress: () => Linking.openSettings(),
          },
        ]
      );
    } else {
      await fetchLocation();
    }
  };


  return (
    <View style={styles.pageContainer}>
      <View
        style={{
          position: "absolute",
          top: (insets.top || 0) + 4,
          left: 8,
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backBtnText}>
            ◀ {t("restaurants.back")}
          </Text>
        </TouchableOpacity>
      </View>


      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: (insets.top || 20) + 24,
            paddingBottom: (insets.bottom || 20) + 40,
          },
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: 20 }} />
        <Text style={styles.titre}>{t("prayer.title")}</Text>


        {/* Bouton Activer la localisation */}
        <View style={styles.locationActivatorBlock}>
          <TouchableOpacity
            style={[
              styles.locationActivatorButton,
              loadingLocation && styles.locationActivatorButtonDisabled,
            ]}
            onPress={async () => {
              try {
                setLoadingLocation(true);
                setErreur("");

                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                  Alert.alert(
                    "Localisation refusée",
                    "Vous pourrez toujours saisir une ville manuellement et modifier ce choix plus tard dans les réglages."
                  );
                  setLoadingLocation(false);
                  return;
                }

                const loc = await Location.getCurrentPositionAsync({});
                const geocode = await Location.reverseGeocodeAsync({
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                });

                const cityName =
                  geocode[0]?.city ||
                  geocode[0]?.subregion ||
                  geocode[0]?.region ||
                  null;

                if (cityName) {
                  await AsyncStorage.setItem(LOCATION_CITY_KEY, cityName);
                  setCity(cityName);
                  if (!cityInput) {
                    setCityInput(cityName);
                  }
                }

                const coords = {
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                };

                await AsyncStorage.setItem(
                  LOCATION_COORDS_KEY,
                  JSON.stringify({
                    lat: coords.latitude,
                    lng: coords.longitude,
                  })
                );

                setLocation(coords);
                const angle = calculateQiblaAngle(coords.latitude, coords.longitude);
                setQiblaAngle(angle);
              } catch (e) {
                console.log("Erreur localisation horaires:", e);
                Alert.alert(
                  "Erreur",
                  "Un problème est survenu lors de la détection de votre localisation."
                );
              } finally {
                setLoadingLocation(false);
              }
            }}
            disabled={loadingLocation}
          >
            <Text style={styles.locationActivatorButtonText}>
              {loadingLocation ? "Détection en cours..." : "📍 Activer la localisation"}
            </Text>
          </TouchableOpacity>
        </View>


        {loadingLocation ? (
          <View style={styles.locationRow}>
            <ActivityIndicator color="#379e66" />
            <Text style={styles.locationText}>
              {t(
                "prayer.loading_location",
                "Récupération de votre position..."
              )}
            </Text>
          </View>
        ) : location ? (
          <Text style={styles.locationText}>
            {t("prayer.location_ok", "Position détectée")} (
            {location.latitude.toFixed(3)}, {location.longitude.toFixed(3)})
            {city ? ` – ${city}` : ""}
          </Text>
        ) : (
          <>
            <Text style={styles.error}>
              {t(
                "prayer.error_no_location",
                "Position non disponible. Vérifiez vos permissions de localisation."
              )}
            </Text>
            <View style={{ marginTop: 8 }}>
              <TouchableOpacity
                style={styles.horairesBtn}
                onPress={handleRetryLocation}
                activeOpacity={0.7}
              >
                <Text style={styles.horairesBtnText}>
                  {t(
                    "prayer.reenable_location",
                    "Réactiver la géolocalisation"
                  )}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}


        <View style={{ marginTop: 8, marginBottom: 6 }}>
          <Text style={styles.locationText}>
            {t(
              "prayer.city_manual_hint",
              "Vous pouvez aussi saisir une ville précise (facultatif) :"
            )}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={t(
              "prayer.city_placeholder",
              "Ville (ex. Marseille)"
            )}
            value={cityInput}
            onChangeText={handleChangeCity}
          />
          <TextInput
            style={styles.input}
            placeholder={t(
              "prayer.country_placeholder",
              "Pays (ex. France) – optionnel"
            )}
            value={countryInput}
            onChangeText={handleChangeCountry}
          />
        </View>


        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={methode}
            onValueChange={(val) => handleChangeMethode(val as MethodeId)}
            style={styles.picker}
            dropdownIconColor="#FFD700"
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="ISNA (Amérique du Nord)" value="isna" />
            <Picker.Item
              label="Université de Téhéran (Chiite)"
              value="jafarite"
            />
            <Picker.Item
              label="Ligue du Monde Musulman (MWL)"
              value="mwl"
            />
            <Picker.Item label="Autorité Egyptienne" value="egypt" />
            <Picker.Item label="Université de Karachi" value="karachi" />
            <Picker.Item label="Umm al-Qura (Mecque)" value="mecque" />
            <Picker.Item label="Pays du Golfe" value="gulf" />
            <Picker.Item label="Koweït" value="kuwait" />
            <Picker.Item label="Qatar" value="qatar" />
            <Picker.Item label="Singapour" value="singapore" />
            <Picker.Item label="Turquie (Diyanet)" value="turkey" />
            <Picker.Item
              label="Moonsighting Committee Worldwide"
              value="moonsighting"
            />
            <Picker.Item label="Dubaï (EAU)" value="dubai" />
            <Picker.Item label="Jordanie" value="jordan" />
          </Picker>
        </View>


        <View style={{ marginVertical: 6 }}>
          <TouchableOpacity
            style={styles.horairesBtn}
            onPress={getHoraires}
            activeOpacity={0.7}
            disabled={loadingTimes}
          >
            <Text style={styles.horairesBtnText}>
              {loadingTimes
                ? t("prayer.loading_times", "Calcul des horaires…")
                : t("prayer.show_times")}
            </Text>
          </TouchableOpacity>
        </View>


        {erreur ? <Text style={styles.error}>{erreur}</Text> : null}


        {horaires && (
          <>
            <View style={styles.horaires}>
              {(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const).map(
                (pKey) => (
                  <View key={pKey} style={{ marginBottom: 8 }}>
                    <Text style={styles.horaireText}>
                      {t(`prayer.${pKey.toLowerCase()}`)} : {horaires[pKey]}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        marginTop: 4,
                      }}
                    >
                      {(
                        [
                          { val: "none" as PrayerSoundType, label: "Ø" },
                          { val: "adhan" as PrayerSoundType, label: "Adhan" },
                          { val: "bip" as PrayerSoundType, label: "Bip" },
                        ] as const
                      ).map((opt) => {
                        const selected = soundPrefs[pKey] === opt.val;
                        return (
                          <TouchableOpacity
                            key={opt.val}
                            onPress={() => setPrayerSound(pKey, opt.val)}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              borderRadius: 12,
                              marginHorizontal: 4,
                              backgroundColor: selected ? "#FFD700" : "#555",
                            }}
                          >
                            <Text
                              style={{
                                color: selected ? "#181c24" : "#fff",
                                fontSize: 12,
                              }}
                            >
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )
              )}
            </View>


            <View style={{ marginTop: 6 }}>
              <TouchableOpacity
                style={styles.boussoleBtn}
                onPress={() => router.push("/horaires/boussole")}
                activeOpacity={0.8}
              >
                <Text style={styles.boussoleBtnText}>
                  {t("prayer.compass")}
                </Text>
              </TouchableOpacity>
            </View>


            {qiblaAngle !== null && (
              <Text style={styles.qiblaText}>
                {t("prayer.qibla_angle", "Angle de la Qibla")} :{" "}
                {qiblaAngle.toFixed(1)}°
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "space-between",
  },
  container: {
    padding: 20,
  },
  titre: {
    fontSize: 25,
    marginTop: 18,
    marginBottom: 14,
    fontWeight: "bold",
    textAlign: "center",
    color: "#181c24",
    letterSpacing: 1,
  },
  locationActivatorBlock: {
    marginVertical: 8,
    alignItems: "center",
  },
  locationActivatorButton: {
    backgroundColor: "#32A852",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  locationActivatorButtonDisabled: {
    opacity: 0.6,
  },
  locationActivatorButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#181c24",
    marginBottom: 6,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#379e66",
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 6,
    overflow: "hidden",
  },
  picker: {
    color: "#181c24",
    width: "100%",
    paddingHorizontal: 8,
  },
  pickerItem: {
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#379e66",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
    marginTop: 4,
  },
  horairesBtn: {
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: "center",
    marginHorizontal: 10,
  },
  horairesBtnText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 18,
    letterSpacing: 0.4,
  },
  horaires: {
    marginTop: 6,
    backgroundColor: "#2d3352",
    padding: 12,
    borderRadius: 8,
    elevation: 1,
  },
  horaireText: {
    fontSize: 17,
    marginBottom: 4,
    color: "#FFD700",
    textAlign: "center",
    fontWeight: "500",
  },
  boussoleBtn: {
    backgroundColor: "#379e66",
    borderRadius: 22,
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 14,
    marginHorizontal: 10,
  },
  boussoleBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 0.7,
  },
  qiblaText: {
    marginTop: 8,
    textAlign: "center",
    color: "#181c24",
    fontSize: 14,
  },
  error: {
    color: "red",
    marginTop: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#FFD700",
  },
  backBtnText: {
    fontSize: 14,
    color: "#181c24",
    fontWeight: "bold",
  },
});