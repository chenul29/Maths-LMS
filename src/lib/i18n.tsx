"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { PaperCategory, GradeFilter } from "@/lib/types";

export type Language = "si" | "en";

const STORAGE_KEY = "lms-lang";

export interface CenterTranslation {
  name?: string;
  subtitle: string;
  note: string;
  days: Record<string, string>;
  timeConfirm: string;
  grades: Record<string, string>;
}

export interface TranslationDictionary {
  nav: {
    quickLearn: string;
    centers: string;
    about: string;
    papers: string;
    contact: string;
    register: string;
    studentLogin: string;
    backToHome: string;
    toggleAriaLabel: string;
  };
  hero: {
    badge: string;
    description: string;
    checklist: string[];
    registerBtn: string;
    loginBtn: string;
    quickLearnLink: string;
    studentsStat: string;
    experienceStat: string;
  };
  quickLearn: {
    badge: string;
    title: string;
    subtitle: string;
    viewAll: string;
    openOnYoutube: string;
    embedError: string;
  };
  centers: {
    badge: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    onlineLabel: string;
    locationLabel: string;
    openMaps: string;
    timetableHeading: string;
    whatsappBtn: string;
    whatsappMessage: (centerName: string) => string;
    items: Record<string, CenterTranslation>;
  };
  about: {
    badge: string;
    heading: string;
    teacherName: string;
    bioParagraphs: string[];
    highlights: { value: string; label: string }[];
    portraitTag: string;
  };
  connect: {
    badge: string;
    headingStart: string;
    headingHighlight: string;
    description: string;
    activeStatus: string;
    comingSoon: string;
    whatsappCommunityHeading: string;
    joinBtn: string;
    groupBatch: Record<string, string>;
    whatsappFallbackMessage: (title: string, platformLabel: string) => string;
  };
  papers: {
    badge: string;
    title: string;
    subtitle: string;
    downloadTab: (count: number) => string;
    liveTab: (count: number) => string;
    categories: Record<PaperCategory | "all", string>;
    grades: Record<GradeFilter, string>;
    yearLabel: string;
    allYears: string;
    emptyDownload: string;
    emptyLive: string;
    paperLabel: string;
    carouselHint: string;
    prevPaperAria: string;
    nextPaperAria: string;
    dotAria: (n: number) => string;
    sourceLabel: string;
    downloadBtn: string;
    answersBtn: string;
    questionsCount: (count: number) => string;
    minutesCount: (count: number) => string;
    noQuestionsYetBtn: string;
    startNowBtn: string;
    pastPaperCreditBefore: string;
    pastPaperCreditOwner: string;
    pastPaperCreditMiddle: string;
    pastPaperCreditAfter: string;
  };
  contact: {
    badge: string;
    title: string;
    subtitle: string;
    phoneLabel: string;
    whatsappLabel: string;
    whatsappCta: string;
    emailLabel: string;
    locationLabel: string;
    hours: string;
    copyright: (year: number, brand: string) => string;
    adminLogin: string;
  };
  auth: {
    supabaseMissingBanner: string;
    loginTitle: string;
    loginSubtitle: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginBtn: string;
    loggingIn: string;
    noAccount: string;
    registerLink: string;
    invalidMobile: string;
    missingPassword: string;
    supabaseMissingError: string;
    invalidCredentials: string;
    accountInactive: string;
    registerTitle: string;
    registerSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    olYearLabel: string;
    passwordRegisterLabel: string;
    passwordRegisterPlaceholder: string;
    registerBtn: string;
    registering: string;
    hasAccount: string;
    loginLink: string;
    invalidFullName: string;
    invalidMobileExample: string;
    weakPassword: string;
    alreadyRegistered: string;
    rateLimit: string;
    registerErrorPrefix: string;
    saveRecordErrorPrefix: string;
    registerSuccess: string;
    olYearLabels: Record<"2026" | "2027" | "2028", string>;
  };
  mcq: {
    emptyMessage: string;
    backToPapers: string;
    totalQuestions: string;
    timeMinutes: string;
    startQuiz: string;
    goBack: string;
    resultsSummary: string;
    gradeA: string;
    gradeB: string;
    gradeC: string;
    gradePractice: string;
    retry: string;
    goToPapers: string;
    answerReview: string;
    solutionLabel: string;
    questionProgress: (current: number, total: number) => string;
    answeredCount: (count: number) => string;
    prevQuestion: string;
    nextQuestion: string;
    submitAnswers: string;
    allDoneSubmit: string;
  };
}

const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  si: {
    nav: {
      quickLearn: "ක්ෂණික ඉගෙනුම්",
      centers: "මධ්‍යස්ථාන",
      about: "ගුරුතුමා",
      papers: "ප්‍රශ්න පත්‍ර",
      contact: "සම්බන්ධ වන්න",
      register: "ලියාපදිංචි වන්න",
      studentLogin: "ශිෂ්‍ය පිවිසුම",
      backToHome: "මුල් පිටුවට",
      toggleAriaLabel: "භාෂාව තෝරන්න",
    },
    hero: {
      badge: "සම්පූර්ණ සිංහල මාධ්‍ය O/L ගණිතය",
      description:
        "දුරකථනයෙන්ම ඕනෑම වේලාවක, ඕනෑම තැනක සිට O/L ගණිත පාඩම් නොමිලේ ඉගෙන ගන්න.",
      checklist: [
        "සරලව හා තර්කානුකූලව A+ ඉලක්කයට මඟ පෙන්වීම",
        "පසුගිය විභාග, ආදර්ශ පත්‍ර හා සජීවී MCQ පරීක්ෂණ",
        "Quick Learn වීඩියෝ පාඩම් නොමිලේ නරඹන්න",
        "9, 10, 11 ශ්‍රේණි · 2026 / 27 / 28 O/L පන්ති",
      ],
      registerBtn: "ලියාපදිංචි වන්න",
      loginBtn: "ශිෂ්‍ය පිවිසුම",
      quickLearnLink: "ක්ෂණිකව නොමිලේ ඉගෙන ගන්න",
      studentsStat: "සිසුන් පිරිස",
      experienceStat: "වසර පළපුරුද්ද",
    },
    quickLearn: {
      badge: "Quick Learn",
      title: "ක්ෂණික ඉගෙනුම් වීඩියෝ",
      subtitle: "වැදගත් O/L ගණිත කොටස් ඉක්මනින් හා පැහැදිලිව නරඹන්න.",
      viewAll: "සියලුම පාඩම් බලන්න",
      openOnYoutube: "YouTube හි විවෘත කරන්න",
      embedError: "මෙම වීඩියෝ සබැඳිය පූරණය කළ නොහැක.",
    },
    centers: {
      badge: "Class Centers",
      title: "අපගේ මධ්‍යස්ථාන",
      subtitle:
        "ඔබට ආසන්නතම Logical Maths මධ්‍යස්ථානය තෝරා පන්ති කාලසටහන සහ ස්ථානය බලන්න.",
      ctaLabel: "කාලසටහන හා ස්ථානය",
      onlineLabel: "පන්ති පැවැත්වෙන ක්‍රමය",
      locationLabel: "පන්ති ස්ථානය",
      openMaps: "Google Maps හි විවෘත කරන්න",
      timetableHeading: "පන්ති කාලසටහන (Class Timetable)",
      whatsappBtn: "WhatsApp විමසීමක්",
      whatsappMessage: (centerName) =>
        `ආයුබෝවන්, ${centerName} පන්ති කාලසටහන හා ලියාපදිංචි වීම පිළිබඳ විස්තර දැනගන්න කැමතියි.`,
      items: {
        "methwin-matale": {
          subtitle: "මාතලේ කලාපීය මධ්‍යස්ථානය",
          note: "නිවැරදි පන්ති වේලාවන් සහ ආසන වෙන්කර ගැනීම සඳහා WhatsApp හෝ දුරකථන අංකය හරහා අප අමතන්න.",
          days: {},
          timeConfirm: "වේලාව තහවුරු කර ගන්න",
          grades: {},
        },
        "siyas-maharagama": {
          subtitle: "මහරගම කලාපීය මධ්‍යස්ථානය",
          note: "නිවැරදි පන්ති වේලාවන් සහ ආසන වෙන්කර ගැනීම සඳහා WhatsApp හෝ දුරකථන අංකය හරහා අප අමතන්න.",
          days: {},
          timeConfirm: "වේලාව තහවුරු කර ගන්න",
          grades: {},
        },
        "online-islandwide": {
          subtitle: "දිවයිනේ ඕනෑම ස්ථානයකින් සම්බන්ධ වන්න",
          note: "ඔබේ නිවසේ සිටම Zoom සජීවී පන්ති හා LMS වීඩියෝ පටිගත කිරීම් හරහා සම්බන්ධ වන්න. ලියාපදිංචි වීමට WhatsApp පණිවිඩයක් එවන්න.",
          days: {},
          timeConfirm: "වේලාව තහවුරු කර ගන්න",
          grades: {},
        },
      },
    },
    about: {
      badge: "ගුරුතුමා පිළිබඳව",
      heading: "ගුරුවරයා ගැන,",
      teacherName: "අකිල විමලවීර",
      bioParagraphs: [
        "විෂය කරුණු කටපාඩම් කරනවා වෙනුවට, නිවැරදි තර්කනය සහ අවබෝධය තුළින් දරුවන්ගේ අනාගතය හැඩගස්වන සුවිශේෂී ගුරු පෞරුෂයකි.",
        "කොළඹ විශ්ව විද්‍යාලයේ විද්‍යාවේදී උපාධිය (BSc - Reading) හදාරමින් සිටින අතරම, වසර 5 කට අධික උපකාරක පන්ති ඉගැන්වීමේ අත්දැකීම් සමඟින් දරුවන්ට වඩාත් සමීපව, සරලව සහ ප්‍රායෝගිකව විෂය කරුණු අවබෝධ කර දීම ඔහුගේ සුවිශේෂත්වයයි.",
        "හුදෙක් විභාග සමත් කරවීමෙන් ඔබ්බට ගොස්, විෂය කෙරෙහි සැබෑ ඇල්මක් ඇති කරවමින් විශ්වාසයෙන් යුතුව විභාගයට මුහුණ දීමට අවශ්‍ය නිවැරදි මගපෙන්වීම ලබා දෙන ඔහු, වසර 5කට වැඩි කාලයක් පුරා සිය අත්දැකීම් ඔස්සේ සාර්ථකත්වයේ මාවත දරුවන්ට විවර කර දී ඇත.",
      ],
      highlights: [
        { value: "5+", label: "වසර පළපුරුද්ද" },
        { value: "1,000+", label: "සිසුන් පිරිස" },
        { value: "A+", label: "විභාග ඉලක්කය" },
      ],
      portraitTag: "O/L ගණිතය",
    },
    connect: {
      badge: "Connect With Us",
      headingStart: "අප සමඟ ",
      headingHighlight: "සම්බන්ධ වන්න",
      description:
        "අපගේ සමාජ මාධ්‍ය නාලිකා follow කරන්න සහ O/L ගණිත යාවත්කාලීන කිරීම් ලබා ගැනීමට WhatsApp සමූහයට එකතු වන්න.",
      activeStatus: "සමූහ සක්‍රීයයි",
      comingSoon: "ළඟදීම",
      whatsappCommunityHeading: "WhatsApp Community",
      joinBtn: "එකතු වන්න",
      groupBatch: {
        "main-whatsapp-group":
          "2026 / 2027 / 2028 O/L සිසුන් සඳහා · නවතම යාවත්කාලීන කිරීම් සහ ප්‍රශ්න පත්‍ර",
      },
      whatsappFallbackMessage: (title, platformLabel) =>
        `ආයුබෝවන්, ${title} (${platformLabel}) සමූහයට එකතු වීමට link එක ලබා දෙන්න.`,
    },
    papers: {
      badge: "Papers & Live MCQ",
      title: "ප්‍රශ්න පත්‍ර, පසුගිය විභාග හා සජීවී MCQ",
      subtitle:
        "පසුගිය විභාග හා ආදර්ශ ප්‍රශ්න පත්‍ර බාගත කරන්න, නැතහොත් සජීවීව MCQ පරීක්ෂණ සිදු කරන්න.",
      downloadTab: (count) => `ප්‍රශ්න පත්‍ර බාගත කිරීම (${count})`,
      liveTab: (count) => `සජීවී MCQ පත්‍ර (${count})`,
      categories: {
        all: "සියල්ල",
        past_paper: "පසුගිය විභාග",
        model_paper: "ආදර්ශ පත්‍ර",
        term_paper: "වාර විභාග",
        tutorial: "නිබන්ධන",
      },
      grades: {
        all: "සියලු ශ්‍රේණි",
        "11": "11 ශ්‍රේණිය (O/L)",
        "10": "10 ශ්‍රේණිය",
        "9": "9 ශ්‍රේණිය",
      },
      yearLabel: "වර්ෂය:",
      allYears: "සියල්ල",
      emptyDownload: "මෙම වර්ගයේ ප්‍රශ්න පත්‍ර තවමත් එක් කර නොමැත.",
      emptyLive: "සජීවී MCQ ප්‍රශ්න පත්‍ර තවමත් එක් කර නොමැත.",
      paperLabel: "ප්‍රශ්න පත්‍ර",
      carouselHint: "← පසෙකට ස්වයිප් කරන්න හෝ ඊතල භාවිතා කරන්න →",
      prevPaperAria: "පෙර ප්‍රශ්න පත්‍ර",
      nextPaperAria: "ඊළඟ ප්‍රශ්න පත්‍ර",
      dotAria: (n) => `පත්‍රය ${n}`,
      sourceLabel: "මූලාශ්‍රය:",
      downloadBtn: "බාගත කරන්න",
      answersBtn: "පිළිතුරු",
      questionsCount: (count) => `ප්‍රශ්න ${count}`,
      minutesCount: (count) => `මිනිත්තු ${count}`,
      noQuestionsYetBtn: "ප්‍රශ්න තවමත් එක් කර නැත",
      startNowBtn: "දැන් ආරම්භ කරන්න",
      pastPaperCreditBefore: "පසුගිය විභාග ප්‍රශ්න පත්‍ර හා ලකුණු ලබා දෙන පටිපාටිවල මුල් හිමිකම ",
      pastPaperCreditOwner: "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව (Department of Examinations, Sri Lanka)",
      pastPaperCreditMiddle: " සතුය. බාගත කිරීමේ සබැඳි සපයා දෙනු ලබන්නේ ",
      pastPaperCreditAfter: " වෙබ් අඩවියට ස්තූතිපූර්වකවය.",
    },
    contact: {
      badge: "සම්බන්ධ වන්න",
      title: "වැඩි විස්තර සඳහා අප අමතන්න",
      subtitle:
        "පන්ති හෝ LMS ගිණුම සම්බන්ධ ඕනෑම ගැටලුවක් සඳහා පහත තොරතුරු හරහා සම්බන්ධ වන්න.",
      phoneLabel: "දුරකථන අංකය",
      whatsappLabel: "WhatsApp",
      whatsappCta: "පණිවිඩයක් එවන්න",
      emailLabel: "විද්‍යුත් තැපෑල",
      locationLabel: "ස්ථානය",
      hours: "දිනපතා පෙ.ව. 8.00 – ප.ව. 5.00",
      copyright: (year, brand) => `© ${year} ${brand}. සියලුම හිමිකම් ඇවිරිණි.`,
      adminLogin: "ගුරු පිවිසුම",
    },
    auth: {
      supabaseMissingBanner:
        "Supabase සම්බන්ධතාවය තවමත් සකසා නොමැත. API යතුරු එක් කළ පසු මෙය සක්‍රීය වේ.",
      loginTitle: "ශිෂ්‍ය පිවිසුම",
      loginSubtitle: "ඔබගේ ජංගම දුරකථන අංකය සහ මුරපදය යොදා පිවිසෙන්න",
      mobileLabel: "ජංගම දුරකථන අංකය",
      mobilePlaceholder: "0771234567",
      passwordLabel: "මුරපදය",
      passwordPlaceholder: "ඔබගේ මුරපදය",
      loginBtn: "පිවිසෙන්න",
      loggingIn: "පිවිසෙමින්...",
      noAccount: "තවමත් ගිණුමක් නැද්ද?",
      registerLink: "ලියාපදිංචි වන්න",
      invalidMobile: "කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.",
      missingPassword: "කරුණාකර ඔබගේ මුරපදය ඇතුළත් කරන්න.",
      supabaseMissingError:
        "Supabase API යතුරු තවමත් සම්බන්ධ කර නොමැත. .env.local ගොනුවට Supabase URL සහ Anon Key එක් කරන්න.",
      invalidCredentials:
        "දුරකථන අංකය හෝ මුරපදය වැරදියි. කරුණාකර නැවත පරීක්ෂා කරන්න.",
      accountInactive:
        "ඔබගේ ගිණුම තාවකාලිකව අක්‍රීය කර ඇත. කරුණාකර ගුරුතුමා අමතන්න.",
      registerTitle: "ශිෂ්‍ය ලියාපදිංචිය",
      registerSubtitle: "නොමිලේ O/L ගණිත පාඩම් නැරඹීමට ඔබගේ ගිණුම සාදන්න",
      fullNameLabel: "සම්පූර්ණ නම",
      fullNamePlaceholder: "උදා: කසුන් පෙරේරා",
      olYearLabel: "O/L විභාග වර්ෂය",
      passwordRegisterLabel: "මුරපදය (අවම අකුරු 6)",
      passwordRegisterPlaceholder: "ඔබගේ මුරපදය සකසන්න",
      registerBtn: "ගිණුම සාදන්න",
      registering: "ලියාපදිංචි වෙමින්...",
      hasAccount: "දැනටමත් ගිණුමක් තිබේද?",
      loginLink: "පිවිසෙන්න",
      invalidFullName: "කරුණාකර ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න.",
      invalidMobileExample:
        "කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).",
      weakPassword: "මුරපදය අවම වශයෙන් අකුරු හෝ ඉලක්කම් 6ක් විය යුතුය.",
      alreadyRegistered:
        "මෙම ජංගම දුරකථන අංකය දැනටමත් ලියාපදිංචි කර ඇත. කරුණාකර පිවිසෙන්න.",
      rateLimit:
        "විද්‍යුත් තැපැල් සීමාව (rate limit) ඉක්මවා ඇත. Supabase Auth → Providers → Email හි 'Confirm email' අක්‍රීය කරන්න.",
      registerErrorPrefix: "ලියාපදිංචි වීමේදී ගැටලුවක් ඇතිවිය: ",
      saveRecordErrorPrefix:
        "ගිණුම සාදන ලද නමුත් දත්ත ගබඩාවට සුරැකීමේදී ගැටලුවක් ඇතිවිය: ",
      registerSuccess:
        "ඔබගේ ගිණුම සාර්ථකව සාදන ලදී! දැන් ජංගම දුරකථන අංකය සහ මුරපදය භාවිතා කර පිවිසෙන්න.",
      olYearLabels: {
        "2026": "2026 O/L",
        "2027": "2027 O/L",
        "2028": "2028 O/L",
      },
    },
    mcq: {
      emptyMessage: "මෙම සජීවී ප්‍රශ්න පත්‍රයට තවමත් ප්‍රශ්න එක් කර නොමැත.",
      backToPapers: "ප්‍රශ්න පත්‍ර වෙත ආපසු යන්න",
      totalQuestions: "මුළු ප්‍රශ්න ගණන",
      timeMinutes: "කාලය (මිනිත්තු)",
      startQuiz: "පරීක්ෂණය ආරම්භ කරන්න",
      goBack: "ආපසු යන්න",
      resultsSummary: "ප්‍රතිඵල සාරාංශය",
      gradeA: "විශිෂ්ටයි! (A)",
      gradeB: "ඉතා හොඳයි! (B)",
      gradeC: "හොඳයි! (C)",
      gradePractice: "තව පුහුණු වෙමු",
      retry: "නැවත උත්සාහ කරන්න",
      goToPapers: "ප්‍රශ්න පත්‍ර වෙත යන්න",
      answerReview: "පිළිතුරු සමාලෝචනය",
      solutionLabel: "විසඳුම:",
      questionProgress: (current, total) => `ප්‍රශ්නය ${current} / ${total}`,
      answeredCount: (count) => `(පිළිතුරු ${count})`,
      prevQuestion: "පෙර ප්‍රශ්නය",
      nextQuestion: "ඊළඟ ප්‍රශ්නය",
      submitAnswers: "පිළිතුරු යවන්න",
      allDoneSubmit: "සියලු ප්‍රශ්න අවසන් — පිළිතුරු යවන්න",
    },
  },
  en: {
    nav: {
      quickLearn: "Quick Learn",
      centers: "Centers",
      about: "About Sir",
      papers: "Papers",
      contact: "Contact",
      register: "Register",
      studentLogin: "Student Login",
      backToHome: "Back to Home",
      toggleAriaLabel: "Select language",
    },
    hero: {
      badge: "Complete O/L Mathematics Classes",
      description:
        "Learn O/L Mathematics for free anytime, anywhere, right from your phone.",
      checklist: [
        "Clear, logical guidance towards your A+ target",
        "Past papers, model papers, and live MCQ quizzes",
        "Watch Quick Learn video lessons for free",
        "Grades 9, 10 & 11 · 2026 / 27 / 28 O/L Batches",
      ],
      registerBtn: "Register Now",
      loginBtn: "Student Login",
      quickLearnLink: "Start learning for free",
      studentsStat: "Students",
      experienceStat: "Years Experience",
    },
    quickLearn: {
      badge: "Quick Learn",
      title: "Quick Learn Videos",
      subtitle: "Watch key O/L Mathematics lessons clearly and efficiently.",
      viewAll: "View all lessons",
      openOnYoutube: "Open on YouTube",
      embedError: "Unable to load this video link.",
    },
    centers: {
      badge: "Class Centers",
      title: "Our Class Centers",
      subtitle:
        "Select your nearest Logical Maths center to view the class timetable and location.",
      ctaLabel: "Timetable & Location",
      onlineLabel: "Class Mode",
      locationLabel: "Class Location",
      openMaps: "Open in Google Maps",
      timetableHeading: "Class Timetable",
      whatsappBtn: "WhatsApp Inquiry",
      whatsappMessage: (centerName) =>
        `Hello, I would like to know more details about the ${centerName} class timetable and registration.`,
      items: {
        "methwin-matale": {
          subtitle: "Matale Regional Center",
          note: "Please contact us via WhatsApp or phone to confirm exact class times and reserve your seat.",
          days: {
            සෙනසුරාදා: "Saturday",
            ඉරිදා: "Sunday",
          },
          timeConfirm: "Confirm time",
          grades: {
            "11 ශ්‍රේණිය (O/L)": "Grade 11 (O/L)",
            "10 ශ්‍රේණිය": "Grade 10",
            "9 ශ්‍රේණිය": "Grade 9",
          },
        },
        "siyas-maharagama": {
          subtitle: "Maharagama Regional Center",
          note: "Please contact us via WhatsApp or phone to confirm exact class times and reserve your seat.",
          days: {
            සෙනසුරාදා: "Saturday",
            ඉරිදා: "Sunday",
          },
          timeConfirm: "Confirm time",
          grades: {
            "11 ශ්‍රේණිය (O/L)": "Grade 11 (O/L)",
            "10 ශ්‍රේණිය": "Grade 10",
            "9 ශ්‍රේණිය": "Grade 9",
          },
        },
        "online-islandwide": {
          name: "Online - Island-wide",
          subtitle: "Join from anywhere in Sri Lanka",
          note: "Join live Zoom classes and watch LMS video recordings right from home. Send a WhatsApp message to register.",
          days: {
            "සජීවී පන්ති": "Live Classes",
          },
          timeConfirm: "Confirm time",
          grades: {
            "11 ශ්‍රේණිය (O/L)": "Grade 11 (O/L)",
            "10 ශ්‍රේණිය": "Grade 10",
            "9 ශ්‍රේණිය": "Grade 9",
          },
        },
      },
    },
    about: {
      badge: "About the Teacher",
      heading: "About the Teacher,",
      teacherName: "Akila Wimalaweera",
      bioParagraphs: [
        "Instead of memorizing formulas, he is a distinctive educator who shapes students' futures through clear logic and true understanding.",
        "Currently pursuing a Bachelor of Science degree (BSc - Reading) at the University of Colombo, with over 5 years of tuition teaching experience, he specializes in making mathematics approachable, simple, and practical for every student.",
        "Going beyond simply passing exams, he inspires a genuine love for the subject and provides the right guidance to face examinations with confidence—opening the path to success for students across more than 5 years of teaching.",
      ],
      highlights: [
        { value: "5+", label: "Years Experience" },
        { value: "1,000+", label: "Students" },
        { value: "A+", label: "Exam Goal" },
      ],
      portraitTag: "O/L Maths",
    },
    connect: {
      badge: "Connect With Us",
      headingStart: "Connect ",
      headingHighlight: "With Us",
      description:
        "Follow our social media channels and join the WhatsApp community for the latest O/L Mathematics updates and papers.",
      activeStatus: "Community Active",
      comingSoon: "Soon",
      whatsappCommunityHeading: "WhatsApp Community",
      joinBtn: "Join Now",
      groupBatch: {
        "main-whatsapp-group":
          "For 2026 / 2027 / 2028 O/L Students · Latest updates & question papers",
      },
      whatsappFallbackMessage: (title, platformLabel) =>
        `Hello, please share the link to join the ${title} (${platformLabel}) group.`,
    },
    papers: {
      badge: "Papers & Live MCQ",
      title: "Papers, Past Papers & Live MCQ",
      subtitle:
        "Download past papers and model papers, or practice interactively with timed live MCQ quizzes.",
      downloadTab: (count) => `Download Papers (${count})`,
      liveTab: (count) => `Live MCQ Papers (${count})`,
      categories: {
        all: "All",
        past_paper: "Past Papers",
        model_paper: "Model Papers",
        term_paper: "Term Papers",
        tutorial: "Tutorials",
      },
      grades: {
        all: "All Grades",
        "11": "Grade 11 (O/L)",
        "10": "Grade 10",
        "9": "Grade 9",
      },
      yearLabel: "Year:",
      allYears: "All",
      emptyDownload: "No papers have been added to this category yet.",
      emptyLive: "No live MCQ papers have been added yet.",
      paperLabel: "Papers",
      carouselHint: "← Swipe sideways or use the arrows →",
      prevPaperAria: "Previous papers",
      nextPaperAria: "Next papers",
      dotAria: (n) => `Paper ${n}`,
      sourceLabel: "Source:",
      downloadBtn: "Download",
      answersBtn: "Answers",
      questionsCount: (count) => `${count} Questions`,
      minutesCount: (count) => `${count} Minutes`,
      noQuestionsYetBtn: "No questions added yet",
      startNowBtn: "Start Now",
      pastPaperCreditBefore:
        "Past examination papers and marking schemes are copyrighted by the ",
      pastPaperCreditOwner: "Department of Examinations, Sri Lanka",
      pastPaperCreditMiddle: ". Download links are provided courtesy of ",
      pastPaperCreditAfter: ".",
    },
    contact: {
      badge: "Contact Us",
      title: "Get in Touch for Details",
      subtitle:
        "Reach out through any of the channels below for questions about classes or your LMS account.",
      phoneLabel: "Phone",
      whatsappLabel: "WhatsApp",
      whatsappCta: "Send a Message",
      emailLabel: "Email",
      locationLabel: "Location",
      hours: "Daily 8:00 AM – 5:00 PM",
      copyright: (year, brand) => `© ${year} ${brand}. All rights reserved.`,
      adminLogin: "Admin Login",
    },
    auth: {
      supabaseMissingBanner:
        "Supabase is not configured yet. This feature will become active once API keys are added.",
      loginTitle: "Student Login",
      loginSubtitle: "Sign in with your mobile number and password",
      mobileLabel: "Mobile Number",
      mobilePlaceholder: "0771234567",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      loginBtn: "Sign In",
      loggingIn: "Signing in...",
      noAccount: "Don't have an account yet?",
      registerLink: "Register",
      invalidMobile: "Please enter a valid Sri Lankan mobile number.",
      missingPassword: "Please enter your password.",
      supabaseMissingError:
        "Supabase API keys are not connected yet. Add Supabase URL and Anon Key to .env.local.",
      invalidCredentials:
        "Incorrect mobile number or password. Please check and try again.",
      accountInactive:
        "Your account has been temporarily deactivated. Please contact the teacher.",
      registerTitle: "Student Registration",
      registerSubtitle: "Create your account to watch free O/L Maths lessons",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "e.g. Kasun Perera",
      olYearLabel: "O/L Exam Year",
      passwordRegisterLabel: "Password (min. 6 characters)",
      passwordRegisterPlaceholder: "Create your password",
      registerBtn: "Create Account",
      registering: "Registering...",
      hasAccount: "Already have an account?",
      loginLink: "Sign In",
      invalidFullName: "Please enter your full name.",
      invalidMobileExample:
        "Please enter a valid mobile number (e.g. 0771234567).",
      weakPassword: "Password must be at least 6 characters long.",
      alreadyRegistered:
        "This mobile number is already registered. Please sign in instead.",
      rateLimit:
        "Email rate limit exceeded. Disable 'Confirm email' in Supabase Auth → Providers → Email.",
      registerErrorPrefix: "Registration failed: ",
      saveRecordErrorPrefix:
        "Account created, but failed to save your profile record: ",
      registerSuccess:
        "Your account was created successfully! Sign in now with your mobile number and password.",
      olYearLabels: {
        "2026": "2026 O/L",
        "2027": "2027 O/L",
        "2028": "2028 O/L",
      },
    },
    mcq: {
      emptyMessage: "No questions have been added to this live paper yet.",
      backToPapers: "Back to Papers",
      totalQuestions: "Total Questions",
      timeMinutes: "Time (Minutes)",
      startQuiz: "Start Quiz",
      goBack: "Go Back",
      resultsSummary: "Results Summary",
      gradeA: "Excellent! (A)",
      gradeB: "Very Good! (B)",
      gradeC: "Good! (C)",
      gradePractice: "Keep Practicing",
      retry: "Try Again",
      goToPapers: "Back to Papers",
      answerReview: "Answer Review",
      solutionLabel: "Explanation:",
      questionProgress: (current, total) => `Question ${current} / ${total}`,
      answeredCount: (count) => `(${count} answered)`,
      prevQuestion: "Previous",
      nextQuestion: "Next",
      submitAnswers: "Submit Answers",
      allDoneSubmit: "All questions answered — Submit",
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("si");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "si") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "si" ? "en" : "si");
  }, [lang, setLang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: TRANSLATIONS[lang],
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
