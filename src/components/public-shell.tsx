import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import {EditorialCTA} from "@/components/public/editorial";
export function PublicShell({children}:{children:React.ReactNode}){
 return <div className="public-editorial"><a className="public-skip-link" href="#main-content">Skip to content</a><SiteHeader/><main id="main-content" tabIndex={-1}>{children}</main><div className="sh-footer-fallback"><EditorialCTA eyebrow="Your next step" title="Let’s move agriculture forward." description="Talk to SmartHub about sourcing, farm participation or collaboration." primary={{label:"Talk to SmartHub",href:"/contact"}} secondary={{label:"How it works",href:"/how-it-works"}}/></div><SiteFooter/></div>;
}
