import Link from "next/link";
import {SupportCenter,supportCategories,supportStatuses} from "@/components/dashboard/support-center";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {getAccountContext} from "@/server/auth/context";
import {redirect} from "next/navigation";
import {supportCaseList} from "@/server/communications/support";
import {canReadPrivilegedSupportCases} from "@/server/communications/staff-mfa";
import {SupportOpenForm} from "@/features/communications/communication-actions";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function SupportHome({searchParams}:{searchParams:Promise<{q?:string;status?:string;new?:string;category?:string;subject?:string}>}){
 const ctx=await getAccountContext();
 if(!ctx||ctx.account.status!=="ACTIVE"||!ctx.user.email_confirmed_at)
  redirect("/login?next=%2Fsupport");
 const {account}=ctx;
 const params=await searchParams;const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";const statuses=supportStatuses;const status=statuses.find(s=>s===params.status);const category=supportCategories.find(c=>c===params.category);
 const cases=await supportCaseList(account,{q,status,category});
 const staff=await canReadPrivilegedSupportCases(ctx);
 const staffRole=["OPERATIONS","SUPER_ADMIN"].includes(account.role);
 const mfaPath=account.role==="OPERATIONS"?"/account/security/operations-mfa":"/account/security/mfa";
 return <DashboardFrame role={account.role} name={account.fullName} title="Help & Support">
 {staffRole&&!staff&&<p className="agro-alert">Only your own support cases are available until an authenticator challenge is completed. <Link href={mfaPath}>Open authenticator security</Link></p>}
 {params.new==="1"?<><Link href="/support">← All support cases</Link><SupportOpenForm initialCategory={typeof params.category==="string"?params.category:""} initialSubject={typeof params.subject==="string"?params.subject.slice(0,160):""}/></>:<SupportCenter staff={staff} rows={cases.map(c=>({id:c.id,reference:c.reference,subject:c.subject,category:c.category,status:c.status,updated:c.updatedAt.toLocaleDateString("en-NG",{timeZone:"Africa/Lagos"}),owner:staff?c.openedBy.fullName:undefined}))} filtered={!!(q||status||category)} newHref="/support?new=1" detailHref={id=>"/support/cases/"+id} toolbar={<form className="sh-inbox-filters sh-support-filters" action="/support" method="get"><label>Search<input name="q" placeholder="Subject or reference" defaultValue={q} maxLength={80}/></label><label>Status<select name="status" defaultValue={status??""}><option value="">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ").toLowerCase()}</option>)}</select></label><label>Category<select name="category" defaultValue={category??""}><option value="">All categories</option>{supportCategories.map(c=><option key={c} value={c}>{c.replaceAll("_"," ").toLowerCase()}</option>)}</select></label><button className="action action-outline" type="submit">Apply</button><Link href="/support">Clear</Link></form>}/>}
 <p className="agro-hint">Showing up to 80 matching support cases.</p>
 </DashboardFrame>;
}
