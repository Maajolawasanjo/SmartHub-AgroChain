import Link from "next/link";
import {compactWorkspaceNavigation,matchesWorkspacePath,type WorkspaceRole} from "./navigation";
export function SectionNavigation({role,section,path,preview=false,children}:{role:WorkspaceRole;section:string;path:string;preview?:boolean;children:React.ReactNode}){
 const g=compactWorkspaceNavigation(role).find(x=>x.label===section);if(!g||g.items.length<2)return <>{children}</>;
 const href=(p:string)=>preview?"/auth-preview/journey?role="+role+"&view="+encodeURIComponent(p):p;
 const settings=section==="Settings";
 const items=settings?[...g.items,...[{href:"/account/security/email",label:"Change email"},{href:"/account/security/phone",label:"Change phone"},{href:"/account/sessions",label:"Sessions"},{href:"/workspace/"+role.toLowerCase().replaceAll("_","-")+"/privacy",label:"Privacy notice"},{href:"/workspace/"+role.toLowerCase().replaceAll("_","-")+"/terms",label:"Terms of service"}]]:g.items;
 return <div className={settings?"sh-settings-layout":"sh-section-layout"}><nav className={settings?"sh-settings-nav":"sh-section-tabs"} aria-label={section}>{items.map((item,i)=><Link key={item.href} href={href(item.href)} className={matchesWorkspacePath(path,item.href)?"is-selected":""} aria-current={matchesWorkspacePath(path,item.href)?"page":undefined}>{section==="Requests"?(i===0?"My requests":"Quotations"):section==="Orders"?(i===0?"Orders":"Shipments"):item.label==="Business Profile & Settings"?"Business profile":item.label==="My Profile"?"Personal profile":item.label}</Link>)}</nav><div className="sh-section-body">{children}</div></div>;
}
