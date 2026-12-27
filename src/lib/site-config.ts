export const SITE_CONFIG = {
  brandName: "Logical Maths",
  brandTagline: "with Akila Wimalaweera",
  teacherName: "Akila Wimalaweera",
  teacherTitle: "B.Sc. (Hons) Mathematics · O/L ගණිත ආචාර්ය",
  teacherBio:
    "වසර 10කට වැඩි ඉගැන්වීමේ පළපුරුද්දක් සමඟ, සාමාන්‍ය පෙළ ගණිතය සරලව, තර්කානුකූලව හා විභාග ඉලක්ක කරගනිමින් උගන්වනු ලබයි. දුර්වල සිසුන් පවා විශිෂ්ට A සාමාර්ථයකට ගෙන යාම අපගේ අරමුණයි.",
  teacherHighlights: [
    { value: "10+", label: "වසර පළපුරුද්ද" },
    { value: "3,500+", label: "සිසුන් පිරිස" },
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
