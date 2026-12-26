import { SevaDesk } from "@/components/SevaDesk";
import { indiaDay } from "@/lib/daily";
import { getSiteSettings } from "@/lib/content-fetch";
import { assertLang } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

type Props = {params:Promise<{lang:string}>;searchParams:Promise<{type?:string}>};

export async function generateMetadata({params}:Props) {
  const lang = assertLang((await params).lang);
  return pageMetadata({
    lang,path:"/seva",
    title:lang==="hi"?"पूजा और सेवा अनुरोध":"Puja and seva requests",
    description:lang==="hi"?"पूजा, रुद्राभिषेक, भंडारा या स्वयंसेवा के लिए अनुरोध करें और स्थिति देखें।":
      "Request a puja or Rudrabhishek, sponsor a Bhandara, register to volunteer or check your request.",
  });
}

export default async function SevaPage({params,searchParams}:Props) {
  const lang = assertLang((await params).lang);
  const hi = lang==="hi";
  const settings = await getSiteSettings(lang);
  const {type} = await searchParams;
  return <div className="container-shell seva-layout">
    <header>
      <p className="seva-mantra">{hi?"ॐ नमः शिवाय":"Om Namah Shivaya"}</p>
      <h1>{hi?"पूजा एवं सेवा":"Puja & seva"}</h1>
      <p>{hi?"पूजा का अनुरोध करें, भंडारे में सहयोग दें या स्वयंसेवा से जुड़ें।":
        "Request a ceremony, sponsor a community meal or offer your time at the Ashram."}</p>
      <p>{hi?"अनुरोध भेजने पर आपको एक संदर्भ संख्या मिलेगी। आश्रम की स्वीकृति के बाद ही तिथि और समय तय होंगे।":
        "Save the reference you receive. Your date and time are confirmed only after the Ashram approves your request."}</p>
      <a href={"tel:"+settings.phoneHref}>{hi?"आश्रम से बात करें":"Call the Ashram"} · {settings.phone}</a>
    </header>
    <SevaDesk key={String(type)} lang={lang} today={indiaDay()} initial={typeof type==="string"?type:undefined} />
  </div>;
}
