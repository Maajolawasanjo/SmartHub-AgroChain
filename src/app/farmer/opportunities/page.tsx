import Link from "next/link";
import {PortalFrame,requirePortal,StateTag,EmptyState} from "@/components/agriculture/portal-frame";
import {OpportunityResponseForm} from "@/features/commerce/commerce-actions";
import {ProductImage} from "@/components/dashboard/buyer-product-card";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function FarmerOpportunities({searchParams}:{searchParams:Promise<{status?:string;page?:string;q?:string}>}){
 const {account,db}=await requirePortal("FARMER");const query=await searchParams;
 const filters=["ALL","INVITED","INTERESTED","DECLINED","CLOSED"] as const;
 const q=typeof query.q==="string"?query.q.trim().slice(0,80):"";
 const selected=filters.find(x=>x===query.status)||"ALL";
 const now=new Date();
 const owned={supply:{farmerId:account.id}};
 const active={requestLine:{request:{status:"SOURCING_IN_PROGRESS" as const}}};
 const inactive={requestLine:{request:{status:{not:"SOURCING_IN_PROGRESS" as const}}}};
 const invitedStates=["INVITED","INTERESTED","DECLINED","CLOSED"] as const;
 const expired={status:"INVITED" as const,responseDueAt:{lte:now}};
 const pendingDeadline={OR:[{responseDueAt:null},{responseDueAt:{gt:now}}]};
 const where=selected==="CLOSED"?{...owned,OR:[{status:"CLOSED" as const},expired,{status:{in:["INVITED","INTERESTED","DECLINED"] as ("INVITED"|"INTERESTED"|"DECLINED")[]},...inactive}]}:selected==="ALL"?{...owned,status:{in:[...invitedStates]}}:{...owned,...active,status:selected,...(selected==="INVITED"?pendingDeadline:{})};
 const searchWhere=q?{AND:[where,{OR:[{requestLine:{commodityName:{contains:q,mode:"insensitive" as const}}},{supply:{farm:{name:{contains:q,mode:"insensitive" as const}}}}]}]}:where;
 const page=Math.max(1,Math.min(500,Number.parseInt(query.page||"1",10)||1));
 const [matches,total,counts]=await Promise.all([
 db.matchProposal.findMany({where:searchWhere,orderBy:[{createdAt:"desc"},{id:"desc"}],skip:(page-1)*20,take:20,include:{supply:{select:{id:true,status:true,farm:{select:{name:true}}}},requestLine:{include:{request:{select:{status:true,deliveryState:true,deliveryCity:true,requiredDate:true}}}},interests:{where:{farmerId:account.id}},quoteLines:{where:{orderLine:{isNot:null}},select:{orderLine:{select:{id:true,order:{select:{id:true,reference:true,status:true}}}}}}}}),
 db.matchProposal.count({where:searchWhere}),
 Promise.all(filters.slice(1).map(status=>db.matchProposal.count({where:status==="CLOSED"?{...owned,OR:[{status:"CLOSED"},expired,{status:{in:["INVITED","INTERESTED","DECLINED"]},...inactive}]}:{...owned,...active,status:status as "INVITED"|"INTERESTED"|"DECLINED",...(status==="INVITED"?pendingDeadline:{})}})))
 ]);
 const href=(status:string,n=1)=>"/farmer/opportunities?"+new URLSearchParams({status,page:String(n),...(q?{q}:{})});
 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer/opportunities" title="Procurement opportunities" subtitle="Review SmartHub Agrochain sourcing invitations and track your responses.">
 <div className="agro-toolbar"><Link className="action action-outline" href="/farmer/my-supply">My supply</Link><Link className="action action-outline" href="/farmer/orders">Supply allocations</Link></div>
 <div className="sh-overview-metrics sh-opportunity-metrics">{filters.slice(1).map((status,i)=><Link key={status} className="sh-overview-metric" href={href(status)} aria-current={selected===status?"page":undefined}><p>{status==="INVITED"?"Awaiting response":status==="INTERESTED"?"Interested":status==="DECLINED"?"Declined":"Closed"}</p><strong className="text-3xl font-bold">{counts[i]}</strong></Link>)}</div>
 <form className="sh-farmer-search" method="get" action="/farmer/opportunities"><label>Search opportunities<input name="q" defaultValue={q} maxLength={80} placeholder="Commodity or source farm"/></label><input type="hidden" name="status" value={selected}/><button className="action action-outline">Search</button><Link href="/farmer/opportunities">Clear filters</Link></form>
 <div className="agro-toolbar"><h2 className="text-xl font-bold">{selected==="ALL"?"All opportunities":selected.replaceAll("_"," ").toLowerCase()}</h2><Link href={href("ALL")}>Show all</Link></div>
 {matches.length?<div className="sh-opportunity-grid">{matches.map(m=>{const expired=m.status==="INVITED"&&!!m.responseDueAt&&m.responseDueAt<=now;const closed=expired||m.status==="CLOSED"||m.requestLine.request.status!=="SOURCING_IN_PROGRESS";return <section key={m.id} className="agro-panel sh-opportunity-card"><ProductImage name={m.requestLine.commodityName} category="Commodity"/><div className="agro-toolbar"><h2>{m.requestLine.commodityName}</h2><StateTag status={expired?"EXPIRED":closed?"CLOSED":m.status}/></div>
 <dl className="sh-record-facts"><div><dt>Proposed quantity</dt><dd>{m.quantity.toString()} {m.unit}</dd></div><div><dt>Buyer requirement</dt><dd>{m.requestLine.quantity.toString()} {m.requestLine.unit}</dd></div><div><dt>Target region</dt><dd>{[m.requestLine.request.deliveryCity,m.requestLine.request.deliveryState].filter(Boolean).join(", ")||"To be agreed"}</dd></div><div><dt>Required by</dt><dd>{m.requestLine.request.requiredDate?.toLocaleDateString("en-NG",{timeZone:"UTC"})??"Not specified"}</dd></div><div><dt>Source farm</dt><dd>{m.supply.farm.name}</dd></div><div><dt>Invited</dt><dd>{m.invitedAt?.toLocaleDateString("en-NG")??"Not recorded"}</dd></div></dl>
 {m.responseDueAt&&<p className="sh-opportunity-deadline">Respond by {m.responseDueAt.toLocaleString("en-NG",{timeZone:"Africa/Lagos"})} WAT</p>}{m.closureReason&&<p>Closure reason: {m.closureReason}</p>}{m.originalQuantity&&<p>Original invitation: {m.originalQuantity.toString()} {m.unit}</p>}{m.quoteLines.map(q=>q.orderLine&&<p key={q.orderLine.id}>Order {q.orderLine.order.reference}: {q.orderLine.order.status} · <Link href="/farmer/orders">View allocations</Link></p>)}<Link className="action action-outline" href={"/farmer/my-supply/available/"+m.supply.id}>View source declaration</Link>
 {!closed&&m.status==="INVITED"?<OpportunityResponseForm matchId={m.id} canAccept={m.supply.status==="APPROVED"} maximum={m.quantity.toString()}/>:<p className="agro-hint">Response: {m.interests[0]?.response??"No response recorded"}{m.interests[0]?.respondedAt?" · "+m.interests[0].respondedAt.toLocaleString("en-NG"):""}{m.interests[0]?.note?" · "+m.interests[0].note:""}</p>}
 <p className="agro-hint">Interest is not a reservation, order or guarantee of sale.</p></section>})}</div>:<EmptyState title={q?"No matching opportunities":"No opportunities in this view"} body="Recorded invitations from SmartHub Agrochain Operations appear here." href="/farmer/my-supply" action="Manage supply"/>}
 {total>20&&<nav className="agro-toolbar" aria-label="Opportunity pages"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={href(selected,page-1)}>Previous</Link>}{page*20<total&&<Link href={href(selected,page+1)}>Next</Link>}</nav>}
 </PortalFrame>;
}
