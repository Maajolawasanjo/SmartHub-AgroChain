import Link from "next/link";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceTable,WorkspaceEmpty,StatusPill} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
import type {Prisma} from "@/generated/prisma/client";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const statuses=["ISSUED","ACCEPTED","DECLINED","EXPIRED"] as const;
export default async function BuyerQuotations({searchParams}:{searchParams:Promise<{q?:string;status?:string;page?:string}>}){
 const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);const params=await searchParams;
 const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";
 const status=statuses.find(s=>s===params.status);const page=Math.min(500,Math.max(1,parseInt(params.page??"1",10)||1));
 const where:Prisma.QuotationWhereInput={request:{organizationId:member?.organizationId??"00000000-0000-4000-8000-000000000000",...(q?{reference:{contains:q,mode:"insensitive"}}:{})},status:status??{in:[...statuses]}};
 const [quotes,total]=member?await Promise.all([db.quotation.findMany({where,orderBy:{updatedAt:"desc"},skip:(page-1)*20,take:20,include:{request:{select:{reference:true}},revisions:{where:{issuedAt:{not:null}},orderBy:{number:"desc"},take:1}}}),db.quotation.count({where})]):[[],0];
 const href=(p:number)=>"/dashboard/quotes?"+new URLSearchParams({q,status:status??"",page:String(p)});
 return <DashboardFrame role="BUYER" name={account.fullName} title="Requests"><div className="sh-overview-panel-head sh-request-toolbar"><form className="sh-buyer-toolbar" method="get" action="/dashboard/quotes"><input name="q" aria-label="Search quotation reference" placeholder="Search request reference..." defaultValue={q} maxLength={80}/><select name="status" aria-label="Recorded status" defaultValue={status??""}><option value="">All recorded statuses</option>{statuses.map(s=><option key={s} value={s}>{s.toLowerCase()}</option>)}</select><button className="action action-outline" type="submit">Apply</button></form></div>
 {quotes.length?<section className="sh-overview-panel"><WorkspaceTable caption="Official quotations" columns={["Request","Revision","Quoted total","Valid until","Status","Action"]}>{quotes.map(x=>{const rev=x.revisions[0];return <tr key={x.id}><td><Link className="sh-overview-link" href={"/dashboard/quotes/"+x.id}>{x.request.reference}</Link></td><td>{x.currentRevision}</td><td>{rev?"₦"+rev.totalNgn.toString():"—"}</td><td>{rev?.validUntil.toLocaleDateString("en-NG")??"—"}</td><td><StatusPill status={x.status==="ISSUED"&&rev&&rev.validUntil.getTime()<=Date.now()?"EXPIRED":x.status}/></td><td><Link className="sh-overview-link" href={"/dashboard/quotes/"+x.id}>Review →</Link></td></tr>})}</WorkspaceTable></section>:<WorkspaceEmpty title={q||status?"No matching quotations":"No quotations yet"} description={q||status?"Try a different reference or status.":"Approved quotations from SmartHub Agrochain will appear here."} href={q||status?"/dashboard/quotes":"/dashboard/requests"} action={q||status?"Clear filters":"View requests"}/>}
 {total>20&&<nav className="request-pagination" aria-label="Quotation pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={href(page-1)}>Previous</Link>}{page*20<total&&<Link href={href(page+1)}>Next</Link>}</nav>}
 </DashboardFrame>;
}
