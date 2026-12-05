import Link from "next/link";
import {WorkspaceIcon} from "./icons";
import {compactWorkspaceNavigation,type WorkspaceRole} from "./navigation";
export function workspaceHubPath(role:WorkspaceRole,label:string){return "/workspace/"+role.toLowerCase().replaceAll("_","-")+"/"+encodeURIComponent(label.toLowerCase().replaceAll(" & ","-").replaceAll(" ","-"));}
export function findWorkspaceHub(role:WorkspaceRole,path:string){return compactWorkspaceNavigation(role).find(g=>g.items.length>1&&workspaceHubPath(role,g.label)===path);}
export function WorkspaceHub({role,path,preview=false}:{role:WorkspaceRole;path:string;preview?:boolean}){
 const group=findWorkspaceHub(role,path);if(!group)return null;
 const href=(p:string)=>preview?"/auth-preview/journey?role="+role+"&view="+encodeURIComponent(p):p;
 return <section className="sh-workspace-hub" aria-label={group.label}>{group.items.map(item=><Link className="sh-hub-row" href={href(item.href)} key={item.href}><span className="sh-hub-icon"><WorkspaceIcon name={item.icon} size={21}/></span><strong>{item.label}</strong><span className="sh-hub-arrow" aria-hidden="true">›</span></Link>)}</section>;
}
