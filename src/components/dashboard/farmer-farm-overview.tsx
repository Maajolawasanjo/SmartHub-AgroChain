import Link from "next/link";
import {StatusPill,WorkspaceTable} from "./dashboard-ui";
type FarmRow={id:string;name:string;state:string;lga:string;community:string|null;locationNote:string|null;created:string};
type Review={status:string;submitted:string|null;reviewed:string|null;feedback:string|null;events:{id:string;status:string;date:string;note:string|null}[]};
export function FarmerFarmOverview({farms,review,editable,preview=false,addForm,submitForm}:{farms:FarmRow[];review:Review;editable:boolean;preview?:boolean;addForm?:React.ReactNode;submitForm?:React.ReactNode}){
 const href=(p:string)=>preview?"/auth-preview/journey?role=FARMER&view="+encodeURIComponent(p):p;
 return <div className="sh-buyer-overview">
 {preview&&<p className="buyer-muted">Preview only · Live farm records and verification actions are unavailable.</p>}
 <section className="buyer-panel"><div className="buyer-heading-row"><h2>Farm verification</h2><StatusPill status={review.status}/></div><dl className="buyer-facts"><div><dt>Submitted</dt><dd>{review.submitted??"Not submitted"}</dd></div><div><dt>Last reviewed</dt><dd>{review.reviewed??"Not reviewed"}</dd></div><div><dt>Registered farms</dt><dd>{preview?"—":farms.length}</dd></div></dl>{review.feedback&&<div className="agro-alert"><strong>Review feedback</strong><p>{review.feedback}</p></div>}<p className="buyer-muted">Every farm requires accepted field verification before approval.</p>{!editable&&!preview&&<p className="buyer-note">Farm changes are locked during review or after approval. <Link href={href("/support?new=1&category=ACCOUNT&subject=Farm%20profile%20change")}>Request assistance</Link>.</p>}</section>
 <section className="sh-overview-panel"><div className="sh-overview-panel-head"><h2>My farms</h2>{editable&&!preview&&<Link className="action action-primary" href={href("/farmer/kyc?new=1")}>+ Add farm</Link>}</div>{farms.length?<WorkspaceTable caption="Registered farms" columns={["Farm name","Location","Added","Action"]}>{farms.map(f=><tr key={f.id}><td>{f.name}</td><td>{[f.community,f.lga,f.state].filter(Boolean).join(", ")}</td><td>{f.created}</td><td><Link className="sh-overview-link" href={href("/farmer/kyc/"+f.id)}>{editable?"View / edit":"View"} →</Link></td></tr>)}</WorkspaceTable>:<div className="sh-overview-empty"><h3>{preview?"Farm records unavailable":"No farms registered"}</h3><p>{preview?"Connect an authenticated account to manage farms.":"Add your farm location before requesting verification."}</p></div>}</section>
 {addForm}{submitForm}
 {review.events.length>0&&<section className="buyer-panel"><h2>Verification history</h2><ol className="request-timeline">{review.events.map(e=><li key={e.id}><StatusPill status={e.status}/><p>{e.date}</p>{e.note&&<p>{e.note}</p>}</li>)}</ol></section>}
 </div>;
}
