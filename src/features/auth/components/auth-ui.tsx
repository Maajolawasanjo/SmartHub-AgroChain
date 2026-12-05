"use client";
import {validEmail,normalizeNigeriaPhone,validPassword,passwordRequirements} from "../auth-rules";
import { type InputHTMLAttributes, type ReactNode, useState } from "react";

export function Field({ label, error, hint, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; id: string }) {
  const isPassword = props.type === "password";
  const [visible, setVisible] = useState(false);
  const [touched,setTouched]=useState(false);
  const value=typeof props.value==="string"?props.value:"";
  const active=touched||value.length>0;
  const isEmail=props.type==="email",isPhone=props.type==="tel",isNewPassword=isPassword&&props.autoComplete==="new-password"&&!/confirm|repeat/i.test(label);
  const isOtp=props.autoComplete==="one-time-code";
  const inferred=active?(props.required&&!value.trim()?"This field is required.":isEmail&&!validEmail(value)?"Enter a valid email address.":isPhone&&!normalizeNigeriaPhone(value)?(/[a-z]/i.test(value)?"Enter digits only, with an optional +234 prefix.":"Enter a valid Nigerian mobile number."):isNewPassword&&!validPassword(value)?(value.length>128?"Use no more than 128 characters.":"Meet the password requirements below."):isOtp&&!/^\d{6}$/.test(value)?"Enter a six-digit code.":undefined):undefined;
  const showRules=isNewPassword&&value.length>0;
  const problem=isNewPassword&&showRules&&value.length<=128?undefined:error||inferred;
  const invalid=!!problem||(showRules&&!validPassword(value));
  const success=active&&!problem&&value.length>0?(isEmail?"Email format looks valid.":isPhone?"Valid Nigerian phone number format.":isOtp?"Six digits entered.":undefined):undefined;
  const count=isOtp?value.length+"/6 digits":showRules?value.length+"/128 characters":undefined;
  const description=[problem?id+"-error":undefined,!problem&&hint?id+"-hint":undefined,success?id+"-success":undefined,showRules?id+"-requirements":undefined,count?id+"-count":undefined].filter(Boolean).join(" ")||undefined;
  return <div className="auth-field">
    <label htmlFor={id} className="auth-label">{label}{props.required && <span aria-hidden="true"> *</span>}</label>
    <div className="auth-input-wrap"><input id={id} {...props} type={isPassword && visible ? "text" : props.type} onBlur={e=>{setTouched(true);props.onBlur?.(e);}} aria-invalid={invalid} aria-describedby={description} className="auth-input" />
      {isPassword && <button className="auth-reveal" type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visible}>{<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{visible&&<path d="M3 3l18 18"/>}</svg>}</button>}
    </div>
    {problem && <p id={id+"-error"} className="auth-field-error" aria-live="polite">{problem}</p>}
    {!problem && hint && <p id={id+"-hint"} className="auth-hint">{hint}</p>}
    {success&&<p id={id+"-success"} className="auth-field-success" aria-live="polite">✓ {success}</p>}
    {showRules&&<div id={id+"-requirements"} className="auth-password-rules" aria-live="polite">{passwordRequirements(value).map(rule=><span key={rule.label} className={rule.met?"met":""}><span aria-hidden="true">{rule.met?"✓":"○"}</span> {rule.label}</span>)}</div>}
    {count&&<p id={id+"-count"} className="auth-field-count">{count}</p>}
  </div>;
}

export function ActionNotice({ children, kind = "warning" }: { children: ReactNode; kind?: "warning" | "info" | "error" }) {
  return <div className={`auth-notice auth-notice-${kind}`} role={kind === "error" ? "alert" : "status"}>{children}</div>;
}

export function Submit({ children }: { children: ReactNode }) { return <button className="auth-submit" type="submit">{children}<span aria-hidden="true">→</span></button>; }
