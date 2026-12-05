"use client";
import Link from "next/link";
import {useState,type FormEvent} from "react";
import {Field,ActionNotice} from "./auth-ui";
import {validPassword,normalizeNigeriaPhone} from "../auth-rules";
export type StaffDetails={fullName:string;phone:string;password:string;confirmPassword:string;agree:boolean};
export function StaffRegistration({onSubmit,busy=false}:{onSubmit?:(e:FormEvent<HTMLFormElement>,data:StaffDetails)=>void|Promise<void>;busy?:boolean}){
 const [data,setData]=useState<StaffDetails>({fullName:"",phone:"",password:"",confirmPassword:"",agree:false});
 const [unavailable,setUnavailable]=useState(false);
 function change<K extends keyof StaffDetails>(key:K,value:StaffDetails[K]){setData(d=>({...d,[key]:value}));setUnavailable(false);}
 const valid=data.fullName.trim().length>=2&&data.fullName.trim().length<=160&&!!normalizeNigeriaPhone(data.phone)&&validPassword(data.password)&&data.password===data.confirmPassword&&data.agree;
 return <form className="auth-form" noValidate onSubmit={async e=>{e.preventDefault();if(!valid||busy)return;if(onSubmit)await onSubmit(e,data);else setUnavailable(true);}}>
 <p className="auth-hint">Use the invitation sent to your official email. Your assigned role is determined by that invitation.</p>
 <Field id="staff-fullname" label="Full name" autoComplete="name" required maxLength={160} value={data.fullName} onChange={e=>change("fullName",e.target.value)} hint={data.fullName.length+"/160 characters"} error={data.fullName.length>0&&data.fullName.trim().length<2?"Enter your full name.":undefined}/>
 <Field id="staff-phone" label="Phone number" type="tel" autoComplete="tel" required placeholder="08012345678" value={data.phone} onChange={e=>change("phone",e.target.value.replace(/[^0-9+()\s-]/g,""))}/>
 <Field id="staff-password" label="Password" type="password" autoComplete="new-password" required value={data.password} onChange={e=>change("password",e.target.value)}/>
 <Field id="staff-confirm" label="Confirm password" type="password" autoComplete="new-password" required value={data.confirmPassword} onChange={e=>change("confirmPassword",e.target.value)} error={data.confirmPassword&&data.confirmPassword!==data.password?"Passwords do not match.":undefined}/>
 {data.confirmPassword&&data.confirmPassword===data.password&&<p className="auth-field-success">✓ Passwords match.</p>}
 <label className="auth-check"><input type="checkbox" required checked={data.agree} onChange={e=>change("agree",e.target.checked)}/><span>I agree to the <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice</Link>.</span></label>
 <button type="submit" className="auth-submit" disabled={busy||!valid}>{busy?"Activating account…":"Activate staff account"}</button>
 {unavailable&&<ActionNotice kind="info">Staff registration is currently unavailable. No account has been activated.</ActionNotice>}
 <p className="auth-support"><Link href="/login">Back to sign in</Link></p>
 </form>;
}
