import {BrandIcon} from "@/components/ui/brand-icon";
import Link from "next/link";
const explore=[
 ["Platform","/product"],["How it works","/how-it-works"],["Published products","/products"],
 ["About us","/about"],["Insights","/insights"]
] as const;
const participate=[
 ["For buyers","/for-buyers"],["For farmers","/for-farmers"],["Partnerships","/partnerships"],
 ["Discuss sourcing","/contact?interest=buyer"],["Contact us","/contact"]
] as const;
const information=[
 ["Help center","/help"],["Frequently asked questions","/faq"],["Privacy status","/privacy"],
 ["Terms of use","/terms"],["Cookie policy","/cookies"],["Accessibility","/accessibility"]
] as const;
export function SiteFooter(){return <footer className="public-footer">
 <div className="container public-footer-grid">
  <div><Link href="/" className="public-footer-logo"><BrandIcon/> <span>SmartHub Agrochain</span></Link>
   <p>Building a clearer route between real agricultural demand and reviewed supply.</p>
   <p className="public-footer-caption">Managed sourcing · Nigeria</p>
   <p className="public-footer-caption">Service and geographic availability are confirmed for each sourcing case.</p>
  </div>
  <div><h2>Explore</h2><nav aria-label="Explore SmartHub Agrochain">{explore.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</nav></div>
  <div><h2>Participate</h2><nav aria-label="Participation links">{participate.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</nav></div>
  <div><h2>Information</h2><nav aria-label="Information and policies">{information.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</nav>
   <a href="mailto:info@smarthubagrochain.online">info@smarthubagrochain.online</a></div>
 </div>
 <div className="container public-footer-base"><span>© {new Date().getFullYear()} SmartHub Agrochain. All rights reserved.</span><span>From the field to real demand.</span></div>
 <div className="sh-footer-wordmark" aria-hidden="true"><span>SmartHub</span><span>Agrochain</span></div>
 </footer>;}
