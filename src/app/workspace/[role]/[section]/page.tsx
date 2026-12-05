import {notFound,redirect} from "next/navigation";
import {getAccountContext,accountDestination} from "@/server/auth/context";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceHub,findWorkspaceHub} from "@/components/dashboard/workspace-hub";
import type {WorkspaceRole} from "@/components/dashboard/navigation";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{role:string;section:string}>}){
 const ctx=await getAccountContext();if(!ctx)redirect("/login");
 const next=accountDestination(ctx);if(["/verify-email","/verify-phone","/account/status"].includes(next))redirect(next);
 const role=ctx.account.role as WorkspaceRole;const p=await params;
 if(p.role!==role.toLowerCase().replaceAll("_","-"))notFound();
 const path="/workspace/"+p.role+"/"+encodeURIComponent(p.section);const group=findWorkspaceHub(role,path);if(!group)notFound();
 return <DashboardFrame role={role} name={ctx.account.fullName} title={group.label}><WorkspaceHub role={role} path={path}/></DashboardFrame>;
}
