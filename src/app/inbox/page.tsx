import Link from "next/link";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {requireWorkspaceAccount} from "@/server/communications/inbox";
import {InboxAction,InboxReadAll,InboxRefresh,InboxOpenRecord} from "@/features/communications/communication-actions";
import {WorkspaceEmpty} from "@/components/dashboard/dashboard-ui";
import type {Prisma} from "@/generated/prisma/client";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const categories=["PROCUREMENT","FINANCE","LOGISTICS","SUPPORT","SECURITY"] as const;
export default async function InboxPage({searchParams}:{searchParams:Promise<{filter?:string;category?:string;page?:string}>}){
 const {account,db}=await requireWorkspaceAccount();const p=await searchParams;
 const category=categories.find(x=>x===p.category);const filter=p.filter==="unread"?"unread":"";const page=Math.min(500,Math.max(1,parseInt(p.page??"1",10)||1));
 const where:Prisma.NotificationWhereInput={accountId:account.id,...(filter?{readAt:null}:{}),...(category?{category}:{})};
 const [rows,total,unread]=await Promise.all([db.notification.findMany({where,orderBy:{createdAt:"desc"},skip:(page-1)*20,take:20}),db.notification.count({where}),db.notification.count({where:{accountId:account.id,readAt:null}})]);
 const href=(n:number)=>"/inbox?"+new URLSearchParams({filter,category:category??"",page:String(n)});
 return <DashboardFrame role={account.role} name={account.fullName} title="Notifications"><div className="sh-overview-panel-head sh-request-toolbar"><form className="sh-buyer-toolbar" method="get" action="/inbox"><select name="filter" aria-label="Read status" defaultValue={filter}><option value="">All notifications</option><option value="unread">Unread</option></select><select name="category" aria-label="Category" defaultValue={category??""}><option value="">All categories</option>{categories.map(c=><option key={c} value={c}>{c.toLowerCase()}</option>)}</select><button className="action action-outline" type="submit">Apply</button></form><div className="sh-request-actions"><InboxRefresh/><InboxReadAll/></div></div><section className="sh-overview-panel sh-inbox-list"><div className="sh-overview-panel-head"><h2>{unread} unread</h2><Link href="/settings/notifications" className="sh-overview-link">Preferences</Link></div>{rows.length?rows.map(n=><article key={n.id} className={"sh-inbox-row"+(!n.readAt?" is-unread":"")}><div className="sh-inbox-copy"><strong>{n.title}</strong><p>{n.body}</p><small>{n.category.toLowerCase()} · {n.createdAt.toLocaleString("en-NG")}</small></div><div className="sh-request-actions"><InboxOpenRecord id={n.id} href={n.actionPath} read={!!n.readAt}/><InboxAction id={n.id} read={!!n.readAt}/></div></article>):<WorkspaceEmpty title="No notifications" description="Updates matching these filters will appear here." href="/inbox" action="View all notifications"/>}</section>{total>20&&<nav className="request-pagination" aria-label="Notification pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={href(page-1)}>Previous</Link>}{page*20<total&&<Link href={href(page+1)}>Next</Link>}</nav>}</DashboardFrame>;
}
