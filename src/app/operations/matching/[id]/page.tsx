import Link from "next/link";
import {notFound} from "next/navigation";
import {z} from "zod";
import {PortalFrame,requirePortal,StateTag} from "@/components/agriculture/portal-frame";
import {MatchBuilder,OpportunityLifecycleForm,QuoteBuilder} from "@/features/commerce/commerce-actions";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function MatchingCase({params}:{params:Promise<{id:string}>}){
 const {account,db}=await requirePortal("OPERATIONS");const {id}=await params;
 if(!z.uuid().safeParse(id).success)notFound();
 const request=await db.buyerRequest.findFirst({where:{id,submittedAt:{not:null}},include:{
  organization:{select:{businessName:true}},assignment:true,lines:{orderBy:{position:"asc"},include:{matchProposals:{orderBy:{createdAt:"desc"},include:{supply:{include:{farmer:{select:{fullName:true}}}},interests:true}}}},quotation:{select:{id:true,status:true,version:true,revisions:{orderBy:{number:"desc"},take:1,select:{terms:true,validUntil:true,lines:{select:{requestLineId:true,matchId:true,unitPriceNgn:true}}}}}}}});
 if(!request)notFound();
 const assigned=account.role==="OPERATIONS"&&request.assignment?.assignedToId===account.id&&request.status==="SOURCING_IN_PROGRESS";
 if(account.role==="OPERATIONS"&&request.assignment?.assignedToId!==account.id)notFound();
 const ids=request.lines.map(l=>l.commodityId).filter((v):v is string=>Boolean(v));
 const available=await db.supplyDeclaration.findMany({where:{status:"APPROVED",commodityId:{in:ids},farmer:{status:"ACTIVE",role:"FARMER"}},
  orderBy:{updatedAt:"desc"},take:150,include:{supplyLot:true,farmer:{select:{fullName:true}},qualityAssessments:{orderBy:{createdAt:"desc"},take:1}}});
 const verified=await db.farmerVerification.findMany({where:{farmerId:{in:available.map(s=>s.farmerId)},status:"VERIFIED"},select:{farmerId:true}});
 const verifiedIds=new Set(verified.map(v=>v.farmerId));
 const eligible=new Map<string,{id:string;label:string;maximum:string}[]>();
 for(const line of request.lines){
  const options=available.filter(s=>!line.matchProposals.some(m=>m.supplyId===s.id)&&verifiedIds.has(s.farmerId)&&s.commodityId===line.commodityId&&s.unit===line.unit&&s.qualityAssessments.length>0&&s.qualityAssessments[0].observedUnit===s.unit&&(!line.specificationId||s.qualityAssessments[0].specificationId===line.specificationId)&&(!s.supplyLot||(s.supplyLot.status==="AVAILABLE"&&s.supplyLot.quantity.sub(s.supplyLot.reservedQuantity).sub(s.supplyLot.consumedQuantity).gt(0)))).map(s=>({
   id:s.id,label:s.farmer.fullName+" · supply "+s.id.slice(0,8)+" · "+s.quantity.toString()+" "+s.unit,
   maximum:[line.quantity,s.quantity,s.qualityAssessments[0].observedQuantity,...(s.supplyLot?[s.supplyLot.quantity.sub(s.supplyLot.reservedQuantity).sub(s.supplyLot.consumedQuantity)]:[])].reduce((a,b)=>a.lt(b)?a:b).toString()+" "+s.unit
  }));
  eligible.set(line.id,options);
 }
 const rows=request.lines.map(l=>({requestLineId:l.id,quantity:l.quantity.toString(),title:l.commodityName+" · requested "+l.quantity.toString()+" "+l.unit,
  matches:l.matchProposals.filter(m=>m.status==="INTERESTED").map(m=>({id:m.id,quantity:m.quantity.toString(),label:m.supply.farmer.fullName+" · "+m.quantity.toString()+" "+m.unit}))}));
 return <PortalFrame role="OPERATIONS" name={account.fullName} route="/operations/matching" title="Match Approved Supply" subtitle={request.reference+" · "+(request.organization.businessName??"Buyer")}>
 <div className="agro-toolbar"><Link href="/operations/matching">← All sourcing cases</Link><Link href={"/operations/requests/"+id}>View demand review</Link><StateTag status={request.status}/></div>
 <section className="agro-panel"><h2>Assigned ownership</h2><p>{assigned?"You are the assigned Operations reviewer.":"You can inspect sourcing only. The assigned Operations reviewer must create matches and quotes."}</p></section>
 {request.lines.map(l=><section key={l.id} className="agro-panel"><h2>{l.commodityName} — {l.quantity.toString()} {l.unit}</h2><p>Requested type or grade must be supported by the latest accepted physical inspection; unlisted products require classification before matching.</p>
  <h3>Candidate supply proposals</h3>{l.matchProposals.length?l.matchProposals.map(m=><article key={m.id} className="agro-record"><div><strong>{m.supply.farmer.fullName}</strong><p>{m.quantity.toString()} {m.unit} · {m.status} · {m.note??"No internal note"}</p>{m.interests[0]&&<p>Farmer response: {m.interests[0].response} · {m.interests[0].note||"No note"}</p>}<Link href={"/operations/supply/"+m.supplyId}>View source declaration</Link></div>{m.responseDueAt&&<p>Response deadline: {m.responseDueAt.toLocaleString("en-NG",{timeZone:"Africa/Lagos"})}</p>}{m.closureReason&&<p>{m.closureReason}</p>}{assigned&&<OpportunityLifecycleForm id={m.id} status={m.status} expired={m.status==="INVITED"&&!!m.responseDueAt&&m.responseDueAt.getTime()<=Date.now()}/>}</article>):<p>No matching candidates yet.</p>}
  {assigned&&<><h3>Find evidence-backed approved supply</h3><MatchBuilder requestLineId={l.id} supplies={eligible.get(l.id)??[]}/></>}
 </section>)}
 {request.quotation?<section className="agro-panel"><h2>Commercial quotation</h2><p>Current status: {request.quotation.status}</p><Link className="action action-primary" href={"/operations/quotes/"+request.quotation.id}>Review quotation and approval</Link></section>:null}
 {assigned&&(!request.quotation||["DRAFT","REJECTED","DECLINED","EXPIRED"].includes(request.quotation.status))&&<QuoteBuilder requestId={request.id} rows={rows} expectedVersion={request.quotation?.version} initialTerms={request.quotation?.revisions[0]?.terms??""} initialValidUntil={request.quotation?.revisions[0]?.validUntil.toISOString()??""} initialLines={request.quotation?.revisions[0]?.lines.map(l=>({requestLineId:l.requestLineId,matchId:l.matchId,unitPriceNgn:l.unitPriceNgn.toString()}))??[]}/>}
 <div className="agro-alert">Matching and farmer interest are not stock reservation or contractual fulfilment. Quote prices are explicit Operations inputs, never implied by catalogue or supply records.</div>
 </PortalFrame>;
}
