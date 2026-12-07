"use client";
import {useRouter} from "next/navigation";
import {useState,type FormEvent} from "react";

async function post(endpoint:string,body:unknown){
 const res=await fetch(endpoint,{method:"POST",credentials:"same-origin",cache:"no-store",
  headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 const result=await res.json().catch(()=>({error:"Invalid server response."}));
 if(!res.ok||!result.ok)throw new Error(result.error||"The operation could not be completed.");
 return result as {id:string;status:string};
}
export function ActionButton({endpoint,body,label,confirmText}:{endpoint:string;body?:unknown;label:string;confirmText?:string}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 async function click(){
  if(busy)return;
  if(confirmText&&!window.confirm(confirmText))return;
  setBusy(true);setError("");
  try{await post(endpoint,body??{});router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Action failed.");}
  finally{setBusy(false);}
 }
 return <span><button type="button" className="action action-outline" disabled={busy} onClick={()=>void click()}>{busy?"Saving…":label}</button>{error&&<span role="alert" className="agro-error">{error}</span>}</span>;
}
export function MatchBuilder({requestLineId,supplies}:{requestLineId:string;supplies:{id:string;label:string;maximum:string}[]}){
 const router=useRouter();const[supplyId,setSupplyId]=useState(supplies[0]?.id||"");const[quantity,setQuantity]=useState("");const[note,setNote]=useState("");
 const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 async function send(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");
  try{await post("/api/operations/matching",{requestLineId,supplyId,quantity,note});setQuantity("");setNote("");router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Could not create match.");}finally{setBusy(false);}
 }
 if(!supplies.length)return <p className="agro-hint">No approved, evidence-backed supply was eligible for this commodity and unit. Confirm physical quality and supplier verification before matching.</p>;
 return <form className="agro-field" onSubmit={send}>
  <label>Verified supply candidate</label>
  <select value={supplyId} onChange={e=>setSupplyId(e.target.value)} required>{supplies.map(s=><option value={s.id} key={s.id}>{s.label} · observed up to {s.maximum}</option>)}</select>
  <label>Proposed quantity (not reserved)</label>
  <input value={quantity} onChange={e=>setQuantity(e.target.value)} type="number" min="0.001" max="1000000000" step="0.001" required/>
  <label>Internal suitability note (optional)</label>
  <textarea value={note} maxLength={1000} onChange={e=>setNote(e.target.value)}/>
  <button className="agro-button" disabled={busy} type="submit">{busy?"Checking…":"Propose supply candidate"}</button>
  {error&&<p className="agro-error" role="alert">{error}</p>}
 </form>;
}
export function OpportunityResponseForm({matchId,canAccept=true,maximum}:{matchId:string;canAccept?:boolean;maximum?:string}){
 const router=useRouter();const[note,setNote]=useState("");const[quantity,setQuantity]=useState("");const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 async function respond(action:"INTERESTED"|"DECLINED"){
  if(busy)return;
  if(action==="INTERESTED"&&!canAccept)return;
  if(action==="INTERESTED"&&quantity&&(!Number.isFinite(Number(quantity))||Number(quantity)<=0||(maximum&&Number(quantity)>Number(maximum)))){setError("Enter a positive quantity within the invitation limit.");return;}
  if(action==="DECLINED"&&!window.confirm("Decline this sourcing invitation?"))return;
  if(action==="INTERESTED"&&!window.confirm("Confirm interest? SmartHub Agrochain will review suitability. This is not an order."))return;
  setBusy(true);setError("");
  try{await post("/api/farmer/opportunities/"+matchId+"/respond",{action,note,...(action==="INTERESTED"&&quantity?{quantity}:{})});router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Response failed.");}finally{setBusy(false);}
 }
 return <div className="agro-field sh-opportunity-response"><h3>Respond to invitation</h3><p className="agro-hint">Express interest in the proposed quantity or offer a smaller quantity. Operations must review your response.</p>{!canAccept&&<p className="agro-hint">This supply is no longer approved. You can decline the invitation.</p>}{canAccept&&maximum&&<><label htmlFor={"counter-"+matchId}>Quantity you can supply (optional, up to {maximum})</label><input id={"counter-"+matchId} type="number" min="0.001" max={maximum} step="0.001" value={quantity} onChange={e=>setQuantity(e.target.value)}/></>}<label htmlFor={"opportunity-note-"+matchId}>Optional note to SmartHub Agrochain Operations</label><textarea id={"opportunity-note-"+matchId} value={note} maxLength={1000} onChange={e=>setNote(e.target.value)}/><div className="agro-actions">
  <button className="agro-button" type="button" disabled={busy||!canAccept} onClick={()=>void respond("INTERESTED")}>{busy?"Submitting…":quantity?"Submit quantity offer":"Express interest"}</button>
  <button className="action action-outline" type="button" disabled={busy} onClick={()=>void respond("DECLINED")}>Decline opportunity</button></div>{error&&<p role="alert" className="agro-error">{error}</p>}</div>;
}
export function OpportunityLifecycleForm({id,status,expired=false}:{id:string;status:string;expired?:boolean}){
 const router=useRouter();const[due,setDue]=useState("");const[reason,setReason]=useState("");const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 async function run(action:"invite"|"close"){
  if(busy)return;setBusy(true);setError("");
  try{await post("/api/operations/matching/"+id+"/"+action,action==="invite"?{responseDueAt:new Date(due).toISOString()}:{reason});router.refresh();}catch(e){setError(e instanceof Error?e.message:"Action failed.");}finally{setBusy(false);}
 }
 return <div className="agro-field">{status==="CANDIDATE"&&<><label htmlFor={"due-"+id}>Response deadline</label><input id={"due-"+id} type="datetime-local" value={due} onChange={e=>setDue(e.target.value)}/><button type="button" className="agro-button" disabled={busy||!due} onClick={()=>void run("invite")}>Invite farmer</button></>}
 {["CANDIDATE","INVITED","INTERESTED"].includes(status)&&<><label htmlFor={"reason-"+id}>Closure reason</label><input id={"reason-"+id} value={reason} maxLength={1000} onChange={e=>setReason(e.target.value)}/><button type="button" className="action action-outline" disabled={busy||reason.trim().length<5} onClick={()=>void run("close")}>{expired?"Record expired invitation":"Close opportunity"}</button></>}{error&&<p role="alert" className="agro-error">{error}</p>}</div>;
}
type MatchOption={id:string;label:string;quantity:string};
type QuoteRow={requestLineId:string;title:string;quantity:string;matches:MatchOption[]};
export function QuoteBuilder({requestId,rows,expectedVersion,initialTerms="",initialValidUntil="",initialLines=[]}:{requestId:string;rows:QuoteRow[];expectedVersion?:number;initialTerms?:string;initialValidUntil?:string;initialLines?:{requestLineId:string;matchId:string;unitPriceNgn:string}[]}){
 const router=useRouter();const[terms,setTerms]=useState(initialTerms);const[validUntil,setValidUntil]=useState(()=>{if(!initialValidUntil)return "";const date=new Date(initialValidUntil);return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);});
 const[choices,setChoices]=useState(initialLines);const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 async function send(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  if(!choices.length||rows.some(r=>!choices.some(c=>c.requestLineId===r.requestLineId))){setError("Select supplier matches for each request item.");return;}
  setBusy(true);setError("");try{const result=await post("/api/operations/quotes",{requestId,expectedVersion,terms,validUntil:new Date(validUntil).toISOString(),lines:choices.map(c=>({matchId:c.matchId,unitPriceNgn:c.unitPriceNgn}))});router.push("/operations/quotes/"+result.id);router.refresh();}catch(e){setError(e instanceof Error?e.message:"Quotation could not be saved.");}finally{setBusy(false);}
 }
 if(!rows.length||rows.some(r=>!r.matches.length))return <p className="agro-hint">Every request item needs interested suppliers before preparing a quote.</p>;
 return <form onSubmit={send} className="agro-panel agro-field"><h2>Prepare NGN quotation</h2><p>Select multiple interested suppliers where needed. The server checks exact requested quantities and physical availability.</p>
 {rows.map(row=><fieldset className="request-line" key={row.requestLineId}><legend>{row.title}</legend>
 {row.matches.map(m=>{const chosen=choices.find(c=>c.matchId===m.id);return <div key={m.id}><label><input type="checkbox" checked={!!chosen} onChange={e=>setChoices(c=>e.target.checked?[...c,{requestLineId:row.requestLineId,matchId:m.id,unitPriceNgn:""}]:c.filter(v=>v.matchId!==m.id))}/>{m.label}</label>{chosen&&<><label htmlFor={"price-"+m.id}>Unit price (NGN)</label><input id={"price-"+m.id} value={chosen.unitPriceNgn} onChange={e=>setChoices(c=>c.map(v=>v.matchId===m.id?{...v,unitPriceNgn:e.target.value}:v))} type="number" min="0.01" step="0.01" required/></>}</div>})}
 <p>Selected quantity: {row.matches.filter(m=>choices.some(c=>c.matchId===m.id)).reduce((n,m)=>n+Number(m.quantity),0).toLocaleString("en-NG",{maximumFractionDigits:3})} / {row.quantity}</p></fieldset>)}
 <label>Quotation terms</label><textarea minLength={20} maxLength={4000} required value={terms} onChange={e=>setTerms(e.target.value)}/>
 <label>Valid until</label><input type="datetime-local" required value={validUntil} onChange={e=>setValidUntil(e.target.value)}/>
 <button className="agro-button" disabled={busy} type="submit">{busy?"Saving…":"Save quotation draft"}</button>{error&&<p className="agro-error" role="alert">{error}</p>}</form>;
}
export function QuoteTransitions({id,version,status,role}:{id:string;version:number;status:string;role:string}){
 const router=useRouter();const[note,setNote]=useState("");const[busy,setBusy]=useState(false);const[error,setError]=useState("");
 const allowed=role==="SUPER_ADMIN"?(status==="PENDING_APPROVAL"?[{action:"approve",label:"Approve"},{action:"reject",label:"Return for changes"}]:[]):status==="DRAFT"?[{action:"submit",label:"Request Super Admin approval"}]:status==="APPROVED"?[{action:"issue",label:"Issue official quote to buyer"},{action:"withdraw",label:"Withdraw and revise"}]:status==="ISSUED"?[{action:"expire",label:"Record expiry (after deadline)"},{action:"withdraw",label:"Withdraw and revise"}]:status==="ACCEPTED"?[{action:"withdraw",label:"Withdraw unconverted quote"}]:[];
 async function execute(action:string){
  if(busy||!window.confirm("Confirm quotation action: "+action+"?"))return;
  setBusy(true);setError("");
  try{await post("/api/operations/quotes/"+id+"/transition",{action,note,expectedVersion:version});router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Could not change quotation state.");}finally{setBusy(false);}
 }
 return <section className="agro-panel agro-field"><h2>Quotation decisions</h2><p>Approval and issuance require separate authorized actors. No payment or inventory reservation is triggered.</p>
  {allowed.length?<><label>Decision rationale / buyer-visible note</label><textarea maxLength={2000} value={note} onChange={e=>setNote(e.target.value)}/><div className="agro-actions">{allowed.map(a=><button className="agro-button" disabled={busy||(a.action==="reject"&&note.trim().length<10)||(a.action==="withdraw"&&note.trim().length<20)} type="button" key={a.action} onClick={()=>void execute(a.action)}>{a.label}</button>)}</div></>:<p>No permitted action is available for your role in the current quotation state.</p>}
  {error&&<p className="agro-error" role="alert">{error}</p>}
 </section>;
}
export function BuyerQuoteDecision({id,version,owner}:{id:string;version:number;owner:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[error,setError]=useState("");const[note,setNote]=useState("");
 async function decide(decision:"accept"|"decline"){
  if(busy||!window.confirm("Record your "+decision+" decision for this official SmartHub Agrochain quotation? This will not create or pay for an order."))return;
  setBusy(true);setError("");
  try{await post("/api/buyer/quotes/"+id+"/decision",{decision,expectedVersion:version,note});router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Decision was not recorded.");}finally{setBusy(false);}
 }
 return <section className="buyer-panel"><h2>Quotation decision</h2><p>Acceptance records your decision. SmartHub Agrochain will confirm the order separately.</p>
 {owner?<><label htmlFor="buyer-quote-note">Optional decision note</label><textarea id="buyer-quote-note" value={note} maxLength={2000} onChange={e=>setNote(e.target.value)}/><div className="agro-actions"><button className="agro-button" disabled={busy} type="button" onClick={()=>void decide("accept")}>{busy?"Saving…":"Accept quotation"}</button><button className="action action-outline" disabled={busy} type="button" onClick={()=>void decide("decline")}>{busy?"Saving…":"Decline quotation"}</button></div></>:<p>Your organization's owner must make the formal decision.</p>}
 {error&&<p role="alert" className="agro-error">{error}</p>}</section>;
}
