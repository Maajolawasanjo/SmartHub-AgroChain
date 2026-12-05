import {BrandIcon} from "@/components/ui/brand-icon";
import Link from "next/link";
import { BrandLink } from "./ui/brand";
const nav=[
 ["Platform","/product"],["How it works","/how-it-works"],
 ["For buyers","/for-buyers"],["For farmers","/for-farmers"],
 ["Products","/products"],["About us","/about"],["Contact","/contact"]
] as const;
export function SiteHeader(){
 return <header className="public-header">
  <div className="container public-header-inner">
   <Link href="/" className="public-logo" aria-label="SmartHub AgroChain: homepage"><BrandIcon/><span className="sh-brand-name">SmartHub <span>AgroChain</span></span></Link>
   <nav className="public-desktop-nav" aria-label="Primary navigation">
    {nav.map(([name,path])=><Link key={path} href={path}>{name}</Link>)}
   </nav>
   <div className="public-actions"><Link href="/login" className="public-login">Sign in</Link>
    <BrandLink variant="primary" className="action action-primary" href="/signup">Sign up <span aria-hidden="true">→</span></BrandLink>
   </div>
   <details className="public-mobile-menu"><summary aria-label="Open website navigation">Menu <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 8h16M4 16h16"/></svg></summary>
    <nav aria-label="Mobile navigation">{nav.map(([name,path])=><Link key={path} href={path}>{name}</Link>)}
     <Link href="/partnerships">Partnerships</Link><Link href="/insights">Insights</Link>
     <Link href="/login">Sign in</Link>
     <Link className="public-menu-cta" href="/signup">Sign up <span aria-hidden="true">→</span></Link>
    </nav></details>
  </div>
 </header>;
}
