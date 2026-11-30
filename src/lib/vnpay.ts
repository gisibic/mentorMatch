import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const gateway = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
export function configured() {
  return Boolean(process.env.VNPAY_TMN_CODE && process.env.VNPAY_HASH_SECRET && process.env.VNPAY_RETURN_URL);
}
function encode(params: Record<string,string>) {
  const sorted = Object.entries(params).filter(([key]) => key.startsWith("vnp_")).sort(([a],[b]) => a.localeCompare(b,"en"));
  return sorted.map(([k,v]) => `${encodeURIComponent(k).replace(/%20/g,"+")}=${encodeURIComponent(v).replace(/%20/g,"+")}`).join("&");
}
export function timeVN(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone:"Asia/Ho_Chi_Minh", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23" }).formatToParts(date).reduce((a,p)=>{ if(p.type!=="literal") a[p.type]=p.value;return a;},{} as Record<string,string>);
}
function stamp(date:Date) { const p=timeVN(date);return `${p.year}${p.month}${p.day}${p.hour}${p.minute}${p.second}`; }
function sign(data:string) { if(!process.env.VNPAY_HASH_SECRET) throw new Error("VNPAY_NOT_CONFIGURED"); return createHmac("sha512",process.env.VNPAY_HASH_SECRET).update(data,"utf8").digest("hex"); }
export function createPayUrl(input:{txnRef:string;amountVnd:number;expiresAt:Date;createdAt:Date;clientIp:string}) {
  if(!configured()) throw new Error("VNPAY_NOT_CONFIGURED");
  if(!Number.isSafeInteger(input.amountVnd)||input.amountVnd<=0) throw new Error("INVALID_PAYMENT_AMOUNT");
  const params:Record<string,string>={
    vnp_Version:"2.1.0",vnp_Command:"pay",vnp_TmnCode:process.env.VNPAY_TMN_CODE!,
    vnp_Amount:String(input.amountVnd*100),vnp_CurrCode:"VND",vnp_Locale:"vn",
    vnp_CreateDate:stamp(input.createdAt),vnp_ExpireDate:stamp(input.expiresAt),
    vnp_IpAddr:input.clientIp||"127.0.0.1",vnp_OrderInfo:`Thanh toan MentorMatch ${input.txnRef}`,
    vnp_OrderType:"other",vnp_ReturnUrl:process.env.VNPAY_RETURN_URL!,vnp_TxnRef:input.txnRef,
  };
  const query=encode(params);return `${gateway}?${query}&vnp_SecureHash=${sign(query)}`;
}
export function verifyCallback(params: URLSearchParams) {
  const supplied=params.get("vnp_SecureHash");
  if(!supplied || !/^[a-fA-F0-9]{128}$/.test(supplied)||!configured()) return false;
  const payload:Record<string,string>={};
  for(const [k,v] of params) {
    if(!k.startsWith("vnp_") || k==="vnp_SecureHash" || k==="vnp_SecureHashType") continue;
    if(Object.prototype.hasOwnProperty.call(payload,k)) return false; // chặn tham số trùng
    payload[k]=v;
  }
  const expected=Buffer.from(sign(encode(payload)),"hex");
  return timingSafeEqual(expected,Buffer.from(supplied,"hex"));
}
