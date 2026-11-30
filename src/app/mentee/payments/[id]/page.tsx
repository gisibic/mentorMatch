import { PaymentStatusPanel } from "@/components/payment-status-panel";
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 return <div className="mx-auto max-w-2xl space-y-5 p-6"><PaymentStatusPanel orderId={id}/></div>;
}
