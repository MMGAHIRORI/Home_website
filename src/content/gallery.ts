import type {
  GalleryCategory,
  GalleryItem,
  VideoItem,
} from "@/lib/types";

export const galleryItems: GalleryItem[] = [
  {
    id: "shiv-giri-portrait",
    category: "mahant",
    src: "/images/portrait-shiv-giri.webp",
    width: 1000,
    height: 1250,
    alt: {
      hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज का श्रद्धापूर्ण छायाचित्र",
      en: "A reverent portrait of Bramhaleen Shiv Giri Ji Maharaj",
    },
    caption: {
      hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज — आश्रम परंपरा का श्रद्धापूर्ण स्मरण",
      en: "Bramhaleen Shiv Giri Ji Maharaj — a reverent remembrance in the Ashram tradition",
    },
  },
  {
    id: "aarti-darshan-detail",
    category: "darshan",
    src: "/images/aarti-detail.webp",
    width: 700,
    height: 1120,
    alt: {
      hi: "शिवलिंग, त्रिशूल, मुकुट और पुष्प अर्पण के साथ आरती दर्शन का दृश्य",
      en: "Aarti darshan with a decorated Shivling, trishul, crown and floral offering",
    },
    caption: {
      hi: "आरती दर्शन का पावन दृश्य — शिवलिंग, त्रिशूल एवं पुष्प अर्पण",
      en: "A reverent aarti darshan scene — Shivling, trishul and floral offering",
    },
  },
  {
    id: "festival-invitation",
    category: "festivals",
    src: "/images/festival-invitation.webp",
    width: 1494,
    height: 273,
    alt: {
      hi: "महर्षि मंगल गिरि आश्रम का उत्सव निमंत्रण बैनर",
      en: "Festival invitation banner of Maharshi Mangal Giri Ashram",
    },
    caption: {
      hi: "आश्रम का उत्सव निमंत्रण — उपलब्ध पुरालेख",
      en: "The Ashram's festival invitation — an available archival piece",
    },
  },
  {
    id: "seva-detail",
    category: "ashram",
    src: "/images/seva-detail.webp",
    width: 1400,
    height: 840,
    alt: {
      hi: "रुद्राक्ष माला और सेवा-भाव को दर्शाता आश्रम से जुड़ा छायाचित्र",
      en: "An Ashram-related photograph showing a rudraksha mala and the spirit of seva",
    },
    caption: {
      hi: "रुद्राक्ष, स्मरण और सेवा-भाव — आश्रम से जुड़ा छायाचित्र",
      en: "Rudraksha, remembrance and seva — a photograph connected with the Ashram",
    },
  },
];

export const galleryCategories: {
  key: GalleryCategory | "all";
  label: { hi: string; en: string };
}[] = [
  { key: "all", label: { hi: "सभी", en: "All" } },
  { key: "mahant", label: { hi: "पूज्य संत", en: "Spiritual tradition" } },
  { key: "darshan", label: { hi: "दर्शन एवं आरती", en: "Darshan & Aarti" } },
  { key: "festivals", label: { hi: "उत्सव", en: "Festivals" } },
  { key: "katha", label: { hi: "कथा", en: "Katha" } },
  { key: "bhandara", label: { hi: "भंडारा", en: "Bhandara" } },
  { key: "ashram", label: { hi: "आश्रम", en: "Ashram" } },
];

export const videos: VideoItem[] = [];

export const galleryPage = {
  eyebrow: { hi: "चित्र एवं वीडियो", en: "Photo & Video Gallery" },
  title: {
    hi: "झलकियाँ जो श्रद्धा को जीवंत करती हैं",
    en: "Glimpses that bring devotion to life",
  },
  description: {
    hi: "आश्रम से जुड़ी उपलब्ध प्रामाणिक छवियाँ। जैसे-जैसे आश्रम अधिक छायाचित्र और वीडियो उपलब्ध कराएगा, यह संग्रह बढ़ता रहेगा।",
    en: "Authentic available images connected with the Ashram. This collection will grow as the Ashram shares more photographs and videos.",
  },
  emptyCategory: {
    hi: "इस श्रेणी की प्रामाणिक छायाचित्र शीघ्र जोड़ी जाएँगी।",
    en: "Authentic photographs for this category will be added soon.",
  },
  videoTitle: { hi: "वीडियो दर्शन", en: "Video darshan" },
  videoEmpty: {
    hi: "आश्रम के आधिकारिक YouTube वीडियो शीघ्र यहाँ जोड़े जाएँगे। कोई अपुष्ट वीडियो लिंक प्रकाशित नहीं किया गया है।",
    en: "Official Ashram YouTube videos will be added here soon. No unverified video links have been published.",
  },
  photoNote: {
    hi: "उपलब्ध छायाचित्र आश्रम द्वारा साझा किए गए हैं। किसी धार्मिक व्यक्ति का चित्र कभी किसी अन्य व्यक्ति से नहीं बदला जाता।",
    en: "The available photographs have been shared by the Ashram. A religious personality is never substituted with another person's image.",
  },
};
