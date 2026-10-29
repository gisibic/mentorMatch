"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
type Window={date:string;startMin:number;endMin:number};
const hh=(n:number)=>`${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
const monthOf=(d:string)=>d.slice(0,7);
const shiftMonth=(month:string,n:number)=>{const [y,m]=month.split("-").map(Number);return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7);};
const monthCells=(month:string)=>{const [y,m]=month.split("-").map(Number);const first=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;const total=new Date(Date.UTC(y,m,0)).getUTCDate();return [...Array.from({length:first},()=>""),...Array.from({length:total},(_,i)=>`${month}-${String(i+1).padStart(2,"0")}`)];};
const todayVN=()=>{const p=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const n=(k:string)=>p.find(x=>x.type===k)?.value??"";return `${n("year")}-${n("month")}-${n("day")}`;};
const timeChoices=Array.from({length:32},(_,i)=>360+i*30);
const dayLabel=(date:string)=>new Date(`${date}T12:00:00Z`).toLocaleDateString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",weekday:"long",day:"numeric",month:"numeric",year:"numeric"});
function merged(date:string,starts:number[]):Window[]{const rows:Window[]=[];for(const min of [...starts].sort((a,b)=>a-b)){const last=rows.at(-1);if(last&&last.endMin===min)last.endMin=min+30;else rows.push({date,startMin:min,endMin:min+30});}return rows;}
export function AvailabilityEditor(){
 const [month,setMonth]=useState(()=>monthOf(todayVN()));const [day,setDay]=useState(()=>todayVN());
 const [rows,setRows]=useState<Window[]>([]),[draft,setDraft]=useState<number[]>([]);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[dirty,setDirty]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");try{
   const from=`${month}-01`,to=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),0)).toISOString().slice(0,10);
   const r=await fetch(`/api/mentor/availability?from=${from}&to=${to}`,{cache:"no-store"});const data=await r.json();if(!r.ok)throw new Error(data.error||"Không tải được lịch");setRows(data.slots||[]);
  }catch(e){setError(e instanceof Error?e.message:"Không kết nối được");}finally{setLoading(false);}
 },[month]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{const starts=new Set<number>();for(const s of rows.filter(s=>s.date===day))for(let min=s.startMin;min<s.endMin;min+=30)starts.add(min);setDraft([...starts].sort((a,b)=>a-b));setDirty(false);},[day,rows]);
 const today=todayVN();const hasDates=useMemo(()=>new Set(rows.map(r=>r.date)),[rows]);
 const toggle=(min:number)=>{setDraft(old=>old.includes(min)?old.filter(n=>n!==min):[...old,min].sort((a,b)=>a-b));setDirty(true);setNotice("");setError("");};
 const changeDay=(next:string)=>{if(dirty&&!window.confirm("Giờ vừa chọn chưa được lưu. Chuyển ngày và bỏ thay đổi?"))return;setDay(next);};
 const changeMonth=(n:number)=>{if(dirty&&!window.confirm("Giờ vừa chọn chưa được lưu. Chuyển tháng và bỏ thay đổi?"))return;const m=shiftMonth(month,n);setMonth(m);setDay(`${m}-01`);};
 const save=async()=>{setSaving(true);setError("");setNotice("");try{
  const r=await fetch("/api/mentor/availability",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({date:day,slots:merged(day,draft).map(({startMin,endMin})=>({startMin,endMin}))})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Không lưu được lịch");setRows(old=>[...old.filter(s=>s.date!==day),...merged(day,draft)]);setDirty(false);setNotice(`Đã lưu lịch riêng ngày ${dayLabel(day)}.`);
 }catch(e){setError(e instanceof Error?e.message:"Không lưu được lịch");}finally{setSaving(false);}};
 const withinRange=(d:string)=>d>=today&&Date.parse(`${d}T00:00:00Z`)<=Date.parse(`${today}T00:00:00Z`)+180*86400000;
 return <div className="space-y-5 text-slate-900">
  <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"><strong>Lịch rảnh theo ngày riêng biệt.</strong> Chọn đúng ngày anh có thể dạy, đánh dấu những ô 30 phút rồi nhấn <strong>Lưu ngày này</strong>. Lịch ngày 15/11 sẽ <strong>không</strong> tự áp dụng cho các Chủ nhật khác. Thời gian hiển thị theo giờ Việt Nam.</section>
  <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
   <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
    <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Tháng {month.slice(5)}/{month.slice(0,4)}</h2><p className="text-xs text-slate-500">Ngày xanh lá: đã thiết lập giờ rảnh</p></div><div className="flex gap-2"><button type="button" onClick={()=>changeMonth(-1)} className="rounded-xl border px-4 py-2 hover:bg-slate-100" aria-label="Tháng trước">‹</button><button type="button" onClick={()=>changeMonth(1)} className="rounded-xl border px-4 py-2 hover:bg-slate-100" aria-label="Tháng sau">›</button></div></div>
    <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-500">{["T2","T3","T4","T5","T6","T7","CN"].map(t=><div key={t} className="py-2">{t}</div>)}</div>
    <div className="grid grid-cols-7 gap-1">{monthCells(month).map((d,i)=>d?<button key={d} type="button" disabled={!withinRange(d)||loading} onClick={()=>changeDay(d)} aria-pressed={d===day} className={`relative aspect-square min-h-10 rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-30 ${d===day?"bg-blue-700 text-white":hasDates.has(d)?"bg-emerald-100 text-emerald-800 hover:bg-emerald-200":"bg-slate-50 text-slate-700 hover:bg-slate-100"}`}>{Number(d.slice(-2))}{hasDates.has(d)&&d!==day&&<span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-emerald-600"/>}</button>:<span key={`blank-${i}`}/>)}</div>
    <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-600"><span>🟩 Có lịch</span><span>🟦 Ngày đã chọn</span><span>⬜ Chưa thiết lập</span></div>
   </section>
   <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><h2 className="text-lg font-bold">{dayLabel(day)}</h2><p className="mt-1 text-sm text-slate-500">Chọn thời gian rảnh cho riêng ngày này. Giờ liền nhau được gộp tự động.</p>
    {loading?<p className="mt-5 text-sm text-slate-500">Đang tải lịch...</p>:<div className="mt-4 grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">{timeChoices.map(min=><button key={min} type="button" disabled={!withinRange(day)||saving} aria-pressed={draft.includes(min)} onClick={()=>toggle(min)} className={`rounded-xl border px-2 py-3 text-sm font-semibold transition-colors disabled:opacity-40 ${draft.includes(min)?"border-blue-700 bg-blue-700 text-white":"border-slate-200 hover:border-blue-400 hover:bg-blue-50"}`}>{hh(min)}–{hh(min+30)} {draft.includes(min)?"✓":""}</button>)}</div>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><button type="button" disabled={!withinRange(day)||saving||loading} onClick={()=>{setDraft([]);setDirty(true);}} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50">Bỏ giờ ngày này</button><button type="button" disabled={!withinRange(day)||saving||loading||!dirty} onClick={()=>void save()} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50">{saving?"Đang lưu...":"Lưu ngày này"}</button></div>
    <p className="mt-3 text-xs text-slate-500">{draft.length} ô 30 phút {dirty?"· Chưa lưu":"· Đã đồng bộ"}</p>
   </section>
  </div>
  <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">Các ngày đã mở lịch trong tháng</h3><span className="text-sm text-slate-500">{hasDates.size} ngày</span></div><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...hasDates].sort().map(d=><button type="button" key={d} onClick={()=>changeDay(d)} className="rounded-xl bg-slate-50 p-3 text-left text-sm hover:bg-blue-50"><b>{dayLabel(d)}</b><span className="mt-1 block text-xs text-slate-500">{rows.filter(s=>s.date===d).map(s=>`${hh(s.startMin)}–${hh(s.endMin)}`).join(", ")}</span></button>)}{!hasDates.size&&<p className="text-sm text-slate-500">Chưa mở ngày nào trong tháng này.</p>}</div></section>
  {error&&<p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}{notice&&<p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700" role="status">{notice}</p>}
 </div>;
}
