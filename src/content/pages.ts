import type { Localized } from "@/lib/types";

type Text = Localized;

export const homePage = {
  eyebrow: {
    hi: "अहिरोरी • हरदोई • उत्तर प्रदेश",
    en: "Ahirori • Hardoi • Uttar Pradesh",
  } satisfies Text,
  sanskrit: { hi: "ॐ नमः शिवाय", en: "Om Namah Shivaya" } satisfies Text,
  title: {
    hi: "आध्यात्मिक शांति, श्रद्धा और सनातन संस्कृति का पावन केंद्र",
    en: "A sacred centre of spiritual peace, devotion and Sanatan culture",
  } satisfies Text,
  subtitle: {
    hi: "महर्षि मंगल गिरि आश्रम, अहिरोरी में दर्शन, पूजा, यज्ञ, शिवपुराण कथा, उत्सव और सेवा के माध्यम से श्रद्धा एवं सनातन परंपरा का सान्निध्य।",
    en: "At Maharshi Mangal Giri Ashram, Ahirori, devotees draw near to devotion and Sanatan tradition through darshan, puja, yagya, Shivpuran Katha, festivals and seva.",
  } satisfies Text,
  primaryCta: { hi: "दर्शन करें", en: "Plan a darshan" } satisfies Text,
  secondaryCta: { hi: "आश्रम के बारे में", en: "About the Ashram" } satisfies Text,
  tertiaryCta: { hi: "संपर्क करें", en: "Contact us" } satisfies Text,
  portraitAlt: {
    hi: "श्री बाबा भूतनाथ दरबार का पवित्र शिवलिंग, पुष्प और दीप से सज्जित",
    en: "The sacred Shivling at Shri Baba Bhuthnath Darbar, adorned with flowers and a diya",
  } satisfies Text,
  portraitLabel: {
    hi: "मुख्य मंदिर",
    en: "Main Temple",
  } satisfies Text,
  portraitCaption: {
    hi: "श्री बाबा भूतनाथ दरबार",
    en: "Shri Baba Bhuthnath Darbar",
  } satisfies Text,
  scrollHint: {
    hi: "आश्रम का परिचय देखें",
    en: "Discover the Ashram",
  } satisfies Text,
  intro: {
    eyebrow: { hi: "आश्रम परिचय", en: "About the Ashram" } satisfies Text,
    title: {
      hi: "जहाँ आस्था शांति बनती है, और सेवा साधना",
      en: "Where devotion becomes stillness, and service becomes sadhana",
    } satisfies Text,
    paragraphs: {
      hi: [
        "अहिरोरी, हरदोई में स्थित महर्षि मंगल गिरि आश्रम श्रद्धा, सनातन परंपरा और आध्यात्मिक शांति का पावन केंद्र है। यह स्थान भगवान शिव की उपासना, गुरु-परंपरा के स्मरण और सेवा-भाव को जीवंत रखने का अवसर देता है।",
        "यहाँ आने वाले श्रद्धालु दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव एवं भंडारा जैसी सेवाओं से जुड़ सकते हैं। आश्रम का आधार सादगी, सम्मान, सहभाव और सनातन मूल्यों में निहित है।",
      ],
      en: [
        "Maharshi Mangal Giri Ashram, situated in Ahirori, Hardoi, is a sacred centre of devotion, Sanatan tradition and spiritual peace. It offers a space for Shiva-upasana, remembrance of the Guru tradition and a living spirit of seva.",
        "Devotees who come here may connect with darshan, puja, yagya, Shivpuran Katha, religious festivals and bhandara. The Ashram is rooted in simplicity, respect, fellowship and Sanatan values.",
      ],
    } satisfies Localized<string[]>,
    link: { hi: "पूरा परिचय पढ़ें", en: "Read the full introduction" } satisfies Text,
    imageCaption: {
      hi: "आरती दर्शन का पावन दृश्य — शिवलिंग, त्रिशूल एवं पुष्प अर्पण",
      en: "A reverent aarti darshan scene — Shivling, trishul and floral offering",
    } satisfies Text,
  },
  pillars: [
    {
      icon: "flame" as const,
      title: { hi: "शिव उपासना", en: "Shiva Upasana" } satisfies Text,
      text: {
        hi: "ॐ नमः शिवाय के स्मरण, पूजन और श्रद्धा के माध्यम से आंतरिक शांति का अवसर।",
        en: "An opportunity for inner stillness through remembrance, worship and devotion to Om Namah Shivaya.",
      } satisfies Text,
    },
    {
      icon: "book" as const,
      title: { hi: "कथा एवं ज्ञान", en: "Katha & Wisdom" } satisfies Text,
      text: {
        hi: "शिवपुराण कथा और सत्संग के माध्यम से सनातन ज्ञान पर चिंतन।",
        en: "Reflection on Sanatan wisdom through Shivpuran Katha and satsang.",
      } satisfies Text,
    },
    {
      icon: "heart" as const,
      title: { hi: "सेवा एवं सहभाव", en: "Seva & Fellowship" } satisfies Text,
      text: {
        hi: "भंडारा, अन्नदान और सामूहिक सहयोग के माध्यम से सेवा-भाव का जीवंत अभ्यास।",
        en: "A living practice of service through bhandara, annadan and collective support.",
      } satisfies Text,
    },
  ],
  leadership: {
    eyebrow: { hi: "आध्यात्मिक नेतृत्व", en: "Spiritual leadership" } satisfies Text,
    title: {
      hi: "श्रद्धा की परंपरा, मार्गदर्शन की निरंतरता",
      en: "A tradition of reverence, a continuity of guidance",
    } satisfies Text,
    description: {
      hi: "आश्रम की आध्यात्मिक परंपरा में पूज्य संतों के स्मरण और वर्तमान मार्गदर्शन का विशेष स्थान है।",
      en: "The Ashram's spiritual tradition holds a special place for the remembrance of revered saints and for present-day guidance.",
    } satisfies Text,
    predecessorLabel: {
      hi: "ब्रह्मलीन संत",
      en: "Bramhaleen saint",
    } satisfies Text,
    currentLabel: {
      hi: "वर्तमान आध्यात्मिक प्रमुख",
      en: "Current spiritual head",
    } satisfies Text,
    predecessorNote: {
      hi: "आश्रम परंपरा में श्रद्धापूर्वक स्मरण",
      en: "Reverently remembered in the Ashram tradition",
    } satisfies Text,
    currentNote: {
      hi: "आधिकारिक परिचय एवं छायाचित्र शीघ्र जोड़े जाएँगे।",
      en: "The official introduction and photograph will be added soon.",
    } satisfies Text,
    profileLink: { hi: "प्रोफ़ाइल देखें", en: "View profile" } satisfies Text,
  },
  services: {
    eyebrow: { hi: "धार्मिक सेवाएँ", en: "Religious services" } satisfies Text,
    title: {
      hi: "श्रद्धा, संस्कार और सेवा के अवसर",
      en: "Opportunities for devotion, samskara and service",
    } satisfies Text,
    description: {
      hi: "दर्शन से लेकर शिवपुराण कथा तक, आश्रम की सेवाएँ सनातन परंपरा और श्रद्धालुओं की आस्था से जुड़ी हैं।",
      en: "From darshan to Shivpuran Katha, the Ashram's services are connected with Sanatan tradition and the devotion of seekers.",
    } satisfies Text,
    link: { hi: "सभी सेवाएँ देखें", en: "Explore all services" } satisfies Text,
  },
  quote: {
    sanskrit: "सर्वे भवन्तु सुखिनः, सर्वे सन्तु निरामयाः।",
    transliteration: "Sarve bhavantu sukhinah, sarve santu niramayah.",
    translation: {
      hi: "सभी सुखी हों, सभी निरोग हों — यही सनातन प्रार्थना है।",
      en: "May all be happy, may all be free from illness — this is the prayer of Sanatan tradition.",
    } satisfies Text,
  },
  events: {
    eyebrow: { hi: "आगामी अवसर", en: "Upcoming occasions" } satisfies Text,
    title: {
      hi: "उत्सव, कथा और सामूहिक सेवा",
      en: "Festivals, katha and collective seva",
    } satisfies Text,
    description: {
      hi: "आश्रम की पुष्ट तिथियाँ ही प्रकाशित की जाती हैं। आगमन से पूर्व कृपया संपर्क करें।",
      en: "Only confirmed Ashram dates are published. Please contact us before travelling.",
    } satisfies Text,
    link: { hi: "सभी कार्यक्रम देखें", en: "View all programmes" } satisfies Text,
  },
  gallery: {
    eyebrow: { hi: "चित्र दीर्घा", en: "Photo gallery" } satisfies Text,
    title: {
      hi: "आश्रम की कुछ प्रामाणिक झलकियाँ",
      en: "Some authentic glimpses of the Ashram",
    } satisfies Text,
    description: {
      hi: "आश्रम द्वारा साझा की गई उपलब्ध छवियाँ। धार्मिक व्यक्तियों के चित्र कभी बदले नहीं जाते।",
      en: "Available images shared by the Ashram. Images of religious personalities are never substituted.",
    } satisfies Text,
    link: { hi: "पूरी गैलरी देखें", en: "Visit the full gallery" } satisfies Text,
  },
  news: {
    eyebrow: { hi: "सूचना केंद्र", en: "Announcements" } satisfies Text,
    title: {
      hi: "आश्रम की नवीनतम सूचनाएँ",
      en: "The latest Ashram announcements",
    } satisfies Text,
    description: {
      hi: "आगामी कार्यक्रमों, सेवा अवसरों और आश्रम से जुड़ी महत्वपूर्ण जानकारी।",
      en: "Important information about upcoming programmes, seva opportunities and the Ashram.",
    } satisfies Text,
    link: { hi: "सभी सूचनाएँ", en: "All announcements" } satisfies Text,
  },
  seva: {
    eyebrow: { hi: "सेवा एवं दान", en: "Seva & giving" } satisfies Text,
    title: {
      hi: "सेवा में सहभागिता, श्रद्धा का सहज विस्तार",
      en: "Participation in seva, a natural extension of devotion",
    } satisfies Text,
    description: {
      hi: "भंडारा, अन्नदान और धार्मिक आयोजनों में सहयोग हेतु आश्रम के आधिकारिक UPI या बैंक विवरण से सेवा अर्पित करें।",
      en: "Offer seva support for bhandara, annadan and religious gatherings via the Ashram's official UPI or bank details.",
    } satisfies Text,
    bullets: {
      hi: [
        "UPI (Q482320059@ybl) और QR कोड द्वारा सरल सहयोग",
        "आधिकारिक स्टेट बैंक खाता एवं IFSC विवरण उपलब्ध",
        "भुगतान सत्यापन के बाद रसीद",
      ],
      en: [
        "Simple seva offering via official UPI (Q482320059@ybl) & QR code",
        "Official State Bank of India account & IFSC details available",
        "Receipt after payment verification",
      ],
    } satisfies Localized<string[]>,
    primaryCta: { hi: "सेवा के बारे में जानें", en: "Learn about seva" } satisfies Text,
    secondaryCta: { hi: "संपर्क करें", en: "Contact us" } satisfies Text,
  },
  contact: {
    eyebrow: { hi: "संपर्क एवं आगमन", en: "Contact & visiting" } satisfies Text,
    title: {
      hi: "आश्रम पधारने से पूर्व संपर्क करें",
      en: "Please contact us before visiting",
    } satisfies Text,
    description: {
      hi: "दर्शन, पूजा, कथा अथवा आश्रम आगमन की योजना के लिए दिए गए माध्यमों से संपर्क करें।",
      en: "For darshan, puja, katha or planning a visit, please reach out through the contact details below.",
    } satisfies Text,
    directionsNote: {
      hi: "Google Maps पर आश्रम की खोज के लिए मार्ग देखें। सटीक स्थान की पुष्टि आश्रम से करें।",
      en: "Use directions to search for the Ashram on Google Maps. Please confirm the exact location with the Ashram.",
    } satisfies Text,
  },
  liveKatha: {
    isLive: false,
    eyebrow: {
      hi: "लाइव कथा",
      en: "Live Katha",
    } satisfies Text,
    title: {
      hi: "शिवपुराण कथा — लाइव प्रसारण",
      en: "Shivpuran Katha — Live Broadcast",
    } satisfies Text,
    description: {
      hi: "लाइव कथा प्रसारण का समय आश्रम द्वारा घोषित किया जाएगा। कृपया इस पेज पर वापस जाँचें।",
      en: "The live katha broadcast schedule will be announced by the Ashram. Please check this page again.",
    } satisfies Text,
    image: undefined,
    imageAlt: {
      hi: "लाइव कथा प्रसारण",
      en: "Live katha broadcast",
    } satisfies Text,
    ctaLabel: { hi: "कथा देखें", en: "Watch Katha" } satisfies Text,
    ctaHref: "/contact",
  },
};

export const aboutPage = {
  eyebrow: { hi: "आश्रम परिचय", en: "About the Ashram" } satisfies Text,
  title: {
    hi: "एक पावन स्थान, एक जीवंत सनातन परंपरा",
    en: "A sacred place, a living Sanatan tradition",
  } satisfies Text,
  description: {
    hi: "अहिरोरी, हरदोई में स्थित महर्षि मंगल गिरि आश्रम श्रद्धा, शिव-उपासना, आध्यात्मिक शांति और सेवा का केंद्र है।",
    en: "Maharshi Mangal Giri Ashram in Ahirori, Hardoi is a centre of devotion, Shiva-upasana, spiritual peace and seva.",
  } satisfies Text,
  intro: {
    eyebrow: { hi: "हमारा परिचय", en: "Our introduction" } satisfies Text,
    title: {
      hi: "श्रद्धा और सेवा का सहज संगम",
      en: "A natural confluence of devotion and service",
    } satisfies Text,
    paragraphs: {
      hi: [
        "महर्षि मंगल गिरि आश्रम, अहिरोरी (हरदोई, उत्तर प्रदेश) में सनातन परंपरा, शिव-उपासना और सामूहिक सेवा का वातावरण है। यह स्थान श्रद्धालुओं के लिए दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव और भंडारा जैसी गतिविधियों से जुड़ने का अवसर है।",
        "आश्रम का जीवन-दृष्टिकोण सादगी, आस्था, सम्मान और सहभाव पर आधारित है। यहाँ आने वाला हर व्यक्ति शांति, स्मरण और सेवा के भाव से जुड़ सके, यही आश्रम का सतत प्रयास है।",
      ],
      en: [
        "Maharshi Mangal Giri Ashram, in Ahirori (Hardoi, Uttar Pradesh), carries an atmosphere of Sanatan tradition, Shiva-upasana and collective seva. It offers devotees an opportunity to connect with darshan, puja, yagya, Shivpuran Katha, religious festivals and bhandara.",
        "The Ashram's approach to life is rooted in simplicity, faith, respect and fellowship. It is the Ashram's continuing aspiration that every person who comes here may connect with peace, remembrance and the spirit of service.",
      ],
    } satisfies Localized<string[]>,
  },
  mission: {
    title: { hi: "हमारा संकल्प", en: "Our intention" } satisfies Text,
    text: {
      hi: "सनातन परंपरा, शिव-उपासना, आध्यात्मिक शांति और सेवा-भाव को श्रद्धालुओं के जीवन से जोड़ना। आश्रम एक ऐसा स्थान बना रहे जहाँ आस्था का सम्मान हो, सेवा का अवसर मिले और मन को शांति मिले।",
      en: "To connect Sanatan tradition, Shiva-upasana, spiritual peace and the spirit of seva with the lives of devotees. May the Ashram remain a place where devotion is respected, service finds expression and the mind finds stillness.",
    } satisfies Text,
  },
  vision: {
    title: { hi: "हमारी दृष्टि", en: "Our vision" } satisfies Text,
    text: {
      hi: "एक ऐसा पावन, स्वच्छ और सहभावी आश्रम, जहाँ पीढ़ियाँ सनातन मूल्यों से जुड़ें, धार्मिक परंपराओं का सम्मान बना रहे और सेवा के माध्यम से समाज में सद्भाव बढ़े।",
      en: "A sacred, clean and welcoming Ashram where generations remain connected with Sanatan values, religious traditions are honoured and seva strengthens goodwill in society.",
    } satisfies Text,
  },
  significance: {
    eyebrow: { hi: "धार्मिक महत्व", en: "Religious significance" } satisfies Text,
    title: {
      hi: "आस्था का स्थान, स्मरण का अवसर",
      en: "A place of faith, an occasion for remembrance",
    } satisfies Text,
    paragraphs: {
      hi: [
        "आश्रम का महत्व उसकी श्रद्धा-परंपरा, शिव-उपासना और श्रद्धालुओं की सहभागिता से जुड़ा है। यहाँ दर्शन और पूजा के माध्यम से व्यक्ति अपने मन को शांत कर सकता है और सनातन जीवन-मूल्यों का स्मरण कर सकता है।",
        "कथा, यज्ञ, उत्सव और भंडारा जैसे अवसर आश्रम को केवल एक स्थान नहीं, बल्कि सामूहिक आस्था और सेवा के जीवंत अभ्यास से जोड़ते हैं। आश्रम की ऐतिहासिक जानकारी एवं विशिष्ट परंपराएँ आश्रम द्वारा सत्यापित जानकारी उपलब्ध होने पर ही प्रकाशित की जाएँगी।",
      ],
      en: [
        "The significance of the Ashram is connected with its tradition of devotion, Shiva-upasana and the participation of devotees. Through darshan and puja, a person may settle the mind and remember Sanatan values of life.",
        "Occasions such as katha, yagya, festivals and bhandara connect the Ashram not merely to a place, but to a living practice of shared faith and service. Historical details and specific traditions will be published only when verified information is provided by the Ashram.",
      ],
    } satisfies Localized<string[]>,
  },
  values: {
    eyebrow: { hi: "मूल्य एवं परंपरा", en: "Values & tradition" } satisfies Text,
    title: {
      hi: "आश्रम की जीवन-दृष्टि",
      en: "The Ashram's way of life",
    } satisfies Text,
    items: [
      {
        title: { hi: "श्रद्धा", en: "Devotion" } satisfies Text,
        text: {
          hi: "हर परंपरा, हर साधना और हर आगंतुक के प्रति सम्मान एवं श्रद्धा।",
          en: "Respect and reverence for every tradition, every practice and every visitor.",
        } satisfies Text,
      },
      {
        title: { hi: "सादगी", en: "Simplicity" } satisfies Text,
        text: {
          hi: "सादा जीवन, स्पष्ट संकल्प और विनम्र आचरण।",
          en: "A simple life, clear intention and humble conduct.",
        } satisfies Text,
      },
      {
        title: { hi: "सेवा", en: "Service" } satisfies Text,
        text: {
          hi: "अन्नदान, सामूहिक सहयोग और दूसरों के प्रति करुणा।",
          en: "Annadan, collective support and compassion for others.",
        } satisfies Text,
      },
      {
        title: { hi: "सहभाव", en: "Fellowship" } satisfies Text,
        text: {
          hi: "सभी के लिए स्वागत, समान आदर और स्नेह का भाव।",
          en: "A welcome for all, with equal dignity and affection.",
        } satisfies Text,
      },
    ],
  },
  activities: {
    title: { hi: "आश्रम की गतिविधियाँ", en: "Ashram activities" } satisfies Text,
    items: {
      hi: [
        "दर्शन एवं पूजा",
        "यज्ञ एवं शिवपुराण कथा",
        "धार्मिक उत्सव एवं सत्संग",
        "भंडारा एवं अन्नदान सेवा",
        "गद्दी पूजन एवं पारंपरिक संस्कार",
        "विवाह एवं जाप के लिए समन्वय",
      ],
      en: [
        "Darshan and puja",
        "Yagya and Shivpuran Katha",
        "Religious festivals and satsang",
        "Bhandara and annadan seva",
        "Gadi Pujan and traditional samskaras",
        "Coordination for weddings and jaap",
      ],
    } satisfies Localized<string[]>,
  },
  leadershipCta: {
    title: {
      hi: "आश्रम की आध्यात्मिक परंपरा से जुड़ें",
      en: "Connect with the Ashram's spiritual tradition",
    } satisfies Text,
    text: {
      hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज के स्मरण और वर्तमान आध्यात्मिक नेतृत्व के बारे में जानें।",
      en: "Learn about the remembrance of Bramhaleen Shiv Giri Ji Maharaj and the current spiritual leadership.",
    } satisfies Text,
    cta: { hi: "आध्यात्मिक परंपरा देखें", en: "Explore the spiritual tradition" } satisfies Text,
  },
  imageCaption: {
    hi: "आश्रम की आध्यात्मिक परंपरा से जुड़ा श्रद्धापूर्ण छायाचित्र",
    en: "A reverent photograph connected with the Ashram's spiritual tradition",
  } satisfies Text,
};

export const mahantPage = {
  eyebrow: { hi: "आध्यात्मिक परंपरा", en: "Spiritual tradition" } satisfies Text,
  title: {
    hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज",
    en: "Bramhaleen Shiv Giri Ji Maharaj",
  } satisfies Text,
  subtitle: {
    hi: "आश्रम की आध्यात्मिक परंपरा में श्रद्धापूर्वक स्मरण",
    en: "Reverently remembered in the Ashram's spiritual tradition",
  } satisfies Text,
  portraitAlt: {
    hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज का छायाचित्र",
    en: "A portrait of Bramhaleen Shiv Giri Ji Maharaj",
  } satisfies Text,
  portraitCaption: {
    hi: "आश्रम को उपलब्ध कराया गया श्रद्धापूर्ण छायाचित्र",
    en: "A reverent photograph provided to the Ashram",
  } satisfies Text,
  intro: {
    hi: [
      "ब्रह्मलीन श्री शिवगिरि जी महाराज को महर्षि मंगल गिरि आश्रम की आध्यात्मिक परंपरा में श्रद्धापूर्वक स्मरण किया जाता है। उनका स्मरण आश्रम के जीवन में आस्था, सादगी और मार्गदर्शन के भाव से जुड़ा है।",
      "उनके जीवन, साधना एवं मार्गदर्शन से जुड़ी विस्तृत प्रामाणिक जानकारी आश्रम द्वारा उपलब्ध कराए जाने पर इस पृष्ठ पर प्रकाशित की जाएगी। हम किसी भी अपुष्ट जीवनी, तिथि अथवा उद्धरण को प्रकाशित नहीं करते।",
    ],
    en: [
      "Bramhaleen Shiv Giri Ji Maharaj is reverently remembered within the spiritual tradition of Maharshi Mangal Giri Ashram. His remembrance is connected with the Ashram's life of faith, simplicity and guidance.",
      "A detailed and authentic account of his life, sadhana and guidance will be published on this page when it is provided by the Ashram. We do not publish unverified biography, dates or quotations.",
    ],
  } satisfies Localized<string[]>,
  sections: [
    {
      title: { hi: "आश्रम से जुड़ाव", en: "Connection with the Ashram" } satisfies Text,
      text: {
        hi: "उनका जीवन एवं मार्गदर्शन आश्रम की आध्यात्मिक परंपरा की प्रेरणा है। उनसे जुड़ी विशिष्ट घटनाएँ, भूमिकाएँ अथवा शिक्षाएँ केवल सत्यापित जानकारी उपलब्ध होने पर ही यहाँ जोड़ी जाएँगी।",
        en: "His life and guidance are an inspiration within the Ashram's spiritual tradition. Specific events, roles or teachings connected with him will be added here only when verified information is available.",
      } satisfies Text,
    },
    {
      title: { hi: "आध्यात्मिक संदेश", en: "Spiritual messages" } satisfies Text,
      text: {
        hi: "प्रामाणिक प्रवचन, संदेश अथवा शिक्षाएँ आश्रम द्वारा उपलब्ध कराए जाने पर यहाँ प्रकाशित की जाएँगी। किसी भी व्यक्तिगत उद्धरण का निर्माण नहीं किया जाता।",
        en: "Authentic discourses, messages or teachings will be published here when provided by the Ashram. No personal quotation is fabricated.",
      } satisfies Text,
    },
  ],
  mediaTitle: { hi: "उपलब्ध छायाचित्र", en: "Available photographs" } satisfies Text,
  archiveTitle: { hi: "उपलब्ध पुरालेख", en: "Available archive" } satisfies Text,
  archiveCaption: {
    hi: "आश्रम परंपरा को दर्शाता उपलब्ध पुरालेख निमंत्रण",
    en: "An available archival invitation reflecting the Ashram tradition",
  } satisfies Text,
  videoNote: {
    hi: "उनसे जुड़े आधिकारिक वीडियो उपलब्ध होने पर यहाँ जोड़े जाएँगे।",
    en: "Official videos connected with him will be added here when available.",
  } satisfies Text,
  currentHead: {
    title: {
      hi: "वर्तमान आध्यात्मिक नेतृत्व",
      en: "Current spiritual leadership",
    } satisfies Text,
    text: {
      hi: "आश्रम के वर्तमान आध्यात्मिक प्रमुख महंत दिव्यगिरि जी महाराज हैं।",
      en: "The Ashram's current spiritual head is Mahant Divyagiri Ji Maharaj.",
    } satisfies Text,
    cta: { hi: "प्रोफ़ाइल देखें", en: "View profile" } satisfies Text,
  },
};

export const spiritualHeadPage = {
  eyebrow: { hi: "वर्तमान आध्यात्मिक प्रमुख", en: "Current spiritual head" } satisfies Text,
  title: {
    hi: "महंत दिव्यगिरि जी महाराज",
    en: "Mahant Divyagiri Ji Maharaj",
  } satisfies Text,
  subtitle: {
    hi: "महर्षि मंगल गिरि आश्रम के वर्तमान आध्यात्मिक प्रमुख",
    en: "The current spiritual head of Maharshi Mangal Giri Ashram",
  } satisfies Text,
  intro: {
    hi: [
      "महंत दिव्यगिरि जी महाराज महर्षि मंगल गिरि आश्रम, अहिरोरी के वर्तमान आध्यात्मिक प्रमुख हैं। आश्रम परिवार उनके मार्गदर्शन में दर्शन, पूजा, कथा, उत्सव और सेवा की परंपरा को आगे बढ़ाता है।",
      "उनका विस्तृत आधिकारिक परिचय, संदेश एवं छायाचित्र आश्रम द्वारा उपलब्ध कराए जाने पर इस पृष्ठ पर जोड़ा जाएगा। हम किसी भी अपुष्ट जानकारी अथवा प्रतिनिधि चित्र का उपयोग नहीं करते।",
    ],
    en: [
      "Mahant Divyagiri Ji Maharaj is the current spiritual head of Maharshi Mangal Giri Ashram, Ahirori. Under his guidance, the Ashram family carries forward its tradition of darshan, puja, katha, festivals and seva.",
      "His detailed official introduction, message and photograph will be added to this page when provided by the Ashram. We do not use unverified information or substitute portraits.",
    ],
  } satisfies Localized<string[]>,
  roleTitle: { hi: "मार्गदर्शन एवं भूमिका", en: "Guidance and role" } satisfies Text,
  roleText: {
    hi: "आश्रम के आध्यात्मिक प्रमुख के रूप में उनका मार्गदर्शन धार्मिक गतिविधियों, सेवा-कार्यों और आश्रम की परंपरा से जुड़ा है। विशिष्ट कार्यक्रमों एवं भूमिकाओं की जानकारी आश्रम द्वारा सत्यापित होने पर प्रकाशित की जाएगी।",
    en: "As the spiritual head of the Ashram, his guidance is connected with religious activities, seva and the Ashram's tradition. Specific programmes and roles will be published when verified by the Ashram.",
  } satisfies Text,
  messageTitle: { hi: "आध्यात्मिक संदेश", en: "Spiritual message" } satisfies Text,
  messageText: {
    hi: "प्रामाणिक संदेश उपलब्ध होने पर यहाँ प्रकाशित किया जाएगा।",
    en: "An authentic message will be published here when available.",
  } satisfies Text,
  portraitPlaceholderTitle: {
    hi: "आधिकारिक छायाचित्र शीघ्र",
    en: "Official photograph coming soon",
  } satisfies Text,
  portraitPlaceholderText: {
    hi: "इस स्थान पर केवल आश्रम द्वारा उपलब्ध कराया गया प्रामाणिक छायाचित्र जोड़ा जाएगा।",
    en: "Only an authentic photograph provided by the Ashram will be added here.",
  } satisfies Text,
  servicesTitle: { hi: "आश्रम सेवाएँ", en: "Ashram services" } satisfies Text,
  servicesText: {
    hi: "दर्शन, पूजा, यज्ञ, शिवपुराण कथा, उत्सव, भंडारा और अन्य धार्मिक सेवाओं के लिए आश्रम से संपर्क करें।",
    en: "Contact the Ashram for darshan, puja, yagya, Shivpuran Katha, festivals, bhandara and other religious services.",
  } satisfies Text,
  cta: { hi: "संपर्क करें", en: "Contact the Ashram" } satisfies Text,
  predecessorTitle: {
    hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज",
    en: "Bramhaleen Shiv Giri Ji Maharaj",
  } satisfies Text,
  predecessorText: {
    hi: "आश्रम की आध्यात्मिक परंपरा में श्रद्धापूर्वक स्मरण।",
    en: "Reverently remembered in the Ashram's spiritual tradition.",
  } satisfies Text,
};

export const contactPage = {
  eyebrow: { hi: "संपर्क", en: "Contact" } satisfies Text,
  title: {
    hi: "आश्रम से संपर्क करें",
    en: "Get in touch with the Ashram",
  } satisfies Text,
  description: {
    hi: "दर्शन, पूजा, यज्ञ, कथा, उत्सव अथवा आश्रम आगमन से जुड़ी किसी भी जानकारी के लिए हमसे संपर्क करें।",
    en: "Contact us for any information about darshan, puja, yagya, katha, festivals or visiting the Ashram.",
  } satisfies Text,
  infoTitle: { hi: "संपर्क विवरण", en: "Contact details" } satisfies Text,
  addressLabel: { hi: "स्थान", en: "Location" } satisfies Text,
  phoneLabel: { hi: "फोन", en: "Phone" } satisfies Text,
  emailLabel: { hi: "ईमेल", en: "Email" } satisfies Text,
  whatsappLabel: { hi: "व्हाट्सऐप", en: "WhatsApp" } satisfies Text,
  mapTitle: { hi: "आश्रम का स्थान", en: "Ashram location" } satisfies Text,
  mapNote: {
    hi: "Google Maps पर उपलब्ध खोज के आधार पर स्थान दिखाया गया है। सटीक पिन एवं मार्ग की पुष्टि के लिए आश्रम से संपर्क करें।",
    en: "The location is shown using the available Google Maps search. Please contact the Ashram to confirm the exact pin and route.",
  } satisfies Text,
  visitTitle: { hi: "आगमन से पूर्व", en: "Before you visit" } satisfies Text,
  visitText: {
    hi: "दर्शन अथवा किसी धार्मिक कार्यक्रम की योजना बनाने से पहले कृपया फोन करें। आश्रम ने अपुष्ट समय अथवा कार्यक्रम की जानकारी प्रकाशित नहीं की है।",
    en: "Please call before planning a darshan or any religious programme. The Ashram has not published unconfirmed timings or programme details.",
  } satisfies Text,
  directionsNote: {
    hi: "मार्ग देखने के लिए नीचे दिया गया बटन उपयोग करें।",
    en: "Use the button below to open directions.",
  } satisfies Text,
  formTitle: { hi: "पूछताछ भेजें", en: "Send an enquiry" } satisfies Text,
  faqTitle: { hi: "सामान्य प्रश्न", en: "Common questions" } satisfies Text,
  faqs: [
    {
      q: {
        hi: "दर्शन का समय कैसे पता करें?",
        en: "How can I confirm darshan timings?",
      } satisfies Text,
      a: {
        hi: "कृपया दिए गए फोन नंबर अथवा ईमेल पर आश्रम से संपर्क करें। वेबसाइट पर अपुष्ट समय प्रकाशित नहीं किया जाता।",
        en: "Please contact the Ashram using the phone number or email provided. Unconfirmed timings are not published on this website.",
      } satisfies Text,
    },
    {
      q: {
        hi: "क्या ऑनलाइन दान की सुविधा उपलब्ध है?",
        en: "Is online donation available?",
      } satisfies Text,
      a: {
        hi: "जी हाँ, सेवा एवं दान पृष्ठ पर आश्रम की आधिकारिक UPI ID (Q482320059@ybl), QR कोड और स्टेट बैंक ऑफ इंडिया (हरदोई) के बैंक खाता विवरण उपलब्ध हैं।",
        en: "Yes. The Ashram's official UPI ID (Q482320059@ybl), QR code, and State Bank of India (Hardoi) bank transfer details are published on the Donation page.",
      } satisfies Text,
    },
    {
      q: {
        hi: "क्या परिवार के साथ दर्शन के लिए आ सकते हैं?",
        en: "Can I visit with my family?",
      } satisfies Text,
      a: {
        hi: "हाँ, कृपया आगमन से पूर्व आश्रम को जानकारी दे दें, जिससे दर्शन एवं आवश्यक व्यवस्थाओं का समन्वय सहज हो सके।",
        en: "Yes. Please inform the Ashram before arriving so that darshan and any necessary arrangements can be coordinated smoothly.",
      } satisfies Text,
    },
    {
      q: {
        hi: "पूजा, यज्ञ अथवा कथा के लिए कैसे पूछें?",
        en: "How can I enquire about puja, yagya or katha?",
      } satisfies Text,
      a: {
        hi: "आप संपर्क फ़ॉर्म, फोन अथवा ईमेल के माध्यम से अपना प्रश्न भेज सकते हैं। कृपया इच्छित सेवा और अवसर का संक्षेप में उल्लेख करें।",
        en: "You may send your enquiry through the contact form, phone or email. Please mention the service and occasion you have in mind.",
      } satisfies Text,
    },
  ],
  privacyNote: {
    hi: "फ़ॉर्म भेजकर आप गोपनीयता नीति के अनुसार अपनी जानकारी के उपयोग की सहमति देते हैं।",
    en: "By submitting the form, you agree to the use of your information as described in the privacy policy.",
  } satisfies Text,
};

export const donatePage = {
  eyebrow: { hi: "सेवा एवं दान", en: "Seva & donation" } satisfies Text,
  title: {
    hi: "सेवा में सहभागिता का अवसर",
    en: "An opportunity to participate in seva",
  } satisfies Text,
  description: {
    hi: "भंडारा, अन्नदान, उत्सव और आश्रम की सेवा में UPI या बैंक ट्रांसफर द्वारा सहयोग करें।",
    en: "Support bhandara, annadan, festivals and Ashram seva by UPI or bank transfer.",
  } satisfies Text,
  intro: {
    title: {
      hi: "आधिकारिक माध्यम से सेवा अर्पण",
      en: "Offering seva through official channels",
    } satisfies Text,
    paragraphs: {
      hi: [
        "सनातन परंपरा में दान और सेवा का अर्थ केवल सहयोग नहीं, बल्कि समर्पण और सहभाव का अभ्यास है। आश्रम में भंडारा, अन्नदान एवं धार्मिक आयोजनों के माध्यम से सेवा-भाव को जीवंत रखा जाता है।",
        "भुगतान के बाद बैंक संदर्भ संख्या (UTR) दर्ज करें। सत्यापन के बाद रसीद देखें।",
      ],
      en: [
        "In Sanatan tradition, giving and seva are not only acts of support; they are a practice of surrender and fellowship. The Ashram keeps this spirit alive through bhandara, annadan and religious gatherings.",
        "After transferring, submit your bank reference (UTR). Check back for your verified receipt.",
      ],
    } satisfies Localized<string[]>,
  },
  purposesTitle: { hi: "सहयोग के लिए संपर्क", en: "Contact for seva support" } satisfies Text,
  purposes: {
    hi: [
      "भंडारा एवं अन्नदान सेवा",
      "धार्मिक उत्सव एवं कथा-यज्ञ",
      "आश्रम की सेवा-गतिविधियाँ",
    ],
    en: [
      "Bhandara and annadan seva",
      "Religious festivals and katha-yagya",
      "The Ashram's seva activities",
    ],
  } satisfies Localized<string[]>,
  process: {
    title: { hi: "सहयोग की प्रक्रिया", en: "How to offer support" } satisfies Text,
    steps: {
      hi: [
        "दान पृष्ठ पर राशि व सेवा का उद्देश्य चुनें और UPI QR या बैंक ट्रांसफर से भुगतान करें।",
        "अपना नाम, ईमेल और बैंक संदर्भ संख्या (UTR) सत्यापन हेतु भेजें।",
        "सत्यापन के बाद ईमेल और UTR से रसीद देखें और सेव करें।",
      ],
      en: [
        "Select your offering amount and purpose on the Donation page and pay via UPI QR or Bank Transfer.",
        "Submit your name, email and bank reference (UTR) for verification.",
        "Use the same email and UTR to check status and save your verified receipt.",
      ],
    } satisfies Localized<string[]>,
  },
  transparency: {
    title: { hi: "पारदर्शिता सूचना", en: "Transparency notice" } satisfies Text,
    text: {
      hi: "आश्रम के लिए सभी सहयोग केवल आधिकारिक UPI ID (Q482320059@ybl) अथवा स्टेट बैंक ऑफ इंडिया (हरदोई) खाता संख्या 00000044399226357 (IFSC: SBIN0000649) पर ही स्वीकार किए जाते हैं।",
      en: "All offerings for the Ashram are accepted only via the official UPI ID (Q482320059@ybl) or State Bank of India (Hardoi) account 00000044399226357 (IFSC: SBIN0000649).",
    } satisfies Text,
  },
  cta: { hi: "आश्रम से संपर्क करें", en: "Contact the Ashram" } satisfies Text,
};

export const privacyPage = {
  eyebrow: { hi: "गोपनीयता", en: "Privacy" } satisfies Text,
  title: { hi: "गोपनीयता नीति", en: "Privacy policy" } satisfies Text,
  description: {
    hi: "यह नीति बताती है कि महर्षि मंगल गिरि आश्रम की वेबसाइट संपर्क, पंजीकरण एवं सेवा दान रसीद फ़ॉर्म के माध्यम से दी गई जानकारी का उपयोग कैसे करती है।",
    en: "This policy explains how the Maharshi Mangal Giri Ashram website uses information submitted through the contact, registration and seva offering forms.",
  } satisfies Text,
  sections: [
    {
      title: { hi: "हम कौन-सी जानकारी लेते हैं", en: "Information we collect" } satisfies Text,
      text: {
        hi: "संपर्क एवं सेवा-दान फ़ॉर्म के माध्यम से आपका नाम, ईमेल पता, वैकल्पिक फोन नंबर, विषय/सेवा उद्देश्य, राशि और संदेश प्राप्त हो सकता है। इसके अतिरिक्त तकनीकी रूप से आवश्यक सर्वर लॉग अथवा विश्लेषण डेटा एकत्र हो सकता है, यदि Google Analytics कॉन्फ़िगर किया गया हो।",
        en: "Through the contact and seva offering forms, we may receive your name, email address, optional phone number, subject/purpose, offering amount and message. Technical server logs or analytics data may also be collected if Google Analytics is configured.",
      } satisfies Text,
    },
    {
      title: {hi:"पूजा एवं सेवा अनुरोध",en:"Puja and seva requests"} satisfies Text,
      text: {
        hi:"आश्रम के अधिकृत प्रशासक नाम, मोबाइल नंबर, तिथि, सेवा, उपलब्धता तथा स्वेच्छा से दिए गए संकल्प और गोत्र का उपयोग अनुरोध की समीक्षा, संपर्क और आयोजन के लिए करते हैं। अपनी संदर्भ संख्या निजी रखें। जानकारी बदलने या हटाने के लिए आश्रम से संपर्क करें।",
        en:"Authorised Ashram administrators use your name, phone, requested service and dates, availability and optional Sankalp and gotra details to review and arrange your request. Keep your reference private. Contact the Ashram to request corrections or removal.",
      } satisfies Text,
    },
    {
      title: {hi:"कार्यक्रम पंजीकरण", en:"Programme registration"} satisfies Text,
      text: {
        hi:"आश्रम के अधिकृत प्रशासक आपका नाम, मोबाइल नंबर, भाषा, कार्यक्रम की तिथि और सदस्यों की संख्या पंजीकरण की समीक्षा और आपसे संपर्क के लिए उपयोग करते हैं। बदलाव या रद्द करने के लिए आश्रम से संपर्क करें।",
        en:"Authorised Ashram administrators use your name, mobile number, language, programme date and group size to review your request and call you about attendance. Contact the Ashram for changes or cancellations.",
      } satisfies Text,
    },
    {
      title: { hi: "जानकारी का उपयोग", en: "How information is used" } satisfies Text,
      text: {
        hi: "दी गई जानकारी का उपयोग केवल आपके प्रश्न का उत्तर देने, सेवा रसीद व धन्यवाद ईमेल भेजने और आश्रम से जुड़ी आवश्यक जानकारी देने के लिए किया जाता है। हम आपकी जानकारी को विज्ञापन अथवा असंबंधित विपणन के लिए नहीं बेचते।",
        en: "The information you provide is used only to respond to your enquiry, send seva receipt & thank-you acknowledgements, and share necessary information connected with the Ashram. We do not sell your information for advertising or unrelated marketing.",
      } satisfies Text,
    },
    {
      title: { hi: "ईमेल एवं डेटा प्रोसेसिंग", en: "Email and data processing" } satisfies Text,
      text: {
        hi: "संपर्क और सेवा रसीद फ़ॉर्म की प्रोसेसिंग के लिए Resend जैसी ईमेल सेवा तथा Supabase जैसी सुरक्षित डेटा सेवा का उपयोग किया जा सकता है। आवश्यक सेवा प्रदाताओं के अतिरिक्त आपकी जानकारी साझा नहीं की जाती।",
        en: "Contact and seva receipt processing may use an email service such as Resend and a secure data service such as Supabase. Your information is not shared beyond the service providers necessary to operate the website.",
      } satisfies Text,
    },
    {
      title: { hi: "कुकीज़ एवं भुगतान सुरक्षा", en: "Cookies and payment safety" } satisfies Text,
      text: {
        hi: "वेबसाइट आवश्यक रूप से कुकीज़ का उपयोग कर सकती है। यदि Google Analytics सक्षम किया जाता है, तो उसकी अपनी गोपनीयता शर्तें लागू होंगी। यह वेबसाइट सीधे किसी कार्ड, PIN, OTP अथवा नेटबैंकिंग लॉगिन विवरण को एकत्र या संग्रहीत नहीं करती — दान केवल आपके अपने UPI ऐप या बैंक ट्रांसफर के माध्यम से होता है।",
        en: "The website may use cookies that are necessary for it to function. If Google Analytics is enabled, its own privacy terms apply. This website never collects or stores card numbers, PINs, OTPs or netbanking credentials — offerings are made directly through your own UPI app or bank transfer.",
      } satisfies Text,
    },
    {
      title: { hi: "बाहरी लिंक", en: "External links" } satisfies Text,
      text: {
        hi: "Google Maps, WhatsApp अथवा अन्य बाहरी सेवाओं के लिंक उनकी अपनी गोपनीयता नीतियों के अंतर्गत आते हैं। बाहरी लिंक खोलने पर संबंधित सेवा की शर्तें लागू होंगी।",
        en: "Links to Google Maps, WhatsApp or other external services are governed by their own privacy policies. When you open an external link, the relevant service's terms apply.",
      } satisfies Text,
    },
    {
      title: { hi: "संपर्क", en: "Contact" } satisfies Text,
      text: {
        hi: "गोपनीयता से जुड़े किसी प्रश्न अथवा अनुरोध के लिए mmgahirori@gmail.com पर संपर्क करें।",
        en: "For any privacy-related question or request, please contact mmgahirori@gmail.com.",
      } satisfies Text,
    },
  ],
};
