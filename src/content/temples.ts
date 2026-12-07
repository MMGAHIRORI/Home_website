import type { Localized } from "@/lib/types";

export interface Temple {
  slug: string;
  name: Localized;
  englishName: string;
  category: Localized;
  description: Localized;
  details?: {
    darshan?: Localized;
    aarti?: Localized;
  };
  image?: string;
  imageAlt?: Localized;
  imageCaption?: Localized;
  isMain?: boolean;
}

export const temples: Temple[] = [
  {
    slug: "baba-bhuthnath-darbar",
    name: {
      hi: "श्री बाबा भूतनाथ दरबार",
      en: "Shri Baba Bhuthnath Darbar",
    },
    englishName: "Shri Baba Bhuthnath Darbar",
    category: {
      hi: "मुख्य मंदिर",
      en: "Main Temple",
    },
    description: {
      hi:
        "श्री बाबा भूतनाथ दरबार महर्षि मंगल गिरि आश्रम का मुख्य आराधना स्थल है। यहाँ श्रद्धालु भगवान शिव एवं बाबा भूतनाथ के दर्शन, पूजा-अर्चना और प्रार्थना के लिए आते हैं। प्रतिदिन बाबा भूतनाथ का श्रृंगार एवं संध्या आरती शाम 7:00 बजे होती है।",
      en:
        "Shri Baba Bhuthnath Darbar is the principal place of worship within the Ashram. Devotees come here for darshan, puja and prayer of Lord Shiva and Baba Bhuthnath. Daily shringar and evening aarti of Baba Bhuthnath is performed at 7:00 PM.",
    },
    details: {
      darshan: {
        hi: "24 घंटे",
        en: "24 Hours",
      },
      aarti: {
        hi: "प्रतिदिन शाम 7:00 बजे",
        en: "Daily 7:00 PM",
      },
    },
    image: "/images/aarti-detail.webp",
    imageAlt: {
      hi: "श्री बाबा भूतनाथ दरबार का पावन दृश्य — शिवलिंग, त्रिशूल और पुष्प अर्पण",
      en: "A reverent scene of Shri Baba Bhuthnath Darbar — Shivling, trishul and floral offering",
    },
    imageCaption: {
      hi: "श्री बाबा भूतनाथ दरबार — आश्रम का मुख्य आराधना स्थल",
      en: "Shri Baba Bhuthnath Darbar — the Ashram's principal place of worship",
    },
    isMain: true,
  },
  {
    slug: "baba-maharshi-mangal-giri-ji-maharaj-temple",
    name: {
      hi: "परम पूज्य बाबा महर्षि मंगल गिरि जी महाराज का मंदिर",
      en: "Baba Maharshi Mangal Giri Ji Maharaj Temple",
    },
    englishName: "Baba Maharshi Mangal Giri Ji Maharaj Temple",
    category: {
      hi: "संत मंदिर",
      en: "Saint's Temple",
    },
    description: {
      hi:
        "परम पूज्य बाबा महर्षि मंगल गिरि जी महाराज को समर्पित एक पावन स्थान, जिन्होंने आश्रम की नींव रखी। यह उनके आध्यात्मिक धरोहर, भक्ति, तपस्या और साधना का प्रतिनिधित्व करता है।",
      en:
        "A sacred place dedicated to Param Pujya Baba Maharshi Mangal Giri Ji Maharaj, the revered saint who laid the foundation of the Ashram. It represents his spiritual legacy, devotion, tapasya and sadhana.",
    },
    imageCaption: {
      hi: "परम पूज्य बाबा महर्षि मंगल गिरि जी महाराज का मंदिर — आश्रम परिसर",
      en: "Baba Maharshi Mangal Giri Ji Maharaj Temple — within the Ashram campus",
    },
  },
  {
    slug: "shri-durga-devi-mandir",
    name: {
      hi: "श्री दुर्गा देवी मंदिर",
      en: "Shri Durga Devi Mandir",
    },
    englishName: "Shri Durga Devi Mandir",
    category: {
      hi: "देवी मंदिर",
      en: "Goddess Temple",
    },
    description: {
      hi:
        "माँ दुर्गा को समर्पित, जो शक्ति का दिव्य रूप हैं। शक्ति, आशीर्वाद और भक्ति की चाहत रखने वाले श्रद्धालुओं के लिए एक पवित्र स्थान।",
      en:
        "Dedicated to Maa Durga, the divine embodiment of Shakti. A sacred place for devotees seeking blessings, strength and devotion.",
    },
    imageCaption: {
      hi: "श्री दुर्गा देवी मंदिर — माँ दुर्गा का पवित्र स्थान",
      en: "Shri Durga Devi Mandir — a sacred place of Maa Durga",
    },
  },
  {
    slug: "shri-chandrabhal-baba-mandir",
    name: {
      hi: "श्री चंद्रभाल बाबा मंदिर",
      en: "Shri Chandrabhal Baba Mandir",
    },
    englishName: "Shri Chandrabhal Baba Mandir",
    category: {
      hi: "बाबा मंदिर",
      en: "Saint's Temple",
    },
    description: {
      hi:
        "श्री चंद्रभाल बाबा को समर्पित एक पवित्र मंदिर, जो आश्रम के श्रद्धालुओं की आस्था और भक्ति का प्रतिनिधित्व करता है।",
      en:
        "A sacred temple dedicated to Shri Chandrabhal Baba, representing the faith and devotion of the Ashram's devotees.",
    },
    imageCaption: {
      hi: "श्री चंद्रभाल बाबा मंदिर — आश्रम परिसर में पवित्र स्थान",
      en: "Shri Chandrabhal Baba Mandir — a sacred place within the Ashram campus",
    },
  },
  {
    slug: "shri-hanuman-mandir",
    name: {
      hi: "श्री हनुमान मंदिर",
      en: "Shri Hanuman Mandir",
    },
    englishName: "Shri Hanuman Mandir",
    category: {
      hi: "भक्ति मंदिर",
      en: "Devotion Temple",
    },
    description: {
      hi:
        "प्रभु श्री हनुमान को समर्पित, जो शक्ति, साहस, भक्ति और विश्वास का प्रतीक हैं।",
      en:
        "Dedicated to Lord Hanuman, symbolizing strength, courage, devotion and faith.",
    },
    imageCaption: {
      hi: "श्री हनुमान मंदिर — प्रभु हनुमान का पवित्र स्थान",
      en: "Shri Hanuman Mandir — a sacred place of Lord Hanuman",
    },
  },
  {
    slug: "shri-radha-krishna-mandir",
    name: {
      hi: "श्री राधे-कृष्ण मंदिर",
      en: "Shri Radha Krishna Mandir",
    },
    englishName: "Shri Radha Krishna Mandir",
    category: {
      hi: "दिव्य प्रेम मंदिर",
      en: "Divine Love Temple",
    },
    description: {
      hi:
        "श्री राधा और कृष्ण को समर्पित, जो दिव्य प्रेम, भक्ति और आध्यात्मिक आनंद का प्रतीक हैं।",
      en:
        "Dedicated to Shri Radha and Krishna, symbolizing divine love, devotion and spiritual bliss.",
    },
    imageCaption: {
      hi: "श्री राधे-कृष्ण मंदिर — दिव्य प्रेम का पवित्र स्थान",
      en: "Shri Radha Krishna Mandir — a sacred place of divine love",
    },
  },
  {
    slug: "shri-vishwakarma-mandir",
    name: {
      hi: "श्री विश्वकर्मा मंदिर",
      en: "Shri Vishwakarma Mandir",
    },
    englishName: "Shri Vishwakarma Mandir",
    category: {
      hi: "कला मंदिर",
      en: "Craftsman's Temple",
    },
    description: {
      hi:
        "भगवान विश्वकर्मा को समर्पित, जिन्हें दिव्य वास्तुकार और स्वर्गीय शिल्पकार के रूप में पूजा जाता है।",
      en:
        "Dedicated to Lord Vishwakarma, worshipped as the divine architect and celestial craftsman.",
    },
    imageCaption: {
      hi: "श्री विश्वकर्मा मंदिर — दिव्य वास्तुकार का पवित्र स्थान",
      en: "Shri Vishwakarma Mandir — a sacred place of the divine architect",
    },
  },
  {
    slug: "shri-shani-dev-maharaj-mandir",
    name: {
      hi: "श्री शनिदेव महाराज मंदिर",
      en: "Shri Shani Dev Maharaj Mandir",
    },
    englishName: "Shri Shani Dev Maharaj Mandir",
    category: {
      hi: "न्याय मंदिर",
      en: "Justice Temple",
    },
    description: {
      hi:
        "श्री शनिदेव महाराज को समर्पित, जिन्हें न्याय, अनुशासन और कर्म से जुड़े देवता के रूप में पूजा जाता है।",
      en:
        "Dedicated to Lord Shani Dev Maharaj, worshipped as the deity associated with justice, discipline and karma.",
    },
    imageCaption: {
      hi: "श्री शनिदेव महाराज मंदिर — न्याय और कर्म का पवित्र स्थान",
      en: "Shri Shani Dev Maharaj Mandir — a sacred place of justice and karma",
    },
  },
];

export function getTemple(slug: string): Temple | undefined {
  return temples.find((temple) => temple.slug === slug);
}

export const mainTemple = temples.find((t) => t.isMain)!;

export const otherTemples = temples.filter((t) => !t.isMain);

export const templesPage = {
  eyebrow: {
    hi: "आश्रम के पावन मंदिर",
    en: "Temples of the Ashram",
  },
  title: {
    hi: "आश्रम के पावन मंदिर — महर्षि मंगल गिरि आश्रम",
    en: "Temples of Maharshi Mangal Giri Ashram",
  },
  description: {
    hi:
      "महर्षि मंगल गिरि आश्रम परिसर में स्थित विभिन्न देवी-देवताओं एवं पूज्य संतों के पावन मंदिर श्रद्धालुओं की आस्था, भक्ति और आध्यात्मिक चेतना के प्रमुख केंद्र हैं।",
    en:
      "The sacred temples of various deities and revered saints located within the Maharshi Mangal Giri Ashram campus are major centres of faith, devotion and spiritual consciousness for devotees.",
  },
  featuredLabel: {
    hi: "मुख्य मंदिर",
    en: "Main Temple",
  },
  templesHeading: {
    hi: "आश्रम परिसर के पवित्र मंदिर एवं स्थल",
    en: "Sacred Temples and Places within the Ashram Campus",
  },
  galleryHeading: {
    hi: "मंदिर दर्शन एवं दिव्य झलकियाँ",
    en: "Temple Darshan and Divine Glimpses",
  },
  galleryNote: {
    hi:
      "आश्रम के मंदिरों के प्रामाणिक छायाचित्र। आगे और तस्वीरें जोड़ी जाएँगी।",
    en:
      "Authentic photographs of the Ashram's temples. More images will be added soon.",
  },
  darshanTitle: {
    hi: "दर्शन समय",
    en: "Darshan Timings",
  },
  darshanValue: {
    hi: "24 घंटे",
    en: "24 Hours",
  },
  aartiTitle: {
    hi: "दैनिक श्रृंगार एवं संध्या आरती",
    en: "Daily Shringar and Evening Aarti",
  },
  aartiValue: {
    hi: "प्रतिदिन शाम 7:00 बजे",
    en: "Daily 7:00 PM",
  },
  spiritualHeading: {
    hi: "भक्ति, श्रद्धा और सनातन संस्कृति का पावन संगम",
    en: "A Sacred Confluence of Devotion, Faith and Sanatan Culture",
  },
  spiritualText: {
    hi:
      "महर्षि मंगल गिरि आश्रम के सभी मंदिर श्रद्धालुओं की आस्था, भक्ति और आध्यात्मिक चेतना से जुड़े हुए हैं। यहाँ आने वाले भक्त विभिन्न देवी-देवताओं के दर्शन कर आध्यात्मिक शांति एवं सकारात्मक ऊर्जा का अनुभव करते हैं।",
    en:
      "All the temples of Maharshi Mangal Giri Ashram are connected with the faith, devotion and spiritual consciousness of devotees. The devotees who come here experience spiritual peace and positive energy by having darshan of various deities.",
  },
  contactHeading: {
    hi: "संपर्क एवं स्थान",
    en: "Contact and Location",
  },
  backToHome: {
    hi: "मुख्य पृष्ठ पर लौटें",
    en: "Return to Home",
  },
} satisfies Record<string, Localized>;
