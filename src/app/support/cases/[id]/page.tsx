import Link from "next/link";
import {notFound} from "next/navigation";
import {StatusPill} from "@/components/dashboard/dashboard-ui";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {requireWorkspaceAccount} from "@/server/communications/inbox";
import {supportCaseDetail} from "@/server/communications/support";
import {canReadPrivilegedSupportCases} from "@/server/communications/staff-mfa";
import {SupportMessageForm,SupportStateActions} from "@/features/communications/communication-actions";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function SupportDetail({params}:{params:Promise<{id:string}>}){
 const ctx=await requireWorkspaceAccount(),{account}=ctx,{id}=await params;
 const record=await supportCaseDetail(id,account).catch(()=>null);
 if(!record)notFound();
 const staff=await canReadPrivilegedSupportCases(ctx);
 const staffRole=["OPERATIONS","SUPER_ADMIN"].includes(account.role);
 const mfaPath=account.role==="OPERATIONS"?"/account/security/operations-mfa":"/account/security/mfa";
 const owner=record.openedById===account.id;
 const canRespond=owner||staff&&(account.role==="SUPER_ADMIN"||record.assignedToId===account.id);
 return <DashboardFrame role={account.role} name={account.fullName} title={record.subject}>
 <div className="agro-toolbar"><Link href="/support">← All support cases</Link><Link href="/inbox">Inbox</Link></div>
 {staffRole&&!staff&&<p className="agro-alert">Other customers' cases and private notes require an authenticator challenge. You can still read and respond to your own case. <Link href={mfaPath}>Open authenticator security</Link></p>}
 <section className="agro-panel"><div className="buyer-heading-row"><h2>{record.reference}</h2><StatusPill status={record.status}/></div><p>{record.category.replaceAll("_"," ")}</p>
 <p>Opened by: {record.openedBy.fullName} · Assigned: {record.assignedTo?.fullName??"Not assigned"}</p>
 <p>Updated: {record.updatedAt.toLocaleString("en-NG")}</p>
 </section>
 <section className="agro-panel sh-conversation"><h2>Conversation · {record.messages.length} messages</h2>
 {[...record.messages].reverse().map(m=><article className={"sh-message"+(m.authorId===account.id?" is-own":"")+(m.internal?" is-internal":"")} key={m.id}><div>
 <strong>{m.author.fullName}{m.internal?" · Internal staff note":""}</strong>
 <p>{m.body}</p><p>{m.createdAt.toLocaleString("en-NG")}</p></div></article>)}</section>
 <SupportStateActions caseId={record.id} actorId={account.id} staff={staff} owner={owner}
  assigned={record.assignedToId} status={record.status}/>
 {canRespond&&record.status!=="CLOSED"&&<SupportMessageForm caseId={record.id} canInternal={staff}/>}
 {!canRespond&&staff&&<p className="agro-hint">Claim this case before responding. Its current assignee owns the active investigation.</p>}
 </DashboardFrame>;
}
