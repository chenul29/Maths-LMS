export interface ClassTimetableEntry {
  grade: string;
  day: string;
  time: string;
  type: string;
}

export interface ClassCenter {
  id: string;
  name: string;
  subtitle: string;
  logo?: string;
  logoAlt?: string;
  isOnline?: boolean;
  locationLabel: string;
  mapUrl?: string;
  phone: string;
  phoneHref: string;
  timetable: ClassTimetableEntry[];
  note: string;
}

export interface SocialLinkItem {
  id: "youtube" | "facebook" | "tiktok";
  name: string;
  handle: string;
  href?: string;
}

export interface CommunityGroupItem {
  id: string;
  platform: "telegram" | "whatsapp";
  title: string;
  batch: string;
  /** Paste your direct Telegram (t.me/...) or WhatsApp group invite URL here. */
  href?: string;
}

export const SITE_CONFIG = {
  brandName: "Logical Maths",
  brandTagline: "with Akila Wimalaweera",
  teacherName: "Akila Wimalaweera",
  teacherNameSi: "අකිල විමලවීර",
  teacherTitle: "BSc (Reading) - University of Colombo",
  teacherBio:
    "විෂය කරුණු කටපාඩම් කරනවා වෙනුවට, නිවැරදි තර්කනය සහ අවබෝධය තුළින් දරුවන්ගේ අනාගතය හැඩගස්වන සුවිශේෂී ගුරු පෞරුෂයකි.",
  teacherBioParagraphs: [
    "විෂය කරුණු කටපාඩම් කරනවා වෙනුවට, නිවැරදි තර්කනය සහ අවබෝධය තුළින් දරුවන්ගේ අනාගතය හැඩගස්වන සුවිශේෂී ගුරු පෞරුෂයකි.",
    "කොළඹ විශ්ව විද්‍යාලයේ විද්‍යාවේදී උපාධිය (BSc - Reading) හදාරමින් සිටින අතරම, වසර 5 කට අධික උපකාරක පන්ති ඉගැන්වීමේ අත්දැකීම් සමඟින් දරුවන්ට වඩාත් සමීපව, සරලව සහ ප්‍රායෝගිකව විෂය කරුණු අවබෝධ කර දීම ඔහුගේ සුවිශේෂත්වයයි.",
    "හුදෙක් විභාග සමත් කරවීමෙන් ඔබ්බට ගොස්, විෂය කෙරෙහි සැබෑ ඇල්මක් ඇති කරවමින් විශ්වාසයෙන් යුතුව විභාගයට මුහුණ දීමට අවශ්‍ය නිවැරදි මගපෙන්වීම ලබා දෙන ඔහු, වසර 5කට වැඩි කාලයක් පුරා සිය අත්දැකීම් ඔස්සේ සාර්ථකත්වයේ මාවත දරුවන්ට විවර කර දී ඇත.",
  ],
  teacherHighlights: [
    { value: "5+", label: "වසර පළපුරුද්ද" },
    { value: "1,000+", label: "සිසුන් පිරිස" },
    { value: "A+", label: "විභාග ඉලක්කය" },
  ],
  hero: {
    badge: "සම්පූර්ණ සිංහල මාධ්‍ය O/L ගණිතය",
    headlineStart: "Logical Maths",
    headlineHighlight: "with Akila Wimalaweera",
    description:
      "දුරකථනයෙන්ම ඕනෑම වේලාවක, ඕනෑම තැනක සිට O/L ගණිත පාඩම් නොමිලේ ඉගෙන ගන්න.",
  },
  contact: {
    phone: "+94 75 838 6225",
    phoneHref: "tel:+94758386225",
    whatsapp: "https://wa.me/94758386225",
    email: "info@akilawimalaweera.com",
    location: "Methwin - Matale",
    hours: "දිනපතා පෙ.ව. 8.00 – ප.ව. 5.00",
    youtube: "https://www.youtube.com/@AkilaWimalaweera",
    youtubeChannelId: "UCucd1t9xkUJ-zx0DS90YEjQ",
    facebook: "https://www.facebook.com/profile.php?id=61575822720257",
  },
  /**
   * Social Media Channels (displayed in Connect With Us section).
   */
  socialLinks: [
    {
      id: "youtube",
      name: "YouTube",
      handle: "@AkilaWimalaweera",
      href: "https://www.youtube.com/@AkilaWimalaweera",
    },
    {
      id: "facebook",
      name: "Facebook",
      handle: "Logical Maths with Akila Wimalaweera",
      href: "https://www.facebook.com/profile.php?id=61575822720257",
    },
    {
      id: "tiktok",
      name: "TikTok",
      handle: "@akila_wimalaweera_",
      href: "https://www.tiktok.com/@akila_wimalaweera_?_r=1&_t=ZS-9Chs5V2wbBd",
    },
  ] as SocialLinkItem[],
  /**
   * Community Group (displayed in Connect With Us section).
   * Paste your direct WhatsApp group invite URL (`https://chat.whatsapp.com/...`)
   * in `href`. While blank, the button opens WhatsApp with a pre-filled join request.
   */
  communityGroups: [
    {
      id: "main-whatsapp-group",
      platform: "whatsapp",
      title: "Official WhatsApp Group",
      batch: "2026 / 2027 / 2028 O/L සිසුන් සඳහා · නවතම යාවත්කාලීන කිරීම් සහ ප්‍රශ්න පත්‍ර",
      href: "",
    },
  ] as CommunityGroupItem[],
  /**
   * Class Centers (displayed after Quick Learn section).
   * Update days, times, exact street addresses, and Google Maps links below.
   */
  centers: [
    {
      id: "methwin-matale",
      name: "Methwin - Matale",
      subtitle: "මාතලේ කලාපීය මධ්‍යස්ථානය",
      logo: "/images/methwin-logo.png",
      logoAlt: "MethWin Knowledge Center Logo",
      locationLabel: "MethWin Knowledge Center, Matale",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=MethWin+Knowledge+Center+Matale",
      phone: "+94 75 838 6225",
      phoneHref: "tel:+94758386225",
      timetable: [
        {
          grade: "11 ශ්‍රේණිය (O/L)",
          day: "සෙනසුරාදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory & Paper",
        },
        {
          grade: "10 ශ්‍රේණිය",
          day: "සෙනසුරාදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory Class",
        },
        {
          grade: "9 ශ්‍රේණිය",
          day: "ඉරිදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory Class",
        },
      ],
      note: "නිවැරදි පන්ති වේලාවන් සහ ආසන වෙන්කර ගැනීම සඳහා WhatsApp හෝ දුරකථන අංකය හරහා අප අමතන්න.",
    },
    {
      id: "siyas-maharagama",
      name: "Siyas - Maharagama",
      subtitle: "මහරගම කලාපීය මධ්‍යස්ථානය",
      logo: "/images/siyas-logo.png",
      logoAlt: "Siyas Academy Logo",
      locationLabel: "Siyas Academy of Science Education, Maharagama",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Siyas+Academy+Maharagama",
      phone: "+94 75 838 6225",
      phoneHref: "tel:+94758386225",
      timetable: [
        {
          grade: "11 ශ්‍රේණිය (O/L)",
          day: "ඉරිදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory & Paper",
        },
        {
          grade: "10 ශ්‍රේණිය",
          day: "ඉරිදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory Class",
        },
        {
          grade: "9 ශ්‍රේණිය",
          day: "සෙනසුරාදා",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Theory Class",
        },
      ],
      note: "නිවැරදි පන්ති වේලාවන් සහ ආසන වෙන්කර ගැනීම සඳහා WhatsApp හෝ දුරකථන අංකය හරහා අප අමතන්න.",
    },
    {
      id: "online-islandwide",
      name: "Online - ලංකාවටම",
      subtitle: "දිවයිනේ ඕනෑම ස්ථානයකින් සම්බන්ධ වන්න",
      isOnline: true,
      locationLabel: "Zoom Live Classes & LMS Portal (Island-wide)",
      phone: "+94 75 838 6225",
      phoneHref: "tel:+94758386225",
      timetable: [
        {
          grade: "11 ශ්‍රේණිය (O/L)",
          day: "සජීවී පන්ති",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Zoom Live + Recording",
        },
        {
          grade: "10 ශ්‍රේණිය",
          day: "සජීවී පන්ති",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Zoom Live + Recording",
        },
        {
          grade: "9 ශ්‍රේණිය",
          day: "සජීවී පන්ති",
          time: "වේලාව තහවුරු කර ගන්න",
          type: "Zoom Live + Recording",
        },
      ],
      note: "ඔබේ නිවසේ සිටම Zoom සජීවී පන්ති හා LMS වීඩියෝ පටිගත කිරීම් හරහා සම්බන්ධ වන්න. ලියාපදිංචි වීමට WhatsApp පණිවිඩයක් එවන්න.",
    },
  ] as ClassCenter[],
  /**
   * Target G.C.E. O/L Mathematics exam dates (ISO 8601, Asia/Colombo +05:30).
   * Update these when the Department of Examinations publishes official dates.
   */
  olExamDates: {
    "2026": {
      iso: "2027-02-22T08:30:00+05:30",
      label_si: "2027 පෙබරවාරි 22",
    },
    "2027": {
      iso: "2027-12-06T08:30:00+05:30",
      label_si: "2027 දෙසැම්බර් 06",
    },
    "2028": {
      iso: "2028-12-04T08:30:00+05:30",
      label_si: "2028 දෙසැම්බර් 04",
    },
  } as Record<"2026" | "2027" | "2028", { iso: string; label_si: string }>,
};
