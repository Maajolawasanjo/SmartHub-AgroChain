import Link from "next/link";
import Image from "next/image";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {Eyebrow,EditorialCTA} from "@/components/public/editorial";
export const metadata:Metadata={
 title:"For Farmers | Structured Market Access with SmartHub Agrochain",
 description:"Learn how farmers participate in SmartHub Agrochain: farm profile, crop declarations, verification, suitable buyer demand and independently approved commercial terms."
};
const farmerJourney=[
 {n:"01",title:"Tell us about your farm",copy:"Create your farmer profile with accurate contact details, location, farm information and the crops you produce."},
 {n:"02",title:"Describe your crops responsibly",copy:"Record what is being grown and expected harvest separately from produce that already physically exists. The distinction matters for real commitments."},
 {n:"03",title:"Complete relevant review",copy:"Farm and crop information may require documentation, Field Agent visits and Operations review. A registered account is not an approved supply lot."},
 {n:"04",title:"Consider a sourcing opportunity",copy:"When a genuine buyer requirement is suitable, SmartHub Agrochain may propose participation under specific availability and commercial conditions."},
 {n:"05",title:"Agree terms and confirm outcomes",copy:"Supplier purchase terms require your consideration and independent approvals. A buyer's payment, delivery completion and farmer settlement are separate, recorded steps."}
];
export default function Farmers(){return <PublicShell><div className="editorial-information editorial-info-for-farmers">
 <PageIntroduction variant={"farmers"} kicker={"For farmers & producers"} first={"Your harvest."} second={"A clearer route to market."} description={"Present your farm information and supply for consideration against suitable buyer demand."} primary={{"label":"Explore participation","href":"/contact?interest=farmer"}} secondary={{"label":"How sourcing works","href":"/how-it-works"}} image={"/site-images/Download%20Farmer%20With%20Produce%20Image%20-%20Farmer%2C%20Agriculture%2C%20Field%20_%20StockCake.jpg"}/>
 <section className="container sh-farm-intro"><div className="sh-farm-copy"><Eyebrow>Built for farmers</Eyebrow><h2>Your harvest.<br/><em>New opportunities.</em></h2><p>Make your crops, harvest timing and available supply easier to understand, so suitable buyer requirements can be considered against what you actually grow.</p><Link href="/product" className="sh-journey-cta">Explore the farmer workspace <span aria-hidden="true">↗</span></Link></div><figure className="sh-farm-portrait"><Image src="/site-images/Farmer%20opportunities.jpg" alt="Farmer and agricultural produce" fill sizes="(max-width:800px) 92vw, 46vw" style={{objectFit:"cover"}}/></figure></section>
 <section className="sh-farm-story"><div className="container"><div className="sh-farm-story-head"><Eyebrow>Your participation journey</Eyebrow><h2>From your farm<br/><em>to the market.</em></h2><p>Five meaningful stages, from registering your farm to agreeing commercial terms and recording outcomes.</p></div><ol className="sh-farm-chapters">{farmerJourney.map((step,i)=><li key={step.n} className="sh-farm-chapter"><figure><Image src={"/site-images/"+encodeURIComponent(["Tell us about your farm..jpg","Present your supply..jpg","Field verification.jpg","Harvest and supply.jpg","Supply coordination.jpg"][i])} alt={["Farm registration","Agricultural supply","Field verification","Harvest and supply","Supply coordination"][i]} fill sizes="(max-width:800px) 92vw, 50vw" style={{objectFit:"cover"}}/></figure><div className="sh-farm-chapter-copy"><span className="sh-farm-chapter-number" aria-hidden="true">{step.n}</span><span className="sh-farm-stage">STAGE {step.n}</span><h3>{["Tell us about your farm.","Present your supply.","Complete the review.","Explore suitable opportunities.","Agree terms and confirm outcomes."][i]}</h3><p>{step.copy}</p></div></li>)}</ol></div></section>
 <section className="sh-farm-prep"><div className="container"><div className="sh-farm-head"><div><Eyebrow>Prepare for participation</Eyebrow><h2>Get your<br/><em>farm ready.</em></h2></div><p>Have these details ready to help SmartHub Agrochain understand your farm and assess suitable supply. Private farmer contact details are not published in an open buyer directory.</p></div><div className="sh-farm-prep-grid">{[
 ["Farm location","Current contact details and farm location.","M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6"],
 ["Crop information","Commodity type and variety.","M12 21V10 M12 14C3 14 3 4 3 4c9 0 9 10 9 10 M12 11c0-7 9-8 9-8s1 8-9 8"],
 ["Harvest timeline","Expected harvest window.","M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6"],
 ["Available quantity","Separate expected from physically available produce.","M12 3v18 M5 6h14 M5 6l-3 9h6z M19 6l-3 9h6z M7 21h10"],
 ["Quality and storage","Quality, packaging and storage conditions.","M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10"],
 ["Supporting evidence","Field or ownership evidence when requested.","M6 3h9l3 3v15H6z M14 3v5h4 M9 14l2 2 4-4"]
 ].map(([title,copy,icon])=><article key={title} className="sh-farm-prep-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
 <section className="sh-farm-commercial"><div className="container"><Eyebrow>A relationship built on responsibility</Eyebrow><div className="sh-farm-commercial-lead"><h2>Your supply.<br/>Your decision.<br/><em>Clearer records.</em></h2><p>You retain your business judgment. Supplier terms are agreed separately from buyer quotations, and payment depends on accepted supply, approved obligations and independent verification.</p></div><div className="sh-farm-commercial-grid">{[
 ["Agreed terms","Consider supplier purchase terms before making a commitment."],
 ["Accepted supply","Purchase obligations reflect actual accepted produce and approved conditions."],
 ["Verified settlement","Payments are recorded independently. Disputes and shortages require review."]
 ].map(([title,copy],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div><Link href="/faq" className="sh-model-cta">Read participation FAQs <span aria-hidden="true">↗</span></Link></div></section>
 <section className="container sh-home-faq sh-farm-faq"><div><Eyebrow>Farmer questions</Eyebrow><h2>Before<br/><em>you join.</em></h2><p>Understand how participation, sourcing opportunities and settlement work.</p><Link href="/faq" className="editorial-inline-link">View all questions <span aria-hidden="true">↗</span></Link></div><div className="sh-faq-list">{[
 ["Do I have to harvest before joining?","No. Expected and actual supply can be recorded separately. Only physically confirmed supply can satisfy a committed order."],
 ["Who sets the price for my produce?","Specific farmer purchase terms require consideration and approval. The buyer quotation is not necessarily the farmer purchase price."],
 ["Can buyers contact me directly?","SmartHub Agrochain coordinates sourcing and buyer interactions rather than publishing an open farmer contact directory."],
 ["Does joining guarantee a buyer or payment?","No. Participation does not guarantee a buyer, fixed return or payout. Settlement depends on accepted supply, approved terms and verified payment."]
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{a}</p></div></details>)}</div></section>
 <EditorialCTA eyebrow="Growing with clarity" title="Tell us about your farm and the crops you produce."
  description="Start a conversation about suitable participation and which information helps SmartHub Agrochain assess genuine agricultural supply."
  primary={{label:"Contact the farmer team",href:"/contact?interest=farmer"}} secondary={{label:"Understand the process",href:"/how-it-works"}}/>
 </div></PublicShell>}
