import type { AshramEvent } from "@/lib/types";

const tba = {
  hi: "तिथि की घोषणा शीघ्र",
  en: "Date to be announced",
};

const place = {
  hi: "महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई",
  en: "Maharshi Mangal Giri Ashram, Ahirori, Hardoi",
};

export const events: AshramEvent[] = [
  {
    slug: "shivpuran-katha-yagya",
    title: {
      hi: "शिवपुराण कथा एवं यज्ञ",
      en: "Shivpuran Katha and Yagya",
    },
    summary: {
      hi: "कथा-श्रवण और यज्ञ के माध्यम से सामूहिक प्रार्थना का आगामी अवसर। पुष्ट तिथि की घोषणा शीघ्र की जाएगी।",
      en: "An upcoming opportunity for collective prayer through katha and yagya. The confirmed date will be announced soon.",
    },
    description: {
      hi: [
        "आश्रम में शिवपुराण कथा एवं यज्ञ के आयोजन की योजना बनाई जा रही है। कार्यक्रम की अंतिम तिथि, समय और व्यवस्थाओं की पुष्टि होने के बाद इस पृष्ठ तथा सूचना अनुभाग पर जानकारी प्रकाशित की जाएगी।",
        "श्रद्धालु सहभागिता, आगमन अथवा सेवा-सहयोग के संबंध में आश्रम से संपर्क कर सकते हैं। कृपया किसी भी अनौपचारिक सूचना को अंतिम तिथि न मानें।",
      ],
      en: [
        "The Ashram is preparing for a Shivpuran Katha and Yagya. Once the final date, time and arrangements are confirmed, details will be published on this page and in the announcements section.",
        "Devotees may contact the Ashram about participation, travel or seva support. Please do not treat information from unofficial sources as a final date.",
      ],
    },
    dateISO: null,
    dateNote: tba,
    location: place,
    status: "upcoming",
    featured: true,
  },
  {
    slug: "shravan-guru-purnima-utsav",
    title: {
      hi: "श्रावण एवं गुरु पूर्णिमा उत्सव",
      en: "Shravan and Guru Purnima Festival",
    },
    summary: {
      hi: "श्रावण मास और गुरु पूर्णिमा के पावन अवसर पर दर्शन, पूजा और सत्संग की योजना।",
      en: "Darshan, puja and satsang are being planned for the sacred occasions of Shravan and Guru Purnima.",
    },
    description: {
      hi: [
        "श्रावण मास और गुरु पूर्णिमा सनातन परंपरा में शिव-उपासना और गुरु-स्मरण के विशेष अवसर हैं। आश्रम में इन अवसरों पर दर्शन, पूजा एवं सत्संग की योजना बनाई जा रही है।",
        "उत्सव की पुष्ट तिथि एवं कार्यक्रम की जानकारी आश्रम द्वारा घोषित होने पर ही इस वेबसाइट पर उपलब्ध होगी। आगमन से पूर्व कृपया आश्रम से संपर्क करें।",
      ],
      en: [
        "Shravan and Guru Purnima are special occasions for Shiva-upasana and remembrance of the Guru in Sanatan tradition. Darshan, puja and satsang are being planned at the Ashram for these occasions.",
        "Confirmed dates and programme details will appear on this website only after the Ashram announces them. Please contact the Ashram before travelling.",
      ],
    },
    dateISO: null,
    dateNote: tba,
    location: place,
    image: "/images/festival-invitation.webp",
    imageAlt: {
      hi: "आश्रम का उत्सव निमंत्रण बैनर — उपलब्ध पुरालेख",
      en: "The Ashram's festival invitation banner — an available archival piece",
    },
    status: "upcoming",
    featured: true,
  },
  {
    slug: "bhandara-annadan-seva",
    title: {
      hi: "भंडारा एवं अन्नदान सेवा",
      en: "Bhandara and Annadan Seva",
    },
    summary: {
      hi: "सामूहिक सेवा और अन्नदान के पावन अवसर में सहभागिता एवं सहयोग का निमंत्रण।",
      en: "An invitation to participate in and support the sacred seva of annadan.",
    },
    description: {
      hi: [
        "आश्रम में भंडारा एवं अन्नदान सेवा की योजना बनाई जा रही है। यह अवसर सभी के लिए समान आदर, स्नेह और सेवा-भाव का प्रतीक है।",
        "तिथि एवं व्यवस्था की पुष्टि होने पर सूचना प्रकाशित की जाएगी। सेवा में सहयोग करने अथवा सहभागी होने की इच्छा हो तो कृपया आश्रम से सीधे संपर्क करें।",
      ],
      en: [
        "The Ashram is planning a bhandara and annadan seva. The occasion is a symbol of equal dignity, affection and the spirit of service for all.",
        "Information will be published once the date and arrangements are confirmed. If you wish to support or participate, please contact the Ashram directly.",
      ],
    },
    dateISO: null,
    dateNote: tba,
    location: place,
    status: "upcoming",
    featured: true,
  },
];

export const pastEvents: AshramEvent[] = [];

export function getEvent(slug: string): AshramEvent | undefined {
  return events.find((event) => event.slug === slug);
}

export const eventsPage = {
  eyebrow: { hi: "उत्सव एवं कार्यक्रम", en: "Festivals & Events" },
  title: {
    hi: "आस्था, उत्सव और सामूहिक सहभागिता",
    en: "Faith, celebration and shared participation",
  },
  description: {
    hi: "आश्रम के आगामी धार्मिक अवसरों, कथा-यज्ञ, उत्सवों और सेवा कार्यक्रमों की प्रामाणिक जानकारी। पुष्ट तिथियाँ ही प्रकाशित की जाती हैं।",
    en: "Authentic information about the Ashram's upcoming religious occasions, katha-yagya, festivals and seva programmes. Only confirmed dates are published.",
  },
  upcomingLabel: { hi: "आगामी कार्यक्रम", en: "Upcoming programmes" },
  pastLabel: { hi: "पिछले कार्यक्रम", en: "Past programmes" },
  pastEmpty: {
    hi: "पिछले कार्यक्रमों का सत्यापित संग्रह शीघ्र उपलब्ध होगा।",
    en: "A verified archive of past programmes will be available soon.",
  },
  dateNotice: {
    hi: "किसी भी कार्यक्रम की तिथि आश्रम द्वारा पुष्ट किए जाने के बाद ही प्रकाशित की जाती है।",
    en: "A programme date is published only after it has been confirmed by the Ashram.",
  },
};
