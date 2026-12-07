"use client";
import {BrandIcon} from "@/components/ui/brand-icon";
import Link from "next/link";
import { useEffect,useState,type FormEvent } from "react";
import {StaffRegistration} from "./staff-registration";
import { SignupWizard } from "./signup-wizard";
import { safeInternalPath,validEmail,validPassword } from "../auth-rules";
import { ActionNotice,Field } from "./auth-ui";

type Result={ok?:boolean;next?:string;message?:string;error?:string;account?:Record<string,string|boolean|null>};
const serviceNames:Record<string,string>={
 "/signup":"Sign up", "/login":"Sign in", "/forgot-password":"Forgot your password?",
 "/verify-email":"Verify your email address", "/verify-phone":"Verify your farmer phone number",
 "/reset-password":"Choose a new password", "/logout":"Secure sign out",
 "/account/profile":"Your personal profile", "/account/security/password":"Change your password",
 "/account/security/email":"Change your email", "/account/security/phone":"Change your phone number",
 "/account/delete":"Request account deletion", "/account/delete/confirm":"Confirm account deletion request",
 "/admin/staff/invite":"Invite a staff member", "/admin/staff/new":"Invite a staff member",
 "/invite/accept":"Staff sign up", "/invite/profile":"Staff sign up",
};
async function post(path:string,data:Record<string,unknown>):Promise<Result>{
 const response=await fetch(path,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),cache:"no-store"});
 const json=await response.json() as Result;
 if(!response.ok)throw new Error(json.error||"An error occurred. Please try again.");
 return json;
}
function useApi(){
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[info,setInfo]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>,path:string,data:Record<string,unknown>){
  e.preventDefault();if(busy)return;
  setBusy(true);setError("");setInfo("");
  try{
   const result=await post(path,data);
   if(result.message)setInfo(result.message);
   const next=safeInternalPath(result.next);if(next)window.location.assign(next);
  }catch(e){setError(e instanceof Error?e.message:"Request failed.");}
  finally{setBusy(false);}
 }
 return {busy,error,info,submit};
}
function Feedback({api}:{api:ReturnType<typeof useApi>}){
 return <>{api.error&&<ActionNotice kind="error">{api.error}</ActionNotice>}{api.info&&<ActionNotice kind="info">{api.info}</ActionNotice>}</>;
}
function Signup(){const api=useApi();return <><SignupWizard busy={api.busy} onSubmit={(e,data)=>api.submit(e,"/api/auth/signup",{...data})}/><Feedback api={api}/></>;}
function Login(){const[email,setEmail]=useState(""),[password,setPassword]=useState("");const api=useApi();
 return <><form className="auth-form" onSubmit={e=>api.submit(e,"/api/auth/login",{email,password})}><Field id="login-email" label="Email address" type="email" autoComplete="email" placeholder="Enter your email" required value={email} onChange={e=>setEmail(e.target.value)}/><Field id="login-password" label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={e=>setPassword(e.target.value)}/><p className="auth-inline-link"><Link href="/forgot-password">Forgot password?</Link></p><button className="auth-submit" type="submit" disabled={api.busy||!validEmail(email)||!password}>{api.busy?"Signing in…":"Sign in"}</button><Feedback api={api}/></form><p className="auth-support">Don't have an account? <Link href="/signup">Sign up</Link></p></>;
}
function EmailRecover({resend=false}:{resend?:boolean}){const[email,setEmail]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,`/api/auth/${resend?"resend-email":"forgot"}`,{email})}><p className="auth-hint">{resend?"Check your inbox and spam folder. Enter your email to request another confirmation message.":"Enter your email to receive a password reset link."}</p><Field id="email-action" label="Email address" type="email" autoComplete="email" placeholder="Enter your email" required value={email} onChange={e=>setEmail(e.target.value)}/><button type="submit" disabled={api.busy||!validEmail(email)} className="auth-submit">{api.busy?"Submitting…":resend?"Resend confirmation email":"Send reset link"}</button><Feedback api={api}/><p className="auth-support"><Link href="/login">Return to sign in</Link></p></form>}
function Password({change=false}:{change?:boolean}){const[password,setPassword]=useState(""),[confirmPassword,setConfirmPassword]=useState(""),[currentPassword,setCurrentPassword]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,change?"/api/account/password":"/api/auth/reset-password",{currentPassword,password,confirmPassword})}>{change&&<Field id="current-password" label="Current password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/>}<Field id="new-password" label="New password" type="password" autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)}/><Field id="new-confirm" label="Confirm new password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} error={confirmPassword&&confirmPassword!==password?"Passwords do not match.":undefined}/>{confirmPassword&&confirmPassword===password&&<p className="auth-field-success">✓ Passwords match.</p>}<button type="submit" className="auth-submit" disabled={api.busy||!validPassword(password)||password!==confirmPassword||(change&&!currentPassword)}>{api.busy?"Saving…":change?"Change password":"Reset password"}</button><Feedback api={api}/></form>}
function PhoneVerify(){const[token,setToken]=useState("");const send=useApi(),verify=useApi();return <><ActionNotice kind="info">Request a six-digit SMS code, then enter it below.</ActionNotice><form className="auth-form" onSubmit={e=>send.submit(e,"/api/auth/start-phone",{})}><button type="submit" className="auth-submit auth-secondary-submit" disabled={send.busy}>{send.busy?"Requesting SMS…":"Send or resend SMS code"}</button><Feedback api={send}/></form><form className="auth-form" onSubmit={e=>verify.submit(e,"/api/auth/verify-phone",{token})}><Field id="phone-otp" label="Six-digit SMS code" inputMode="numeric" autoComplete="one-time-code" required value={token} maxLength={6} onChange={e=>setToken(e.target.value.replace(/\D/g,"").slice(0,6))}/><button type="submit" className="auth-submit" disabled={verify.busy||!/^[0-9]{6}$/.test(token)}>{verify.busy?"Verifying…":"Verify phone"}</button><Feedback api={verify}/></form></>}
function Profile(){const[name,setName]=useState(""),[details,setDetails]=useState<Record<string,string|boolean|null>|null>(null);const api=useApi();
 useEffect(()=>{post("/api/auth/me",{}).then(v=>{if(v.account){setDetails(v.account);setName(String(v.account.fullName||""));}}).catch(()=>{});},[]);
 return <><ActionNotice kind="info">Only your permitted personal details are editable. Staff roles and verification cannot be changed here.</ActionNotice>{details&&<p className="auth-hint">{String(details.email)} · {String(details.role)}</p>}<form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/profile",{fullName:name})}><Field id="profile-name" label="Full name" required value={name} onChange={e=>setName(e.target.value)}/><button className="auth-submit" disabled={api.busy} type="submit">{api.busy?"Saving…":"Save profile"}</button><Feedback api={api}/></form></>}
function ChangeEmail(){const[email,setEmail]=useState(""),[currentPassword,setCurrentPassword]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/email",{email,currentPassword})}><Field id="new-email" label="New email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/><Field id="email-current-password" label="Current password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/><ActionNotice kind="info">Your existing email remains active until confirmation succeeds.</ActionNotice><button className="auth-submit" type="submit" disabled={api.busy}>Request email change</button><Feedback api={api}/></form>}
function ChangePhone(){const[phone,setPhone]=useState(""),[currentPassword,setCurrentPassword]=useState("");const api=useApi();return <><form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/phone",{phone,currentPassword})}><Field id="new-contact-number" label="New Nigerian mobile number" type="tel" autoComplete="tel" required value={phone} onChange={e=>setPhone(e.target.value)}/><Field id="phone-current-password" label="Current password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/><ActionNotice kind="info">Your existing number remains active until the replacement is confirmed by SMS.</ActionNotice><button className="auth-submit" type="submit" disabled={api.busy}>Request phone change</button><Feedback api={api}/></form><div className="mt-6"><PhoneVerify/></div></>}

function Invite(){const[email,setEmail]=useState(""),[role,setRole]=useState("FIELD_AGENT"),[currentPassword,setCurrentPassword]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/admin/staff/invite",{email,role,currentPassword})}><Field id="invite-email" label="Staff email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><div className="auth-field"><label className="auth-label" htmlFor="invite-role">Assigned role</label><select id="invite-role" className="auth-input" value={role} onChange={e=>setRole(e.target.value)}><option value="FIELD_AGENT">Field Agent</option><option value="OPERATIONS">Operations / Admin</option></select></div><Field id="invite-current" label="Your current password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/><button className="auth-submit" type="submit" disabled={api.busy||!validEmail(email)||!currentPassword}>Send invitation</button><Feedback api={api}/></form>}
function AcceptInvite(){const api=useApi();return <><StaffRegistration busy={api.busy} onSubmit={(e,data)=>api.submit(e,"/api/auth/accept-invite",{...data})}/><Feedback api={api}/></>;}
function DeleteRequest(){const[confirmation,setConfirmation]=useState(""),[password,setPassword]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/delete-request",{confirmation,password})}><ActionNotice kind="info">This submits a review request. It does NOT delete your account immediately; lawful records and ongoing transactions need review.</ActionNotice><Field id="confirm-delete" label="Type DELETE to continue" required value={confirmation} onChange={e=>setConfirmation(e.target.value)}/><Field id="delete-password" label="Confirm your password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/><button className="auth-submit" type="submit" disabled={api.busy||confirmation!=="DELETE"}>Request account deletion review</button><Feedback api={api}/></form>}
function Sessions(){const[currentPassword,setPassword]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/revoke-others",{currentPassword})}>
 <ActionNotice kind="info">Revoke other sign-in refresh sessions. SmartHub Agrochain does not yet have a verified device-session inventory. Existing access tokens may remain active until they expire.</ActionNotice>
 <Field id="sessions-current-password" label="Current password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setPassword(e.target.value)}/>
 <button className="auth-submit" type="submit" disabled={api.busy}>{api.busy?"Revoking…":"Sign out other devices"}</button><Feedback api={api}/>
 <p className="auth-support"><Link href="/account/security">Back to security</Link></p>
 </form>}
function CancelDeletion(){const[confirmation,setConfirmation]=useState("");const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/account/delete-cancel",{confirmation})}>
 <ActionNotice kind="info">You can cancel a deletion request while it is still awaiting review. Requests already under review require support assistance.</ActionNotice>
 <Field id="cancel-deletion-confirmation" label="Type CANCEL to keep your account" required value={confirmation} onChange={e=>setConfirmation(e.target.value)}/>
 <button className="auth-submit" type="submit" disabled={api.busy||confirmation!=="CANCEL"}>{api.busy?"Cancelling…":"Cancel pending deletion request"}</button><Feedback api={api}/>
 </form>}
function Logout(){const api=useApi();return <form className="auth-form" onSubmit={e=>api.submit(e,"/api/auth/logout",{})}><p>Your active SmartHub Agrochain browser session will be ended.</p><button className="auth-submit" type="submit" disabled={api.busy}>Sign out securely</button><Feedback api={api}/></form>}

export function LiveAuth({route,embedded=false}:{route:string;embedded?:boolean}){
 const title=serviceNames[route]||"SmartHub Agrochain account";
 const form=(()=>{switch(route){
 case "/signup":return <Signup/>;case "/login":return <Login/>;case "/forgot-password":return <EmailRecover/>;
 case "/verify-email":return <EmailRecover resend/>;case "/verify-phone":return <PhoneVerify/>;
 case "/reset-password":return <Password/>;case "/account/security/password":return <Password change/>;
 case "/account/profile":case "/operations/account":case "/field-agent/account":case "/admin/account":return <Profile/>;
 case "/account/security/email":return <ChangeEmail/>;case "/account/security/phone":return <ChangePhone/>;
 case "/admin/staff/invite":case "/admin/staff/new":return <Invite/>;case "/invite/accept":case "/invite/profile":return <AcceptInvite/>;
 case "/account/delete":case "/account/delete/confirm":return <DeleteRequest/>;case "/account/delete/cancel":return <CancelDeletion/>;case "/account/sessions":return <Sessions/>;case "/logout":return <Logout/>;
 default:return <ActionNotice kind="info">This part of the account lifecycle is waiting for its approved backend policy. No action has been completed.</ActionNotice>;
 }})();
 if(embedded)return <section className="sh-account-form auth-simple"><h2>{title}</h2>{form}</section>;
 return <div className={`auth-layout auth-editorial auth-simple ${route==="/signup"?"auth-registration":""}`}><main className="auth-main"><section className="auth-content" aria-labelledby="auth-heading"><div className="auth-card"><div className="auth-card-brand"><Link href="/" className="auth-card-back" aria-label="Back to home"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg></Link><Link href="/" className="auth-editorial-brand" aria-label="SmartHub Agrochain home"><BrandIcon/></Link></div><div className="auth-heading"><h1 id="auth-heading">{title}</h1>{route==="/reset-password"&&<p>Choose a new password for your account.</p>}</div>{form}{!["/login","/signup","/forgot-password","/verify-email"].includes(route)&&<div className="auth-route-links"><Link href="/account/help">Need help?</Link><Link href="/login">Sign in</Link></div>}</div><p className="auth-footer"><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/help">Help centre</Link></p></section></main></div>;
}
