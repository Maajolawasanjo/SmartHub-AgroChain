import Link from "next/link";
import {SupportTopics} from "@/components/public/support-topics";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {Eyebrow,EditorialCTA} from "@/components/public/editorial";
export const metadata:Metadata={title:"Help & Support | SmartHub Agrochain",description:"Find help with buyer sourcing enquiries, farmer participation, accounts, delivery concerns and platform access. Contact SmartHub Agrochain through the appropriate channel."};
const subjects=[
 {title:"Buyer sourcing",text:"How to describe your agricultural requirement, confirm specifications and understand quotation or delivery steps.",href:"/for-buyers",link:"Buyer guide"},
 {title:"Farmer participation",text:"What farm information helps, how expected supply differs from available produce and what review means.",href:"/for-farmers",link:"Farmer guide"},
 {title:"Account & login",text:"Questions about verification, secure sign-in or account recovery. Use the official account flows; never share passwords or one-time codes.",href:"/login",link:"Account sign-in"},
 {title:"An existing sourcing case",text:"If you have an authenticated account, the private support area keeps a case-specific conversation and recorded responses.",href:"/support",link:"Open my support cases"},
 {title:"Policies & privacy",text:"Find information about privacy, terms and responsible data handling.",href:"/privacy",link:"Read privacy status"},
 {title:"Partnership questions",text:"Discuss an operational, logistics, field network or technical collaboration, subject to review.",href:"/partnerships",link:"Partnerships"}
];
export default function Help(){return <PublicShell><div className="editorial-service editorial-service-help">
 <section className="editorial-hero"><div className="container editorial-section"><Eyebrow>SmartHub Agrochain help center</Eyebrow>
  <div style={{maxWidth:850}}><h1 className="service-display-heading">Clear answers. <em>A useful next step.</em></h1>
   <p style={{fontSize:18,lineHeight:1.85,color:"#506a5a",maxWidth:740}}>Find the right information about agricultural sourcing, farmer participation, account access and operational support. Public enquiries and private customer cases are separate channels.</p>
  </div>
  <div className="editorial-actions"><Link href="/faq" className="editorial-button editorial-button-primary">Frequently asked questions <span aria-hidden="true">↗</span></Link>
   <Link href="/contact" className="editorial-button editorial-button-secondary">Contact SmartHub Agrochain</Link></div></div></section>
 <section className="container sh-help-topics"><div className="sh-buy-head"><div><Eyebrow>Choose a topic</Eyebrow><h2>How can<br/><em>we help?</em></h2></div><p>Find the right guidance for your sourcing, participation or account questions.</p></div><SupportTopics subjects={subjects}/></section>
 <section className="sh-help-private"><div className="container sh-help-private-grid"><div className="sh-buy-copy"><Eyebrow>For current users</Eyebrow><h2>Need personal<br/><em>assistance?</em></h2><p>Sign in to your workspace to get help with a specific order, shipment, payment or payout. Include the relevant case reference and details of the issue.</p><Link href="/support" className="sh-model-cta">Open a private support case <span aria-hidden="true">↗</span></Link></div><aside className="sh-help-security"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"/></svg><h3>Your security comes first.</h3><p>Never share your password, OTP or card PIN in a support message.</p><p>Payment and delivery concerns are resolved using the appropriate verified records.</p></aside></div></section>
 <section className="container sh-home-faq"><div><Eyebrow>Popular questions</Eyebrow><h2>Quick<br/><em>answers.</em></h2><p>Find useful next steps for common support needs.</p><Link href="/faq" className="editorial-inline-link">View all questions ↗</Link></div><div className="sh-faq-list">{[
 ["How do I access my account?","Use the official sign-in page and follow the available account recovery process if you cannot access your workspace."],
 ["How do I submit a sourcing request?","Start through your buyer workspace or contact the sourcing team with the commodity, quantity, quality and delivery requirements."],
 ["How is my payment verified?","Payment confirmation requires independent provider verification. Contact private support if a payment remains under review."],
 ["How do I report a delivery issue?","Open a private support case with your order or shipment reference and the details of the discrepancy."]
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{a}</p></div></details>)}</div></section>
 <EditorialCTA eyebrow="Still have a question?" title="We'll point you toward the right process."
 description="For public information, send an enquiry through the available contact channel. For private cases, sign into your secure support workspace."
 primary={{label:"Contact SmartHub Agrochain",href:"/contact"}} secondary={{label:"Read the FAQ",href:"/faq"}}/>
 </div></PublicShell>}
