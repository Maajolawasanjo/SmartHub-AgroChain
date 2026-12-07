import Link from "next/link";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import type {Prisma} from "@/generated/prisma/client";
import {WorkspaceTable,WorkspaceEmpty,StatusPill} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const fmt=(minor:bigint)=>"₦"+(minor/BigInt(100)).toLocaleString("en-NG")+"."+(minor%BigInt(100)).toString().padStart(2,"0");
export default async function BuyerPayments({searchParams}:{searchParams:Promise<{page?:string;q?:string;status?:string}>}){
 const {account,db}=await requireBuyerPage();
 const membership=await buyerMembership(db,account.id);
 const query=await searchParams,page=Math.min(500,Math.max(1,Number.parseInt(query.page??"1",10)||1));
 const q=typeof query.q==="string"?query.q.trim().slice(0,80):"";const statuses=["UNPAID","PAID","REVIEW_REQUIRED","CANCELLED"] as const;const status=statuses.find(s=>s===query.status);
 const where:Prisma.PaymentObligationWhereInput={organizationId:membership?.organizationId??"00000000-0000-4000-8000-000000000000",...(status?{status}:{}),...(q?{OR:[{order:{reference:{contains:q,mode:"insensitive"}}},{attempts:{some:{reference:{contains:q,mode:"insensitive"}}}}]}:{})};
 const [rows,total]=membership?await Promise.all([
  db.paymentObligation.findMany({where,orderBy:{createdAt:"desc"},skip:(page-1)*20,take:20,
   include:{order:{select:{reference:true,status:true}},attempts:{orderBy:{createdAt:"desc"},take:1,select:{status:true,reference:true}}}}),
  db.paymentObligation.count({where})
 ]):[[],0];
 return <DashboardFrame role="BUYER" name={account.fullName} title="Payments">
 <div className="sh-overview-panel-head sh-request-toolbar"><form className="sh-buyer-toolbar" action="/dashboard/payments" method="get"><input name="q" aria-label="Search payment records" placeholder="Order or payment reference..." defaultValue={q} maxLength={80}/><select name="status" aria-label="Payment status" defaultValue={status??""}><option value="">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ").toLowerCase()}</option>)}</select><button className="action action-outline" type="submit">Apply</button></form><Link className="action action-outline" href="/dashboard/orders">View orders</Link></div>
 <p className="buyer-muted">This is a record of order payment obligations, not a stored-value wallet.</p>
 {rows.length?<section className="sh-overview-panel"><WorkspaceTable caption="Payment records" columns={["Order","Amount","Payment reference","Status","Date","Action"]}>{rows.map(r=><tr key={r.id}><td>{r.order.reference}</td><td>{fmt(r.amountMinor)}</td><td>{r.attempts[0]?.reference??"Not started"}</td><td><StatusPill status={r.status}/></td><td>{r.createdAt.toLocaleDateString("en-NG")}</td><td><Link className="sh-overview-link" href={"/dashboard/payments/"+r.id}>Details →</Link></td></tr>)}</WorkspaceTable></section>:<WorkspaceEmpty title={q||status?"No matching payments":"No payment records yet"} description={q||status?"Try another reference or status.":"Payments for authorized orders appear here."} href={q||status?"/dashboard/payments":"/dashboard/orders"} action={q||status?"Clear filters":"View orders"}/>}
 {total>20&&<nav className="request-pagination" aria-label="Payment pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={"/dashboard/payments?"+new URLSearchParams({q,status:status??"",page:String(page-1)})}>Previous</Link>}{page*20<total&&<Link href={"/dashboard/payments?"+new URLSearchParams({q,status:status??"",page:String(page+1)})}>Next</Link>}</nav>}
 </DashboardFrame>;
}
