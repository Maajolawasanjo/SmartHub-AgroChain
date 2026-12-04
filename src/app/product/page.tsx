import Link from "next/link";
import {WorkspaceShowcase} from "@/components/public/workspace-showcase";
import Image from "next/image";
import platformPhoto from "../../../public/site-images/precision-crop-spraying-drone-at-sunrise.png";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialCTA,Eyebrow} from "@/components/public/editorial";
export const metadata:Metadata={title:"The SmartHub Platform | Coordinated Agricultural Procurement",description:"Explore SmartHub AgroChain's five operational workspaces for buyers, farmers, field agents, operations and governance, built around real supply, sourcing, fulfilment and settlement."};
const views=[
 {n:"01",role:"Buyers",text:"Structure requirements, review quotations, track confirmed orders, inspect shipment evidence and attest the produce physically received."},
 {n:"02",role:"Farmers",text:"Maintain farm information, distinguish planned harvest from physical supply, review sourcing opportunities and inspect independently verified settlement records."},
 {n:"03",role:"Field Agents",text:"Document authorized farm visits, assigned farmers and evidence. Field activity supports review; it does not independently approve supplier payouts."},
 {n:"04",role:"SmartHub Operations",text:"Assess demand, review supply, coordinate sourcing, record shipment milestones and investigate discrepancies within assigned responsibilities."},
 {n:"05",role:"Super Admin",text:"Oversee permissions, governance, exceptions, independent supplier approvals and aggregate reporting without fabricating financial or stock outcomes."}
];
const rules=[
 {title:"Identity is separate from authorization",copy:"Signing in does not confer Operations or Super Admin powers. Roles, assignment, account status and case ownership are checked on the server."},
 {title:"A supply declaration is not reserved stock",copy:"Expected harvest, reviewed physical lots, reserved units and buyer-accepted receipt quantities are distinct records."},
 {title:"A successful checkout screen is not proof of payment",copy:"Financial status requires an independently verified provider transaction with the correct payer, amount and currency."},
 {title:"A shipment marked arrived is not necessarily received",copy:"Buyer confirmation and discrepancies have their own workflow. Farmer transfer approval follows still more controls."}
];
export default function Platform(){return <PublicShell><div className="editorial-information editorial-info-product">
 <section className="sh-platform-intro" aria-labelledby="platform-intro-title">
  <div className="sh-platform-intro-grid">
   <div className="sh-platform-intro-copy"><p>One connected agricultural supply chain, designed around the responsibilities of every participant.</p><Link href="/contact" className="sh-platform-contact">Discuss participation <span aria-hidden="true">↗</span></Link></div>
   <h1 id="platform-intro-title"><span>One system.</span><span>Five workspaces.</span></h1>
   <Link href="/how-it-works" className="sh-platform-intro-cta">How it works <span aria-hidden="true">↗</span></Link>
  </div>
  <figure className="sh-platform-intro-visual">
   <Image src={platformPhoto} alt="Illustrative agricultural drone spraying crops in a cultivated field" fill priority sizes="(max-width: 800px) 94vw, 92vw" className="sh-platform-intro-image"/>
  </figure>
  <p className="sh-platform-intro-caption">Platform access is subject to staged release validation.</p>
 </section>
 <section className="container sh-platform-system"><div className="sh-platform-system-copy"><Eyebrow>The product idea</Eyebrow><h2>Everything<br/><em>works together.</em></h2><p>SmartHub connects buyer demand, reviewed supply, commercial decisions and fulfilment in one coordinated process. Each participant has a defined role and each decision has its own record.</p><Link href="/for-buyers" className="editorial-inline-link">Explore the buyer experience <span aria-hidden="true">↗</span></Link></div>
 <div className="sh-system-map" aria-label="SmartHub connected workflow"><svg className="sh-system-lines" viewBox="0 0 600 440" preserveAspectRatio="none" aria-hidden="true"><path d="M150 100V220H300 M450 100V220H300 M150 340V220H300 M450 340V220H300" fill="none" stroke="#aec4ad" strokeWidth="2" vectorEffect="non-scaling-stroke"/><path className="sh-system-flow" d="M150 100V220H300 M450 100V220H300 M150 340V220H300 M450 340V220H300" fill="none" stroke="#398453" strokeWidth="2" strokeDasharray="7 13" vectorEffect="non-scaling-stroke"/></svg>
 {["Buyer demand","Supply review","Commercial terms","Fulfilment"].map((label,i)=><div key={label} className={"sh-system-node sh-system-node-"+i}><span>0{i+1}</span><strong>{label}</strong><small>{["Buyer requirements","Farm and field evidence","Quotation and payment","Receipt and settlement"][i]}</small></div>)}
 <div className="sh-system-core"><strong>SmartHub</strong><small>AGROCHAIN</small></div></div></section>
 <section className="sh-workspace-section"><div className="container"><div className="sh-platform-section-head"><div><Eyebrow>Five connected workspaces</Eyebrow><h2>Five workspaces.<br/><em>One ecosystem.</em></h2></div><p>Different responsibilities, connected information and role-based access. Explore the features designed for each participant.</p></div><WorkspaceShowcase views={views}/></div></section>
 <section className="container sh-platform-real"><figure className="sh-platform-real-photo"><Image src="/site-images/5 Benefits of Using a Battery Operated Sprayer in Farming.jpg" alt="Agricultural spraying equipment used in farming" fill sizes="(max-width: 800px) 92vw, 50vw" style={{objectFit:"cover"}}/></figure><div><Eyebrow>A responsible operating model</Eyebrow><h2>Built for<br/><em>real-world agriculture.</em></h2><p>Harvest quantities change, quality matters and deliveries may need review. SmartHub keeps supply, payments, physical receipt and supplier obligations separate, so uncertainty remains visible.</p><div className="sh-platform-real-words"><span>Supply.</span><span>Payments.</span><span>Delivery.</span><span>Accountability.</span></div></div></section>
 <section className="sh-platform-controls"><div className="container"><div className="sh-platform-section-head"><div><Eyebrow>Design principles</Eyebrow><h2>Designed for<br/><em>accountability.</em></h2></div><p>Clear boundaries protect the integrity of every sourcing decision.</p></div><div className="sh-control-grid">{rules.map((r,i)=><article key={r.title} className="sh-control-card"><span className="sh-control-index" aria-hidden="true">0{i+1}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={["M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6","M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10","M3 6h18v13H3z M3 10h18 M15 15h3","M2 6h13v12H2z M15 10h4l3 4v4h-7 M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4"][i]}/></svg><h3>{["Controlled access","Reviewed supply","Verified payments","Confirmed delivery"][i]}</h3><p>{r.copy}</p></article>)}</div></div></section>
 <section className="container sh-platform-availability"><div className="sh-availability-panel"><span className="sh-availability-icon" aria-hidden="true">i</span><div><h2>Platform availability</h2><p>SmartHub is introducing services in stages. Registration, payments, payouts and other integrations are subject to service readiness and approved launch conditions.</p></div><Link href="/contact" className="editorial-inline-link">Enquire about access <span aria-hidden="true">↗</span></Link></div></section>
 <EditorialCTA eyebrow="Get to know SmartHub" title="See where your place in the agricultural chain fits."
  description="Whether you source goods, grow crops or support the logistics behind them, explore how participation is designed to work."
  primary={{label:"How the process works",href:"/how-it-works"}} secondary={{label:"Contact our team",href:"/contact"}}/>
 </div></PublicShell>}
