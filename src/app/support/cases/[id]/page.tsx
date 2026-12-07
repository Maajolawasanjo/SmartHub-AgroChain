import Link from "next/link";
import {notFound} from "next/navigation";
import {SupportConversation} from "@/components/dashboard/support-center";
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

 {staffRole&&!staff&&<p className="agro-alert">Other customers' cases and private notes require an authenticator challenge. You can still read and respond to your own case. <Link href={mfaPath}>Open authenticator security</Link></p>}
 <SupportConversation record={{id:record.id,reference:record.reference,subject:record.subject,category:record.category,status:record.status,updated:record.updatedAt.toLocaleString("en-NG",{timeZone:"Africa/Lagos"}),owner:record.openedBy.fullName}} messages={[...record.messages].reverse().map(m=>({id:m.id,author:m.author.fullName,body:m.body,created:m.createdAt.toLocaleString("en-NG",{timeZone:"Africa/Lagos"}),own:m.authorId===account.id,internal:m.internal}))} assigned={record.assignedTo?.fullName} backHref="/support" reply={canRespond&&record.status!=="CLOSED"?<SupportMessageForm caseId={record.id} canInternal={staff}/>:undefined} workflow={<SupportStateActions caseId={record.id} actorId={account.id} staff={staff} owner={owner} assigned={record.assignedToId} status={record.status}/>}/>
 <p className="agro-hint">Showing up to 120 recent messages. Closed cases cannot receive replies.</p>
 {!canRespond&&staff&&<p className="agro-hint">Claim this case before responding. Its current assignee owns the active investigation.</p>}
 </DashboardFrame>;
}
