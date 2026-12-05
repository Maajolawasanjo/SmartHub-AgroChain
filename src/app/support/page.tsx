import Link from "next/link";
import {WorkspaceTable,StatusPill,WorkspaceEmpty} from "@/components/dashboard/dashboard-ui";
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
 const params=await searchParams;const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";const statuses=["OPEN","IN_PROGRESS","AWAITING_CUSTOMER","RESOLVED","CLOSED"] as const;const status=statuses.find(s=>s===params.status);
 const cases=await supportCaseList(account,{q,status});
 const staff=await canReadPrivilegedSupportCases(ctx);
 const staffRole=["OPERATIONS","SUPER_ADMIN"].includes(account.role);
 const mfaPath=account.role==="OPERATIONS"?"/account/security/operations-mfa":"/account/security/mfa";
 return <DashboardFrame role={account.role} name={account.fullName} title="Help & Support">
 <div className="sh-overview-panel-head sh-request-toolbar"><form className="sh-buyer-toolbar" action="/support" method="get"><input name="q" aria-label="Search cases" placeholder="Search subject or reference..." defaultValue={q} maxLength={80}/><select name="status" aria-label="Case status" defaultValue={status??""}><option value="">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ").toLowerCase()}</option>)}</select><button className="action action-outline" type="submit">Apply</button></form><Link href="/support?new=1" className="action action-primary">+ New support case</Link></div>
 {staffRole&&!staff&&<p className="agro-alert">Only your own support cases are available until an authenticator challenge is completed. <Link href={mfaPath}>Open authenticator security</Link></p>}
 {params.new==="1"?<><Link href="/support">← All support cases</Link><SupportOpenForm initialCategory={typeof params.category==="string"?params.category:""} initialSubject={typeof params.subject==="string"?params.subject.slice(0,160):""}/></>:<section className="sh-overview-panel">{cases.length?<WorkspaceTable caption="Support cases" columns={["Reference","Subject","Category","Status","Updated","Action"]}>{cases.map(c=><tr key={c.id}><td>{c.reference}</td><td>{c.subject}{staff&&<small className="sh-case-owner">{c.openedBy.fullName}</small>}</td><td>{c.category.replaceAll("_"," ").toLowerCase()}</td><td><StatusPill status={c.status}/></td><td>{c.updatedAt.toLocaleDateString("en-NG")}</td><td><Link className="sh-overview-link" href={"/support/cases/"+c.id}>Open →</Link></td></tr>)}</WorkspaceTable>:<WorkspaceEmpty title="No support cases" description={q||status?"No cases match these filters.":"Start a case when you need help."} href={q||status?"/support":"/support?new=1"} action={q||status?"Clear filters":"New support case"}/>}</section>}
 </DashboardFrame>;
}
