export const categories = {
  puja: {hi:"पूजा",en:"Puja"},
  rudrabhishek: {hi:"रुद्राभिषेक",en:"Rudrabhishek"},
  bhandara: {hi:"भंडारा सहयोग",en:"Bhandara sponsorship"},
  volunteer: {hi:"स्वयंसेवा",en:"Volunteer"},
} as const;

export type Category = keyof typeof categories;
export const interests = {
  puja: {
    puja: {hi:"पूजा एवं अर्चना",en:"Puja and archana"},
    yagya: {hi:"हवन एवं यज्ञ",en:"Havan and yagya"},
    jaap: {hi:"मंत्र जाप",en:"Mantra jaap"},
    "gadi-pujan": {hi:"वाहन पूजन",en:"Vehicle puja"},
    vivaah: {hi:"विवाह संस्कार",en:"Wedding ceremony"},
    "shivpuran-katha": {hi:"शिवपुराण कथा",en:"Shivpuran Katha"},
  },
  rudrabhishek: {rudrabhishek: categories.rudrabhishek},
  bhandara: {
    meals: {hi:"भोजन प्रायोजन",en:"Sponsor meals"},
    provisions: {hi:"राशन या सामग्री",en:"Contribute provisions"},
    arrangements: {hi:"आयोजन में सहयोग",en:"Help with arrangements"},
  },
  volunteer: {
    distribution: {hi:"भोजन वितरण",en:"Serve meals"},
    cleaning: {hi:"परिसर की स्वच्छता",en:"Clean the premises"},
    flowers: {hi:"पुष्प एवं सजावट",en:"Flowers and decorations"},
    events: {hi:"कार्यक्रम व्यवस्था",en:"Event organisation"},
    media: {hi:"फोटो एवं डिजिटल सेवा",en:"Photography and digital work"},
    general: {hi:"अन्य सेवा",en:"General assistance"},
  },
} as const;

export const periods = {
  flexible: {hi:"कोई भी समय",en:"Flexible"},
  morning: {hi:"सुबह",en:"Morning"},
  afternoon: {hi:"दोपहर",en:"Afternoon"},
  evening: {hi:"शाम",en:"Evening"},
} as const;

export const stages = {
  pending: {hi:"समीक्षा बाकी है",en:"Pending review"},
  scheduled: {hi:"स्वीकृत और निर्धारित",en:"Approved and scheduled"},
  completed: {hi:"पूर्ण",en:"Completed"},
  declined: {hi:"स्वीकृत नहीं हुआ",en:"Declined"},
  cancelled: {hi:"रद्द",en:"Cancelled"},
} as const;

export function sevaSelection(value?: string): {category: Category; interest: string} {
  for (const category of Object.keys(categories) as Category[]) {
    if (value && Object.hasOwn(interests[category],value)) return {category,interest:value};
    if (value === category) return {category,interest:Object.keys(interests[category])[0]};
  }
  return {category:"puja",interest:"puja"};
}

export function sevaLink(slug: string) {
  if (slug === "darshan") return "/daily-darshan";
  if (slug === "festivals") return "/seva?type=events";
  return "/seva?type=" + encodeURIComponent(slug);
}
