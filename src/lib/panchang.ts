import { Body, EclipticGeoMoon, MoonPhase, Observer, SearchMoonPhase, SearchRiseSet } from "astronomy-engine";
import { zone } from "./daily";
import type { Lang } from "./types";

const names = {
  hi: {
    tithi: "प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा अमावस्या",
    stars: "अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वाफाल्गुनी उत्तराफाल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढ़ा उत्तराषाढ़ा श्रवण धनिष्ठा शतभिषा पूर्वाभाद्रपद उत्तराभाद्रपद रेवती",
    yoga: "विष्कम्भ प्रीति आयुष्मान सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति",
    karana: "किंस्तुघ्न बव बालव कौलव तैतिल गर वणिज विष्टि शकुनि चतुष्पद नाग",
  },
  en: {
    tithi: "Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima Amavasya",
    stars: "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva-Ashadha Uttara-Ashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati",
    yoga: "Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyana Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti",
    karana: "Kimstughna Bava Balava Kaulava Taitila Gara Vanija Vishti Shakuni Chatushpada Naga",
  },
};

const circle = (degrees: number) => ((degrees % 360) + 360) % 360;
const sector = (degrees: number) => Math.floor(circle(degrees) * 27 / 360);

export function lunarParts(lang: Lang, elongation: number, moonSidereal: number) {
  const n = names[lang];
  const phase = circle(elongation);
  const t = Math.floor(phase / 12);
  const k = Math.floor(phase / 6);
  const karana = k === 0 ? 0 : k >= 57 ? k - 49 : 1 + (k - 1) % 7;
  return {
    tithi: n.tithi.split(" ")[t === 29 ? 15 : t % 15],
    paksha: lang === "hi" ? (t < 15 ? "शुक्ल पक्ष" : "कृष्ण पक्ष") : (t < 15 ? "Shukla Paksha" : "Krishna Paksha"),
    nakshatra: n.stars.split(" ")[sector(moonSidereal)],
    yoga: n.yoga.split(" ")[sector(2 * moonSidereal - phase)],
    karana: n.karana.split(" ")[karana],
  };
}

// Mean Lahiri at J2000 plus precession in longitude. Near boundaries the
// rounded results can differ from a traditional calendar by several minutes.
function ayanamsa(date: Date) {
  const T = (+date - Date.UTC(2000,0,1,12)) / (36525 * 86400000);
  return 23 + 51/60 + (25.53 + 5028.796195*T + 1.105435*T*T) / 3600;
}

export function panchang(day: string, lang: Lang, pin?: string) {
  try {
    const start = new Date(day + "T00:00:00+05:30");
    const [latitude, longitude] = pin ? pin.split(",").map(Number) : [27.34083, 80.27889];
    const observer = new Observer(latitude, longitude, 0);
    const rise = SearchRiseSet(Body.Sun, observer, 1, start, 1)?.date;
    const set = SearchRiseSet(Body.Sun, observer, -1, start, 1)?.date;
    if (!rise || !set) return null;
    const clock = new Intl.DateTimeFormat("en-GB", {timeZone: zone, hour: "2-digit", minute: "2-digit"});
    const displayTime = (date: Date) => clock.format(new Date(+date + 30000));
    const moon = EclipticGeoMoon(rise).lon - ayanamsa(rise);
    const phase = MoonPhase(rise);
    const next = (angle: number) => SearchMoonPhase(angle, start, 31)?.date;
    return {
      ...lunarParts(lang, phase, moon), sunrise: displayTime(rise), sunset: displayTime(set),
      newMoon: next(0), fullMoon: next(180),
    };
  } catch {
    return null;
  }
}
