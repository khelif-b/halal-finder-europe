// app/duas/sunnites/divers.tsx
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAds } from "../../../context/AdsContext";

type DuaBlockProps = {
  title: string;
  fr?: string;
  ar?: string;
  extra?: React.ReactNode;
};

function DuaBlock({ title, fr, ar, extra }: DuaBlockProps) {
  const copyFr = async () => {
    if (!fr) {
      Alert.alert("Info", "Texte FR indisponible.");
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert("Copié", "Texte français copié dans le presse-papiers.");
  };

  const copyAr = async () => {
    if (!ar) {
      Alert.alert("Info", "Texte arabe indisponible.");
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert("Copié", "Texte arabe copié dans le presse-papiers.");
  };

  const shareDua = async () => {
    const ref = "";
    const signature =
      "\n\nPartagé depuis l’application Halal Vibe Europe disponible sur Android et Apple.";
    const message =
      [fr ?? "", ar ?? "", ref].filter(Boolean).join("\n\n") + signature;

    if (!message.trim()) {
      Alert.alert("Info", "Rien à partager pour cette dou‘a.");
      return;
    }
    try {
      await Share.share({ message });
    } catch (e) {
      console.error("Erreur partage:", e);
      Alert.alert("Erreur", "Impossible de partager cette dou‘a.");
    }
  };

  return (
    <View style={styles.block}>
      <Text style={styles.blockTitle}>{title}</Text>

      {fr ? <Text style={styles.blockText}>{fr}</Text> : null}
      {ar ? <Text style={styles.blockArabic}>{ar}</Text> : null}
      {extra}

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={copyFr}>
          <Text style={styles.actionText}>Copier FR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={copyAr}>
          <Text style={styles.actionText}>Copier AR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={shareDua}>
          <Text style={styles.actionText}>Partager</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function SunniDiversDuasScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { setAdsEnabled } = useAds();

  useEffect(() => {
    // pas de pubs sur les duas diverses (contenu religieux sensible)
    setAdsEnabled(false);
    return () => {
      setAdsEnabled(true);
    };
  }, [setAdsEnabled]);

  const goBack = () => router.back();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 600);
  }, []);

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Duas diverses</Text>
        <Text style={styles.subtitle}>
          Sélection de duas utiles au quotidien.
        </Text>
      </View>

      <View style={{ alignItems: "center", marginBottom: 4 }}>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={onRefresh}
          disabled={refreshing}
        >
          <Text style={styles.refreshText}>Mise à jour</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Douaa safar */}
        <DuaBlock
          title="Douaa safar (Invocation du voyageur)"
          fr={
            "Allah est le Plus Grand, Allah est le Plus Grand, Allah est le Plus Grand. " +
            "Gloire et pureté à Celui qui nous a soumis tout cela alors que nous " +
            "n’étions pas capables de les dominer. Et c’est vers notre Seigneur " +
            "que nous retournerons. Ô Allah ! Nous Te demandons de nous accorder " +
            "dans ce voyage la bonté pieuse, la crainte ainsi que tout acte qui " +
            "Te satisfait. Ô Allah ! Facilite-nous ce voyage et raccourcis pour " +
            "nous sa distance. Ô Allah ! Tu es notre compagnon de voyage et le " +
            "successeur auprès de nos familles.\n\n" +
            "Ô Allah ! Je cherche refuge auprès de Toi contre la fatigue du voyage, " +
            "contre toute vue source de chagrin et contre tout malheur qui " +
            "toucherait nos biens et notre famille à notre retour."
          }
          ar={
            "Allâhu akbar, Allâhu akbar, Allâhu akbar. Subhan alladhi sakh-khara " +
            "lanâ hâdhâ wa mâ kunnâ lahu muqrinîn, wa innâ ilâ Rabbinâ " +
            "la-munqalibûn. Allâhumma innâ nasaluka fî safarinâ hâdha-l-birra " +
            "wa-t-taqwâ, wa min al-‘amali mâ tardâ. Allâhumma hawwin ‘alayna " +
            "safaranâ hâdha, wa twi ‘annâ bu’dah. Allâhumma anta-s-sâhibu fi-s-safar, " +
            "wa-l-khalîfatu fi-l-ahl. Allâhumma innî a’ûdhu bika min wa’thâi-s-safar, " +
            "wa kaâbati-l-mandhar, wa sûi-l-munqalabi fi-l-mâli wa-l-ahl."
          }
        />

        {/* Douaa de l’opprimé */}
        <DuaBlock
          title="Douaa de l’opprimé"
          fr={
            "L’invocation de l’opprimé est unique et propre à chacun. D’après " +
            "plusieurs livres de traditions prophétiques, l’appel à Allah de la " +
            "part de celui qui a subi une injustice est à craindre. Que personne " +
            "ne fasse de mal à autrui, que cette personne soit musulmane ou pas, " +
            "son douaa en tant qu’opprimé ne sera pas refusé par Le Détenteur " +
            "Suprême de la Justice.\n\n" +
            "« …Et crains l’invocation de l’opprimé, car il n’y a pas de voile " +
            "entre elle et Allâh. »\n\n" +
            "Rapporté par Boukhari, Muslim et d’autres."
          }
        />

        {/* Douaa pour faciliter / examen */}
        <DuaBlock
          title="Douaa pour faciliter (examen, épreuve…)"
          fr={
            "Douaa examen ou pour toute autre demande que l’on souhaite voir se " +
            "faciliter :\n« Ô Allâh, rien n’est facile, sauf ce que Tu as rendu " +
            "facile, et Tu es Celui qui, selon Ton vouloir, rend facile le chagrin. »"
          }
          ar={
            "Allâhoumma lâ sahla illâ mâ ja’altahou sahlân wa anta taj’all " +
            "al-hazana idhâ chi’ta sahlân."
          }
        />

        {/* Douaa joumou'a (rappel) */}
        <DuaBlock
          title="Douaa joumou’a (vendredi)"
          fr={
            "Il existe deux temps durant la journée du vendredi au cours " +
            "desquels les invocations sont exaucées (douaa moustajab) :\n" +
            "• Du moment où l’imam monte sur le minbar jusqu’à la fin de la " +
            "prière du vendredi. Que le fidèle réponde « amine » à la fin des " +
            "douaa de l’imam mais qu’il ne parle pas pendant la khotba.\n" +
            "• À partir de la prière de ‘asr jusqu’à la fin de la prière du maghrib."
          }
        />

        {/* Douaa pluie + dhikr lié */}
        <DuaBlock
          title="Douaa pluie"
          fr={
            "Lorsque l’on voit de la pluie on invoque ainsi pour que ce soit une " +
            "pluie bénéfique pour tous : « Ô Allah, que ce soit une pluie utile. »\n\n" +
            "Il est aussi rapporté :\n" +
            "« Il n’y a d’autre divinité qu’Allâh, l’Unique sans associé, à Lui " +
            "la royauté et à Lui la louange, et Il est capable de toute chose. " +
            "Gloire et pureté à Allâh, la louange est à Allâh, et il n’y a de " +
            "puissance ni de force qu’en Allâh le Très-Haut, le Plus Grand. " +
            "Ô Seigneur pardonne-moi. »\n\n" +
            "Al-Bukhârî dans al-Fath 3S/39."
          }
          ar={
            "Allâhoumma sayyiban nâfi’an.\n\n" +
            "lâ ilâha illa llâhu wahdahu lâ sharîka lah, lahu l-mulku wa lahu " +
            "l-hamd, wa huwa ‘alâ kulli shay’in qadîr, subhâna llâh, wa l-hamdu " +
            "lillâh, wa lâ ilâha illa llâh, wa llâhu akbar, wa lâ hawla wa lâ " +
            "quwwata illâ billâhi l-‘aliyyi l-‘azîm, rabbi ghfirlî."
          }
        />

        {/* Louange après le réveil */}
        <DuaBlock
          title="Louange après le réveil"
          fr={
            "« Louange à Allah qui m’a rendu la vie, m’a préservé dans ma santé " +
            "et m’a permis de Le mentionner. »\n\n" +
            "Al-Tirmidhî 5/473, Sahih al-Tirmidhî 3/144."
          }
          ar={
            "الحمدُ للهِ الذي عافاني في جسدي وردّ عليّ روحي وأَذِنَ لي بذكره\n" +
            "alhamdulillâhi lladhî ‘âfânî fî jasadî wa radda ‘alayya rûhî " +
            "wa adhina lî bi-dhikrih."
          }
        />

        {/* Toilettes (entrer / sortir) */}
        <DuaBlock
          title="Invocations aux toilettes"
          fr={
            "En entrant : « [Au nom d’Allah] Ô Seigneur ! Je prends refuge auprès " +
            "de Toi contre les démons mâles et femelles. »\n\n" +
            "En sortant : « Ton pardon, Ô Seigneur ! »"
          }
          ar={
            "(بِسْمِ الله) اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبْثِ وَالْخَبَائِثِ\n" +
            "(Bismi l-lâhi). Allâhumma innî a‘ûdhu bika mina l-khubthi wa l-khabâ’ith.\n\n" +
            "غُفْرانَك\n" +
            "Ghufrânak."
          }
        />

        {/* Quand on s’habille */}
        <DuaBlock
          title="Quand on s’habille"
          fr={
            "« Louange à Allah qui m’en a vêtu et me l’a accordé, sans que ma " +
            "propre force ni ma puissance n’y soient pour quelque chose. »"
          }
          ar={
            "الحمدُ للهِ الّذي كَساني هذا (الثّوب) وَرَزَقَنيه مِنْ غَـيـْرِ حَولٍ " +
            "مِنّي وَلا قـوّة\n" +
            "Al hamdu li-l-lâhi l-ladhî kasânî hadhâ th-thawba wa razaqanîhi min " +
            "ghayri hawlin minnî wa lâ quwwatin."
          }
        />

        {/* Moyen de transport */}
        <DuaBlock
          title="En empruntant un moyen de transport"
          fr={
            "« Au nom d’Allah, la louange est à Allah… Gloire à Celui qui a mis " +
            "ceci à notre service alors que nous n’étions pas capables de les " +
            "dominer. Et c’est vers notre Seigneur que nous devons retourner. " +
            "Louange à Allah, louange à Allah, louange à Allah. Allah est le " +
            "Plus Grand, Allah est le Plus Grand, Allah est le Plus Grand. " +
            "Gloire et pureté à Toi, Ô Seigneur ! Je me suis fait du tort à " +
            "moi-même, pardonne-moi donc ! Car nul autre que Toi ne pardonne les " +
            "péchés. »"
          }
          ar={
            "بِسْمِ اللهِ وَالْحَمْدُ لله، سُبْحانَ الّذي سَخَّرَ لَنا هذا وَما " +
            "كُنّا لَهُ مُقْرِنين، وَإِنّا إِلى رَبِّنا لَمُنْقَلِبون، الحَمْدُ لله، " +
            "الحَمْدُ لله، الحَمْدُ لله، اللهُ أكْبَر، اللهُ أكْبَر، اللهُ أكْبَر، " +
            "سُبْحانَكَ اللّهُمَّ إِنّي ظَلَمْتُ نَفْسي فَاغْفِرْ لي، فَإِنَّهُ لا " +
            "يَغْفِرُ الذُّنوبَ إِلاّ أَنْت\n" +
            "Bismi l-lâhi. Al hamdu li-l-lâhi. Subhâna l-ladhî sakhkhara lanâ " +
            "hâdhâ wa mâ kunnâ lahu muqrinîn, wa innâ ilâ rabbinâ la-munqalibûn. " +
            "Al hamdu li-l-lâhi, al hamdu li-l-lâhi, al hamdu li-l-lâhi. " +
            "Allâhu akbaru, Allâhu akbaru, Allâhu akbaru. Subhânaka l-lâhumma " +
            "innî zalamtu nafsî, fa-ghfir lî, fa-innahu lâ yaghfiru dh-dhunûba " +
            "illâ ant."
          }
        />

        {/* Invocation générale de protection */}
        <DuaBlock
          title="Invocation générale de protection"
          fr={
            "– Ô ALLAH, je T’implore de m’accorder tout bien, immédiat ou futur, " +
            "ce que j’en connais et ce que je n’en connais pas.\n" +
            "– Je me réfugie auprès de Toi contre tout mal, immédiat ou futur, " +
            "ce que j’en connais et ce que je n’en connais pas.\n" +
            "– Ô ALLAH, je Te demande le meilleur de ce que Ton serviteur et " +
            "prophète T’a demandé.\n" +
            "– Et je me réfugie auprès de Toi contre le pire de ce dont Ton " +
            "serviteur et prophète a cherché refuge auprès de Toi.\n" +
            "– Ô ALLAH, je T’implore de m’accorder le paradis, ainsi que les " +
            "paroles et les actes qui y mènent.\n" +
            "– Et je T’implore de me préserver de l’enfer, ainsi que des paroles " +
            "et des actes qui y conduisent.\n" +
            "– Ô ALLAH, je T’implore que tout décret que Tu as arrêté à mon " +
            "sujet soit en ma faveur."
          }
        />

        {/* Invocation pour être assidu aux prières */}
        <DuaBlock
          title="Invocation pour être assidu aux prières"
          fr={
            "« Ô mon Seigneur ! Fais que j’accomplisse assidûment la Salât ainsi " +
            "qu’une partie de ma descendance ; exauce ma prière, ô notre Seigneur ! »"
          }
          ar={
            "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ\n" +
            "Rabbi aj‘alnî muqîma s-salâti wa min dhurriyyatî, rabbanâ wa taqabbal du‘â’î."
          }
        />

        {/* Invocation pour les parents (pardon) */}
        <DuaBlock
          title="Invocation pour les parents (pardon)"
          fr={
            "« Ô notre Seigneur ! Pardonne-moi, ainsi qu’à mes père et mère et aux " +
            "croyants, le jour de la reddition des comptes. »"
          }
          ar={
            "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ\n" +
            "Rabbana aghfir lî wa li-wâlidayya wa lil-mu’minîna yawma yaqûmu l-hisâb."
          }
        />

        {/* Invocation que le Prophète répétait le plus */}
        <DuaBlock
          title="L’invocation que le Prophète répétait le plus"
          fr={
            "« Ô Allah, notre Seigneur ! Accorde-nous du bien dans l’ici-bas, du " +
            "bien dans l’au-delà et protège-nous du châtiment du feu. »"
          }
          ar={
            "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ\n" +
            "Allâhumma rabbana âtinâ fî d-dunyâ hasanah wa fî l-âkhirati hasanah " +
            "wa qinâ ‘adhâba n-nâr."
          }
        />

        {/* Invocation pour le repentir */}
        <DuaBlock
          title="Invocation pour le repentir"
          fr={
            "« Seigneur ! Pardonne-moi et repens-Toi sur moi, Tu es certes Celui " +
            "qui accepte le repentir, Le Pardonneur. »"
          }
          ar={
            "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنتَ التَّوَّابُ الغَفُورُ\n" +
            "Rabbi ghfir lî wa tub ‘alayya innaka anta t-tawwâbu l-ghafûr."
          }
        />

        {/* Invocation pour ses parents (version détaillée) */}
        <DuaBlock
          title="Invocation pour ses parents (version détaillée)"
          fr={
            "On fait cette invocation en faveur des parents durant leur vie et " +
            "après leur mort s’ils sont musulmans :\n\n" +
            "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا\n\n" +
            "(rabbi ghfir lî wa li-wâlidayya wa rḥamhumâ kamâ rabbayânî ṣaghîrâ)\n\n" +
            "Ce qui signifie : « Ô Seigneur, pardonne-moi ainsi qu’à mes parents, " +
            "et fais-leur miséricorde à tous deux comme ils m’ont élevé lorsque " +
            "j’étais petit »."
          }
        />

        {/* Sayyid al-istighfar (résumé) */}
        <DuaBlock
          title="La meilleure formule d’imploration du pardon"
          fr={
            "Le Prophète ﷺ a dit : « La meilleure formule d’imploration de " +
            "pardon consiste à ce que le serviteur dise : " +
            "“Ô Allah ! Tu es mon Seigneur, nulle divinité ne mérite d’être " +
            "adorée si ce n’est Toi, c’est Toi qui m’a créé et je suis Ton " +
            "esclave. Je suis soumis à Tes promesses autant que je le puis. Je " +
            "cherche refuge auprès de Toi contre le mal que j’ai commis. Je " +
            "reconnais Ton bienfait à mon égard et je reconnais mon péché. " +
            "Pardonne-moi, car nul autre que Toi n’absout les péchés.” »\n\n" +
            "Celui qui la dit en étant convaincu le jour ou la nuit et meurt " +
            "avant le soir/matin fera partie des gens du paradis.\n\n" +
            "Bukhari, vol. 7, p. 588."
          }
        />

        <View style={{ height: 24 }} />
      </ScrollView>

      <TouchableOpacity style={styles.backBtn} onPress={goBack}>
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  header: {
    paddingTop: 48,
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#29404e",
    textAlign: "center",
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 24,
  },
  block: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a2132",
    marginBottom: 8,
  },
  blockText: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 8,
  },
  blockArabic: {
    fontSize: 16,
    color: "#111827",
    textAlign: "right",
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  actionBtn: {
    backgroundColor: "#FFD700",
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#181c24",
  },
  refreshBtn: {
    backgroundColor: "#23293b",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  refreshText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 13,
  },
  backBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 40,
    marginVertical: 12,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
