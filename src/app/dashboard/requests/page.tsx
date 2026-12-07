import Link from "next/link";
import type {Prisma,BuyerRequestStatus} from "@/generated/prisma/client";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {draftForForm} from "@/server/requests/presentation";
import {WorkspaceTable,WorkspaceEmpty,StatusPill} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const statuses=["DRAFT","SUBMITTED","UNDER_REVIEW","MORE_INFO_REQUIRED","SOURCING_IN_PROGRESS","CLOSED","CANCELLED"] as const;
export default async function BuyerRequests({searchParams}:{searchParams:Promise<{status?:string;page?:string;q?:string}>}){
 const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);const params=await searchParams;
 const status=statuses.find(s=>s===params.status) as BuyerRequestStatus|undefined;
 const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";
 const page=Math.min(500,Math.max(1,Number.parseInt(params.page??"1",10)||1));
 const where:Prisma.BuyerRequestWhereInput={organizationId:member?.organizationId??"00000000-0000-4000-8000-000000000000",...(status?{status}:{}),...(q?{OR:[{reference:{contains:q,mode:"insensitive"}},{lines:{some:{commodityName:{contains:q,mode:"insensitive"}}}}]}:{})};
 const [rows,total]=member?await Promise.all([db.buyerRequest.findMany({where,orderBy:{updatedAt:"desc"},skip:(page-1)*20,take:20,
  include:{lines:{orderBy:{position:"asc"}}}}),db.buyerRequest.count({where})]):[[],0];
 const draftIds=[...new Set(rows.filter(r=>r.status==="DRAFT").flatMap(r=>draftForForm(r).lines.map(x=>x.commodityId)).filter(Boolean))];
 const draftNames=draftIds.length?await db.commodity.findMany({where:{id:{in:draftIds},publicPublished:true},select:{id:true,name:true}}):[];const names=new Map(draftNames.map(x=>[x.id,x.name]));
 const href=(s?:string,p=1)=>`/dashboard/requests?${new URLSearchParams({...s?{status:s}:{},...(q?{q}:{}),page:String(p)})}`;
 return <DashboardFrame role="BUYER" name={account.fullName} title="Requests">
 <div className="sh-overview-panel-head sh-request-toolbar"><form className="sh-buyer-toolbar" method="get" action="/dashboard/requests"><input name="q" aria-label="Search requests" placeholder="Search reference or submitted commodity..." defaultValue={q} maxLength={80}/><select name="status" aria-label="Status" defaultValue={status??""}><option value="">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select><button type="submit" className="action action-outline">Apply</button></form><Link href="/dashboard/requests/new" className="action action-primary">+ New request</Link></div>
 <p className="buyer-muted">Submitting a sourcing request starts an assessment. It does not create a quotation, order, stock reservation or payment obligation.</p>
 {rows.length?<section className="sh-overview-panel"><WorkspaceTable caption="Sourcing requests" columns={["Reference","Commodities","Status","Updated","Actions"]}>{rows.map(r=>{const items=r.status==="DRAFT"?draftForForm(r).lines:r.lines.map(x=>({commodityName:x.commodityName,commodityId:x.commodityId??"",quantity:x.quantity.toString(),unit:x.unit}));return <tr key={r.id}><td><Link className="sh-overview-link" href={"/dashboard/requests/"+r.id}>{r.reference}</Link></td><td>{items.map(x=>[x.commodityName||names.get(x.commodityId)||"Unspecified",x.quantity,x.unit].filter(Boolean).join(" ")).join("; ")}</td><td><StatusPill status={r.status}/></td><td>{r.updatedAt.toLocaleDateString("en-NG")}</td><td><div className="sh-request-actions"><Link href={"/dashboard/requests/"+r.id}>View</Link>{member&&["OWNER","EDITOR"].includes(member.role)&&["DRAFT","MORE_INFO_REQUIRED"].includes(r.status)&&<Link href={"/dashboard/requests/"+r.id+"/information"}>{r.status==="DRAFT"?"Edit":"Respond"}</Link>}</div></td></tr>;})}</WorkspaceTable></section>:<WorkspaceEmpty title={q||status?"No matching requests":"No sourcing requests yet"} description={q||status?"Try another search or status.":"Create your first sourcing request."} href={q||status?"/dashboard/requests":"/dashboard/requests/new"} action={q||status?"Clear filters":"New request"}/>}
 {total>20&&<nav className="request-pagination" aria-label="Request pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={href(status,page-1)}>Previous</Link>}{page*20<total&&<Link href={href(status,page+1)}>Next</Link>}</nav>}
 </DashboardFrame>;
}
