"use client";
import Link from "next/link";
import {useEffect,useState,type MouseEvent} from "react";
import {BrandIcon} from "@/components/ui/brand-icon";
import {SignupWizard} from "./signup-wizard";
import {StaffRegistration} from "./staff-registration";
import {Field} from "./auth-ui";
import {Onboarding} from "./onboarding";
import {NIGERIA_STATES,validEmail,validPassword} from "../auth-rules";
import {BuyerOverview} from "@/components/dashboard/buyer-overview";
import {BuyerPreviewPage,type BuyerPreviewRequest} from "@/components/dashboard/buyer-preview-page";
import {WorkspaceHub,findWorkspaceHub} from "@/components/dashboard/workspace-hub";
import {DashboardChrome} from "@/components/dashboard/dashboard-chrome";
import {workspaceMeta,workspaceNavigation,accountNavigation,type WorkspaceRole} from "@/components/dashboard/navigation";

const roles:WorkspaceRole[]=["BUYER","FARMER","FIELD_AGENT","OPERATIONS","SUPER_ADMIN"];
const names:Record<WorkspaceRole,string>={BUYER:"Buyer",FARMER:"Farmer",FIELD_AGENT:"Field Agent",OPERATIONS:"Operations / Admin",SUPER_ADMIN:"Super Admin"};
type Stage="signup"|"login"|"email"|"phone"|"onboarding"|"staff"|"invite"|"staff-setup"|"dashboard"|"forgot"|"sent"|"reset";
type Profile={fullName:string;email:string;phone:string;farmName:string;state:string};
const empty:Profile={fullName:"",email:"",phone:"",farmName:"",state:""};
const stages:Record<string,Stage>={"/signup":"signup","/login":"login","/verify-email":"email","/verify-phone":"phone","/forgot-password":"forgot","/reset-password":"reset","/invite/accept":"staff","/invite/profile":"staff"};
export function PreviewJourney({initialRoute="/signup",initialRole="BUYER",initialStage,initialView=""}:{initialRoute?:string;initialRole?:WorkspaceRole;initialStage?:Stage;initialView?:string}){
 const [buyerRequests,setBuyerRequests]=useState<BuyerPreviewRequest[]>([]);
 useEffect(()=>{try{const raw=sessionStorage.getItem("sh-buyer-preview-requests");if(raw)setBuyerRequests(JSON.parse(raw));}catch{}},[]);
 function saveBuyerRequest(r:BuyerPreviewRequest){setBuyerRequests(prev=>{const next=[r,...prev];try{sessionStorage.setItem("sh-buyer-preview-requests",JSON.stringify(next));}catch{}return next;});}
 const [stage,setStage]=useState<Stage>(initialStage??stages[initialRoute]??"signup"),[role,setRole]=useState<WorkspaceRole>(initialRole),[profile,setProfile]=useState<Profile>(empty),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[code,setCode]=useState(""),[region,setRegion]=useState(""),[inviteRole,setInviteRole]=useState<"FIELD_AGENT"|"OPERATIONS">("FIELD_AGENT"),[view,setView]=useState(initialView),[error,setError]=useState("");
 useEffect(()=>{const q=new URLSearchParams(window.location.search);const r=q.get("role")?.toUpperCase();if(r&&roles.includes(r as WorkspaceRole))setRole(r as WorkspaceRole);},[]);
 // Preview routes contain only in-memory sample data. Change views locally instead of
 // requesting the same dynamic server page for every dashboard click.
 useEffect(()=>{
  if(stage!=="dashboard")return;
  const sync=()=>{const q=new URLSearchParams(window.location.search);if(q.get("stage")==="login"){setStage("login");return;}const r=q.get("role");if(r&&roles.includes(r as WorkspaceRole))setRole(r as WorkspaceRole);setView(q.get("view")||"");};
  window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);
 },[stage]);
 function navigatePreview(event:MouseEvent<HTMLDivElement>){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  const a=(event.target as HTMLElement).closest("a[href]") as HTMLAnchorElement|null;
  if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
  const target=new URL(a.href,window.location.href);
  if(target.origin!==window.location.origin||target.pathname!=="/auth-preview/journey"||target.searchParams.get("stage")==="login")return;
  const nextRole=target.searchParams.get("role") as WorkspaceRole|null;
  if(nextRole&&nextRole!==role)return;
  event.preventDefault();
  const nextView=target.searchParams.get("view")||"";
  window.history.pushState(null,"",target.pathname+target.search);
  setView(nextView);window.scrollTo({top:0,behavior:"instant"});
 }
 function go(next:Stage){setError("");setPassword("");setConfirm("");setCode("");setView("");setStage(next);window.scrollTo(0,0);}
 const initial:Record<string,string>=role==="BUYER"?{businessName:"",businessType:"",registrationNumber:"",contactName:profile.fullName||"Buyer",contactEmail:profile.email||"buyer@example.test",contactPhone:profile.phone||"08012345678",state:"",city:"",addressLine:"",preferredContactMethod:"EMAIL",expectedUpdatedAt:""}:{name:profile.farmName||"Sample Farm",state:profile.state||"",lga:"",community:"",locationNote:""};
 if(stage==="onboarding")return <Onboarding role={role==="FARMER"?"farmer":"buyer"} initial={initial} previewComplete={()=>go("dashboard")}/>;
 if(stage==="dashboard"){
  const links=[...workspaceNavigation[role],accountNavigation].flatMap(s=>s.items),item=links.find(x=>x.href===view),title=item?.label||"Dashboard";
  const hub=findWorkspaceHub(role,view);
  if(hub)return <div onClickCapture={navigatePreview}><DashboardChrome previewView={view} role={role} displayName={profile.fullName||names[role]} title={hub.label} preview><WorkspaceHub role={role} path={view} preview/></DashboardChrome></div>;
  if(role==="BUYER"&&(!view||view==="/dashboard"||view.startsWith("/dashboard/products")||view.startsWith("/dashboard/requests")||["/dashboard/quotes","/dashboard/orders","/dashboard/shipments","/dashboard/payments"].includes(view))){const home=!view||view==="/dashboard";return <div onClickCapture={navigatePreview}><DashboardChrome previewView={view} role={role} displayName={profile.fullName||"Sample Buyer"} title={home?"Dashboard":view.startsWith("/dashboard/requests/new")?"New request":view.startsWith("/dashboard/requests/")?"Request details":view.startsWith("/dashboard/products/")?"Product details":title} preview>{home?<BuyerOverview name={profile.fullName||"Buyer"} counts={[buyerRequests.filter(r=>r.status!=="DRAFT").length,0,0,0]} recent={buyerRequests.slice(0,4)} attention={[]} ready preview onSetup={()=>go("onboarding")}/>:<BuyerPreviewPage key={view} view={view} requests={buyerRequests} onRequest={saveBuyerRequest}/>}</DashboardChrome></div>;}
  const metrics:Record<WorkspaceRole,string[]>={BUYER:["Active requests","Quotes","Orders","Payments due"],FARMER:["Farms","Crop records","Supply declarations","Opportunities"],FIELD_AGENT:["Assigned farmers","Field visits","Reports"],OPERATIONS:["Verification cases","Supply reviews","Buyer requests"],SUPER_ADMIN:["Staff members","Pending invitations","Active accounts"]};
  return <div onClickCapture={navigatePreview}><DashboardChrome previewView={view} role={role} displayName={profile.fullName||names[role]} title={title} preview>{role==="SUPER_ADMIN"&&view==="/admin/staff/invite"?<section className="sh-preview-panel"><h2>Invite staff</h2><form className="auth-form" onSubmit={e=>{e.preventDefault();setRole(inviteRole);go("staff");}}><Field id="preview-invite-email" label="Staff email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="preview-invite-role">Assigned role</label><select id="preview-invite-role" className="auth-input" value={inviteRole} onChange={e=>setInviteRole(e.target.value==="OPERATIONS"?"OPERATIONS":"FIELD_AGENT")}><option value="FIELD_AGENT">Field Agent</option><option value="OPERATIONS">Operations / Admin</option></select><button className="auth-submit" disabled={!validEmail(email)}>Simulate invitation</button></form></section>:!view||view===workspaceMeta[role].home?<><div className="sh-preview-metrics">{metrics[role].map(label=><section className="sh-preview-panel" key={label}><p>{label}</p><h2>0</h2></section>)}</div><section className="sh-preview-panel"><h2>Welcome, {profile.fullName||names[role]}</h2><p>Your workspace is ready to explore.</p>{role==="SUPER_ADMIN"&&<button className="action action-primary" onClick={()=>setView("/admin/staff/invite")}>Invite staff</button>}{(role==="BUYER"||role==="FARMER")&&<button className="action action-outline" onClick={()=>go("onboarding")}>Review onboarding</button>}</section></>:<section className="sh-preview-panel"><h2>{title}</h2><p>No records to display.</p><Link href={"/auth-preview/journey?role="+role}>Back to overview</Link></section>}</DashboardChrome></div>;
 }
 const title:Record<Exclude<Stage,"dashboard"|"onboarding">,string>={signup:"Sign up",login:"Sign in",email:"Verify your email",phone:"Verify your phone",staff:"Staff sign up",invite:"Invite staff","staff-setup":"Complete your profile",forgot:"Forgot your password?",sent:"Check your email",reset:"Reset password"};
 return <div className="auth-layout auth-editorial auth-simple"><main className="auth-main"><section className="auth-content"><div className="auth-card"><div className="auth-card-brand"><Link href="/" className="auth-card-back" aria-label="Back to home">←</Link><Link href="/" className="auth-editorial-brand" aria-label="SmartHub AgroChain home"><BrandIcon/></Link></div><div className="auth-heading"><h1>{title[stage]}</h1></div>
 {stage==="signup"?<SignupWizard onSubmit={(_,d)=>{setRole(d.role==="farmer"?"FARMER":"BUYER");setProfile({fullName:d.fullName,email:d.email,phone:d.phone,farmName:d.farmName,state:d.state});go("email");}}/>:
 stage==="login"?<form className="auth-form" onSubmit={e=>{e.preventDefault();setProfile({...empty,email,fullName:names[role]});go("dashboard");}}><Field id="preview-login-email" label="Email address" type="email" value={email} required onChange={e=>setEmail(e.target.value)}/><Field id="preview-login-password" label="Password" type="password" autoComplete="current-password" value={password} required onChange={e=>setPassword(e.target.value)}/><div className="auth-field"><label htmlFor="preview-role">Demo role</label><select id="preview-role" className="auth-input" value={role} onChange={e=>setRole(e.target.value as WorkspaceRole)}>{roles.map(r=><option key={r} value={r}>{names[r]}</option>)}</select></div><button className="auth-submit" disabled={!validEmail(email)||!password}>Sign in</button><p className="auth-support"><button className="sh-preview-link" type="button" onClick={()=>go("forgot")}>Forgot password?</button> · <button className="sh-preview-link" type="button" onClick={()=>go("signup")}>Sign up</button></p></form>:
 stage==="email"?<div className="auth-form"><p className="auth-hint">Confirm the email address for this sample account. No email was sent.</p><button className="auth-submit" onClick={()=>go(role==="FARMER"?"phone":"onboarding")}>Simulate email confirmation</button><button className="sh-preview-link" onClick={()=>go("signup")}>Back to sign up</button></div>:
 stage==="phone"?<form className="auth-form" onSubmit={e=>{e.preventDefault();if(code==="123456")go("onboarding");else setError("Use the preview code 123456.");}}><p className="auth-hint">Preview code: 123456. No SMS was sent.</p><Field id="preview-code" label="Six-digit code" autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))} error={error}/><button className="auth-submit" disabled={code.length!==6}>Verify phone</button></form>:
 stage==="staff"?<><div className="auth-field"><label htmlFor="preview-staff-role">Sample invited role</label><select id="preview-staff-role" className="auth-input" value={role==="OPERATIONS"?"OPERATIONS":"FIELD_AGENT"} onChange={e=>setRole(e.target.value as WorkspaceRole)}><option value="FIELD_AGENT">Field Agent</option><option value="OPERATIONS">Operations / Admin</option></select></div><StaffRegistration onSubmit={(_,d)=>{setRole(role==="OPERATIONS"?"OPERATIONS":"FIELD_AGENT");setProfile({...empty,fullName:d.fullName,phone:d.phone,email:email||"staff@example.test"});go("staff-setup");}}/></>:
 stage==="staff-setup"?<form className="auth-form" onSubmit={e=>{e.preventDefault();go("dashboard");}}><Field id="preview-staff-name" label="Full name" value={profile.fullName} required onChange={e=>setProfile(p=>({...p,fullName:e.target.value}))}/><label htmlFor="preview-region">Operational state / FCT</label><select id="preview-region" className="auth-input" value={region} onChange={e=>setRegion(e.target.value)} required><option value="">Select state</option>{NIGERIA_STATES.map(s=><option key={s}>{s}</option>)}</select><button className="auth-submit" disabled={!region||!profile.fullName.trim()}>Continue to dashboard</button></form>:
 stage==="forgot"?<form className="auth-form" onSubmit={e=>{e.preventDefault();go("sent");}}><Field id="preview-forgot" label="Email address" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><button className="auth-submit" disabled={!validEmail(email)}>Send reset link</button></form>:
 stage==="sent"?<div className="auth-form"><p className="auth-hint">No real email was sent.</p><button className="auth-submit" onClick={()=>go("reset")}>Open sample reset link</button></div>:
 stage==="reset"?<form className="auth-form" onSubmit={e=>{e.preventDefault();go("login");}}><Field id="preview-reset" label="New password" type="password" autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)}/><Field id="preview-confirm" label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} error={confirm&&confirm!==password?"Passwords do not match.":undefined}/><button className="auth-submit" disabled={!validPassword(password)||password!==confirm}>Reset password</button></form>:<button className="auth-submit" onClick={()=>go("staff")}>Open sample invitation</button>}
 </div><p className="auth-footer">Demo mode · no real accounts or messages created</p></section></main></div>;
}
