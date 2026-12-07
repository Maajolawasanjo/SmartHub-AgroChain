import Link from "next/link";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {NotificationList,notificationCategories} from "@/components/dashboard/notification-list";
import {requireWorkspaceAccount} from "@/server/communications/inbox";
import {InboxAction,InboxReadAll,InboxRefresh,InboxOpenRecord} from "@/features/communications/communication-actions";
import type {Prisma} from "@/generated/prisma/client";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function InboxPage({searchParams}:{searchParams:Promise<{filter?:string;category?:string;page?:string;q?:string}>}){
 const {account,db}=await requireWorkspaceAccount();const p=await searchParams;
 const category=notificationCategories.find(x=>x===p.category);const filter=p.filter==="unread"?"unread":p.filter==="read"?"read":"";
 const q=typeof p.q==="string"?p.q.trim().slice(0,80):"";
 const page=Math.min(500,Math.max(1,parseInt(typeof p.page==="string"?p.page:"1",10)||1));
 const where:Prisma.NotificationWhereInput={accountId:account.id,...(filter==="unread"?{readAt:null}:filter==="read"?{readAt:{not:null}}:{}),...(category?{category}:{}),...(q?{OR:[{title:{contains:q,mode:"insensitive"}},{body:{contains:q,mode:"insensitive"}}]}:{})};
 const [rows,total,unread]=await Promise.all([db.notification.findMany({where,orderBy:[{createdAt:"desc"},{id:"desc"}],skip:(page-1)*20,take:20}),db.notification.count({where}),db.notification.count({where:{accountId:account.id,readAt:null}})]);
 const href=(n:number)=>"/inbox?"+new URLSearchParams({filter,category:category??"",q,page:String(n)});
 return <DashboardFrame role={account.role} name={account.fullName} title="Notifications">
 <NotificationList rows={rows.map(n=>({id:n.id,category:n.category,title:n.title,body:n.body,created:n.createdAt.toLocaleString("en-NG",{timeZone:"Africa/Lagos"}),read:!!n.readAt,actions:<><InboxOpenRecord id={n.id} href={n.actionPath} read={!!n.readAt}/><InboxAction id={n.id} read={!!n.readAt}/></>}))} unread={unread} preferences={<Link href="/settings/notifications" className="action action-outline">Preferences</Link>} filtered={!!(filter||category||q)} emptyAction={<Link className="action action-outline" href="/inbox">View all notifications</Link>} toolbar={<div className="sh-inbox-toolbar"><form className="sh-inbox-filters" method="get" action="/inbox"><label>Search<input name="q" type="search" defaultValue={q} maxLength={80} placeholder="Search updates"/></label><label>Read status<select name="filter" defaultValue={filter}><option value="">All notifications</option><option value="unread">Unread</option><option value="read">Read</option></select></label><label>Category<select name="category" defaultValue={category??""}><option value="">All categories</option>{notificationCategories.map(c=><option key={c} value={c}>{c.toLowerCase()}</option>)}</select></label><button className="action action-outline" type="submit">Apply</button><Link href="/inbox">Clear</Link></form><div className="sh-inbox-bulk"><InboxRefresh/><InboxReadAll/></div></div>}/>
 {total>20&&<nav className="request-pagination" aria-label="Notification pagination"><span>Page {page} of {Math.ceil(total/20)}</span>{page>1&&<Link href={href(page-1)}>Previous</Link>}{page*20<total&&<Link href={href(page+1)}>Next</Link>}</nav>}
 </DashboardFrame>;
}
