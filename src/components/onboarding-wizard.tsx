"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AvatarUploader } from "@/components/avatar-uploader";
import { MentorEvidenceUploader } from "@/components/mentor-evidence-uploader";
import { AREAS, ELIGIBLE_ENGLISH_LEVELS, LEVELS, SKILLS, STYLES } from "@/lib/onboarding-options";

type Role = "MENTOR"|"MENTEE";
const field = "mt-2 w-full rounded-xl border border-[#DED5EF] bg-white px-4 py-3.5 text-[15px] outline-none transition focus:border-[#7356D8] focus:ring-4 focus:ring-[#EEE8FF]";
function CheckboxSet({options,value,onChange}:{options:readonly {value:string;label:string}[];value:string[];onChange:(s:string[])=>void}) {
 return <div className="grid gap-3 sm:grid-cols-2">{options.map(x=><label key={x.value} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-[15px] transition ${value.includes(x.value)?"border-[#A68BEF] bg-[#F5F1FF] shadow-sm":"border-[#E9E3F3] bg-white hover:border-[#B8A5EE] hover:bg-[#FBFAFF]"}`}><input type="checkbox" checked={value.includes(x.value)} onChange={()=>onChange(value.includes(x.value)?value.filter(v=>v!==x.value):[...value,x.value])} className="accent-[#7356D8]"/>{x.label}</label>)}</div>;
}
export function OnboardingWizard({role}:{role:Role}) {
 const router=useRouter(); const mentor=role==="MENTOR";
 const [step,setStep]=useState(0); const [hasEvidence,setHasEvidence]=useState(false); const [loading,setLoading]=useState(true); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
 const [data,setData]=useState<Record<string,unknown>>({englishLevel:"",englishEvidence:"",skills:[],focusAreas:[],teachingLevels:[],teachingStyles:[],introduction:"",currentLevel:"A1",targetLevel:"B1",targetSkills:[],learningStyles:[],weeklyHours:3,maxBudgetVnd:null,detailGoal:""});
 const set=(key:string,value:unknown)=>setData(prev=>({...prev,[key]:value}));
 useEffect(()=>{let active=true;fetch(mentor?"/api/onboarding/mentor":"/api/onboarding/mentee").then(r=>r.json()).then(body=>{if(!active)return;const saved=body.intake;if(saved){setData(d=>({...d,...saved,...(!mentor?{currentLevel:body.profile?.currentLevel??"A1",weeklyHours:body.profile?.weeklyHours??3}: {})}));}}).catch(()=>{}).finally(()=>{if(active)setLoading(false);});return ()=>{active=false};},[mentor]);
 const steps=mentor?["Trình độ tiếng Anh","Kỹ năng & chuyên môn","Cách hướng dẫn","Giới thiệu"]:["Trình độ","Mục tiêu","Cách học","Xác nhận"];
 const arr=(key:string):string[]=>Array.isArray(data[key])?data[key] as string[]:[];
 const str=(key:string):string=>String(data[key]??"");
 function validCurrent(){if(mentor){if(step===0)return (ELIGIBLE_ENGLISH_LEVELS as readonly string[]).includes(str("englishLevel")) && hasEvidence && str("englishEvidence").trim().length > 0;if(step===1)return arr("skills").length>0&&arr("focusAreas").length>0;if(step===2)return arr("teachingLevels").length>0&&arr("teachingStyles").length>0;return str("introduction").trim().length>=30;}if(step===0)return LEVELS.indexOf(str("targetLevel") as typeof LEVELS[number])>=LEVELS.indexOf(str("currentLevel") as typeof LEVELS[number]);if(step===1)return arr("targetSkills").length>0&&arr("focusAreas").length>0;if(step===2)return arr("learningStyles").length>0&&Number(data.weeklyHours)>=1;return str("detailGoal").trim().length>=10;}
 async function submit(){setMessage("");setBusy(true);try{const payload={...data,maxBudgetVnd:data.maxBudgetVnd===""?null:data.maxBudgetVnd};const response=await fetch(mentor?"/api/onboarding/mentor":"/api/onboarding/mentee",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const body=await response.json();if(!response.ok)throw new Error(body.error??"Không thể lưu hồ sơ");router.push(mentor?"/mentor/profile":"/mentee/onboarding");router.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Lỗi không xác định");}finally{setBusy(false);}}
 if(loading)return <div className="rounded-2xl border border-[#EAE3F6] bg-white p-8">Đang tải hồ sơ...</div>;
 return <div className="mx-auto max-w-[1050px] space-y-7 rounded-[26px] border border-[#E8DFF5] bg-white p-6 text-[#342C46] shadow-[0_14px_50px_rgba(73,56,123,.05)] sm:p-9">
 <div><div className="mb-2 text-[13px] font-bold uppercase tracking-widest text-[#7356D8]">MentorMatch · {mentor?"Mentor":"Mentee"} onboarding</div><h1 className="text-2xl font-bold">{mentor?"Hồ sơ năng lực người hướng dẫn":"Thiết kế hành trình học của bạn"}</h1><p className="mt-2 text-[15px] text-[#766A85]">Bước {step+1}/4 · {steps[step]}. Hoàn thành các bước để cá nhân hóa trải nghiệm và gợi ý Mentor.</p></div>
 <AvatarUploader mode="profile" />
 <div className="flex gap-2">{steps.map((s,i)=><div key={s} className={`h-2 flex-1 rounded-full ${i<=step?"bg-[#7356D8]":"bg-[#EAE4F4]"}`}/>)}</div>
 {mentor ? <>
 {step===0&&<section className="space-y-4"><h2 className="font-semibold">Năng lực tiếng Anh của bạn</h2>
  <p className="text-[15px] text-[#736782]">MentorMatch ưu tiên năng lực tiếng Anh thực tế, không yêu cầu bằng đại học. Vui lòng chọn mức CEFR phù hợp nhất với khả năng hiện tại.</p>
  <label className="block text-[15px]">Trình độ tiếng Anh hiện tại (CEFR)
    <select className={field} value={str("englishLevel")} onChange={e=>set("englishLevel",e.target.value)}>
      <option value="">Chọn trình độ</option>{LEVELS.map(x=><option key={x} value={x}>{x}</option>)}
    </select>
  </label>
  {str("englishLevel")&&!((ELIGIBLE_ENGLISH_LEVELS as readonly string[]).includes(str("englishLevel")))&&<p role="alert" className="rounded-lg bg-amber-50 p-3 text-[15px] text-amber-900">Với vai trò Mentor hướng dẫn hội thoại, mức tối thiểu của bản demo là B2. Bạn có thể tham gia học với vai trò Mentee.</p>}
  <label className="block text-[15px]">Mô tả chứng chỉ hoặc kinh nghiệm <span className="font-extrabold text-rose-600" aria-label="bắt buộc">*</span>
    <textarea className={field} rows={3} required minLength={1} maxLength={500} aria-required="true" value={str("englishEvidence")} onChange={e=>set("englishEvidence",e.target.value)} placeholder="Ví dụ: IELTS 7.0, TOEIC 900 hoặc 2 năm làm việc, sử dụng tiếng Anh thường xuyên..."/>
    <span className="mt-2 block text-[13px] font-semibold text-[#59477D]">Bắt buộc nhập mô tả (tối đa 500 ký tự) và tải tệp ảnh/PDF minh chứng. Hồ sơ cũ có thể bổ sung ngay tại đây.</span>
  </label>
  <MentorEvidenceUploader onChange={setHasEvidence} />
  <p className="text-[13px] text-[#766A85]">B2/C1/C2 là mức tự khai. Admin sẽ kiểm tra minh chứng hoặc đánh giá năng lực trước khi duyệt. Không mặc định xem chứng chỉ tự khai là đã xác thực.</p>
  </section>}
 {step===1&&<section className="space-y-4"><h2 className="font-semibold">Bạn có thể hỗ trợ kỹ năng nào?</h2><CheckboxSet options={SKILLS} value={arr("skills")} onChange={v=>set("skills",v)}/><h2 className="font-semibold">Chủ đề có thế mạnh</h2><CheckboxSet options={AREAS} value={arr("focusAreas")} onChange={v=>set("focusAreas",v)}/></section>}
 {step===2&&<section className="space-y-4"><h2 className="font-semibold">Bạn có thể dạy người học ở cấp độ nào?</h2><CheckboxSet options={LEVELS.map(x=>({value:x,label:x}))} value={arr("teachingLevels")} onChange={v=>set("teachingLevels",v)}/><h2 className="font-semibold">Phong cách giảng dạy</h2><CheckboxSet options={STYLES} value={arr("teachingStyles")} onChange={v=>set("teachingStyles",v)}/></section>}
 {step===3&&<section className="space-y-3"><label className="block text-[15px]">Giới thiệu kinh nghiệm và cách bạn giúp người học<textarea className={field} rows={6} maxLength={1500} value={str("introduction")} onChange={e=>set("introduction",e.target.value)} placeholder="Tối thiểu 30 ký tự..."/></label><p className="text-[13px] text-[#766A85]">Khi lưu, trạng thái Mentor chuyển về chờ Admin duyệt.</p></section>}
 </> : <>
 {step===0&&<section className="grid gap-4 sm:grid-cols-2"><label className="text-[15px]">Trình độ hiện tại<select className={field} value={str("currentLevel")} onChange={e=>set("currentLevel",e.target.value)}>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label><label className="text-[15px]">Trình độ muốn đạt<select className={field} value={str("targetLevel")} onChange={e=>set("targetLevel",e.target.value)}>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label></section>}
 {step===1&&<section className="space-y-4"><h2 className="font-semibold">Bạn muốn cải thiện kỹ năng nào?</h2><CheckboxSet options={SKILLS} value={arr("targetSkills")} onChange={v=>set("targetSkills",v)}/><h2 className="font-semibold">Mục tiêu / tình huống muốn học</h2><CheckboxSet options={AREAS} value={arr("focusAreas")} onChange={v=>set("focusAreas",v)}/></section>}
 {step===2&&<section className="space-y-4"><h2 className="font-semibold">Cách học yêu thích</h2><CheckboxSet options={STYLES} value={arr("learningStyles")} onChange={v=>set("learningStyles",v)}/><label className="block text-[15px]">Số giờ học mỗi tuần<input className={field} type="number" min={1} max={40} value={Number(data.weeklyHours)} onChange={e=>set("weeklyHours",Number(e.target.value))}/></label></section>}
 {step===3&&<section className="space-y-3"><h2 className="font-semibold">Hãy nói thêm về mục tiêu của bạn</h2><textarea className={field} rows={6} maxLength={1000} value={str("detailGoal")} onChange={e=>set("detailGoal",e.target.value)} placeholder="Ví dụ: Trong 3 tháng tới tôi muốn tự tin phỏng vấn xin việc bằng tiếng Anh..."/><p className="text-[13px] text-[#766A85]">Có thể chỉnh sửa lại thông tin để cập nhật đề xuất Mentor.</p></section>}
 </>}
 {message&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-[15px] text-red-700">{message}</p>}
 <div className="flex items-center justify-between gap-3 border-t border-[#EEE8F7] pt-6"><button type="button" onClick={()=>{setMessage("");setStep(s=>Math.max(0,s-1))}} disabled={step===0||busy} className="rounded-xl border border-[#DED4F0] bg-white px-5 py-3 text-[15px] font-semibold text-[#6A55A0] hover:bg-[#F6F2FF] disabled:opacity-40">Quay lại</button><button type="button" disabled={!validCurrent()||busy} onClick={()=>{setMessage("");if(step<3)setStep(s=>s+1);else void submit()}} className="rounded-xl bg-[#7356D8] px-6 py-3 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy?"Đang lưu...":step===3?mentor?"Gửi hồ sơ xét duyệt":"Hoàn tất & xem Mentor":"Tiếp tục →"}</button></div>
 </div>;
}
