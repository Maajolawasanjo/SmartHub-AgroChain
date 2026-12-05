"use client";
import {BrandIcon} from "@/components/ui/brand-icon";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {compactWorkspaceNavigation,matchesWorkspacePath,workspaceMeta,type NavigationItem,type WorkspaceRole} from "./navigation";
import {WorkspaceIcon} from "./icons";

type Props={role:WorkspaceRole;displayName:string;title:string;description?:string;children:ReactNode;preview?:boolean};

function NavigationEntry({item,path,onNavigate,preview=false,role}:{item:NavigationItem;path:string;onNavigate:()=>void;preview?:boolean;role:WorkspaceRole}){
 const content=<><WorkspaceIcon name={item.icon}/><span className="workspace-nav-label">{item.label}</span></>;
 if(item.availability==="planned")return <span className="workspace-nav-item workspace-nav-item--planned" aria-disabled="true" title={`${item.label} — coming in a later phase`}>{content}<span className="workspace-nav-soon">Soon</span></span>;
 const active=matchesWorkspacePath(path,item.href);
 return <Link href={preview?"/auth-preview/journey?role="+role+"&view="+encodeURIComponent(item.href):item.href} className={`workspace-nav-item${active?" is-active":""}`} aria-current={active?"page":undefined} onClick={onNavigate}>{content}{active&&<span className="workspace-nav-current" aria-hidden="true"/>}</Link>;
}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(x=>x.charAt(0)).join("").toUpperCase()||"SH"}

export function DashboardChrome({role,displayName,title,description,children,preview=false}:Props){
 const menuButton=useRef<HTMLButtonElement>(null);
 const sidebar=useRef<HTMLElement>(null);
 const profilePanel=useRef<HTMLDivElement>(null);
 const profileTrigger=useRef<HTMLButtonElement>(null);
 const closeMenu=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 const [profileOpen,setProfileOpen]=useState(false);
 const currentPath=usePathname();
 const path=preview?workspaceMeta[role].home:currentPath||workspaceMeta[role].home;
 const meta=workspaceMeta[role];
 useEffect(()=>{setOpen(false);setProfileOpen(false)},[path]);
 useEffect(()=>{if(!open && !profileOpen)return;const handler=(event:KeyboardEvent)=>{
  if(event.key==="Escape"){
   if(open){setOpen(false);menuButton.current?.focus();}
   if(profileOpen){setProfileOpen(false);profileTrigger.current?.focus();}
  }
  if(event.key==="Tab" && open && sidebar.current){
   const focusable=Array.from(sidebar.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')).filter(el=>el.getClientRects().length>0);
   const first=focusable[0],last=focusable.at(-1);
   if(!first||!last)return;
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
 };window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler)},[open,profileOpen]);
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";closeMenu.current?.focus();return()=>{document.body.style.overflow=previous;}},[open]);
 useEffect(()=>{if(!profileOpen)return;const onPointer=(event:PointerEvent)=>{if(profilePanel.current && !profilePanel.current.contains(event.target as Node))setProfileOpen(false)};document.addEventListener("pointerdown",onPointer);return()=>document.removeEventListener("pointerdown",onPointer)},[profileOpen]);
 const navigate=()=>{setOpen(false);setProfileOpen(false)};
 const groups=compactWorkspaceNavigation(role);
 const [expanded,setExpanded]=useState<string|null>(null);
 const [previewPath,setPreviewPath]=useState("");
 useEffect(()=>{if(preview)setPreviewPath(new URLSearchParams(window.location.search).get("view")||workspaceMeta[role].home);},[preview,role,title]);
 const activePath=preview?previewPath||path:path;
 return <div className="workspace-layout" data-workspace-role={role}>
  <a className="workspace-skip" href="#main-workspace">Skip to main content</a>
  {open&&<button type="button" className="workspace-overlay" aria-label="Close navigation" onClick={()=>{setOpen(false);menuButton.current?.focus();}}/>}
  <aside ref={sidebar} id="workspace-sidebar" role={open?"dialog":undefined} aria-modal={open?true:undefined} className={`workspace-sidebar${open?" is-open":""}`} aria-label="Workspace sidebar">
   <div className="workspace-sidebar-brand"><Link href="/" onClick={navigate} className="workspace-brand-mark" aria-label="SmartHub AgroChain home"><span className="workspace-brand-symbol"><BrandIcon/></span><span className="workspace-brand-wordmark">SmartHub<span className="workspace-brand-accent">AgroChain</span></span></Link><button ref={closeMenu} type="button" className="workspace-close" aria-label="Close menu" onClick={()=>{setOpen(false);menuButton.current?.focus();}}>×</button></div>
   <div className="workspace-role-summary"><span className="workspace-role-marker"/><div><strong>{meta.title}</strong></div></div>
   <nav className="workspace-menu workspace-menu-compact" aria-label="Workspace navigation">{groups.map(group=>{const first=group.items[0];const selected=group.items.some(item=>matchesWorkspacePath(activePath,item.href));const opened=expanded===group.label||(expanded===null&&selected);return group.items.length===1?<NavigationEntry key={group.label} item={{...first,label:group.label}} path={activePath} onNavigate={navigate} preview={preview} role={role}/>:<div className="workspace-nav-group" key={group.label}><button type="button" className={`workspace-nav-item workspace-group-trigger${selected?" is-active":""}`} aria-expanded={opened} onClick={()=>setExpanded(opened?"":group.label)}><WorkspaceIcon name={first.icon}/><span className="workspace-nav-label">{group.label}</span><svg className="workspace-group-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={opened?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg></button>{opened&&<div className="workspace-subnav">{group.items.map(item=><NavigationEntry key={item.href} item={item} path={activePath} onNavigate={navigate} preview={preview} role={role}/>)}</div>}</div>})}</nav>
   <div className="workspace-sidebar-footer"><Link href={preview?"/auth-preview/journey?stage=login":"/logout"} onClick={navigate} className="workspace-signout"><WorkspaceIcon name="lock" size={17}/>Sign out</Link></div>
  </aside>
  <div className="workspace-main">
   <header className="workspace-topbar">
    <div className="workspace-topbar-left"><button ref={menuButton} type="button" className="workspace-mobile-menu" aria-controls="workspace-sidebar" aria-expanded={open} onClick={()=>setOpen(v=>!v)} aria-label="Open navigation"><span/><span/><span/></button><div className="workspace-topbar-identity"><span>SmartHub AgroChain</span><strong>{meta.title}</strong></div></div>
    <div className="workspace-topbar-right">{role==="BUYER"&&<Link className="workspace-topbar-help" href={preview?"/auth-preview/journey?role="+role+"&view=%2Finbox":"/inbox"} aria-label="Buyer notifications"><WorkspaceIcon name="bell" size={17}/> Notifications</Link>}<Link className="workspace-topbar-help" href="/contact"><WorkspaceIcon name="help" size={17}/> Help</Link><div ref={profilePanel} className="workspace-profile"><button ref={profileTrigger} className="workspace-profile-trigger" type="button" aria-label="Account menu" aria-expanded={profileOpen} aria-controls="workspace-profile-links" onClick={()=>setProfileOpen(v=>!v)}><span className="workspace-avatar" aria-hidden="true">{initials(displayName)}</span><span className="workspace-profile-name">{displayName}</span><span className="workspace-chevron" aria-hidden="true">⌄</span></button>{profileOpen&&<div className="workspace-profile-menu" id="workspace-profile-links"><span className="workspace-profile-caption">{preview?"Preview as":"Signed in as"} {displayName}</span><Link onClick={navigate} href={preview?"/auth-preview/journey?role="+role+"&view=%2Faccount%2Fprofile":"/account/profile"}>My profile</Link><Link onClick={navigate} href={preview?"/auth-preview/journey?role="+role+"&view=%2Faccount%2Fsecurity%2Fpassword":"/account/security/password"}>Change password</Link><Link onClick={navigate} href="/contact">Help & support</Link><Link className="workspace-profile-signout" onClick={navigate} href={preview?"/auth-preview/journey?stage=login":"/logout"}>Sign out</Link></div>}</div></div>
   </header>
   <main id="main-workspace" tabIndex={-1} className="workspace-content">
    <nav className="workspace-breadcrumb" aria-label="Breadcrumb"><Link href={preview?"/auth-preview/journey?role="+role:meta.home}>{meta.title}</Link>{path!==meta.home&&<><span aria-hidden="true">/</span><span aria-current="page">{title}</span></>}</nav>
    <header className="workspace-page-heading"><div><div className="workspace-eyebrow"><span className="workspace-eyebrow-dot"/> {role.replaceAll("_"," ")} · SmartHub AgroChain</div><h1>{title}</h1>{description&&<p>{description}</p>}</div></header>
    {children}
   </main>
   <footer className="workspace-footer"><span>© {new Date().getFullYear()} SmartHub AgroChain</span><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></footer>
  </div>
 </div>;
}
