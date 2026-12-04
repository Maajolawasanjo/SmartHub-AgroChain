import Link from "next/link";
import Image from "next/image";
import {OpenJourney} from "@/components/public/open-journey";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {Eyebrow,EditorialCTA,managedSteps} from "@/components/public/editorial";
export const metadata:Metadata={title:"How SmartHub Works | From Sourcing Request to Receipt",description:"Understand the actual managed procurement stages: buyer requirements, supply review, official quotation, provider-verified payment, physical delivery and separate farmer settlement."};
const gates=[
 {title:"Supply isn't assumed",copy:"Farm declarations, expected harvest and confirmed physical lots are recorded differently. Reviewed availability is considered for each buyer requirement."},
 {title:"Commercial terms require agreement",copy:"A proposed match becomes an official quotation only through the relevant workflow. Buyer acceptance and payment verification must not be inferred from a draft."},
 {title:"Delivery is not the same as receipt",copy:"Pickup and arrival events require operational evidence. The buyer confirms the quantities actually accepted; shortages and damage can trigger investigation."},
 {title:"Payment to SmartHub is not payment to a farmer",copy:"The buyer charge, approved supplier purchase terms and externally verified farmer payout are separately governed financial events."}
];
export default function How(){return <PublicShell><div className="editorial-information editorial-info-how-it-works">
 <PageIntroduction variant={"process"} kicker={"How managed sourcing works"} first={"A clearer process."} second={"From farm to market."} description={"SmartHub coordinates buyer requirements, supply review, quotations, delivery and settlement."} primary={{"label":"Start a sourcing enquiry","href":"/contact?interest=buyer"}} secondary={{"label":"Explore the platform","href":"/product"}} note={"Each stage depends on approved records."}/>
 <section className="container sh-how-journey" id="sourcing-journey"><div className="sh-how-centered"><Eyebrow>The end-to-end journey</Eyebrow><h2>From demand<br/><em>to delivery.</em></h2><p>Six connected stages, carrying requirements, approved decisions and evidence through the sourcing process.</p></div><OpenJourney steps={managedSteps}/></section>
 <section className="sh-how-roles"><div className="container"><div className="sh-how-head"><div><Eyebrow>The participants</Eyebrow><h2>Everyone<br/><em>has a role.</em></h2></div><p>Each participant contributes something different to the same agricultural value chain.</p></div><div className="sh-how-role-grid">{[
 ["Buyers","Define requirements, approve quoted terms and confirm goods received.","M4 7h16v14H4z M8 7V4h8v3"],
 ["Farmers","Submit farm and supply information, support verification and consider supplier terms.","M12 21V10 M12 14C3 14 3 4 3 4c9 0 9 10 9 10 M12 11c0-7 9-8 9-8s1 8-9 8"],
 ["Field Agents","Gather evidence during assigned farm visits.","M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6"],
 ["Operations","Manage sourcing and coordinate fulfilment.","M4 4h6v6H4z M14 14h6v6h-6z M7 10v7h7 M17 14V7h-7"],
 ["Super Admin","Provide governance and independent financial approvals.","M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"]
 ].map(([title,copy,icon],i)=><article key={title} className="sh-how-role"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg><div><h3>{title}</h3><p>{copy}</p></div>{i===4&&<Link href="/product">Explore the five workspaces ↗</Link>}</article>)}</div></div></section>
 <section className="container sh-how-controls"><div className="sh-how-head"><div><Eyebrow>The controls behind the journey</Eyebrow><h2>Clarity at<br/><em>every step.</em></h2></div><p>Different records serve different purposes. These distinctions keep sourcing decisions accountable.</p></div><div className="sh-how-pairs">{gates.map((g,i)=><article key={g.title} className="sh-how-pair"><div className="sh-how-equation"><strong>{["Expected harvest","Proposed terms","Shipment arrival","Buyer payment"][i]}</strong><span aria-label="is not the same as">≠</span><strong>{["Confirmed supply","Agreed quotation","Confirmed receipt","Farmer settlement"][i]}</strong></div><p>{g.copy}</p></article>)}</div></section>
 <section className="sh-how-exceptions"><div className="container"><div className="sh-how-head"><div><Eyebrow>When things don't go to plan</Eyebrow><h2>Prepared for<br/><em>the unexpected.</em></h2></div><p>Unresolved issues need evidence, independent review and a recorded decision, not an automatic completion or payment release.</p></div><div className="sh-how-exception-grid">{[
 ["Request needs clarification","Review the requirement and record the next decision."],
 ["Payment requires review","Check independent provider evidence before confirmation."],
 ["Delivery discrepancy","Investigate shortages, damage or arrival issues."],
 ["Settlement reconciliation","Review supplier transfer evidence independently."]
 ].map(([title,copy],i)=><article key={title}><span className="sh-how-exception-index">0{i+1}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div><div className="sh-how-resolution"><span>Report</span><span aria-hidden="true">→</span><span>Review</span><span aria-hidden="true">→</span><span>Resolve</span><span aria-hidden="true">→</span><span>Record</span></div><Link href="/help" className="sh-model-cta">Get help and answers <span aria-hidden="true">↗</span></Link></div></section>
 <section className="container sh-how-paths"><div className="sh-how-head"><div><Eyebrow>Choose your path</Eyebrow><h2>Where do<br/><em>you fit in?</em></h2></div><p>Start with what you need, what you grow or how you can support agricultural operations.</p></div><div className="sh-how-path-grid">{[
 ["I'm a buyer","What to prepare as a buyer","/for-buyers","Farmers Market Vegetable Stand.jpg","Vegetable market"],
 ["I'm a farmer","How farm and supply review works","/for-farmers","Download Farmer With Produce Image - Farmer, Agriculture, Field _ StockCake.jpg","Farmer with produce"],
 ["I'm a partner","Explore responsible collaboration","/partnerships","Taiwanese Trade Delegation Tours Minnesota Soybean Farm Ahead of Harvest.jpg","Agricultural delegation"]
 ].map(([title,copy,href,image,alt])=><Link key={href} href={href} className="sh-how-path"><Image src={"/site-images/"+encodeURIComponent(image)} alt={alt} fill sizes="(max-width:800px) 92vw, 32vw" style={{objectFit:"cover"}}/><div><h3>{title}</h3><p>{copy}</p></div><span className="sh-how-path-arrow" aria-hidden="true">↗</span></Link>)}</div></section>
 <EditorialCTA eyebrow="The next practical step" title="Start with a real requirement or real supply."
 description="We'll help you understand the relevant process without claiming a price, buyer or delivery outcome before it has been assessed."
 primary={{label:"Contact SmartHub",href:"/contact"}} secondary={{label:"Browse products",href:"/products"}}/>
 </div></PublicShell>}
