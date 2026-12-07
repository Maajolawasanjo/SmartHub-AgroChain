import Link from "next/link";
import Image from "next/image";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialCTA,Eyebrow} from "@/components/public/editorial";
export const metadata:Metadata={title:"Partnerships | Collaborate with SmartHub Agrochain",description:"Explore responsible collaboration with SmartHub Agrochain across field verification, logistics, agricultural quality, technology and Nigerian agribusiness."};
const opportunities=[
 {n:"01",title:"Field networks and agricultural expertise",copy:"Discuss suitable farm documentation, field-visit practices, locally informed crop information and responsible evidence collection."},
 {n:"02",title:"Logistics and fulfilment services",copy:"Explore practical pickup, transport, handling and receipt workflows, with independently recorded evidence and agreed responsibilities."},
 {n:"03",title:"Quality and commodity specialists",copy:"Help establish clear, understandable criteria for commodity variation, grade, storage and inspection without unverified quality guarantees."},
 {n:"04",title:"Technology and ecosystem collaborators",copy:"Discuss integrations, digital recordkeeping, operational research and service improvements that support actual sourcing processes."}
];
export default function Partnerships(){return <PublicShell><div className="editorial-information editorial-info-partnerships">
 <PageIntroduction variant={"partners"} kicker={"Partnerships"} first={"Better agriculture."} second={"Built together."} description={"Explore collaboration across field services, quality, logistics, technology and procurement."} primary={{"label":"Discuss a partnership","href":"/contact?interest=partner"}} secondary={{"label":"About SmartHub Agrochain","href":"/about"}}/>
 <section className="container sh-buy-procurement sh-partner-intro"><div className="sh-buy-copy"><Eyebrow>The power of collaboration</Eyebrow><h2>Stronger<br/><em>together.</em></h2><p>Agricultural expertise, technology and operational capabilities all contribute to a better-coordinated supply chain. SmartHub Agrochain brings these capabilities together through managed sourcing and clearly assigned responsibilities.</p><Link href="/how-it-works" className="editorial-inline-link">Explore our process <span aria-hidden="true">↗</span></Link></div><figure className="sh-partner-portrait"><Image src="/site-images/Stronger%20together.jpg" alt="Agricultural collaboration" fill sizes="(max-width:800px) 92vw, 50vw" style={{objectFit:"cover"}}/></figure></section>
 <section className="sh-partner-areas"><div className="container"><div className="sh-buy-head"><div><Eyebrow>Areas for collaboration</Eyebrow><h2>Where we can<br/><em>work together.</em></h2></div><p>Explore how your expertise and operational capabilities could contribute to the sourcing process.</p></div><div className="sh-partner-gallery">{opportunities.map((o,i)=><article key={o.n} className="sh-partner-tile"><Image src={"/site-images/"+encodeURIComponent(["Field networks & expertise.jpg","Logistics & fulfilment.jpg","Quality & commodity specialists.jpg","Technology & ecosystem collaborators.jpg"][i])} alt={o.title} fill sizes="(max-width:800px) 92vw, 55vw" style={{objectFit:"cover"}}/><div><span>0{i+1}</span><h3>{o.title}</h3><p>{o.copy}</p></div></article>)}</div></div></section>
 <section className="container sh-partner-approach"><div className="sh-buy-copy"><Eyebrow>How to approach us</Eyebrow><h2>Start a meaningful<br/><em>conversation.</em></h2><p>Tell us about your organization and the collaboration you have in mind. Proposals are reviewed against relevant operational needs and capabilities.</p><Link href="/contact?interest=partner" className="sh-journey-cta">Discuss a partnership <span aria-hidden="true">↗</span></Link></div><ol className="sh-partner-brief">{[
 ["Who you are","Organization and professional background","M3 21V7l9-4 9 4v14M7 21v-5h10v5M7 10h2m6 0h2"],
 ["Where you operate","Geographic coverage and availability","M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6"],
 ["What you offer","Services and operational capabilities","M3 7h18v14H3z M8 7V3h8v4 M3 12h18"],
 ["Your credentials","Relevant experience and documentation","M6 3h9l3 3v15H6z M14 3v5h4 M9 14l2 2 4-4"],
 ["Your proposal","The type of collaboration you envisage","M3 8h18v12H3z M3 8l9 7 9-7"]
 ].map(([title,copy,icon])=><li key={title}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol></section>
 <section className="sh-partner-principles"><div className="container"><Eyebrow>How we work together</Eyebrow><h2>Clear commitments.<br/>Shared responsibility.<br/><em>Better coordination.</em></h2><div className="sh-partner-principle-grid">{[
 ["Defined scope","Geographic coverage and operational responsibilities."],
 ["Quality responsibilities","Agreed quality criteria and evidence requirements."],
 ["Data confidentiality","Appropriate consent and responsible information handling."],
 ["Commercial accountability","Documented commercial and financial responsibilities."]
 ].map(([title,copy],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
 <EditorialCTA eyebrow="Start a conversation" title="Have a practical way to strengthen agricultural sourcing?"
  description="Tell us about your organization, your operating region and the collaboration you have in mind."
  primary={{label:"Contact the partnerships team",href:"/contact?interest=partner"}} secondary={{label:"Read our approach",href:"/about"}}/>
 </div></PublicShell>}
