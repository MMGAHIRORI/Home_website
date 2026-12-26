import {shiftDay, validDay} from "./daily";
import type { AshramEvent, Lang } from "./types";

function escapeText(value:string) {
  return value.replace(/\\/g,"\\\\").replace(/\r\n?|\n/g,"\\n").replace(/[,;]/g,"\\$&");
}

// Fold by UTF-8 bytes without splitting Hindi characters.
function fold(line:string) {
  let result="", length=0;
  const encoder=new TextEncoder();
  for(const char of line) {
    const bytes=encoder.encode(char).length;
    if(length+bytes>75) {
      result+="\r\n ";
      length=1;
    }
    result+=char;
    length+=bytes;
  }
  return result;
}

export function calendarFile(event:AshramEvent, lang:Lang, origin:string) {
  const day=event.dateISO;
  if(!validDay(day) || event.status!=="upcoming")return null;
  const title=escapeText(event.title[lang]);
  const slug=encodeURIComponent(event.slug);
  const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  return [
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Maharshi Mangal Giri Ashram//Programmes//EN",
    "BEGIN:VEVENT","UID:"+slug+"@"+new URL(origin).hostname,"DTSTAMP:"+stamp,
    "DTSTART;VALUE=DATE:"+day.replaceAll("-",""),
    "DTEND;VALUE=DATE:"+shiftDay(day,1).replaceAll("-",""),
    "SUMMARY:"+title,"LOCATION:"+escapeText(event.location[lang]),
    "URL:"+origin+"/"+lang+"/events/"+slug,"TRANSP:TRANSPARENT",
    "BEGIN:VALARM","TRIGGER:-PT15H","ACTION:DISPLAY","DESCRIPTION:"+title,"END:VALARM",
    "END:VEVENT","END:VCALENDAR",""
  ].map(fold).join("\r\n");
}
