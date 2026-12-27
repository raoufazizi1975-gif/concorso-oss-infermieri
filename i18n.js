/*
 * ConcorsoCare — traduzione client-side dell'interfaccia (nessun servizio esterno).
 *
 * Come funziona:
 * - inietta un selettore lingua visibile nell'header (.nav) con nomi nativi;
 * - salva la scelta in localStorage ('concorsocare-lang');
 * - aggiorna <html lang> e dir (rtl per arabo e urdu);
 * - traduce solo i nodi di testo il cui contenuto italiano corrisponde
 *   esattamente a una voce di TEXT_TO_KEY, senza toccare icone SVG, valori
 *   dei <select> o contenuti dinamici (domande, schede concorso, lezioni),
 *   che restano in italiano: lo dice il banner mostrato sotto l'header
 *   quando la lingua scelta non è l'italiano;
 * - tornando all'italiano ripristina i testi originali esatti.
 *
 * Uso: includere <script src="i18n.js"></script> a fine pagina.
 * API: window.ConcorsoCareI18n = { LANGS, DICT, TEXT_TO_KEY, applyLanguage,
 *        getLanguage, selfCheck, STORAGE_KEY }
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'concorsocare-lang';
  var DEFAULT_LANG = 'it';

  var LANGS = [
    { code: 'it', name: 'Italiano', dir: 'ltr' },
    { code: 'en', name: 'English', dir: 'ltr' },
    { code: 'fr', name: 'Français', dir: 'ltr' },
    { code: 'ro', name: 'Română', dir: 'ltr' },
    { code: 'sq', name: 'Shqip', dir: 'ltr' },
    { code: 'ar', name: 'العربية', dir: 'rtl' },
    { code: 'es', name: 'Español', dir: 'ltr' },
    { code: 'uk', name: 'Українська', dir: 'ltr' },
    { code: 'ur', name: 'اردو', dir: 'rtl' }
  ];

  var DICT = {
    it: {
      navOpen: "Concorsi aperti",
      navNews: "Novità",
      navTraining: "Quiz gratuiti",
      navReal: "Concorsi veri",
      navSimulation: "Simulazione",
      navLessons: "Lezioni",
      navWork: "Lavoro",
      navAbroad: "Dall'estero",
      navBooks: "Libri",
      navTools: "Strumenti",
      navProducts: "Prodotti",
      heroPrepare: "Preparati.",
      heroTrain: "Allenati.",
      heroWin: "Conquista il tuo concorso.",
      heroSub: "Trova i concorsi OSS e Infermieri aperti ora, con scadenza e bando ufficiale. Poi allenati gratis con quiz spiegati, domande da concorsi veri e simulazioni a tempo.",
      ctaOpen: "Concorsi aperti ora",
      ctaQuiz: "Inizia un quiz gratuito",
      eyebrow: "OSS & Infermieri",
      statQuestions: "Domande totali",
      statPaths: "Percorsi: OSS e Infermieri",
      statOpen: "Concorsi aperti in elenco",
      secQuestionDay: "Domanda del giorno",
      secOpen: "Concorsi aperti ora: OSS e Infermieri",
      secNews: "Novità normative e contrattuali",
      secProfession: "Scegli la tua professione",
      secTraining: "Allenamento generale",
      secReal: "Domande da concorsi veri",
      secSimulation: "Simulazione d'esame",
      secLessons: "Lezioni brevi",
      secWork: "Offerte e domanda di lavoro",
      secAbroad: "Dall'estero all'Italia: studiare e lavorare nella sanità",
      secBooks: "I nostri libri",
      secTools: "Strumenti gratuiti per candidati",
      secProducts: "Preparazione completa, non solo quiz",
      btnNewQuiz: "Nuovo quiz",
      btnStartSim: "Inizia la simulazione",
      btnPractice: "Esercitati con i filtri",
      btnDeadlines: "Scarica scadenze (.ics)",
      filterProfile: "Profilo",
      filterCategory: "Categoria",
      filterAllM: "Tutti",
      filterAllF: "Tutte",
      filterSubject: "Materia",
      filterPath: "Percorso",
      filterAllSubjects: "Tutte le materie",
      nurses: "Infermieri",
      comingSoon: "In arrivo",
      comingSoonAmazon: "In arrivo — presto su Amazon",
      language: "Lingua",
      notice: "Le domande e le guide dettagliate sono in italiano, la lingua dei concorsi.",
      footerTagline: "Piattaforma indipendente di preparazione ai concorsi OSS e Infermieri. Non è un ente pubblico e non sostituisce le fonti ufficiali dei bandi.",
      footerSite: "Sito",
      footerInfo: "Informazioni",
      footerNews: "Novità normative",
      footerAbroad: "Dall'estero all'Italia",
      footerAbout: "Chi siamo e contatti",
      footerTerms: "Termini e condizioni",
      mainNav: "Navigazione principale",
      pageTitle: "Concorso OSS e Infermieri: quiz, concorsi aperti e domande vere | ConcorsoCare",
      quizNurses: "Quiz Infermieri",
      quiz: "Quiz",
      navProblems: "Problematiche e storie",
      secProblems: "Problematiche e storie vere",
      showAll: "Mostra tutti",
      showLess: "Mostra meno",
      readAll: "Leggi tutto",
      navCourses: "Corsi",
      secCourses: "Corsi e lezioni da istituti e università",
      hubTitle: "Cosa vuoi fare oggi?",
      hubLead: "Tocca una card: i dettagli si aprono solo lì.",
      navServizi: "Servizi",
      hubServizi: "Servizi a domicilio",
      hubServiziSub: "Il ponte tra famiglie, OSS e infermieri",
      secServizi: "ConcorsoCare Servizi: il ponte tra famiglie e professionisti sanitari",
      backCards: "← Torna alle card",
      ctaServizi: "Servizi a domicilio"
    },
    en: {
      navOpen: "Open competitions",
      navNews: "News",
      navTraining: "Practice",
      navReal: "Real competitions",
      navSimulation: "Mock exam",
      navLessons: "Lessons",
      navWork: "Jobs",
      navAbroad: "From abroad",
      navBooks: "Books",
      navTools: "Tools",
      navProducts: "Products",
      heroPrepare: "Get ready.",
      heroTrain: "Practise.",
      heroWin: "Win your public-sector competition.",
      heroSub: "Updated open competitions, free quizzes with explanations, questions from real competitions, contract news, jobs and a guide for people coming from abroad.",
      ctaOpen: "Open competitions now",
      ctaQuiz: "Start a free quiz",
      eyebrow: "OSS & Nurses",
      statQuestions: "Questions with explanations",
      statPaths: "Pathways: OSS and Nurses",
      statOpen: "Open competitions listed",
      secQuestionDay: "Question of the day",
      secOpen: "Open now: OSS and Nurse competitions",
      secNews: "Regulatory and contract news",
      secProfession: "Choose your profession",
      secTraining: "General practice",
      secReal: "Questions from real competitions",
      secSimulation: "Exam simulation",
      secLessons: "Short lessons",
      secWork: "Job offers and job seeking",
      secAbroad: "From abroad to Italy: studying and working in healthcare",
      secBooks: "Our books",
      secTools: "Free tools for candidates",
      secProducts: "Complete preparation, not just quizzes",
      btnNewQuiz: "New quiz",
      btnStartSim: "Start the simulation",
      btnPractice: "Practise with the filters",
      btnDeadlines: "Download deadlines (.ics)",
      filterProfile: "Profile",
      filterCategory: "Category",
      filterAllM: "All",
      filterAllF: "All",
      filterSubject: "Subject",
      filterPath: "Pathway",
      filterAllSubjects: "All subjects",
      nurses: "Nurses",
      comingSoon: "Coming soon",
      comingSoonAmazon: "Coming soon on Amazon",
      language: "Language",
      notice: "The questions and detailed guides are in Italian, the language of the competitions.",
      footerTagline: "Independent preparation platform for OSS and Nurse competitions. It is not a public body and does not replace the official competition notices.",
      footerSite: "Site",
      footerInfo: "Information",
      footerNews: "Regulatory news",
      footerAbroad: "From abroad to Italy",
      footerAbout: "About us and contact",
      footerTerms: "Terms and conditions",
      mainNav: "Main navigation",
      pageTitle: "OSS and Nurse competitions: quizzes, open competitions and real questions | ConcorsoCare",
      quizNurses: "Nurse quiz",
      quiz: "Quiz",
      navProblems: "Problems & stories",
      secProblems: "Real problems and true stories",
      showAll: "Show all",
      showLess: "Show less",
      readAll: "Read all",
      navCourses: "Courses",
      secCourses: "Courses and lessons from institutes and universities",
      hubTitle: "What do you want to do today?",
      hubLead: "Tap a card: details open only there.",
      navServizi: "Services",
      hubServizi: "Home care services",
      hubServiziSub: "The bridge between families, care workers and nurses",
      secServizi: "ConcorsoCare Services: the bridge between families and health professionals",
      backCards: "← Back to cards",
      ctaServizi: "Home care services"
    },
    fr: {
      navOpen: "Concours ouverts",
      navNews: "Actualités",
      navTraining: "Entraînement",
      navReal: "Concours réels",
      navSimulation: "Simulation",
      navLessons: "Leçons",
      navWork: "Emploi",
      navAbroad: "Depuis l'étranger",
      navBooks: "Livres",
      navTools: "Outils",
      navProducts: "Produits",
      heroPrepare: "Préparez-vous.",
      heroTrain: "Entraînez-vous.",
      heroWin: "Réussissez votre concours.",
      heroSub: "Concours ouverts à jour, quiz gratuits avec explications, questions de concours réels, actualités contractuelles, emploi et guide pour les personnes venant de l'étranger.",
      ctaOpen: "Concours ouverts maintenant",
      ctaQuiz: "Commencer un quiz gratuit",
      eyebrow: "OSS & infirmiers",
      statQuestions: "Questions avec explications",
      statPaths: "Parcours : OSS et infirmiers",
      statOpen: "Concours ouverts dans la liste",
      secQuestionDay: "Question du jour",
      secOpen: "Concours ouverts maintenant : OSS et infirmiers",
      secNews: "Actualités réglementaires et contractuelles",
      secProfession: "Choisissez votre profession",
      secTraining: "Entraînement général",
      secReal: "Questions de concours réels",
      secSimulation: "Simulation d'examen",
      secLessons: "Leçons courtes",
      secWork: "Offres et recherche d'emploi",
      secAbroad: "De l'étranger à l'Italie : étudier et travailler dans la santé",
      secBooks: "Nos livres",
      secTools: "Outils gratuits pour les candidats",
      secProducts: "Une préparation complète, pas seulement des quiz",
      btnNewQuiz: "Nouveau quiz",
      btnStartSim: "Commencer la simulation",
      btnPractice: "S'entraîner avec les filtres",
      btnDeadlines: "Télécharger les échéances (.ics)",
      filterProfile: "Profil",
      filterCategory: "Catégorie",
      filterAllM: "Tous",
      filterAllF: "Toutes",
      filterSubject: "Matière",
      filterPath: "Parcours",
      filterAllSubjects: "Toutes les matières",
      nurses: "Infirmiers",
      comingSoon: "Bientôt disponible",
      comingSoonAmazon: "Bientôt sur Amazon",
      language: "Langue",
      notice: "Les questions et les guides détaillés sont en italien, la langue des concours.",
      footerTagline: "Plateforme indépendante de préparation aux concours OSS et infirmiers. Ce n'est pas un organisme public et elle ne remplace pas les avis officiels des concours.",
      footerSite: "Site",
      footerInfo: "Informations",
      footerNews: "Actualités réglementaires",
      footerAbroad: "De l'étranger à l'Italie",
      footerAbout: "Qui sommes-nous et contacts",
      footerTerms: "Conditions générales",
      mainNav: "Navigation principale",
      pageTitle: "Concours OSS et infirmiers : quiz, concours ouverts et questions réelles | ConcorsoCare",
      quizNurses: "Quiz infirmiers",
      quiz: "Quiz",
      navProblems: "Problèmes et histoires",
      secProblems: "Problèmes réels et histoires vraies",
      showAll: "Tout afficher",
      showLess: "Afficher moins",
      readAll: "Tout lire",
      navCourses: "Cours",
      secCourses: "Cours et leçons d'instituts et d'universités",
      hubTitle: "Que voulez-vous faire aujourd'hui ?",
      hubLead: "Touchez une carte : les détails s'ouvrent uniquement là.",
      navServizi: "Services",
      hubServizi: "Services à domicile",
      hubServiziSub: "Le pont entre familles, aides-soignants et infirmiers",
      secServizi: "ConcorsoCare Services : le pont entre familles et professionnels de santé",
      backCards: "← Retour aux cartes",
      ctaServizi: "Services à domicile"
    },
    ro: {
      navOpen: "Concursuri deschise",
      navNews: "Noutăți",
      navTraining: "Antrenament",
      navReal: "Concursuri reale",
      navSimulation: "Simulare",
      navLessons: "Lecții",
      navWork: "Locuri de muncă",
      navAbroad: "Din străinătate",
      navBooks: "Cărți",
      navTools: "Instrumente",
      navProducts: "Produse",
      heroPrepare: "Pregătește-te.",
      heroTrain: "Antrenează-te.",
      heroWin: "Câștigă concursul tău.",
      heroSub: "Concursuri deschise actualizate, teste gratuite cu explicații, întrebări din concursuri reale, noutăți contractuale, locuri de muncă și ghid pentru cei care vin din străinătate.",
      ctaOpen: "Concursuri deschise acum",
      ctaQuiz: "Începe un test gratuit",
      eyebrow: "OSS și asistenți medicali",
      statQuestions: "Întrebări cu explicații",
      statPaths: "Parcursuri: OSS și asistenți medicali",
      statOpen: "Concursuri deschise în listă",
      secQuestionDay: "Întrebarea zilei",
      secOpen: "Concursuri deschise acum: OSS și asistenți medicali",
      secNews: "Noutăți legislative și contractuale",
      secProfession: "Alege-ți profesia",
      secTraining: "Antrenament general",
      secReal: "Întrebări din concursuri reale",
      secSimulation: "Simulare de examen",
      secLessons: "Lecții scurte",
      secWork: "Oferte și căutare de locuri de muncă",
      secAbroad: "Din străinătate în Italia: studiu și muncă în sănătate",
      secBooks: "Cărțile noastre",
      secTools: "Instrumente gratuite pentru candidați",
      secProducts: "Pregătire completă, nu doar teste",
      btnNewQuiz: "Test nou",
      btnStartSim: "Începe simularea",
      btnPractice: "Exersează cu filtrele",
      btnDeadlines: "Descarcă termenele (.ics)",
      filterProfile: "Profil",
      filterCategory: "Categorie",
      filterAllM: "Toți",
      filterAllF: "Toate",
      filterSubject: "Materie",
      filterPath: "Parcurs",
      filterAllSubjects: "Toate materiile",
      nurses: "Asistenți medicali",
      comingSoon: "În curând",
      comingSoonAmazon: "În curând pe Amazon",
      language: "Limbă",
      notice: "Întrebările și ghidurile detaliate sunt în italiană, limba concursurilor.",
      footerTagline: "Platformă independentă de pregătire pentru concursurile OSS și de asistenți medicali. Nu este o instituție publică și nu înlocuiește anunțurile oficiale ale concursurilor.",
      footerSite: "Site",
      footerInfo: "Informații",
      footerNews: "Noutăți legislative",
      footerAbroad: "Din străinătate în Italia",
      footerAbout: "Despre noi și contact",
      footerTerms: "Termeni și condiții",
      mainNav: "Navigare principală",
      pageTitle: "Concursuri OSS și asistenți medicali: teste, concursuri deschise și întrebări reale | ConcorsoCare",
      quizNurses: "Test asistenți medicali",
      quiz: "Test",
      navProblems: "Probleme și povești",
      secProblems: "Probleme reale și povești adevărate",
      showAll: "Arată tot",
      showLess: "Arată mai puțin",
      readAll: "Citește tot",
      navCourses: "Cursuri",
      secCourses: "Cursuri și lecții de la institute și universități",
      hubTitle: "Ce vrei să faci astăzi?",
      hubLead: "Atinge un card: detaliile se deschid doar acolo.",
      navServizi: "Servicii",
      hubServizi: "Servicii la domiciliu",
      hubServiziSub: "Puntea dintre familii, îngrijitori și asistenți medicali",
      secServizi: "ConcorsoCare Servicii: puntea dintre familii și profesioniștii din sănătate",
      backCards: "← Înapoi la carduri",
      ctaServizi: "Servicii la domiciliu"
    },
    sq: {
      navOpen: "Konkurse të hapura",
      navNews: "Lajme",
      navTraining: "Ushtrime",
      navReal: "Konkurse reale",
      navSimulation: "Simulim",
      navLessons: "Mësime",
      navWork: "Punë",
      navAbroad: "Nga jashtë",
      navBooks: "Libra",
      navTools: "Mjete",
      navProducts: "Produkte",
      heroPrepare: "Përgatitu.",
      heroTrain: "Ushtrohu.",
      heroWin: "Fito konkursin tënd.",
      heroSub: "Konkurse të hapura të përditësuara, kuize falas me shpjegime, pyetje nga konkurse reale, lajme për kontratat, punë dhe udhëzues për ata që vijnë nga jashtë.",
      ctaOpen: "Konkurse të hapura tani",
      ctaQuiz: "Fillo një kuiz falas",
      eyebrow: "OSS dhe infermierë",
      statQuestions: "Pyetje me shpjegime",
      statPaths: "Programe: OSS dhe infermierë",
      statOpen: "Konkurse të hapura në listë",
      secQuestionDay: "Pyetja e ditës",
      secOpen: "Konkurse të hapura tani: OSS dhe infermierë",
      secNews: "Lajme ligjore dhe kontraktuale",
      secProfession: "Zgjidh profesionin tënd",
      secTraining: "Ushtrime të përgjithshme",
      secReal: "Pyetje nga konkurse reale",
      secSimulation: "Simulim provimi",
      secLessons: "Mësime të shkurtra",
      secWork: "Oferta pune dhe kërkim pune",
      secAbroad: "Nga jashtë në Itali: studim dhe punë në shëndetësi",
      secBooks: "Librat tanë",
      secTools: "Mjete falas për kandidatët",
      secProducts: "Përgatitje e plotë, jo vetëm kuize",
      btnNewQuiz: "Kuiz i ri",
      btnStartSim: "Fillo simulimin",
      btnPractice: "Ushtrohu me filtrat",
      btnDeadlines: "Shkarko afatet (.ics)",
      filterProfile: "Profili",
      filterCategory: "Kategoria",
      filterAllM: "Të gjithë",
      filterAllF: "Të gjitha",
      filterSubject: "Lënda",
      filterPath: "Programi",
      filterAllSubjects: "Të gjitha lëndët",
      nurses: "Infermierë",
      comingSoon: "Së shpejti",
      comingSoonAmazon: "Së shpejti në Amazon",
      language: "Gjuha",
      notice: "Pyetjet dhe udhëzuesit e detajuar janë në italisht, gjuha e konkurseve.",
      footerTagline: "Platformë e pavarur përgatitore për konkurset OSS dhe të infermierëve. Nuk është institucion publik dhe nuk zëvendëson njoftimet zyrtare të konkurseve.",
      footerSite: "Faqja",
      footerInfo: "Informacione",
      footerNews: "Lajme ligjore",
      footerAbroad: "Nga jashtë në Itali",
      footerAbout: "Kush jemi dhe kontaktet",
      footerTerms: "Kushtet",
      mainNav: "Navigimi kryesor",
      pageTitle: "Konkurse OSS dhe infermierësh: kuize, konkurse të hapura dhe pyetje reale | ConcorsoCare",
      quizNurses: "Kuiz për infermierë",
      quiz: "Kuiz",
      navProblems: "Probleme dhe histori",
      secProblems: "Probleme reale dhe histori të vërteta",
      showAll: "Shfaq të gjitha",
      showLess: "Shfaq më pak",
      readAll: "Lexo të gjitha",
      navCourses: "Kurse",
      secCourses: "Kurse dhe mësime nga institute dhe universitete",
      hubTitle: "Çfarë dëshiron të bësh sot?",
      hubLead: "Prek një kartë: detajet hapen vetëm aty.",
      navServizi: "Shërbime",
      hubServizi: "Shërbime në shtëpi",
      hubServiziSub: "Ura mes familjeve, kujdestarëve dhe infermierëve",
      secServizi: "ConcorsoCare Shërbime: ura mes familjeve dhe profesionistëve shëndetësorë",
      backCards: "← Kthehu te kartat",
      ctaServizi: "Shërbime në shtëpi"
    },
    ar: {
      navOpen: "مسابقات التوظيف المفتوحة",
      navNews: "المستجدات",
      navTraining: "التدريب",
      navReal: "مسابقات حقيقية",
      navSimulation: "محاكاة",
      navLessons: "الدروس",
      navWork: "العمل",
      navAbroad: "من الخارج",
      navBooks: "الكتب",
      navTools: "الأدوات",
      navProducts: "المنتجات",
      heroPrepare: "استعد.",
      heroTrain: "تدرّب.",
      heroWin: "حقّق النجاح في مسابقة التوظيف الخاصة بك.",
      heroSub: "مسابقات مفتوحة محدّثة، واختبارات مجانية مع الشرح، وأسئلة من مسابقات حقيقية، ومستجدات العقود، وفرص عمل، ودليل لمن يأتي من الخارج.",
      ctaOpen: "مسابقات مفتوحة الآن",
      ctaQuiz: "ابدأ اختبارًا مجانيًا",
      eyebrow: "OSS والممرضون",
      statQuestions: "أسئلة مع الشرح",
      statPaths: "مساران: OSS والممرضون",
      statOpen: "مسابقات مفتوحة في القائمة",
      secQuestionDay: "سؤال اليوم",
      secOpen: "مسابقات مفتوحة الآن: OSS والممرضون",
      secNews: "مستجدات القوانين والعقود",
      secProfession: "اختر مهنتك",
      secTraining: "تدريب عام",
      secReal: "أسئلة من مسابقات حقيقية",
      secSimulation: "محاكاة الامتحان",
      secLessons: "دروس قصيرة",
      secWork: "عروض العمل والبحث عن عمل",
      secAbroad: "من الخارج إلى إيطاليا: الدراسة والعمل في القطاع الصحي",
      secBooks: "كتبنا",
      secTools: "أدوات مجانية للمرشحين",
      secProducts: "إعداد كامل، وليس اختبارات فقط",
      btnNewQuiz: "اختبار جديد",
      btnStartSim: "ابدأ المحاكاة",
      btnPractice: "تدرّب باستخدام الفلاتر",
      btnDeadlines: "تنزيل المواعيد النهائية (.ics)",
      filterProfile: "الفئة المهنية",
      filterCategory: "الفئة",
      filterAllM: "الكل",
      filterAllF: "الكل",
      filterSubject: "المادة",
      filterPath: "المسار",
      filterAllSubjects: "جميع المواد",
      nurses: "الممرضون",
      comingSoon: "قريبًا",
      comingSoonAmazon: "قريبًا على أمازون",
      language: "اللغة",
      notice: "الأسئلة والأدلة التفصيلية باللغة الإيطالية، وهي لغة مسابقات التوظيف.",
      footerTagline: "منصة مستقلة للإعداد لمسابقات OSS والممرضين. ليست جهة عامة ولا تحل محل الإعلانات الرسمية للمسابقات.",
      footerSite: "الموقع",
      footerInfo: "معلومات",
      footerNews: "مستجدات القوانين",
      footerAbroad: "من الخارج إلى إيطاليا",
      footerAbout: "من نحن ووسائل الاتصال",
      footerTerms: "الشروط والأحكام",
      mainNav: "التنقل الرئيسي",
      pageTitle: "مسابقات OSS والممرضين: اختبارات ومسابقات مفتوحة وأسئلة حقيقية | ConcorsoCare",
      quizNurses: "اختبار الممرضين",
      quiz: "اختبار",
      navProblems: "المشكلات والقصص",
      secProblems: "مشكلات حقيقية وقصص واقعية",
      showAll: "عرض الكل",
      showLess: "عرض أقل",
      readAll: "اقرأ الكل",
      navCourses: "الدورات",
      secCourses: "دورات ودروس من المعاهد والجامعات",
      hubTitle: "ماذا تريد أن تفعل اليوم؟",
      hubLead: "المس بطاقة: تفتح التفاصيل هناك فقط.",
      navServizi: "الخدمات",
      hubServizi: "خدمات منزلية",
      hubServiziSub: "الجسر بين العائلات ومقدمي الرعاية والممرضين",
      secServizi: "خدمات ConcorsoCare: الجسر بين العائلات والمهنيين الصحيين",
      backCards: "← العودة إلى البطاقات",
      ctaServizi: "خدمات منزلية"
    },
    es: {
      navOpen: "Concursos abiertos",
      navNews: "Novedades",
      navTraining: "Entrenamiento",
      navReal: "Concursos reales",
      navSimulation: "Simulación",
      navLessons: "Lecciones",
      navWork: "Trabajo",
      navAbroad: "Desde el extranjero",
      navBooks: "Libros",
      navTools: "Herramientas",
      navProducts: "Productos",
      heroPrepare: "Prepárate.",
      heroTrain: "Entrena.",
      heroWin: "Gana tu concurso.",
      heroSub: "Concursos abiertos actualizados, cuestionarios gratuitos con explicaciones, preguntas de concursos reales, novedades contractuales, trabajo y guía para quienes vienen del extranjero.",
      ctaOpen: "Concursos abiertos ahora",
      ctaQuiz: "Empieza un cuestionario gratuito",
      eyebrow: "OSS y enfermeros",
      statQuestions: "Preguntas con explicación",
      statPaths: "Itinerarios: OSS y enfermeros",
      statOpen: "Concursos abiertos en la lista",
      secQuestionDay: "Pregunta del día",
      secOpen: "Concursos abiertos ahora: OSS y enfermeros",
      secNews: "Novedades normativas y contractuales",
      secProfession: "Elige tu profesión",
      secTraining: "Entrenamiento general",
      secReal: "Preguntas de concursos reales",
      secSimulation: "Simulación de examen",
      secLessons: "Lecciones breves",
      secWork: "Ofertas y búsqueda de empleo",
      secAbroad: "Del extranjero a Italia: estudiar y trabajar en sanidad",
      secBooks: "Nuestros libros",
      secTools: "Herramientas gratuitas para candidatos",
      secProducts: "Preparación completa, no solo cuestionarios",
      btnNewQuiz: "Nuevo cuestionario",
      btnStartSim: "Iniciar la simulación",
      btnPractice: "Practica con los filtros",
      btnDeadlines: "Descargar plazos (.ics)",
      filterProfile: "Perfil",
      filterCategory: "Categoría",
      filterAllM: "Todos",
      filterAllF: "Todas",
      filterSubject: "Materia",
      filterPath: "Itinerario",
      filterAllSubjects: "Todas las materias",
      nurses: "Enfermeros",
      comingSoon: "Próximamente",
      comingSoonAmazon: "Próximamente en Amazon",
      language: "Idioma",
      notice: "Las preguntas y las guías detalladas están en italiano, el idioma de los concursos.",
      footerTagline: "Plataforma independiente de preparación para concursos de OSS y enfermeros. No es un organismo público ni sustituye las convocatorias oficiales.",
      footerSite: "Sitio",
      footerInfo: "Información",
      footerNews: "Novedades normativas",
      footerAbroad: "Del extranjero a Italia",
      footerAbout: "Quiénes somos y contacto",
      footerTerms: "Términos y condiciones",
      mainNav: "Navegación principal",
      pageTitle: "Concursos de OSS y enfermeros: cuestionarios, concursos abiertos y preguntas reales | ConcorsoCare",
      quizNurses: "Cuestionario de enfermeros",
      quiz: "Cuestionario",
      navProblems: "Problemas e historias",
      secProblems: "Problemas reales e historias verdaderas",
      showAll: "Mostrar todo",
      showLess: "Mostrar menos",
      readAll: "Leer todo",
      navCourses: "Cursos",
      secCourses: "Cursos y lecciones de institutos y universidades",
      hubTitle: "¿Qué quieres hacer hoy?",
      hubLead: "Toca una tarjeta: los detalles se abren solo ahí.",
      navServizi: "Servicios",
      hubServizi: "Servicios a domicilio",
      hubServiziSub: "El puente entre familias, cuidadores y enfermeros",
      secServizi: "ConcorsoCare Servicios: el puente entre familias y profesionales sanitarios",
      backCards: "← Volver a las tarjetas",
      ctaServizi: "Servicios a domicilio"
    },
    uk: {
      navOpen: "Відкриті конкурси",
      navNews: "Новини",
      navTraining: "Тренування",
      navReal: "Справжні конкурси",
      navSimulation: "Симуляція",
      navLessons: "Уроки",
      navWork: "Робота",
      navAbroad: "З-за кордону",
      navBooks: "Книги",
      navTools: "Інструменти",
      navProducts: "Продукти",
      heroPrepare: "Підготуйся.",
      heroTrain: "Тренуйся.",
      heroWin: "Виграй свій конкурс.",
      heroSub: "Оновлені відкриті конкурси, безкоштовні тести з поясненнями, запитання зі справжніх конкурсів, новини про контракти, робота та посібник для тих, хто приїжджає з-за кордону.",
      ctaOpen: "Відкриті конкурси зараз",
      ctaQuiz: "Почати безкоштовний тест",
      eyebrow: "OSS і медсестри/медбрати",
      statQuestions: "Запитання з поясненнями",
      statPaths: "Шляхи: OSS і медсестри/медбрати",
      statOpen: "Відкриті конкурси у списку",
      secQuestionDay: "Запитання дня",
      secOpen: "Відкриті конкурси зараз: OSS і медсестри/медбрати",
      secNews: "Нормативні та контрактні новини",
      secProfession: "Обери свою професію",
      secTraining: "Загальне тренування",
      secReal: "Запитання зі справжніх конкурсів",
      secSimulation: "Симуляція іспиту",
      secLessons: "Короткі уроки",
      secWork: "Вакансії та пошук роботи",
      secAbroad: "З-за кордону до Італії: навчання та робота в охороні здоров'я",
      secBooks: "Наші книги",
      secTools: "Безкоштовні інструменти для кандидатів",
      secProducts: "Повна підготовка, а не лише тести",
      btnNewQuiz: "Новий тест",
      btnStartSim: "Почати симуляцію",
      btnPractice: "Тренуйся з фільтрами",
      btnDeadlines: "Завантажити терміни (.ics)",
      filterProfile: "Профіль",
      filterCategory: "Категорія",
      filterAllM: "Усі",
      filterAllF: "Усі",
      filterSubject: "Предмет",
      filterPath: "Шлях",
      filterAllSubjects: "Усі предмети",
      nurses: "Медсестри/медбрати",
      comingSoon: "Незабаром",
      comingSoonAmazon: "Незабаром на Amazon",
      language: "Мова",
      notice: "Запитання та детальні посібники — італійською мовою, мовою конкурсів.",
      footerTagline: "Незалежна платформа підготовки до конкурсів OSS і медсестер/медбратів. Це не державна установа, і вона не замінює офіційні оголошення про конкурси.",
      footerSite: "Сайт",
      footerInfo: "Інформація",
      footerNews: "Нормативні новини",
      footerAbroad: "З-за кордону до Італії",
      footerAbout: "Про нас і контакти",
      footerTerms: "Правила та умови",
      mainNav: "Основна навігація",
      pageTitle: "Конкурси OSS і медсестер/медбратів: тести, відкриті конкурси та справжні запитання | ConcorsoCare",
      quizNurses: "Тест для медсестер/медбратів",
      quiz: "Тест",
      navProblems: "Проблеми та історії",
      secProblems: "Реальні проблеми та правдиві історії",
      showAll: "Показати всі",
      showLess: "Показати менше",
      readAll: "Читати все",
      navCourses: "Курси",
      secCourses: "Курси та уроки від інститутів та університетів",
      hubTitle: "Що ви хочете зробити сьогодні?",
      hubLead: "Торкніться картки: деталі відкриються лише там.",
      navServizi: "Послуги",
      hubServizi: "Послуги вдома",
      hubServiziSub: "Міст між родинами, доглядальниками та медсестрами",
      secServizi: "ConcorsoCare Послуги: міст між родинами та медичними фахівцями",
      backCards: "← Назад до карток",
      ctaServizi: "Послуги вдома"
    },
    ur: {
      navOpen: "کھلے بھرتی مقابلے",
      navNews: "تازہ خبریں",
      navTraining: "مشق",
      navReal: "اصل مقابلے",
      navSimulation: "آزمائشی امتحان",
      navLessons: "اسباق",
      navWork: "ملازمت",
      navAbroad: "بیرون ملک سے",
      navBooks: "کتابیں",
      navTools: "اوزار",
      navProducts: "مصنوعات",
      heroPrepare: "تیاری کریں۔",
      heroTrain: "مشق کریں۔",
      heroWin: "اپنے بھرتی مقابلے میں کامیابی حاصل کریں۔",
      heroSub: "تازہ کھلے مقابلے، وضاحت کے ساتھ مفت کوئز، اصل مقابلوں کے سوالات، معاہدوں کی خبریں، ملازمت اور بیرون ملک سے آنے والوں کے لیے رہنمائی۔",
      ctaOpen: "اب کھلے مقابلے",
      ctaQuiz: "مفت کوئز شروع کریں",
      eyebrow: "OSS اور نرسز",
      statQuestions: "وضاحت کے ساتھ سوالات",
      statPaths: "راستے: OSS اور نرسز",
      statOpen: "فہرست میں کھلے مقابلے",
      secQuestionDay: "آج کا سوال",
      secOpen: "اب کھلے مقابلے: OSS اور نرسز",
      secNews: "قانونی اور معاہداتی خبریں",
      secProfession: "اپنا پیشہ منتخب کریں",
      secTraining: "عمومی مشق",
      secReal: "اصل مقابلوں کے سوالات",
      secSimulation: "امتحان کی آزمائشی مشق",
      secLessons: "مختصر اسباق",
      secWork: "ملازمت کی پیشکشیں اور ملازمت کی تلاش",
      secAbroad: "بیرون ملک سے اٹلی: صحت کے شعبے میں تعلیم اور ملازمت",
      secBooks: "ہماری کتابیں",
      secTools: "امیدواروں کے لیے مفت اوزار",
      secProducts: "مکمل تیاری، صرف کوئز نہیں",
      btnNewQuiz: "نیا کوئز",
      btnStartSim: "آزمائشی امتحان شروع کریں",
      btnPractice: "فلٹرز کے ساتھ مشق کریں",
      btnDeadlines: "آخری تاریخیں ڈاؤن لوڈ کریں (.ics)",
      filterProfile: "پروفائل",
      filterCategory: "زمرہ",
      filterAllM: "تمام",
      filterAllF: "تمام",
      filterSubject: "مضمون",
      filterPath: "راستہ",
      filterAllSubjects: "تمام مضامین",
      nurses: "نرسز",
      comingSoon: "جلد آ رہا ہے",
      comingSoonAmazon: "جلد Amazon پر",
      language: "زبان",
      notice: "سوالات اور تفصیلی رہنمائی اطالوی زبان میں ہیں، جو مقابلوں کی زبان ہے۔",
      footerTagline: "OSS اور نرسز کے مقابلوں کی تیاری کے لیے آزاد پلیٹ فارم۔ یہ سرکاری ادارہ نہیں ہے اور سرکاری اعلانات کا متبادل نہیں ہے۔",
      footerSite: "ویب سائٹ",
      footerInfo: "معلومات",
      footerNews: "قانونی خبریں",
      footerAbroad: "بیرون ملک سے اٹلی",
      footerAbout: "ہمارے بارے میں اور رابطہ",
      footerTerms: "شرائط و ضوابط",
      mainNav: "مرکزی نیویگیشن",
      pageTitle: "OSS اور نرسز کے مقابلے: کوئز، کھلے مقابلے اور اصل سوالات | ConcorsoCare",
      quizNurses: "نرسز کوئز",
      quiz: "کوئز",
      navProblems: "مسائل اور کہانیاں",
      secProblems: "حقیقی مسائل اور سچی کہانیاں",
      showAll: "سب دکھائیں",
      showLess: "کم دکھائیں",
      readAll: "سب پڑھیں",
      navCourses: "کورسز",
      secCourses: "اداروں اور یونیورسٹیوں کے کورسز اور اسباق",
      hubTitle: "آج آپ کیا کرنا چاہتے ہیں؟",
      hubLead: "کارڈ کو چھوئیں: تفصیلات صرف وہیں کھلیں گی۔",
      navServizi: "خدمات",
      hubServizi: "گھر پر خدمات",
      hubServiziSub: "خاندانوں، نگہداشت کرنے والوں اور نرسوں کے درمیان پل",
      secServizi: "ConcorsoCare خدمات: خاندانوں اور صحت کے پیشہ ور افراد کے درمیان پل",
      backCards: "← کارڈز پر واپس",
      ctaServizi: "گھر پر خدمات"
    }
  };

  /* Testo italiano esatto (come in index.html) -> chiave del dizionario. */
  var TEXT_TO_KEY = {
    "Concorsi aperti": "navOpen",
    "Novità": "navNews",
    "Quiz gratuiti": "navTraining",
    "Concorsi veri": "navReal",
    "Simulazione": "navSimulation",
    "Lezioni": "navLessons",
    "Lavoro": "navWork",
    "Dall'estero": "navAbroad",
    "Libri": "navBooks",
    "Strumenti": "navTools",
    "Prodotti": "navProducts",
    "Preparati.": "heroPrepare",
    "Allenati.": "heroTrain",
    "Conquista il tuo concorso.": "heroWin",
    "Trova i concorsi OSS e Infermieri aperti ora, con scadenza e bando ufficiale. Poi allenati gratis con quiz spiegati, domande da concorsi veri e simulazioni a tempo.": "heroSub",
    "Concorsi aperti ora": "ctaOpen",
    "Inizia un quiz gratuito": "ctaQuiz",
    "OSS & Infermieri": "eyebrow",
    "Domande totali": "statQuestions",
    "Percorsi: OSS e Infermieri": "statPaths",
    "Concorsi aperti in elenco": "statOpen",
    "Domanda del giorno": "secQuestionDay",
    "Concorsi aperti ora: OSS e Infermieri": "secOpen",
    "Novità normative e contrattuali": "secNews",
    "Scegli la tua professione": "secProfession",
    "Allenamento generale": "secTraining",
    "Domande da concorsi veri": "secReal",
    "Simulazione d'esame": "secSimulation",
    "Lezioni brevi": "secLessons",
    "Offerte e domanda di lavoro": "secWork",
    "Dall'estero all'Italia: studiare e lavorare nella sanità": "secAbroad",
    "I nostri libri": "secBooks",
    "Strumenti gratuiti per candidati": "secTools",
    "Preparazione completa, non solo quiz": "secProducts",
    "Nuovo quiz": "btnNewQuiz",
    "Inizia la simulazione": "btnStartSim",
    "Esercitati con i filtri": "btnPractice",
    "Scarica scadenze (.ics)": "btnDeadlines",
    "Profilo": "filterProfile",
    "Categoria": "filterCategory",
    "Tutti": "filterAllM",
    "Tutte": "filterAllF",
    "Materia": "filterSubject",
    "Percorso": "filterPath",
    "Tutte le materie": "filterAllSubjects",
    "Infermieri": "nurses",
    "In arrivo": "comingSoon",
    "In arrivo — presto su Amazon": "comingSoonAmazon",
    "Lingua": "language",
    "Le domande e le guide dettagliate sono in italiano, la lingua dei concorsi.": "notice",
    "Piattaforma indipendente di preparazione ai concorsi OSS e Infermieri. Non è un ente pubblico e non sostituisce le fonti ufficiali dei bandi.": "footerTagline",
    "Sito": "footerSite",
    "Informazioni": "footerInfo",
    "Novità normative": "footerNews",
    "Dall'estero all'Italia": "footerAbroad",
    "Chi siamo e contatti": "footerAbout",
    "Termini e condizioni": "footerTerms",
    "Navigazione principale": "mainNav",
    "Concorso OSS e Infermieri: quiz, concorsi aperti e domande vere | ConcorsoCare": "pageTitle",
    "Quiz Infermieri": "quizNurses",
    "Quiz": "quiz",
    "Problematiche e storie": "navProblems",
    "Problematiche e storie vere": "secProblems",
    "Mostra tutti": "showAll",
    "Mostra meno": "showLess",
    "Leggi tutto": "readAll",
    "Corsi": "navCourses",
    "Corsi e lezioni da istituti e università": "secCourses",
    "Cosa vuoi fare oggi?": "hubTitle",
    "Tocca una card: i dettagli si aprono solo lì.": "hubLead",
    "Servizi": "navServizi",
    "Servizi a domicilio": "hubServizi",
    "Il ponte tra famiglie, OSS e infermieri": "hubServiziSub",
    "ConcorsoCare Servizi: il ponte tra famiglie e professionisti sanitari": "secServizi",
    "← Torna alle card": "backCards"
  };

  /* ---------- autocontrollo chiavi ---------- */
  function selfCheck() {
    var baseKeys = Object.keys(DICT[DEFAULT_LANG]).sort();
    var report = {
      ok: true,
      languages: {},
      keyCount: baseKeys.length,
      missing: {},
      extra: {},
      empty: [],
      badMapEntries: []
    };
    LANGS.forEach(function (lang) {
      var dict = DICT[lang.code];
      if (!dict) {
        report.ok = false;
        report.missing[lang.code] = baseKeys.slice();
        report.languages[lang.code] = 0;
        return;
      }
      var keys = Object.keys(dict);
      report.languages[lang.code] = keys.length;
      var missing = baseKeys.filter(function (k) { return !(k in dict); });
      var extra = keys.filter(function (k) { return baseKeys.indexOf(k) === -1; });
      if (missing.length) { report.ok = false; report.missing[lang.code] = missing; }
      if (extra.length) { report.ok = false; report.extra[lang.code] = extra; }
      keys.forEach(function (k) {
        if (typeof dict[k] !== 'string' || !dict[k].trim()) {
          report.ok = false;
          report.empty.push(lang.code + ':' + k);
        }
      });
    });
    Object.keys(TEXT_TO_KEY).forEach(function (text) {
      var key = TEXT_TO_KEY[text];
      if (!(key in DICT[DEFAULT_LANG]) || DICT[DEFAULT_LANG][key] !== text) {
        report.ok = false;
        report.badMapEntries.push(text + ' -> ' + key);
      }
    });
    return report;
  }

  /* ---------- stato e utilità ---------- */
  var currentLang = DEFAULT_LANG;
  var entries = [];               /* {node, key, prefix, suffix} */
  var entryByNode = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  var selectorEl = null;
  var selectorLabelEl = null;
  var bannerEl = null;
  var originalTitle = null;
  var initialized = false;

  function isSupported(code) {
    return LANGS.some(function (l) { return l.code === code; });
  }
  function langInfo(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === code) return LANGS[i];
    }
    return LANGS[0];
  }
  function readSavedLang() {
    if (typeof window === 'undefined') return DEFAULT_LANG;
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && isSupported(saved)) return saved;
    } catch (e) { /* localStorage non disponibile: si resta in italiano */ }
    return DEFAULT_LANG;
  }
  function saveLang(code) {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* ignora */ }
  }

  /* Contenitori con contenuto dinamico/dettagliato che resta in italiano. */
  var SKIP_SELECTOR = 'script, style, noscript, textarea, svg, [data-i18n-skip], ' +
    '.quiz-box, #aperti-list, #veri-cards, #lezioni-list';

  function isSkipped(node) {
    var el = node.parentElement;
    return !el || !!el.closest(SKIP_SELECTOR);
  }

  function trackTextNode(node) {
    if (entryByNode && entryByNode.has(node)) return entryByNode.get(node);
    if (isSkipped(node)) return null;
    var raw = node.nodeValue || '';
    var trimmed = raw.trim();
    if (!trimmed || !(trimmed in TEXT_TO_KEY)) return null;
    var start = raw.indexOf(trimmed);
    var entry = {
      node: node,
      key: TEXT_TO_KEY[trimmed],
      prefix: raw.slice(0, start),
      suffix: raw.slice(start + trimmed.length)
    };
    entries.push(entry);
    if (entryByNode) entryByNode.set(node, entry);
    return entry;
  }

  function collect(root) {
    if (!root) return;
    if (root.nodeType === 3) { trackTextNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) trackTextNode(node);
  }

  function applyToEntry(entry, code) {
    var text = DICT[code][entry.key];
    if (typeof text !== 'string') return;
    var target = entry.prefix + text + entry.suffix;
    if (entry.node.nodeValue !== target) entry.node.nodeValue = target;
  }

  /* ---------- selettore e banner ---------- */
  function injectStyles() {
    if (document.getElementById('cc-i18n-style')) return;
    var style = document.createElement('style');
    style.id = 'cc-i18n-style';
    style.textContent =
      '.cc-lang{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}' +
      '.cc-lang label{font-weight:600;font-size:.92rem;white-space:nowrap}' +
      '.cc-lang select{min-height:44px;max-width:10.5rem;padding:6px 8px;' +
      'border:1px solid #b9cdd6;border-radius:999px;background:#fff;color:#06333d;' +
      'font:inherit;font-size:.92rem;font-weight:600;cursor:pointer}' +
      '.cc-lang select:focus-visible{outline:3px solid #f2b544;outline-offset:2px}' +
      '#cc-i18n-banner{background:#fff4d6;color:#5b4300;border-bottom:1px solid #ecd28a;' +
      'padding:10px 16px;text-align:center;font-size:.95rem;font-weight:600}' +
      '#cc-i18n-banner[hidden]{display:none}' +
      'html[dir="rtl"] nav.main{margin-left:0;margin-right:auto}' +
      'html[dir="rtl"] #cc-i18n-banner{text-align:center}';
    document.head.appendChild(style);
  }

  function injectSelector() {
    if (document.getElementById('cc-lang-select')) {
      selectorEl = document.getElementById('cc-lang-select');
      selectorLabelEl = document.querySelector('.cc-lang label');
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'cc-lang';
    wrap.setAttribute('data-i18n-skip', '');

    var label = document.createElement('label');
    label.htmlFor = 'cc-lang-select';
    label.textContent = DICT[currentLang].language;

    var select = document.createElement('select');
    select.id = 'cc-lang-select';
    select.setAttribute('aria-label', DICT[currentLang].language);
    LANGS.forEach(function (lang) {
      var option = document.createElement('option');
      option.value = lang.code;
      option.textContent = lang.name;
      option.lang = lang.code;
      option.dir = lang.dir;
      select.appendChild(option);
    });
    select.value = currentLang;
    select.addEventListener('change', function () { applyLanguage(select.value); });

    wrap.appendChild(label);
    wrap.appendChild(select);

    var nav = document.querySelector('header .nav') || document.querySelector('.nav');
    if (nav) {
      nav.appendChild(wrap);
    } else {
      var header = document.querySelector('header');
      if (header) header.appendChild(wrap);
      else document.body.insertBefore(wrap, document.body.firstChild);
    }
    selectorEl = select;
    selectorLabelEl = label;
  }

  function injectBanner() {
    if (document.getElementById('cc-i18n-banner')) {
      bannerEl = document.getElementById('cc-i18n-banner');
      return;
    }
    var banner = document.createElement('div');
    banner.id = 'cc-i18n-banner';
    banner.setAttribute('role', 'note');
    banner.setAttribute('data-i18n-skip', '');
    banner.hidden = true;
    var header = document.querySelector('header.site') || document.querySelector('header');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(banner, header.nextSibling);
    } else {
      document.body.insertBefore(banner, document.body.firstChild);
    }
    bannerEl = banner;
  }

  /* ---------- applicazione lingua ---------- */
  function applyLanguage(code) {
    if (!isSupported(code)) code = DEFAULT_LANG;
    currentLang = code;
    var info = langInfo(code);
    var dict = DICT[code];

    if (typeof document !== 'undefined') {
      document.documentElement.lang = code;
      document.documentElement.dir = info.dir;

      entries.forEach(function (entry) { applyToEntry(entry, code); });

      var mainNav = document.querySelector('nav.main');
      if (mainNav) mainNav.setAttribute('aria-label', dict.mainNav);

      if (originalTitle !== null && originalTitle === DICT.it.pageTitle) {
        document.title = dict.pageTitle;
      }

      if (selectorEl) {
        selectorEl.value = code;
        selectorEl.setAttribute('aria-label', dict.language);
      }
      if (selectorLabelEl) {
        selectorLabelEl.textContent = dict.language;
        selectorLabelEl.lang = code;
      }
      if (bannerEl) {
        bannerEl.textContent = dict.notice;
        bannerEl.lang = code;
        bannerEl.dir = info.dir;
        bannerEl.hidden = (code === DEFAULT_LANG);
      }

      try {
        document.dispatchEvent(new CustomEvent('concorsocare:languagechange', {
          detail: { lang: code, dir: info.dir }
        }));
      } catch (e) { /* CustomEvent non disponibile: nessun problema */ }
    }

    saveLang(code);
    return code;
  }

  function getLanguage() { return currentLang; }

  /* Contenuti aggiunti dopo il caricamento (es. etichette renderizzate da
     app.js fuori dai contenitori esclusi): se corrispondono esattamente a
     un testo noto vengono tradotti nella lingua corrente. */
  function observeDynamicContent() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type === 'characterData') {
          var entry = entryByNode && entryByNode.get(mutation.target);
          if (!entry) entry = trackTextNode(mutation.target);
          if (entry) applyToEntry(entry, currentLang);
        } else {
          mutation.addedNodes.forEach(function (node) {
            var before = entries.length;
            collect(node);
            for (var i = before; i < entries.length; i++) {
              applyToEntry(entries[i], currentLang);
            }
          });
        }
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  function init() {
    if (initialized || typeof document === 'undefined' || !document.body) return;
    initialized = true;
    currentLang = readSavedLang();
    originalTitle = document.title;
    injectStyles();
    injectSelector();
    injectBanner();
    collect(document.body);
    applyLanguage(currentLang);
    observeDynamicContent();
  }

  var api = {
    LANGS: LANGS,
    DICT: DICT,
    DICTIONARY: DICT,
    TEXT_TO_KEY: TEXT_TO_KEY,
    STORAGE_KEY: STORAGE_KEY,
    applyLanguage: applyLanguage,
    setLanguage: applyLanguage,
    getLanguage: getLanguage,
    selfCheck: selfCheck
  };

  if (typeof window !== 'undefined') window.ConcorsoCareI18n = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
