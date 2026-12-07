import type {ReactNode} from "react";
import {WorkspaceIcon} from "./icons";
export const notificationCategories=["PROCUREMENT","FINANCE","LOGISTICS","SUPPORT","SECURITY"] as const;
export type InboxCategory=typeof notificationCategories[number];
const names:Record<InboxCategory,string>={PROCUREMENT:"Procurement",FINANCE:"Finance",LOGISTICS:"Logistics",SUPPORT:"Support",SECURITY:"Security"};
const icons={PROCUREMENT:"leaf",FINANCE:"wallet",LOGISTICS:"truck",SUPPORT:"help",SECURITY:"shield"} as const;
export type InboxRow={id:string;category:InboxCategory;title:string;body:string;created:string;read:boolean;actions:ReactNode};
export function NotificationList({rows,unread,preferences,toolbar,emptyAction,filtered=false,preview=false}:{rows:InboxRow[];unread:number;preferences:ReactNode;toolbar:ReactNode;emptyAction:ReactNode;filtered?:boolean;preview?:boolean}){
 return <div className="sh-buyer-overview sh-notification-center">
 {preview&&<p className="buyer-muted">Illustrative notifications only. Changes affect this demonstration, not a real account.</p>}
 <section className="sh-overview-panel sh-inbox-list"><div className="sh-inbox-heading"><div className="sh-inbox-symbol"><WorkspaceIcon name="bell" size={24}/></div><div><h2>Your notifications</h2><p>{unread} unread {unread===1?"notification":"notifications"}</p></div><div className="sh-inbox-preferences">{preferences}</div></div>{toolbar}
 <div className="sh-inbox-results" aria-live="polite">{rows.length?rows.map(n=><article key={n.id} className={"sh-inbox-row"+(!n.read?" is-unread":"")}><div className="sh-inbox-symbol" data-category={n.category}><WorkspaceIcon name={icons[n.category]} size={21}/></div><div className="sh-inbox-copy"><div className="sh-inbox-meta"><span>{names[n.category]}</span><span>{n.created}</span>{!n.read&&<span className="sh-inbox-unread"><i aria-hidden="true"/>Unread</span>}</div><h3>{n.title}</h3><p>{n.body}</p></div><div className="sh-inbox-actions">{n.actions}</div></article>):<div className="sh-overview-empty"><span><WorkspaceIcon name="bell" size={26}/></span><h3>{filtered?"No matching notifications":"No notifications yet"}</h3><p>{filtered?"Change or clear the filters to see other updates.":"Updates from your workspace will appear here as they are recorded."}</p>{emptyAction}</div>}</div></section>
 </div>;
}
