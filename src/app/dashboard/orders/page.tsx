import Link from "next/link";
import type {Prisma} from "@/generated/prisma/client";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceTable,StatusPill,WorkspaceEmpty} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerOrders({searchParams}:{searchParams:Promise<{page?:string;q?:string}>}){
 const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);const p=await searchParams;
 const q=typeof p.q==="string"?p.q.trim().slice(0,80):"";
 const where:Prisma.OrderWhereInput={organizationId:member?.organizationId??"00000000-0000-4000-8000-000000000000",...(q?{OR:[{reference:{contains:q,mode:"insensitive"}},{lines:{some:{description:{contains:q,mode:"insensitive"}}}}]}:{})};
 const page=Math.min(500,Math.max(1,Number.parseInt(p.page??"1",10)||1));
 const [orders,total]=member?await Promise.all([
  db.order.findMany({where,orderBy:{createdAt:"desc"},skip:(page-1)*20,take:20,
   include:{revision:{select:{totalNgn:true,currency:true}},lines:{select:{description:true,quantity:true,unit:true}}}}),
  db.order.count({where})
 ]):[[],0];
 return <DashboardFrame role="BUYER" name={account.fullName} title="Orders">
 <form className="sh-buyer-toolbar" method="get" action="/dashboard/orders"><input name="q" aria-label="Search orders" placeholder="Search orders..." defaultValue={q} maxLength={80}/><button className="action action-outline" type="submit">Search</button></form>
 {orders.length?<section className="sh-overview-panel"><WorkspaceTable caption="Orders" columns={["Order","Commodities","Total","Status","Created","Action"]}>{orders.map(o=><tr key={o.id}><td><Link className="sh-overview-link" href={"/dashboard/orders/"+o.id}>{o.reference}</Link></td><td>{o.lines.map(l=>l.description+" · "+l.quantity.toString()+" "+l.unit).join("; ")}</td><td>₦{o.revision.totalNgn.toString()}</td><td><StatusPill status={o.status}/></td><td>{o.createdAt.toLocaleDateString("en-NG")}</td><td><Link className="sh-overview-link" href={"/dashboard/orders/"+o.id}>View →</Link></td></tr>)}</WorkspaceTable></section>:<WorkspaceEmpty title={q?"No matching orders":"No orders yet"} description={q?"Try another reference or commodity.":"Confirmed orders will appear here after SmartHub Agrochain completes order authorization."} href={q?"/dashboard/orders":"/dashboard/quotes"} action={q?"Clear search":"Review quotations"}/>}
 {total>20&&<nav className="request-pagination" aria-label="Order pagination"><span>Page {page} / {Math.ceil(total/20)}</span>{page>1&&<Link href={"/dashboard/orders?"+new URLSearchParams({q,page:String(page-1)})}>Previous</Link>}{page*20<total&&<Link href={"/dashboard/orders?"+new URLSearchParams({q,page:String(page+1)})}>Next</Link>}</nav>}
 </DashboardFrame>;
}
