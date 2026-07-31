// data/shiaPrayerSteps.ts

export type PrayerStep = {
  id: string;
  order: number;      // ordre dans CE guide (1,2,3…)
  titleFr: string;
  descriptionFr: string;
  image: any;
  captionFr: string;
};

export type PrayerGuide = {
  id: "fajr" | "dhuhr_asr" | "maghrib";
  titleFr: string;     // ex. "Prière du Fajr (Sobh)"
  steps: PrayerStep[]; // Étapes qui repartent de 1 pour chaque prière
};

export const shiaPrayerIntroTextFr = `
La prière (ṣalāt / صلاة) est un pilier fondamental de la pratique religieuse des musulmans chiites. Cet article a pour objectif d’expliquer en détail le déroulement de cette prière quotidienne, en mettant en lumière les étapes précises, les postures et les récitations spécifiques qui la composent. De l’intention initiale aux mouvements précis et aux récitations, chaque étape sera décrite pour guider les fidèles dans la réalisation correcte de leur prière quotidienne.

Il est à noter que seuls les actes obligatoires sont mentionnés ici ; les pratiques surérogatoires nécessitent un article à part. De plus, la prière se doit d’être exclusivement en arabe, la traduction française n’ayant pour seul objectif qu’une meilleure compréhension de la part des non‑arabophones.

L’exemple donné ici commence par la prière de l’aube (Ṣalāt al‑Fajr (Sobh) / صلاة الفجر), puis montre la prière du Dhuhr et de l’‘Asr, et enfin la prière de Maghrib. Les autres prières ont une structure similaire ; il n’est donc pas nécessaire de toutes les illustrer. Veuillez cependant consulter les informations complémentaires pour une meilleure compréhension.

Avant chaque prière, le musulman chiite doit avoir pour intention (an‑niyya / النية) d’accomplir la prière concernée et de se rapprocher de Dieu, sans devoir formuler cette intention à voix haute. Il doit également se tourner vers la qibla avant de commencer la prière.
`.trim();

export const shiaPrayerGuides: PrayerGuide[] = [
  // ===================== FAJR =====================
  {
    id: "fajr",
    titleFr: "Prière du Fajr (Sobh)",
    steps: [
      // RAKAA 1
      {
        id: "fajr-r1-step1-takbir",
        order: 1,
        titleFr: "1. Takbîr d’entrée en prière (1ère rakaʿa)",
        descriptionFr:
          "Après avoir formulé l’intention dans le cœur et s’être tourné vers la qibla, la prière commence par le takbîr d’entrée.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "fajr-r1-step2-qiraat",
        order: 2,
        titleFr: "2. Récitation debout (qirâ’a) – 1ère rakaʿa",
        descriptionFr:
          "Debout, on récite sourate Al‑Fatiha suivie d’une autre sourate ou quelques versets du Coran.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "fajr-r1-step3-ruku",
        order: 3,
        titleFr: "3. Inclinaison (rukûʿ) – 1ère rakaʿa",
        descriptionFr:
          "On s’incline en avant en gardant le dos droit, les mains sur les genoux, et on glorifie Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "fajr-r1-step4-qiyam-after-ruku",
        order: 4,
        titleFr: "4. Retour au debout après le rukûʿ – 1ère rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "fajr-r1-step5-takbir-down",
        order: 5,
        titleFr: "5. Takbîr de transition vers la prosternation – 1ère rakaʿa",
        descriptionFr:
          "Avant de se prosterner, on prononce le takbîr en passant du debout à la prosternation.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "fajr-r1-step6-sujud1",
        order: 6,
        titleFr: "6. Première prosternation (sujûd) – 1ère rakaʿa",
        descriptionFr:
          "On se prosterne en posant le front, les mains, les genoux et les pointes des pieds, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "fajr-r1-step7-jalsa",
        order: 7,
        titleFr: "7. Assise entre les deux prosternations – 1ère rakaʿa",
        descriptionFr:
          "On se redresse en position assise pour marquer une pause entre les deux prosternations.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "fajr-r1-step8-sujud2",
        order: 8,
        titleFr: "8. Deuxième prosternation – 1ère rakaʿa",
        descriptionFr:
          "On effectue une deuxième prosternation, identique à la première, pour compléter la première rakaʿa.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // RAKAA 2
      {
        id: "fajr-r2-step1-takbir",
        order: 9,
        titleFr: "9. Takbîr et début de la 2ème rakaʿa",
        descriptionFr:
          "On se relève pour la deuxième rakaʿa et on recommence la séquence en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "fajr-r2-step2-qiraat",
        order: 10,
        titleFr: "10. Récitation debout – 2ème rakaʿa",
        descriptionFr:
          "Debout, on récite à nouveau Al‑Fatiha et une autre sourate ou quelques versets.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "fajr-r2-step3-ruku",
        order: 11,
        titleFr: "11. Inclinaison (rukûʿ) – 2ème rakaʿa",
        descriptionFr:
          "On refait le rukûʿ comme dans la première rakaʿa, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "fajr-r2-step4-qiyam-after-ruku",
        order: 12,
        titleFr: "12. Retour au debout après le rukûʿ – 2ème rakaʿa",
        descriptionFr:
          "On se redresse à nouveau du rukûʿ pour revenir debout avant la prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "fajr-r2-step5-takbir-down",
        order: 13,
        titleFr: "13. Takbîr de transition vers la prosternation – 2ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation, comme précédemment.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "fajr-r2-step6-sujud1",
        order: 14,
        titleFr: "14. Première prosternation – 2ème rakaʿa",
        descriptionFr:
          "On refait une prosternation, en glorifiant Allah dans cette position comme dans la première rakaʿa.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "fajr-r2-step7-jalsa",
        order: 15,
        titleFr: "15. Assise entre les deux prosternations – 2ème rakaʿa",
        descriptionFr:
          "On s’assoit entre les deux prosternations, comme précédemment, avec demande de pardon et humilité.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "fajr-r2-step8-sujud2",
        order: 16,
        titleFr: "16. Deuxième prosternation – 2ème rakaʿa",
        descriptionFr:
          "On effectue la deuxième prosternation de la deuxième rakaʿa pour compléter la prière avant le tashahhud final.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "fajr-r2-step9-tashahhud",
        order: 17,
        titleFr: "17. Tashahhud et témoignage de foi",
        descriptionFr:
          "En position assise, on récite le tashahhud final et l’attestation de foi avant de conclure la prière par le salâm.",
        image: require("../assets/prayer-step9-tashahhud-salam.png"),
        captionFr:
          "Ash‑hadu an lâ ilâha ill‑Allâh waḥdahû lâ sharîka lah,\n" +
          "wa ash‑hadu anna Muḥammadan ‘abduhû wa rasûluh.\n" +
          "Allâhumma çalli ‘alâ Muḥammadin wa Âli Muḥammad.\n\n" +
          "أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.\n" +
          "اللهم صلِّ على محمد وآل محمد.\n\n" +
          "Je témoigne qu’il n’y a de divinité digne d’adoration qu’Allah, seul, sans associé, " +
          "et je témoigne que Muhammad est Son serviteur et Son messager. " +
          "Ô Allah ! Accorde Tes bénédictions à Muhammad et à sa Famille.",
      },
      {
        id: "fajr-r2-step10-salam",
        order: 18,
        titleFr: "18. Salâm final",
        descriptionFr:
          "On termine la prière par le salâm adressé au Prophète, aux croyants et aux serviteurs pieux d’Allah. Après le salâm, la prière est terminée.",
        image: require("../assets/prayer-step10-salam.png"),
        captionFr:
          "«Assalâmou ‘alayka ayyuhannabiyyou wa raḥmatoullâhi wa barakâtouh.\n" +
          "Assalâmou ‘alaynâ wa ‘alâ ‘ibâdil‑lâhiṣ‑ṣâliḥîn.\n" +
          "Assalâmou ‘alaykoum wa raḥmatoullâhi wa barakâtouh.»\n\n" +
          "(Ô Prophète ! Que la paix et les bénédictions d’Allah soient sur toi. " +
          "Que la paix soit sur nous et sur les serviteurs pieux d’Allah. " +
          "Que la paix, les bénédictions et la grâce d’Allah soient sur vous tous.)\n\n" +
          "Puis on dit : «Allâhu Akbar, Allâhu Akbar, Allâhu Akbar». La prière est terminée.",
      },
    ],
  },

  // ===================== DHUHR & ‘ASR =====================
  {
    id: "dhuhr_asr",
    titleFr: "Prière du Dhuhr et de l’‘Asr",
    steps: [
      // 1ère rakaʿa (1–8)
      {
        id: "dz-r1-step1-takbir",
        order: 1,
        titleFr: "1. Takbîr d’entrée en prière (1ère rakaʿa)",
        descriptionFr:
          "Après avoir formulé l’intention dans le cœur et s’être tourné vers la qibla, la prière commence par le takbîr d’entrée.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r1-step2-qiraat",
        order: 2,
        titleFr: "2. Récitation debout (qirâ’a) – 1ère rakaʿa",
        descriptionFr:
          "Debout, on récite sourate Al‑Fatiha suivie d’une autre sourate ou quelques versets du Coran.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "dz-r1-step3-ruku",
        order: 3,
        titleFr: "3. Inclinaison (rukûʿ) – 1ère rakaʿa",
        descriptionFr:
          "On s’incline en avant en gardant le dos droit, les mains sur les genoux, et on glorifie Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r1-step4-qiyam-after-ruku",
        order: 4,
        titleFr: "4. Retour au debout après le rukûʿ – 1ère rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "dz-r1-step5-takbir-down",
        order: 5,
        titleFr: "5. Takbîr de transition vers la prosternation – 1ère rakaʿa",
        descriptionFr:
          "Avant de se prosterner, on prononce le takbîr en passant du debout à la prosternation.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r1-step6-sujud1",
        order: 6,
        titleFr: "6. Première prosternation (sujûd) – 1ère rakaʿa",
        descriptionFr:
          "On se prosterne en posant le front, les mains, les genoux et les pointes des pieds, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r1-step7-jalsa",
        order: 7,
        titleFr: "7. Assise entre les deux prosternations – 1ère rakaʿa",
        descriptionFr:
          "On se redresse en position assise pour marquer une pause entre les deux prosternations.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "dz-r1-step8-sujud2",
        order: 8,
        titleFr: "8. Deuxième prosternation – 1ère rakaʿa",
        descriptionFr:
          "On effectue une deuxième prosternation, identique à la première, pour compléter la première rakaʿa.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // 2ème rakaʿa (9–16)
      {
        id: "dz-r2-step1-takbir",
        order: 9,
        titleFr: "9. Takbîr et début de la 2ème rakaʿa",
        descriptionFr:
          "On se relève pour la deuxième rakaʿa et on recommence la séquence en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r2-step2-qiraat",
        order: 10,
        titleFr: "10. Récitation debout – 2ème rakaʿa",
        descriptionFr:
          "Debout, on récite à nouveau Al‑Fatiha et une autre sourate ou quelques versets.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "dz-r2-step3-ruku",
        order: 11,
        titleFr: "11. Inclinaison (rukûʿ) – 2ème rakaʿa",
        descriptionFr:
          "On refait le rukûʿ comme dans la première rakaʿa, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r2-step4-qiyam-after-ruku",
        order: 12,
        titleFr: "12. Retour au debout après le rukûʿ – 2ème rakaʿa",
        descriptionFr:
          "On se redresse à nouveau du rukûʿ pour revenir debout avant la prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "dz-r2-step5-takbir-down",
        order: 13,
        titleFr: "13. Takbîr de transition vers la prosternation – 2ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation, comme précédemment.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r2-step6-sujud1",
        order: 14,
        titleFr: "14. Première prosternation – 2ème rakaʿa",
        descriptionFr:
          "On refait une prosternation, en glorifiant Allah dans cette position comme dans la première rakaʿa.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r2-step7-jalsa",
        order: 15,
        titleFr: "15. Assise entre les deux prosternations – 2ème rakaʿa",
        descriptionFr:
          "On s’assoit entre les deux prosternations, comme précédemment, avec demande de pardon et humilité.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "dz-r2-step8-sujud2",
        order: 16,
        titleFr: "16. Deuxième prosternation – 2ème rakaʿa",
        descriptionFr:
          "On effectue la deuxième prosternation de la deuxième rakaʿa avant de passer aux rakaʿāt suivantes.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // Tashahhud seul après la 2ème rakaʿa (17)
      {
        id: "dz-r2-step9-tashahhud-seul",
        order: 17,
        titleFr: "17. Tashahhud après la 2ème rakaʿa",
        descriptionFr:
          "Après la deuxième prosternation, on reste assis et on récite le tashahhud, sans faire encore le salâm. La prière continue ensuite avec la troisième rakaʿa.",
        image: require("../assets/prayer-step9-tashahhud-salam.png"),
        captionFr:
          "Ash‑hadu an lâ ilâha ill‑Allâh waḥdahû lâ sharîka lah,\n" +
          "wa ash‑hadu anna Muḥammadan ‘abduhû wa rasûluh.\n" +
          "Allâhumma çalli ‘alâ Muḥammadin wa Âli Muḥammad.\n\n" +
          "أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.\n" +
          "اللهم صلِّ على محمد وآل محمد.",
      },

      // 3ème rakaʿa (18–25) : Fatiha uniquement
      {
        id: "dz-r3-step1-takbir",
        order: 18,
        titleFr: "18. Takbîr et début de la 3ème rakaʿa",
        descriptionFr:
          "On se relève pour la 3ème rakaʿa du Dhuhr ou de l’‘Asr en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r3-step2-qiyam-fatiha",
        order: 19,
        titleFr: "19. Récitation debout – 3ème rakaʿa",
        descriptionFr:
          "Debout, on récite sourate Al‑Fatiha uniquement, sans autre sourate, pour la 3ème rakaʿa.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha uniquement.",
      },
      {
        id: "dz-r3-step3-ruku",
        order: 20,
        titleFr: "20. Inclinaison (rukûʿ) – 3ème rakaʿa",
        descriptionFr:
          "Après la récitation de la Fatiha, on s’incline en rukûʿ en glorifiant Allah.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r3-step4-qiyam-after-ruku",
        order: 21,
        titleFr: "21. Retour au debout après le rukûʿ – 3ème rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "dz-r3-step5-takbir-down",
        order: 22,
        titleFr: "22. Takbîr de transition vers la prosternation – 3ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation pour la 3ème rakaʿa.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r3-step6-sujud1",
        order: 23,
        titleFr: "23. Première prosternation – 3ème rakaʿa",
        descriptionFr:
          "On effectue une prosternation en glorifiant Allah, comme dans les rakaʿāt précédentes.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r3-step7-jalsa",
        order: 24,
        titleFr: "24. Assise entre les deux prosternations – 3ème rakaʿa",
        descriptionFr:
          "On se redresse en position assise entre les deux prosternations.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "dz-r3-step8-sujud2",
        order: 25,
        titleFr: "25. Deuxième prosternation – 3ème rakaʿa",
        descriptionFr:
          "On effectue une deuxième prosternation pour compléter la 3ème rakaʿa.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // 4ème rakaʿa (26–33)
      {
        id: "dz-r4-step1-takbir",
        order: 26,
        titleFr: "26. Takbîr et début de la 4ème rakaʿa",
        descriptionFr:
          "On se relève pour la 4ème rakaʿa du Dhuhr ou de l’‘Asr en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r4-step2-qiyam-fatiha",
        order: 27,
        titleFr: "27. Récitation debout – 4ème rakaʿa",
        descriptionFr:
          "Debout, on récite à nouveau sourate Al‑Fatiha uniquement pour la 4ème rakaʿa.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha uniquement.",
      },
      {
        id: "dz-r4-step3-ruku",
        order: 28,
        titleFr: "28. Inclinaison (rukûʿ) – 4ème rakaʿa",
        descriptionFr:
          "Après la récitation de la Fatiha, on s’incline en rukûʿ en glorifiant Allah.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r4-step4-qiyam-after-ruku",
        order: 29,
        titleFr: "29. Retour au debout après le rukûʿ – 4ème rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "dz-r4-step5-takbir-down",
        order: 30,
        titleFr: "30. Takbîr de transition vers la prosternation – 4ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation pour la 4ème rakaʿa.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "dz-r4-step6-sujud1",
        order: 31,
        titleFr: "31. Première prosternation – 4ème rakaʿa",
        descriptionFr:
          "On effectue une prosternation en glorifiant Allah, comme dans les autres rakaʿāt.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "dz-r4-step7-jalsa-sujud2-tashahhud",
        order: 32,
        titleFr:
          "32. Assise, deuxième prosternation et tashahhud final – 4ème rakaʿa",
        descriptionFr:
          "On s’assoit entre les deux prosternations, puis on effectue la deuxième prosternation. Ensuite, on reste assis pour réciter le tashahhud final.",
        image: require("../assets/prayer-step9-tashahhud-salam.png"),
        captionFr:
          "Ash‑hadu an lâ ilâha ill‑Allâh waḥdahû lâ sharîka lah,\n" +
          "wa ash‑hadu anna Muḥammadan ‘abduhû wa rasûluh.\n" +
          "Allâhumma çalli ‘alâ Muḥammadin wa Âli Muḥammad.\n\n" +
          "أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.\n" +
          "اللهم صلِّ على محمد وآل محمد.\n\n" +
          "Je témoigne qu’il n’y a de divinité digne d’adoration qu’Allah, seul, sans associé, " +
          "et je témoigne que Muhammad est Son serviteur et Son messager. " +
          "Ô Allah ! Accorde Tes bénédictions à Muhammad et à sa Famille.",
      },
      {
        id: "dz-r4-step8-salam",
        order: 33,
        titleFr: "33. Salâm final de la prière du Dhuhr ou de l’‘Asr",
        descriptionFr:
          "On termine la prière du Dhuhr ou de l’‘Asr par le salâm adressé au Prophète, aux croyants et aux serviteurs pieux d’Allah.",
        image: require("../assets/prayer-step10-salam.png"),
        captionFr:
          "«Assalâmou ‘alayka ayyuhannabiyyou wa raḥmatoullâhi wa barakâtouh.\n" +
          "Assalâmou ‘alaynâ wa ‘alâ ‘ibâdil‑lâhiṣ‑ṣâliḥîn.\n" +
          "Assalâmou ‘alaykoum wa raḥmatoullâhi wa barakâtouh.»\n\n" +
          "(Ô Prophète ! Que la paix et les bénédictions d’Allah soient sur toi. " +
          "Que la paix soit sur nous et sur les serviteurs pieux d’Allah. " +
          "Que la paix, les bénédictions et la grâce d’Allah soient sur vous tous.)\n\n" +
          "Puis on dit : «Allâhu Akbar, Allâhu Akbar, Allâhu Akbar». La prière est terminée.",
      },
    ],
  },

  // ===================== SALAT MAGHRIB (3 RAKAʿÂT) =====================
  {
    id: "maghrib",
    titleFr: "Salat Maghrib",
    steps: [
      // 1ère rakaʿa (1–8) – comme Fajr
      {
        id: "mag-r1-step1-takbir",
        order: 1,
        titleFr: "1. Takbîr d’entrée en prière – 1ère rakaʿa",
        descriptionFr:
          "Après avoir formulé l’intention dans le cœur et s’être tourné vers la qibla, la prière de Maghrib commence par le takbîr d’entrée.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r1-step2-qiraat",
        order: 2,
        titleFr: "2. Récitation debout (qirâ’a) – 1ère rakaʿa",
        descriptionFr:
          "Debout, on récite sourate Al‑Fatiha suivie d’une autre sourate ou quelques versets du Coran.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "mag-r1-step3-ruku",
        order: 3,
        titleFr: "3. Inclinaison (rukûʿ) – 1ère rakaʿa",
        descriptionFr:
          "On s’incline en avant en gardant le dos droit, les mains sur les genoux, et on glorifie Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓīm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r1-step4-qiyam-after-ruku",
        order: 4,
        titleFr: "4. Retour au debout après le rukûʿ – 1ère rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "mag-r1-step5-takbir-down",
        order: 5,
        titleFr: "5. Takbîr de transition vers la prosternation – 1ère rakaʿa",
        descriptionFr:
          "Avant de se prosterner, on prononce le takbîr en passant du debout à la prosternation.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r1-step6-sujud1",
        order: 6,
        titleFr: "6. Première prosternation (sujûd) – 1ère rakaʿa",
        descriptionFr:
          "On se prosterne en posant le front, les mains, les genoux et les pointes des pieds, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r1-step7-jalsa",
        order: 7,
        titleFr: "7. Assise entre les deux prosternations – 1ère rakaʿa",
        descriptionFr:
          "On se redresse en position assise pour marquer une pause entre les deux prosternations.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "mag-r1-step8-sujud2",
        order: 8,
        titleFr: "8. Deuxième prosternation – 1ère rakaʿa",
        descriptionFr:
          "On effectue une deuxième prosternation, identique à la première, pour compléter la première rakaʿa de Maghrib.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // 2ème rakaʿa (9–16) – comme Fajr
      {
        id: "mag-r2-step1-takbir",
        order: 9,
        titleFr: "9. Takbîr et début de la 2ème rakaʿa",
        descriptionFr:
          "On se relève pour la deuxième rakaʿa de Maghrib et on recommence la séquence en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r2-step2-qiraat",
        order: 10,
        titleFr: "10. Récitation debout – 2ème rakaʿa",
        descriptionFr:
          "Debout, on récite à nouveau Al‑Fatiha et une autre sourate ou quelques versets.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha + une autre sourate.",
      },
      {
        id: "mag-r2-step3-ruku",
        order: 11,
        titleFr: "11. Inclinaison (rukûʿ) – 2ème rakaʿa",
        descriptionFr:
          "On refait le rukûʿ comme dans la première rakaʿa, en glorifiant Allah dans cette position.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓîm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r2-step4-qiyam-after-ruku",
        order: 12,
        titleFr: "12. Retour au debout après le rukûʿ – 2ème rakaʿa",
        descriptionFr:
          "On se redresse à nouveau du rukûʿ pour revenir debout avant la prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "mag-r2-step5-takbir-down",
        order: 13,
        titleFr: "13. Takbîr de transition vers la prosternation – 2ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation, comme précédemment.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r2-step6-sujud1",
        order: 14,
        titleFr: "14. Première prosternation – 2ème rakaʿa",
        descriptionFr:
          "On refait une prosternation, en glorifiant Allah dans cette position comme dans la première rakaʿa.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r2-step7-jalsa",
        order: 15,
        titleFr: "15. Assise entre les deux prosternations – 2ème rakaʿa",
        descriptionFr:
          "On s’assoit entre les deux prosternations, comme précédemment, avec demande de pardon et humilité.",
        image: require("../assets/prayer-step7-jalsa.png"),
        captionFr:
          "Allahu Akbar\nالله أكبر\nDieu est le plus grand.\n\nAstaghfiru‑llāha Rabbī wa atūbu ilayh\nأَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ\nJe demande pardon à Allah, mon Seigneur, et me tourne vers Lui en repentir.",
      },
      {
        id: "mag-r2-step8-sujud2",
        order: 16,
        titleFr: "16. Deuxième prosternation – 2ème rakaʿa",
        descriptionFr:
          "On effectue la deuxième prosternation de la deuxième rakaʿa de Maghrib avant de s’asseoir pour le tashahhud.",
        image: require("../assets/prayer-step8-sujud2.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },

      // Tashahhud seul après la 2ème rakaʿa (17)
      {
        id: "mag-r2-step9-tashahhud-seul",
        order: 17,
        titleFr: "17. Tashahhud après la 2ème rakaʿa",
        descriptionFr:
          "Après la deuxième prosternation, on reste assis et on récite le tashahhud, sans faire encore le salâm. La prière continue ensuite avec la troisième rakaʿa.",
        image: require("../assets/prayer-step9-tashahhud-salam.png"),
        captionFr:
          "Ash‑hadu an lâ ilâha ill‑Allâh waḥdahû lâ sharîka lah,\n" +
          "wa ash‑hadu anna Muḥammadan ‘abduhû wa rasûluh.\n" +
          "Allâhumma çalli ‘alâ Muḥammadin wa Âli Muḥammad.\n\n" +
          "أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.\n" +
          "اللهم صلِّ على محمد وآل محمد.",
      },

      // 3ème rakaʿa (18–25)
      {
        id: "mag-r3-step1-takbir",
        order: 18,
        titleFr: "18. Takbîr et début de la 3ème rakaʿa",
        descriptionFr:
          "On se relève pour la 3ème rakaʿa de Maghrib en prononçant le takbîr.",
        image: require("../assets/prayer-step1-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r3-step2-qiyam-fatiha",
        order: 19,
        titleFr: "19. Récitation debout – 3ème rakaʿa",
        descriptionFr:
          "Debout, on récite sourate Al‑Fatiha uniquement, sans autre sourate, pour la 3ème rakaʿa.",
        image: require("../assets/prayer-step2-qiraat.png"),
        captionFr: "Réciter sourate Al‑Fatiha uniquement.",
      },
      {
        id: "mag-r3-step3-ruku",
        order: 20,
        titleFr: "20. Inclinaison (rukûʿ) – 3ème rakaʿa",
        descriptionFr:
          "Après la récitation de la Fatiha, on s’incline en rukûʿ en glorifiant Allah.",
        image: require("../assets/prayer-step3-ruku.png"),
        captionFr:
          "Subḥāna Rabbī al‑‘Aẓîm\nسُبْحَانَ رَبِّيَ الْعَظِيمِ\nGloire à mon Seigneur, le Grand, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r3-step4-qiyam-after-ruku",
        order: 21,
        titleFr: "21. Retour au debout après le rukûʿ – 3ème rakaʿa",
        descriptionFr:
          "On se redresse du rukûʿ pour revenir debout avant de descendre en prosternation.",
        image: require("../assets/prayer-step4-qiyam.png"),
        captionFr:
          "Sami’a‑llāhu liman ḥamidah\nسَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nAllah entend ceux qui Le louent.",
      },
      {
        id: "mag-r3-step5-takbir-down",
        order: 22,
        titleFr: "22. Takbîr de transition vers la prosternation – 3ème rakaʿa",
        descriptionFr:
          "On prononce le takbîr en passant du debout à la prosternation pour la 3ème rakaʿa.",
        image: require("../assets/prayer-step5-takbir.png"),
        captionFr: "Allahu Akbar\nالله أكبر\nDieu est le plus grand.",
      },
      {
        id: "mag-r3-step6-sujud1",
        order: 23,
        titleFr: "23. Première prosternation – 3ème rakaʿa",
        descriptionFr:
          "On effectue une prosternation en glorifiant Allah, comme dans les rakaʿāt précédentes.",
        image: require("../assets/prayer-step6-sujud1.png"),
        captionFr:
          "Subḥāna Rabbī al‑A‘lā\nسُبْحَانَ رَبِّيَ الْأَعْلَى\nGloire à mon Seigneur, le Très‑Haut, Qui est exempt de tout défaut.",
      },
      {
        id: "mag-r3-step7-jalsa-sujud2-tashahhud-final",
        order: 24,
        titleFr:
          "24. Assise, deuxième prosternation et tashahhud final – 3ème rakaʿa",
        descriptionFr:
          "On s’assoit entre les deux prosternations, puis on effectue la deuxième prosternation. Ensuite, on reste assis pour réciter le tashahhud final avant le salâm.",
        image: require("../assets/prayer-step9-tashahhud-salam.png"),
        captionFr:
          "Ash‑hadu an lâ ilâha ill‑Allâh waḥdahû lâ sharîka lah,\n" +
          "wa ash‑hadu anna Muḥammadan ‘abduhû wa rasûluh.\n" +
          "Allâhumma çalli ‘alâ Muḥammadin wa Âli Muḥammad.\n\n" +
          "أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله.\n" +
          "اللهم صلِّ على محمد وآل محمد.",
      },
      {
        id: "mag-r3-step8-salam",
        order: 25,
        titleFr: "25. Salâm final de la prière de Maghrib",
        descriptionFr:
          "On termine la prière de Maghrib par le salâm adressé au Prophète, aux croyants et aux serviteurs pieux d’Allah. Après le salâm, la prière est terminée.",
        image: require("../assets/prayer-step10-salam.png"),
        captionFr:
          "«Assalâmou ‘alayka ayyuhannabiyyou wa raḥmatoullâhi wa barakâtouh.\n" +
          "Assalâmou ‘alaynâ wa ‘alâ ‘ibâdil‑lâhiṣ‑ṣâliḥîn.\n" +
          "Assalâmou ‘alaykoum wa raḥmatoullâhi wa barakâtouh.»\n\n" +
          "(Ô Prophète ! Que la paix et les bénédictions d’Allah soient sur toi. " +
          "Que la paix soit sur nous et sur les serviteurs pieux d’Allah. " +
          "Que la paix, les bénédictions et la grâce d’Allah soient sur vous tous.)\n\n" +
          "Puis on dit : «Allâhu Akbar, Allâhu Akbar, Allâhu Akbar». La prière est terminée.",
      },
    ],
  },
];

// ===================== AUTRES PRIÈRES IMPORTANTES =====================

export type SpecialPrayerItem = {
  id: "salat_ayat" | "salat_mayyit" | "salat_laylat_dafn";
  titleFr: string;
};

export const specialPrayersSectionFr: {
  titleFr: string;
  items: SpecialPrayerItem[];
} = {
  titleFr: "Autres prières importantes",
  items: [
    {
      id: "salat_ayat",
      titleFr: "La prière des signes (Salât al-Âyât)",
    },
    {
      id: "salat_mayyit",
      titleFr: "La prière des morts (Salât al-Janâza)",
    },
    {
      id: "salat_laylat_dafn",
      titleFr: "La prière de la nuit de l’enterrement",
    },
  ],
};
