import { redirect } from "next/navigation";
import {uiPreviewAvailable} from "@/server/auth/ui-preview";
import { authConfigReady } from "@/server/auth/env";
import { getAccountContext, accountDestination, mayAccess } from "@/server/auth/context";
import { AuthExperience } from "./auth-experience";
import { LiveAuth } from "./live-auth";
import { PreviewJourney } from "./preview-journey";
import {AccountSecurityOverview} from "@/components/dashboard/farmer-settings";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import { DeletionStatus } from "./deletion-status";

const live=new Set(["/signup","/login","/forgot-password","/verify-email","/verify-phone","/reset-password","/logout",
 "/account/profile","/account/security/password","/account/security/email","/account/security/phone",
 "/account/delete","/account/delete/confirm","/account/delete/cancel","/account/sessions","/admin/staff/invite","/admin/staff/new","/invite/accept","/invite/profile",
 "/operations/account","/field-agent/account","/admin/account"]);
const privatePath=(route:string)=>(route.startsWith("/account/") && route!=="/account/help")||route.startsWith("/admin/")||route.startsWith("/operations/")||route.startsWith("/field-agent/");
export async function AuthPage({route}:{route:string}){
 const enabled=authConfigReady();
 if(!enabled&&uiPreviewAvailable()&&["/signup","/login","/verify-email","/verify-phone","/forgot-password","/reset-password","/invite/accept","/invite/profile"].includes(route))return <PreviewJourney initialRoute={route}/>;
 let authenticated=false;
 if(enabled && privatePath(route)){
  const ctx=await getAccountContext();
  if(!ctx)redirect("/login");
  if(ctx.account.status!=="ACTIVE"&&route!=="/account/status")redirect("/account/status");
  if(!ctx.user.email_confirmed_at&&route!=="/account/status")redirect("/verify-email");
  if(!mayAccess(ctx,route))redirect("/forbidden");
  authenticated=true;
  if(route==="/account/security")return <DashboardFrame role={ctx.account.role} name={ctx.account.fullName} title="Account security"><AccountSecurityOverview role={ctx.account.role} email={ctx.account.email} phone={ctx.account.phone}/></DashboardFrame>;
  if(live.has(route)&&!route.startsWith("/account/delete"))return <DashboardFrame role={ctx.account.role} name={ctx.account.fullName} title={route.startsWith("/admin/staff")?"Invite staff":"Settings"}><LiveAuth route={route} embedded/></DashboardFrame>;
 }
 if(enabled && route.startsWith("/account/delete/") && route!=="/account/delete/confirm" && route!=="/account/delete/cancel")return <DeletionStatus route={route}/>;
 if(enabled && live.has(route))return <LiveAuth route={route}/>;
 return <AuthExperience route={route} authenticated={authenticated} previewEnabled={!enabled && process.env.NODE_ENV!=="production"}/>;
}
