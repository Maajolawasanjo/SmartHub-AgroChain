import Link from "next/link";
import {redirect} from "next/navigation";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function PaystackReturn({searchParams}:{searchParams:Promise<{reference?:string;trxref?:string}>}){
 const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);const params=await searchParams;const ref=params.reference??params.trxref;
 if(member&&typeof ref==="string"&&/^SMH-[0-9A-F]{32}$/.test(ref)){
  const attempt=await db.paymentAttempt.findFirst({where:{reference:ref,obligation:{organizationId:member.organizationId}},select:{obligationId:true}});
  if(attempt)redirect("/dashboard/payments/"+attempt.obligationId);
 }
 return <DashboardFrame role="BUYER" name={account.fullName} title="Payment status"><section className="buyer-panel"><h2>Review your payment</h2><p>Returning from checkout does not mean Paystack collected or verified any payment. Payment is confirmed only after server verification. Open your payment record to check its status.</p><Link className="action action-primary" href="/dashboard/payments">View payments</Link></section></DashboardFrame>;
}
