import {redirect} from "next/navigation";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {BuyerOverview} from "@/components/dashboard/buyer-overview";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
import {buyerProfileCompletion} from "@/lib/buyer/profile";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerDashboard({searchParams}:{searchParams:Promise<{setup?:string}>}){
 const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);
 const profile=member?.organization??null;const completion=buyerProfileCompletion(profile);
 if(!completion.complete&&(await searchParams).setup!=="later"&&(!member||(["OWNER","EDITOR"].includes(member.role)&&!["PENDING_REVIEW","VERIFIED"].includes(member.organization.verificationStatus))))redirect("/dashboard/onboarding");
 const now=new Date();
 const [activeRequests,recentRequests,officialQuotes,fulfillingOrders,openObligations,requestsForClarification]=member?await Promise.all([
  db.buyerRequest.count({where:{organizationId:member.organizationId,status:{in:["SUBMITTED","UNDER_REVIEW","MORE_INFO_REQUIRED","SOURCING_IN_PROGRESS"]}}}),
  db.buyerRequest.findMany({where:{organizationId:member.organizationId},orderBy:{updatedAt:"desc"},take:4,include:{lines:{orderBy:{position:"asc"},take:2}}}),
  db.quotation.findMany({where:{status:"ISSUED",request:{organizationId:member.organizationId}},select:{
   currentRevision:true,revisions:{orderBy:{number:"desc"},take:1,select:{number:true,issuedAt:true,validUntil:true}}
  }}),
  db.order.count({where:{organizationId:member.organizationId,status:"FULFILLING"}}),
  db.paymentObligation.count({where:{organizationId:member.organizationId,status:"UNPAID"}}),
  db.buyerRequest.count({where:{organizationId:member.organizationId,status:"MORE_INFO_REQUIRED"}})
 ]):[0,[],[],0,0,0];
 // Only the current, actually issued and unexpired revision can await a buyer decision.
 const issuedQuotes=officialQuotes.filter(q=>{
  const current=q.revisions[0];
  return current?.number===q.currentRevision&&!!current.issuedAt&&current.validUntil>now;
 }).length;
 const attention:{label:string;description:string;href:string}[]=[];
 if(!completion.complete)attention.push({label:"Complete your business profile",description:`${completion.missing.length} required field${completion.missing.length===1?"":"s"} remaining before submitting a request.`,href:"/dashboard/onboarding"});
 if(requestsForClarification>0)attention.push({label:"Requests needing information",description:`${requestsForClarification} request${requestsForClarification===1?"":"s"} returned for additional details.`,href:"/dashboard/requests"});
 if(issuedQuotes>0)attention.push({label:"Quotations awaiting your decision",description:`${issuedQuotes} currently valid quotation${issuedQuotes===1?"":"s"} requiring a decision.`,href:"/dashboard/quotes"});
 if(openObligations>0)attention.push({label:"Payment obligations due",description:`${openObligations} recorded unpaid obligation${openObligations===1?"":"s"} requiring review.`,href:"/dashboard/payments"});
 return <DashboardFrame role="BUYER" name={account.fullName} title="Dashboard"><BuyerOverview name={account.fullName} counts={member?[activeRequests,issuedQuotes,fulfillingOrders,openObligations]:[null,null,null,null]} ready={completion.complete} attention={attention} recent={recentRequests.map(r=>({id:r.id,reference:r.reference,product:r.lines.map(l=>l.commodityName).join(", ")||"Draft request",status:r.status,updated:r.updatedAt.toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"})}))}/></DashboardFrame>;
}
