"use client";
import {BrandIcon} from "@/components/ui/brand-icon";

import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode,type MouseEvent} from "react";
import {compactWorkspaceNavigation,matchesWorkspacePath,workspaceMeta,type NavigationItem,type WorkspaceRole} from "./navigation";
import {SectionNavigation} from "./section-navigation";
import {WorkspaceIcon} from "./icons";

type Props={role:WorkspaceRole;displayName:string;title:string;description?:string;children:ReactNode;preview?:boolean;previewView?:string;avatarUrl?:string|null};

function NavigationEntry({item,path,onNavigate,preview=false,role}:{item:NavigationItem;path:string;onNavigate:()=>void;preview?:boolean;role:WorkspaceRole}){
 const content=<><WorkspaceIcon name={item.icon}/><span className="workspace-nav-label">{item.label}</span></>;
 if(item.availability==="planned")return <span className="workspace-nav-item workspace-nav-item--planned" aria-disabled="true" title={`${item.label} — coming in a later phase`}>{content}<span className="workspace-nav-soon">Soon</span></span>;
 const active=matchesWorkspacePath(path,item.href);
 return <Link href={preview?"/auth-preview/journey?role="+role+"&view="+encodeURIComponent(item.href):item.href} className={`workspace-nav-item${active?" is-active":""}`} aria-current={active?"page":undefined} aria-label={item.label} title={item.label} onClick={onNavigate}>{content}{active&&<span className="workspace-nav-current" aria-hidden="true"/>}</Link>;
}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(x=>x.charAt(0)).join("").toUpperCase()||"SH"}

export function DashboardChrome({role,displayName,title,description,children,preview=false,previewView,avatarUrl}:Props){
 const menuRef=useRef<HTMLElement>(null);const indicatorRef=useRef<HTMLSpanElement>(null);
 const menuButton=useRef<HTMLButtonElement>(null);
 const sidebar=useRef<HTMLElement>(null);
 const profilePanel=useRef<HTMLDivElement>(null);
 const profileTrigger=useRef<HTMLButtonElement>(null);
 const closeMenu=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 const [collapsed,setCollapsed]=useState(false);
 const [search,setSearch]=useState("");
 const [unread,setUnread]=useState(0);
 useEffect(()=>{if(preview)return;let active=true;const load=async()=>{if(document.visibilityState!=="visible")return;try{const res=await fetch("/api/inbox/count",{cache:"no-store",credentials:"same-origin"});if(res.ok){const data=await res.json();if(active&&typeof data.unread==="number")setUnread(data.unread);}}catch{}};void load();const timer=setInterval(load,20000);window.addEventListener("focus",load);return()=>{active=false;clearInterval(timer);window.removeEventListener("focus",load);};},[preview]);
 const [imageFailed,setImageFailed]=useState(false);
 useEffect(()=>setImageFailed(false),[avatarUrl]);
 useEffect(()=>{try{setCollapsed(localStorage.getItem("sh-sidebar-collapsed")==="true");}catch{}},[]);
 function toggleSidebar(){setCollapsed(v=>{try{localStorage.setItem("sh-sidebar-collapsed",String(!v));}catch{}return !v;});}
 const [profileOpen,setProfileOpen]=useState(false);
 const currentPath=usePathname();
 const router=useRouter();
 const [pendingPath,setPendingPath]=useState<string|null>(null);
 const path=preview?workspaceMeta[role].home:currentPath||workspaceMeta[role].home;
 const meta=workspaceMeta[role];
 useEffect(()=>{setOpen(false);setProfileOpen(false);setPendingPath(null)},[path,previewView]);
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
 const destinations=groups.flatMap(g=>g.items).filter(i=>i.availability==="active");
 const matches=search.trim()?destinations.filter(i=>i.label.toLowerCase().includes(search.trim().toLowerCase())).slice(0,7):[];
 const destination=(href:string)=>preview?"/auth-preview/journey?role="+role+"&view="+encodeURIComponent(href):href;
 const [previewPath,setPreviewPath]=useState("");
 useEffect(()=>{if(preview)setPreviewPath(new URLSearchParams(window.location.search).get("view")||workspaceMeta[role].home);},[preview,role,title]);
 const activePath=(preview?(previewView!==undefined?previewView||path:previewPath||path):path).split("?")[0];
 const activeNavPath=pendingPath||activePath;
 const settingsPath=activeNavPath.startsWith("/account/")||activeNavPath.startsWith("/settings/")||activeNavPath==="/activity"||/\/workspace\/[^/]+\/(privacy|terms)$/.test(activeNavPath);
 const actualSettingsPath=activePath.startsWith("/account/")||activePath.startsWith("/settings/")||activePath==="/activity"||/\/workspace\/[^/]+\/(privacy|terms)$/.test(activePath);
 const currentGroup=groups.find(g=>g.items.some(i=>matchesWorkspacePath(activePath,i.href))||(actualSettingsPath&&g.label==="Settings"));
 const hubPath=currentGroup&&currentGroup.items.length>1?"/workspace/"+role.toLowerCase().replaceAll("_","-")+"/"+encodeURIComponent(currentGroup.label.toLowerCase().replaceAll(" & ","-").replaceAll(" ","-")):null;
 useLayoutEffect(()=>{const menu=menuRef.current,indicator=indicatorRef.current;if(!menu||!indicator)return;const update=()=>{const active=menu.querySelector<HTMLElement>(".workspace-nav-item.is-active");if(!active){indicator.style.opacity="0";return;}const top=active.offsetTop;const height=active.offsetHeight;if(!height)return;indicator.style.height=height+"px";indicator.style.transform="translate3d(0,"+top+"px,0)";indicator.style.opacity="1";menu.dataset.indicatorReady="true";};update();const observer=new ResizeObserver(update);observer.observe(menu);for(const link of menu.querySelectorAll(".workspace-nav-item"))observer.observe(link);return()=>observer.disconnect();},[activeNavPath,role,collapsed,open]);
 function warm(href:string){if(!preview&&href.startsWith("/")&&href!=="/logout")router.prefetch(href);}
 function handleWorkspaceClick(e:MouseEvent<HTMLDivElement>){if(preview||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;const a=(e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement|null;if(!a||a.target==="_blank"||a.hasAttribute("download"))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname==="/logout"||u.pathname===activePath)return;if(u.pathname.startsWith("/workspace/")||destinations.some(i=>matchesWorkspacePath(u.pathname,i.href))){setPendingPath(u.pathname);}}
 useEffect(()=>{if(!pendingPath)return;const timer=window.setTimeout(()=>setPendingPath(null),15000);return()=>window.clearTimeout(timer);},[pendingPath]);
 return <div className={`workspace-layout workspace-light${collapsed?" workspace-collapsed":""}`} data-workspace-role={role} onClickCapture={handleWorkspaceClick}>
  <a className="workspace-skip" href="#main-workspace">Skip to main content</a>
  {open&&<button type="button" className="workspace-overlay" aria-label="Close navigation" onClick={()=>{setOpen(false);menuButton.current?.focus();}}/>}
  <aside ref={sidebar} id="workspace-sidebar" role={open?"dialog":undefined} aria-modal={open?true:undefined} className={`workspace-sidebar${open?" is-open":""}`} aria-label="Workspace sidebar">
   <div className="workspace-sidebar-brand"><Link href={destination(meta.home)} onClick={navigate} className="workspace-brand-mark" aria-label="SmartHub Agrochain home"><span className="workspace-brand-symbol"><BrandIcon/></span><span className="workspace-brand-wordmark">SmartHub Agrochain<span className="workspace-brand-accent">AgroChain</span></span></Link><button ref={closeMenu} type="button" className="workspace-close" aria-label="Close menu" onClick={()=>{setOpen(false);menuButton.current?.focus();}}>×</button></div>

   <nav ref={menuRef} onPointerOver={e=>{const a=(e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement|null;if(a&&a.origin===location.origin)warm(a.pathname);}} onFocus={e=>{const a=(e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement|null;if(a&&a.origin===location.origin)warm(a.pathname);}} className="workspace-menu workspace-menu-compact" aria-label="Workspace navigation"><span ref={indicatorRef} className="sh-nav-indicator" aria-hidden="true"/>{groups.map(group=>{const first=group.items[0];const selected=group.items.some(item=>matchesWorkspacePath(activeNavPath,item.href));const href=first.href;const isHub=group.items.length>1;const active=selected||activeNavPath===href||(group.label==="Settings"&&settingsPath);return <Link key={group.label} href={destination(href)} onClick={navigate} className={"workspace-nav-item"+(active?" is-active":"")} aria-current={active?"page":undefined} aria-label={group.label} title={group.label}><WorkspaceIcon name={group.label==="Settings"?"settings":first.icon}/><span className="workspace-nav-label">{group.label}</span></Link>})}</nav>
   <div className="workspace-sidebar-footer"><Link href={preview?"/auth-preview/journey?stage=login":"/logout"} onClick={navigate} className="workspace-signout"><WorkspaceIcon name="lock" size={17}/><span>Sign out</span></Link></div>
  </aside>
  <div className="workspace-main">
   <header className="workspace-topbar">
    <div className="workspace-topbar-left"><button type="button" className="workspace-collapse workspace-topbar-toggle" onClick={toggleSidebar} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"} title={collapsed?"Expand sidebar":"Collapse sidebar"} aria-expanded={!collapsed} aria-controls="workspace-sidebar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d={collapsed?"m13 9 3 3-3 3":"m16 9-3 3 3 3"}/></svg></button><button ref={menuButton} type="button" className="workspace-mobile-menu" aria-controls="workspace-sidebar" aria-expanded={open} onClick={()=>setOpen(v=>!v)} aria-label="Open navigation"><span/><span/><span/></button><div className="workspace-search"><WorkspaceIcon name="search" size={18}/><input aria-label="Find a workspace page" placeholder="Find a page..." value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")setSearch("");}}/>{search.trim()&&<div className="workspace-search-results">{matches.length?matches.map(item=><Link key={item.href} href={destination(item.href)} onClick={()=>{setSearch("");navigate();}}>{item.label}</Link>):<p>No matching pages</p>}</div>}</div></div>
    <div className="workspace-topbar-right"><Link className="workspace-topbar-help workspace-icon-action" href={destination("/inbox")} aria-label={unread?unread+" unread notifications":"Notifications"} title="Notifications"><WorkspaceIcon name="bell" size={21}/>{unread>0&&<span className="sh-unread-badge">{unread>99?"99+":unread}</span>}</Link><div ref={profilePanel} className="workspace-profile"><button ref={profileTrigger} className="workspace-profile-trigger" type="button" aria-label="Account menu" aria-expanded={profileOpen} aria-controls="workspace-profile-links" onClick={()=>setProfileOpen(v=>!v)}><span className="workspace-avatar" aria-hidden="true">{avatarUrl&&!imageFailed?<img src={avatarUrl} alt="" onError={()=>setImageFailed(true)} referrerPolicy="no-referrer"/>:initials(displayName)}</span><span className="workspace-profile-name">{displayName}</span><svg className="workspace-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>{profileOpen&&<div className="workspace-profile-menu" id="workspace-profile-links"><span className="workspace-profile-caption">{meta.title}</span><Link onClick={navigate} href={preview?"/auth-preview/journey?role="+role+"&view=%2Faccount%2Fprofile":"/account/profile"}>My profile</Link><Link onClick={navigate} href={preview?"/auth-preview/journey?role="+role+"&view=%2Faccount%2Fsecurity%2Fpassword":"/account/security/password"}>Change password</Link><Link onClick={navigate} href={destination("/support")}>Help & support</Link><Link onClick={navigate} href={destination("/workspace/"+role.toLowerCase().replaceAll("_","-")+"/privacy")}>Privacy policy</Link><Link className="workspace-profile-signout" onClick={navigate} href={preview?"/auth-preview/journey?stage=login":"/logout"}>Sign out</Link></div>}</div></div>
   </header>
   <main id="main-workspace" tabIndex={-1} className="workspace-content" aria-busy={!!pendingPath}>
    {pendingPath&&<div className="sh-nav-progress" role="status" aria-label="Loading page"/>}
    <div className="sh-page-motion" key={preview?previewView||activePath:activePath}>
    <header className="workspace-page-heading"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div></header>
    {currentGroup&&currentGroup.items.length>1?<SectionNavigation role={role} section={currentGroup.label} path={activePath} preview={preview}>{children}</SectionNavigation>:children}
    </div>
   </main>
  </div>
 </div>;
}
