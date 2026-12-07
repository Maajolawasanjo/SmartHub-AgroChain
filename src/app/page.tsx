import Link from "next/link";
import {ProcessTimeline} from "@/components/public/process-timeline";
import Image from "next/image";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialPhoto,SectionLead,Eyebrow,EditorialCTA,managedSteps} from "@/components/public/editorial";

export const metadata:Metadata={
 title:"SmartHub Agrochain | Agricultural Technology & Sourcing in Nigeria",
 description:"SmartHub Agrochain connects farmers, agricultural buyers and businesses in Nigeria through technology-enabled sourcing, market access and supply-chain coordination.",
 openGraph:{title:"SmartHub Agrochain: From the field to real demand",description:"Managed agricultural sourcing built around real requirements, verified information and accountable fulfilment.",type:"website"}
};
const audiences=[
 {label:"For agricultural buyers",heading:"Source with a plan, not guesswork.",copy:"Define what you need, receive reviewed sourcing information and follow agreed steps from quotation through delivery.",href:"/for-buyers",link:"Explore buyer sourcing",visual:"harvest" as const},
 {label:"For farmers & producers",heading:"Give your supply a clearer path.",copy:"Build a structured farm profile, distinguish expected harvest from available produce and consider suitable demand when reviewed.",href:"/for-farmers",link:"See the farmer journey",visual:"grower" as const},
 {label:"For collaborators",heading:"Make the value chain work together.",copy:"Field teams, logistics businesses and agribusiness partners can discuss operational collaboration through SmartHub Agrochain.",href:"/partnerships",link:"Explore partnerships",visual:"produce" as const}
];
const assurances=[
 {number:"01",title:"Real requirements first",copy:"Buyers describe the actual commodity, volume, quality and delivery needs before a supply commitment is considered."},
 {number:"02",title:"Reviewed information",copy:"Farmer identity, reported stock and field evidence are treated as distinct checks, not interchangeable promises."},
 {number:"03",title:"Accountable execution",copy:"Quotations, verified payments, delivery evidence, receipt confirmations and supplier obligations each have their own state."}
];
const commodityGroups=[
 {title:"Grains & cereals",examples:"Maize · Rice · Sorghum · Millet",symbol:"G"},
 {title:"Legumes & oilseeds",examples:"Soybeans · Groundnuts · Beans",symbol:"L"},
 {title:"Roots & tubers",examples:"Cassava · Yam · Sweet potato",symbol:"R"}
];
export default function Home(){
 return <PublicShell><div className="editorial-home">
  <section className="sh-immersive-hero" aria-labelledby="home-hero-title">
   <div className="sh-immersive-image" aria-hidden="true"/>
   <div className="container sh-immersive-content">
    <h1 id="home-hero-title"><span>Connecting Farms</span><span>to Markets.</span></h1>
    <div className="sh-immersive-bottom">
     <p>Building a smarter, more connected agricultural supply chain across Nigeria.</p>
     <div className="sh-immersive-actions">
      <Link className="sh-immersive-primary" href="/signup?role=buyer">Start a Buyer Request <span aria-hidden="true">↗</span></Link>
      <Link className="sh-immersive-secondary" href="/signup?role=farmer">Join as a Farmer <span aria-hidden="true">↗</span></Link>
     </div>
     <a className="sh-immersive-scroll" href="#why-smarthub"><span aria-hidden="true">↓</span> Explore more</a>
    </div>
   </div>
  </section>

  <section id="why-smarthub" className="container editorial-section editorial-problem">
   <div className="editorial-problem-heading"><Eyebrow>Why the connection matters</Eyebrow>
    <h2><span>Better markets.</span><span>Clearer sourcing.</span><span>Stronger connections.</span></h2></div>
   <div className="editorial-problem-body"><p>Farmers need reliable markets for their harvests. Buyers need confidence in the quality, quantity and delivery of agricultural produce.</p>
    <p>SmartHub Agrochain brings both sides together through clearer information, reviewed supply and coordinated sourcing.</p>
    <Link className="editorial-inline-link" href="/about">Why we're building SmartHub Agrochain <span aria-hidden="true">↗</span></Link>
   </div>
  </section>
  <section className="sh-value-chain" aria-labelledby="value-chain-title">
 <div className="container sh-value-chain-inner">
  <div className="sh-value-chain-intro"><div><Eyebrow>The agricultural value chain</Eyebrow><h2 id="value-chain-title">Different roles.<br/><span>One connected chain.</span></h2></div><p>SmartHub Agrochain brings buyers, farmers and collaborators together through a managed sourcing process, with clear responsibilities at every stage.</p></div>
  <div className="sh-value-chain-grid">{audiences.map((a,i)=><article className="sh-value-chain-card" key={a.href}>
   <Link className="sh-value-chain-photo" href={a.href} aria-label={a.link}><Image src={["/site-images/Farmers Market Vegetable Stand.jpg","/site-images/Download Farmer With Produce Image - Farmer, Agriculture, Field _ StockCake.jpg","/site-images/Taiwanese Trade Delegation Tours Minnesota Soybean Farm Ahead of Harvest.jpg"][i]} alt={["Illustrative vegetable market display","Illustrative farmer with produce","Illustrative agricultural delegation visiting a farm"][i]} fill sizes="(max-width: 760px) 92vw, 32vw" style={{objectFit:"cover"}}/><span className="sh-value-chain-number">0{i+1}</span></Link>
   <div className="sh-value-chain-copy"><span className="sh-value-chain-label">{a.label}</span><h3>{["Buy with clarity.","Grow with purpose.","Build together."][i]}</h3><p>{a.copy}</p><Link className="sh-value-chain-link" href={a.href}>{a.link}<span aria-hidden="true">↗</span></Link></div>
  </article>)}</div>
 </div>
 </section>
  <section className="sh-journey-section" aria-labelledby="sh-journey-title">
   <div className="container"><ProcessTimeline steps={managedSteps}/></div>
  </section>
  <section className="sh-operating-model" aria-labelledby="sh-model-title">
 <div className="container sh-model-inner">
  <div className="sh-model-heading"><Eyebrow>The SmartHub Agrochain operating model</Eyebrow><h2 id="sh-model-title">Beyond connections.<br/><em>Built for coordination.</em></h2></div>
  <div className="sh-model-spread">
   <figure className="sh-model-photo"><Image src="/site-images/Corn harvest_ Unloading a bumper crop of corn….jpg" alt="Agricultural equipment unloading a corn harvest" fill sizes="(max-width: 800px) 90vw, 55vw" style={{objectFit:"cover"}}/><div className="sh-model-photo-label"><span>From field to market</span><strong>Every step matters.</strong></div></figure>
   <div className="sh-model-content"><p>SmartHub Agrochain coordinates the decisions behind agricultural trade, from reviewed supply and agreed terms to delivery and settlement.</p>
    <ul className="sh-model-list"><li>Structured demand and quotations</li><li>Farmer and supply review</li><li>Shipment and receipt records</li><li>Supplier agreements and verified payments</li></ul>
    <Link href="/product" className="sh-model-cta">Inside the platform <span aria-hidden="true">↗</span></Link>
   </div>
  </div>
 </div>
 </section>
  <section className="container sh-principles"><div className="sh-principles-head"><div><Eyebrow>Our guiding principles</Eyebrow><h2>Built on trust.<br/><em>Driven by clarity.</em></h2></div><p>Know what has been reviewed, what remains uncertain and who is responsible for the next step.</p></div>
 <div className="sh-principles-grid">{assurances.map((x,i)=><article key={x.number} className="sh-principle"><span className="sh-principle-number" aria-hidden="true">{x.number}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={["M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h4","M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M15 15l6 6 M7 10l2 2 4-4","M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"][i]}/></svg><h3>{x.title}</h3><p>{x.copy}</p></article>)}</div></section>
 <section className="sh-commodity-spread"><div className="container"><div className="sh-commodity-head"><div><Eyebrow>Agricultural product discovery</Eyebrow><h2>From the soil<br/><em>to your business.</em></h2></div><p>Explore commodity categories, then discuss the variety, quality, volume and timing you need. Availability is confirmed separately.</p></div>
 <div className="sh-commodity-grid">{commodityGroups.map((g,i)=><Link className="sh-commodity-tile" href="/products" key={g.title}><div className="sh-commodity-art" aria-hidden="true">{i===0?<svg viewBox="0 0 160 160" fill="none"><path d="M80 145V30M80 116L45 84M80 96l35-32M80 76L45 44M80 56l26-32" stroke="#e9d7a1" strokeWidth="3"/>{[0,1,2,3].map(n=><g key={n} transform={"translate(0 "+(n*20)+")"}><ellipse cx="60" cy="48" rx="10" ry="22" fill="#d5a649" transform="rotate(-42 60 48)"/><ellipse cx="100" cy="42" rx="10" ry="22" fill="#e5c676" transform="rotate(42 100 42)"/></g>)}</svg>:i===1?<svg viewBox="0 0 160 160">{[0,1,2,3,4].map(n=><ellipse key={n} cx={40+n*19} cy={78+Math.sin(n*1.7)*31} rx="15" ry="25" fill={n%2?"#d5a649":"#a8c49b"} transform={"rotate("+(n*23-45)+" "+(40+n*19)+" "+(78+Math.sin(n*1.7)*31)+")"}/>)}</svg>:<svg viewBox="0 0 160 160"><path d="M78 35c-22 8-46 32-44 60s22 45 40 43c28-3 42-31 42-53 0-23-19-40-38-50z" fill="#d5a649"/><path d="M80 36c-4-21 11-27 31-30-2 22-13 32-31 30M77 35C55 34 43 21 42 8c22 1 37 11 35 27" fill="#a8c49b"/><path d="M49 83l12 5m30 17 11 5M68 119l9 3" stroke="#8b6531" strokeWidth="3" strokeLinecap="round"/></svg>}</div><div className="sh-commodity-tile-copy"><h3>{g.title}</h3><p>{g.examples}</p><span className="sh-commodity-arrow" aria-hidden="true">↗</span></div></Link>)}</div><div className="sh-commodity-bottom"><Link className="sh-journey-cta" href="/products">Explore our products <span aria-hidden="true">↗</span></Link></div></div></section>
 <section className="container sh-home-faq"><div><Eyebrow>Frequently asked questions</Eyebrow><h2>Good questions.<br/><em>Clear answers.</em></h2><p>Get to know the way SmartHub Agrochain works.</p><Link className="editorial-inline-link" href="/faq">View all questions <span aria-hidden="true">↗</span></Link></div><div className="sh-faq-list">{[
 ["What makes SmartHub Agrochain different from a marketplace?","SmartHub Agrochain operates as a sourcing intermediary. Buyers and farmers work through a coordinated process rather than an unrestricted direct-trading directory."],
 ["Does a product listing mean it is available?","No. Availability, quality, quantity and timing need to be checked for a specific requirement."],
 ["When does a request become an order?","Only after suitable supply, an approved quotation, acceptance and the required payment conditions have been confirmed."],
 ["Will joining guarantee a farmer a buyer?","No. Participation allows supply to be considered for relevant demand; commercial terms and availability remain subject to review."]
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{a}</p></div></details>)}</div></section>
  <EditorialCTA eyebrow="Your next step" title="Ready to talk about what agriculture could move next?"
   description="Tell us about your sourcing requirements, farm participation or potential partnership. Our process begins with understanding what you actually need."
   primary={{label:"Talk to SmartHub Agrochain",href:"/contact"}} secondary={{label:"Learn how it works",href:"/how-it-works"}}/>
 </div></PublicShell>;
}
