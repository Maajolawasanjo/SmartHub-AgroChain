import Link from "next/link";
import {WorkspaceIcon} from "@/components/dashboard/icons";
import {StatusPill,WorkspaceTable} from "@/components/dashboard/dashboard-ui";
export type OverviewRequest={id:string;reference:string;product:string;status:string;updated:string};
type Attention={label:string;description:string;href:string};
export function BuyerOverview({name,counts,recent,attention,ready,preview=false,onSetup}:{name:string;counts:(number|null)[];recent:OverviewRequest[];attention:Attention[];ready:boolean;preview?:boolean;onSetup?:()=>void}){
 const href=(path:string)=>preview?"/auth-preview/journey?role=BUYER&view="+encodeURIComponent(path):path;
 const metrics=[{label:"Active requests",icon:"clipboard",path:"/dashboard/requests"},{label:"Quotes awaiting decision",icon:"receipt",path:"/dashboard/quotes"},{label:"Orders in fulfilment",icon:"box",path:"/dashboard/orders"},{label:"Payments due",icon:"wallet",path:"/dashboard/payments"}] as const;
 return <div className="sh-buyer-overview">
 <div className="sh-overview-intro"><p>Welcome, {name.trim().split(/\s+/)[0]||"there"}.</p><Link href={href("/dashboard/requests/new")} className="action action-primary">+ New request</Link></div>
 {preview&&<p className="buyer-muted">Preview only. No live procurement or financial records are shown.</p>}
 <div className="sh-overview-metrics" aria-label="Procurement overview">{metrics.map((m,i)=><Link key={m.label} className="sh-overview-metric" href={href(m.path)}><div className="sh-metric-top"><span>{m.label}</span><WorkspaceIcon name={m.icon} size={19}/></div><strong aria-label={counts[i]==null?"Metric not available":undefined}>{counts[i]??"—"}</strong></Link>)}</div>
 {attention.length>0&&<section className="sh-overview-attention" aria-label="Needs attention">{attention.map(a=><div className="sh-attention-row" key={a.href}><span className="sh-attention-icon"><WorkspaceIcon name="check" size={19}/></span><div><strong>{a.label}</strong><p>{a.description}</p></div>{a.href==="/dashboard/onboarding"&&preview?<button type="button" className="sh-overview-link" onClick={onSetup}>Continue →</button>:<Link className="sh-overview-link" href={href(a.href)}>Review →</Link>}</div>)}</section>}
 <section className="sh-overview-panel"><div className="sh-overview-panel-head"><h2>Recent requests</h2><Link className="sh-overview-link" href={href("/dashboard/requests")}>View all →</Link></div>
 {recent.length?<WorkspaceTable caption="Recent sourcing requests" columns={["Reference","Product","Status","Updated"]}>{recent.map(r=><tr key={r.id}><td><Link className="sh-overview-link" href={href("/dashboard/requests/"+r.id)}>{r.reference}</Link></td><td>{r.product}</td><td><StatusPill status={r.status}/></td><td>{r.updated}</td></tr>)}</WorkspaceTable>:<div className="sh-overview-empty"><span><WorkspaceIcon name="clipboard" size={26}/></span><h3>No requests yet</h3><p>Find products and create your first sourcing request.</p><Link className="action action-outline" href={href("/dashboard/products")}>Browse products</Link></div>}
 </section>
 </div>;
}
