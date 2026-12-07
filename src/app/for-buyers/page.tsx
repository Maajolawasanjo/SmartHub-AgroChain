import Link from "next/link";
import Image from "next/image";
import {BuyerJourney} from "@/components/public/buyer-journey";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {Eyebrow,EditorialCTA} from "@/components/public/editorial";
export const metadata:Metadata={
 title:"For Buyers | Agricultural Sourcing with SmartHub Agrochain",
 description:"Source grains, legumes, roots and agricultural products through a structured SmartHub Agrochain sourcing request, independently reviewed supply and an approved quotation."
};
const stages=[
 {n:"01",title:"Define the requirement",text:"Name the commodity and variety, target quantity, desired quality, delivery location and preferred timing. Include your business constraints so the brief is actionable."},
 {n:"02",title:"Review and source",text:"SmartHub Agrochain Operations assesses the request and considers supply information from reviewed farmers and other authorized channels. Potential supply is not an automatic match."},
 {n:"03",title:"Receive clear terms",text:"Suitable supply is presented through an official quotation covering the approved commercial terms. You choose whether to accept; a draft or discussion does not create an order."},
 {n:"04",title:"Confirm and coordinate",text:"Where an order progresses, payment requires independent provider verification. Delivery arrangements, evidence and expected quantities are tracked separately."},
 {n:"05",title:"Receive and report",text:"Confirm quantities physically received. A shortage or delivery issue goes into review; it does not disappear because a shipment was marked arrived."}
];
const buyerTypes=["Food processors & manufacturers","Restaurants, hotels & caterers","Retail and wholesale distributors","Institutions and organized procurement teams"];
export default function Buyers(){return <PublicShell><div className="editorial-information editorial-info-for-buyers">
 <PageIntroduction variant={"buyers"} kicker={"For buyers & procurement teams"} first={"Source with clarity."} second={"Buy with confidence."} description={"From a precise requirement to an agreed delivery, SmartHub Agrochain helps businesses coordinate agricultural sourcing."} primary={{"label":"Discuss sourcing","href":"/contact?interest=buyer"}} secondary={{"label":"Browse commodities","href":"/products"}} image={"/site-images/Farmers%20Market%20Vegetable%20Stand.jpg"}/>
 <section className="container sh-buy-procurement"><figure className="sh-buy-procurement-photo"><Image src="/site-images/Source%20smarter.jpg" alt="Agricultural procurement and produce sourcing" fill sizes="(max-width:800px) 92vw, 48vw" style={{objectFit:"cover"}}/></figure><div className="sh-buy-copy"><Eyebrow>Smarter procurement</Eyebrow><h2>Source smarter.<br/><em>Buy better.</em></h2><p>Start with what your business actually needs. SmartHub Agrochain helps structure your sourcing requirements, assess suitable supply and coordinate approved next steps.</p><ul className="sh-buy-specs">{["Product variety and specifications","Quality, quantity and packaging","Delivery location and timing","Commercial terms and inspection"].map(x=><li key={x}><span aria-hidden="true">✓</span>{x}</li>)}</ul><Link href="/contact?interest=buyer" className="sh-journey-cta">Discuss your requirements <span aria-hidden="true">↗</span></Link></div></section>
 <section className="sh-buy-journey"><div className="container"><div className="sh-buy-head"><div><Eyebrow>Step by step</Eyebrow><h2>Your sourcing<br/><em>journey.</em></h2></div><p>Five practical stages, from defining your requirements to confirming what actually arrives.</p></div><BuyerJourney stages={stages}/></div></section>
 <section className="container sh-buy-industries"><div className="sh-buy-head"><div><Eyebrow>Who we serve</Eyebrow><h2>Built for<br/><em>your business.</em></h2></div><p>From food production to organized procurement, every business starts with a different set of sourcing needs.</p></div><div className="sh-buy-industry-grid">{buyerTypes.map((title,i)=><article className="sh-buy-industry" key={title}><Image src={"/site-images/"+encodeURIComponent(["Food processors & manufacturers.jpg","Restaurants, hotels & caterers.jpg","Retail & wholesale distributors.jpg","Institutional buyers.jpg"][i])} alt={title} fill sizes="(max-width:800px) 92vw, 55vw" style={{objectFit:"cover"}}/><div className="sh-buy-industry-label"><h3>{title}</h3></div></article>)}</div></section>
 <section className="sh-buy-visibility"><div className="container sh-buy-visibility-grid"><div className="sh-buy-copy"><Eyebrow>Buyer visibility</Eyebrow><h2>Visibility at<br/><em>every stage.</em></h2><p>Keep requirements, approved quotations, verified payments and physical delivery evidence connected to the sourcing case. Reported issues retain their own review trail.</p><Link href="/how-it-works" className="sh-model-cta">See the operating process <span aria-hidden="true">↗</span></Link></div><div className="sh-buy-workspace"><div className="sh-buy-workspace-head"><span className="sh-buy-workspace-brand">SmartHub <small>AGROCHAIN</small></span><span>Buyer workspace</span></div><div className="sh-buy-workspace-body"><h3>Know where your sourcing stands.</h3><div className="sh-buy-feature-grid">{[
 ["Sourcing requests","Requirements and specifications","M6 3h9l3 3v15H6z M14 3v5h4 M9 12h6 M9 16h6"],
 ["Quotation review","Commercial terms before commitment","M5 3h14v18H5z M8 8h8 M8 12h8 M9 16l2 2 4-4"],
 ["Delivery tracking","Shipment arrangements and evidence","M2 6h13v12H2z M15 10h4l3 4v4h-7 M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4"],
 ["Receipt confirmation","Actual quantities and discrepancies","M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"]
 ].map(([title,desc,icon])=><article key={title}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg><h4>{title}</h4><p>{desc}</p></article>)}</div></div></div></div></section>
 <section className="container sh-home-faq sh-buy-faq"><div><Eyebrow>Buyer questions</Eyebrow><h2>Before<br/><em>you buy.</em></h2><p>Understand the essentials before starting a sourcing request.</p><Link href="/faq" className="editorial-inline-link">Read all buyer questions <span aria-hidden="true">↗</span></Link></div><div className="sh-faq-list">{[
 ["Can my business request a product not yet in the catalogue?","Yes. A structured sourcing request may include commodities outside the published catalogue, subject to review."],
 ["When will I know the price?","An official reviewed quotation sets out applicable commercial terms. Published category information is not a binding quote."],
 ["Who coordinates delivery?","Delivery or collection arrangements are specified for the individual sourcing case. SmartHub Agrochain's operations workflow records agreed milestones."]
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{a}</p></div></details>)}</div></section>
 <EditorialCTA eyebrow="For procurement teams" title="Tell us what you need to source."
 description="Start with the product, quantity, location and timing. We'll explain how the SmartHub Agrochain sourcing process applies to your requirement."
 primary={{label:"Discuss your requirement",href:"/contact?interest=buyer"}} secondary={{label:"Explore commodities",href:"/products"}}/>
 </div></PublicShell>}
