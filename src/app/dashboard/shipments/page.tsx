import Link from "next/link";
import {z} from "zod";
import type {Prisma} from "@/generated/prisma/client";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceTable,WorkspaceEmpty,StatusPill} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerDeliveries({searchParams}:{searchParams:Promise<{q?:string;order?:string;page?:string}>}){
 const {account,db}=await requireBuyerPage(),member=await buyerMembership(db,account.id);
 const params=await searchParams;const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";const order=typeof params.order==="string"&&z.uuid().safeParse(params.order).success?params.order:"";const page=Math.min(500,Math.max(1,parseInt(params.page??"1",10)||1));
 const where:Prisma.ShipmentWhereInput={plan:{order:{organizationId:member?.organizationId??"00000000-0000-4000-8000-000000000000",...(order?{id:order}:{})}},...(q?{OR:[{reference:{contains:q,mode:"insensitive"}},{trackingReference:{contains:q,mode:"insensitive"}}]}:{})};
 const [shipments,total]=member?await Promise.all([db.shipment.findMany({where,
  orderBy:{createdAt:"desc"},skip:(page-1)*20,take:20,select:{id:true,reference:true,status:true,carrierName:true,trackingReference:true,
  plan:{select:{destinationCity:true,destinationState:true,order:{select:{reference:true}}}},
  lines:{select:{quantity:true,orderLine:{select:{unit:true,description:true}}}},
  issue:{select:{status:true}},receipt:{select:{status:true}}}}),db.shipment.count({where})]):[[],0];
 return <DashboardFrame role="BUYER" name={account.fullName} title="Orders">
 <form className="sh-buyer-toolbar" method="get" action="/dashboard/shipments">{order&&<input type="hidden" name="order" value={order}/>}<input name="q" aria-label="Search shipments" placeholder="Shipment or tracking reference..." defaultValue={q} maxLength={80}/><button className="action action-outline" type="submit">Search</button>{order&&<Link href="/dashboard/shipments">All shipments</Link>}</form>
 {shipments.length?<section className="sh-overview-panel"><WorkspaceTable caption="Shipments" columns={["Shipment","Order","Destination","Status","Receipt","Action"]}>{shipments.map(s=><tr key={s.id}><td>{s.reference}</td><td>{s.plan.order.reference}</td><td>{s.plan.destinationCity}, {s.plan.destinationState}</td><td><StatusPill status={s.status}/></td><td>{s.receipt?<StatusPill status={s.receipt.status}/>: "Awaiting confirmation"}{s.issue&&<p>Issue: {s.issue.status.replaceAll("_"," ").toLowerCase()}</p>}</td><td><Link className="sh-overview-link" href={"/dashboard/shipments/"+s.id}>Track →</Link></td></tr>)}</WorkspaceTable></section>:<WorkspaceEmpty title={q?"No matching shipments":"No shipments yet"} description={q?"Try another reference.":"Scheduled deliveries will appear here."} href={q||order?"/dashboard/shipments":"/dashboard/orders"} action={q||order?"All shipments":"View orders"}/>}
 {total>20&&<nav className="request-pagination" aria-label="Shipment pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={"/dashboard/shipments?"+new URLSearchParams({q,order,page:String(page-1)})}>Previous</Link>}{page*20<total&&<Link href={"/dashboard/shipments?"+new URLSearchParams({q,order,page:String(page+1)})}>Next</Link>}</nav>}
 </DashboardFrame>;
}
