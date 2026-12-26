import { indiaDay } from "../daily";

export type Payment = {
  utr: string | null; amount: number | null; payment_method: string | null;
  receipt_number: string | null; verified_at: string | null; status: string;
};

export function report(payments: Payment[], period: string) {
  const verified = payments.filter(p => p.status === "verified").map(p => {
    if (!p.verified_at || !p.amount || !p.utr || !p.receipt_number || !["upi","bank"].includes(p.payment_method ?? "")) {
      throw Error("Incomplete verified receipt. Check donation records before reporting.");
    }
    return { day: indiaDay(new Date(p.verified_at)), amount:p.amount, utr:p.utr,
      method:p.payment_method!, receipt:p.receipt_number };
  });
  if (new Set(verified.map(p => p.utr)).size !== verified.length) throw Error("Duplicate verified transfer.");
  const rows = verified.filter(p => p.day.startsWith(period)).sort((a,b)=>a.day.localeCompare(b.day));
  const months = new Map<string, {upi:number; bank:number; count:number}>();
  let total = 0;
  for (const p of rows) {
    const key = p.day.slice(0,7);
    const m = months.get(key) ?? {upi:0,bank:0,count:0};
    m[p.method === "upi" ? "upi" : "bank"] += p.amount;
    m.count++;
    months.set(key,m);
    total += p.amount;
  }
  return {rows,total,monthly:Array.from(months, ([month,m])=>[month,m.count,m.upi,m.bank,m.upi+m.bank]),
    pending:payments.filter(p=>["new","read"].includes(p.status)).length};
}

export function compareStatement(raw:string, payments:Payment[], periodRows:ReturnType<typeof report>["rows"]) {
  const lines = raw.trim().split(/\r?\n/).filter(s=>s.trim());
  if (/^utr[,\t]\s*amount$/i.test(lines[0]?.trim())) lines.shift();
  if (!lines.length) throw Error("Paste at least one transfer.");
  const seen = new Set<string>();
  const index = new Map<string,Payment[]>();
  for (const p of payments) {
    if (!p.utr) continue;
    const list = index.get(p.utr) ?? [];
    list.push(p);
    index.set(p.utr,list);
  }
  const selected = new Set(periodRows.map(p=>p.utr));
  const result:(string|number)[][] = lines.map((line,i)=>{
    const [utr,value,extra] = line.toUpperCase().split(/[,\t]/).map(s=>s.trim());
    if (extra !== undefined || !/^[A-Z0-9]{8,35}$/.test(utr) ||
      !/^\d{1,12}(\.\d{1,2})?$/.test(value) || Number(value)<=0)
      throw Error("Check transfer row "+(i+1)+". Use UTR and a positive amount without thousands separators.");
    if (seen.has(utr)) throw Error("Duplicate bank reference on row "+(i+1));
    seen.add(utr);
    const claims = index.get(utr) ?? [];
    const paid = claims.find(p=>p.status==="verified");
    const claim = paid ?? (claims.length===1 ? claims[0] : undefined);
    const status = !claims.length ? "No claim" : !claim ? "Multiple claims" :
      claim.amount !== Number(value) ? "Amount mismatch" :
      paid ? selected.has(utr) ? "Matched" : "Verified outside period" :
      "Unverified · "+claim.status;
    return [utr,Number(value),claim?.amount ?? "",status,claims.length];
  });
  for (const p of periodRows) if (!seen.has(p.utr)) result.push([p.utr,"",p.amount,"Missing from statement",index.get(p.utr)?.length ?? 1]);
  return result;
}

export const monthHeaders = ["Month (IST)","Receipts","UPI (INR)","Bank (INR)","Total (INR)"];
export const matchHeaders = ["UTR","Statement (INR)","Recorded (INR)","Result","Claims"];

export async function exportReport(period:string, data:ReturnType<typeof report>, matches:(string|number)[][]) {
  const {utils,writeFile} = await import("xlsx");
  const book = utils.book_new();
  function add(name:string, rows:(string|number)[][]) {
    const sheet = utils.aoa_to_sheet(rows);
    sheet["!cols"] = rows[0].map(()=>({wch:28}));
    sheet["!autofilter"] = {ref:sheet["!ref"]!};
    utils.book_append_sheet(book,sheet,name);
  }
  add("Verified totals",[monthHeaders,...data.monthly]);
  add("Receipts",[["Verified (IST)","Receipt","UTR","Method","INR"],...data.rows.map(p=>[p.day,p.receipt,p.utr,p.method,p.amount])]);
  if (matches.length) add("Comparison",[matchHeaders,...matches]);
  writeFile(book,"Ashram-"+period+".xlsx");
}
