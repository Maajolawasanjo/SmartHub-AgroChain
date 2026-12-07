import Link from "next/link";
import {WorkspaceIcon} from "./icons";
const root="/farmer/my-supply";
const items=[
 {title:"My crops",detail:"Growing and harvested crop records",path:root+"/crops",icon:"leaf"},
 {title:"Supply declarations",detail:"Physically available produce records",path:root+"/available",icon:"box"},
 {title:"Drafts",detail:"Saved but not submitted",path:root+"/drafts",icon:"clipboard"},
 {title:"Pending review",detail:"Awaiting Operations decision",path:root+"/review-status?status=PENDING_REVIEW",icon:"clipboard"},
 {title:"Approved for matching",detail:"Eligible for assessment, not reserved",path:root+"/review-status?status=APPROVED",icon:"check"},
 {title:"Needs attention",detail:"Additional information or corrections",path:root+"/review-status?status=ATTENTION",icon:"clipboard"}
] as const;
export function FarmerSupplyOverview({counts,preview=false}:{counts:readonly (number|null)[];preview?:boolean}){
 const href=(p:string)=>preview?"/auth-preview/journey?role=FARMER&view="+encodeURIComponent(p):p;
 return <div className="sh-buyer-overview sh-farmer-overview">
 <div className="sh-overview-intro"><div><p>Production and available supply</p><p className="sh-farmer-subtitle">Manage crop cycles, declarations and review outcomes separately.</p></div><div className="agro-toolbar"><Link className="action action-outline" href={href(root+"/crops/new")}>Add crop</Link><Link className="action action-primary" href={href(root+"/available/new")}>Declare supply</Link></div></div>
 {preview&&<p className="buyer-muted">Development preview. Draft counts are local demonstrations; live review counts are unavailable.</p>}
 <div className="sh-farmer-supply-grid">{items.map((item,i)=><Link key={item.path} href={href(item.path)} className="sh-overview-metric sh-farmer-supply-card"><div className="sh-metric-top"><span>{item.title}</span><span className="sh-farmer-icon"><WorkspaceIcon name={item.icon} size={20}/></span></div><strong aria-label={counts[i]==null?"Metric unavailable":undefined}>{counts[i]??"—"}</strong><small>{item.detail}</small><span className="sh-overview-link">View records →</span></Link>)}</div>
 <section className="sh-overview-panel"><div className="sh-overview-panel-head"><h2>How supply moves through review</h2></div><div className="sh-farm-verification-guide"><ol>{["Record crop cycle","Declare physical produce","Operations review","Eligible for matching"].map((step,i)=><li key={step}><span>{i+1}</span>{step}</li>)}</ol><p className="buyer-muted">Expected harvest is not physical stock. Approval does not reserve stock or create an order.</p></div></section>
 </div>;
}
