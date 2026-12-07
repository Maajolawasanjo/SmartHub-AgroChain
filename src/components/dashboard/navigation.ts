/** Safe presentation metadata only. Authorization always comes from server account records. */
export type WorkspaceRole = "BUYER" | "FARMER" | "FIELD_AGENT" | "OPERATIONS" | "SUPER_ADMIN";
export type NavigationItem = { label: string; href: string; icon: IconName; availability: "active" | "planned" };
export type IconName = "grid" | "leaf" | "box" | "receipt" | "clock" | "users" | "shield" | "settings" | "bell" | "map" | "check" | "clipboard" | "search" | "truck" | "wallet" | "chart" | "file" | "help" | "user" | "lock" | "tag" | "calendar" | "mail";
export type NavigationSection = { title: string; items: NavigationItem[] };
const active=(label:string,href:string,icon:IconName):NavigationItem=>({label,href,icon,availability:"active"});
const planned=(label:string,href:string,icon:IconName):NavigationItem=>({label,href,icon,availability:"planned"});

export const workspaceMeta:Record<WorkspaceRole,{title:string;home:string;description:string}>={
 BUYER:{title:"Buyer Workspace",home:"/dashboard",description:"Manage your agricultural procurement"},
 FARMER:{title:"Farmer Workspace",home:"/farmer",description:"Grow, declare and manage agricultural supply"},
 FIELD_AGENT:{title:"Field Agent Workspace",home:"/field-agent",description:"Coordinate assigned field verification"},
 OPERATIONS:{title:"Operations Workspace",home:"/operations",description:"Coordinate verification and supply review"},
 SUPER_ADMIN:{title:"Platform Administration",home:"/admin",description:"Govern access and platform operations"},
};

/** A planned item is visible but never navigates to a nonexistent or incomplete feature. */
export const workspaceNavigation:Record<WorkspaceRole,NavigationSection[]>={
 BUYER:[
  {title:"Procurement",items:[active("Dashboard","/dashboard","grid"),active("Products & Supply","/dashboard/products","leaf"),active("My Requests & Quotes","/dashboard/requests","clipboard"),active("Official Quotations","/dashboard/quotes","receipt"),active("Orders & Fulfilment","/dashboard/orders","box"),active("Shipments & Receipts","/dashboard/shipments","truck"),active("Payments & Transactions","/dashboard/payments","receipt")]},
  {title:"My business",items:[active("Business Profile & Settings","/dashboard/settings","settings"),active("Notifications","/inbox","bell"),active("Support Cases","/support","help")]},
 ],
 FARMER:[
  {title:"Farm management",items:[active("Overview","/farmer","grid"),active("My Supply","/farmer/my-supply","leaf"),active("Opportunities","/farmer/opportunities","search"),active("Supply Allocations","/farmer/orders","box"),active("Supplier Settlements","/farmer/settlements","wallet")]},
  {title:"My account",items:[active("Notifications","/inbox","bell"),active("Farm Profile & Verification","/farmer/kyc","check"),active("Farmer Settings","/farmer/settings","settings"),active("Support Cases","/support","help")]},
 ],
 FIELD_AGENT:[
  {title:"Field operations",items:[active("Overview","/field-agent","grid"),active("Assigned Farmers","/field-agent/farmers","users"),active("Field Visits","/field-agent/visits","calendar"),active("Submitted Reports","/field-agent/reports","file"),active("Notifications","/inbox","bell"),active("Support Cases","/support","help")]},
 ],
 OPERATIONS:[
  {title:"Reviews",items:[active("Overview","/operations","grid"),active("Farmer Verification","/operations/verification","check"),active("Supply Reviews","/operations/supply","leaf"),active("Commodity Catalog","/operations/catalog","tag"),active("Public Enquiries","/operations/enquiries","file"),active("Field Visit Reports","/operations/field-visits","clipboard")]},
  {title:"Procurement pipeline",items:[active("Buyer Requests","/operations/requests","clipboard"),active("Matches & Quotes","/operations/matching","file"),active("Orders & Reservations","/operations/orders","truck"),active("Payment Reconciliation","/operations/payments","receipt"),active("Supplier Finance","/operations/settlements","wallet"),active("Fulfilment & Delivery","/operations/fulfilment","truck"),active("Verified Physical Lots","/operations/inventory","box"),active("Disputes","/operations/disputes","shield"),active("Support Queue","/support","help"),active("Notifications","/inbox","bell")]},
  {title:"Security",items:[active("Authenticator Setup & Step-up","/account/security/operations-mfa","lock")]},
 ],
 SUPER_ADMIN:[
  {title:"Governance",items:[active("Overview","/admin","grid"),active("Invite Staff","/admin/staff/invite","users"),active("Staff Directory","/admin/staff","users"),active("Invitations","/admin/staff/invites","mail"),active("Roles & Permissions","/admin/permissions","shield"),active("Staff Access Review","/admin/access-review","users"),active("Platform Audit","/admin/audit","file")]},
  {title:"Oversight",items:[active("Supply Reviews","/operations/supply","leaf"),active("Farmer Verification","/operations/verification","check"),active("Matches & Quotes","/operations/matching","file"),active("Field Visit Reports","/operations/field-visits","clipboard"),active("Buyer Requests","/operations/requests","clipboard"),active("Quote Approvals","/admin/quotes","receipt"),active("Payment Reconciliation","/operations/payments","receipt"),active("Refund Case Reviews","/admin/payments/refunds","shield"),active("Supplier Payable Approvals","/admin/settlements","wallet"),active("Supplier Finance","/operations/settlements","wallet"),active("Fulfilment & Delivery","/operations/fulfilment","truck"),active("Delivery Disputes","/operations/disputes","shield"),active("Orders & Reservations","/operations/orders","truck"),active("Verified Lots","/operations/inventory","box"),active("Buyer & Farmer Directory","/admin/users","user"),active("Reports & Insights","/admin/reports","chart"),active("Governance Incidents","/admin/governance","shield"),active("Configuration","/admin/settings","settings"),active("Support Queue","/support","help"),active("Notifications","/inbox","bell")]},
 ],
};

export const accountNavigation:NavigationSection={title:"ACCOUNT & SUPPORT",items:[
 active("My Profile","/account/profile","user"),active("Account Security","/account/security","shield"),active("Change Password","/account/security/password","lock"),active("Support Cases","/support","help"),active("Notifications","/inbox","bell"),active("Notification Settings","/settings/notifications","settings"),active("My Activity","/activity","clock")
]};

export function matchesWorkspacePath(path:string,href:string){
 if(path===href)return true;
 if(href==="/admin/staff"&&path.startsWith("/admin/staff/")){const section=path.split("/")[3];if(section==="invite"||section==="invites"||section==="new")return false;}
 return path.startsWith(href+"/")&&href!=="/dashboard"&&href!=="/farmer"&&href!=="/operations"&&href!=="/admin"&&href!=="/field-agent";
}
export function isWorkspaceRouteAllowedInNavigation(role:WorkspaceRole,href:string){return workspaceNavigation[role].some(section=>section.items.some(item=>item.href===href && item.availability==="active"));}

/** Compact visual grouping; original route registry and permissions remain unchanged. */
export type SidebarGroup={label:string;items:NavigationItem[]};
export function compactWorkspaceNavigation(role:WorkspaceRole):SidebarGroup[]{
 const all=[...workspaceNavigation[role],accountNavigation].flatMap(s=>s.items);
 const seen=new Set<string>();
 const group=(label:string,hrefs:string[]):SidebarGroup=>({label,items:hrefs.flatMap(h=>{const item=all.find(x=>x.href===h);if(!item||seen.has(h))return [];seen.add(h);return [item];})});
 const settings=["/account/profile","/account/security","/account/security/password","/settings/notifications","/activity"];
 const common=[group("Notifications",["/inbox"]),group("Settings",[...(role==="BUYER"?["/dashboard/settings"]:role==="FARMER"?["/farmer/settings"]:role==="OPERATIONS"?["/account/security/operations-mfa"]:role==="SUPER_ADMIN"?["/admin/settings"]:[]),...settings]),group("Help & support",["/support"])];
 const config:Record<WorkspaceRole,[string,string[]][]>={
 BUYER:[["Dashboard",["/dashboard"]],["Products",["/dashboard/products"]],["Requests",["/dashboard/requests","/dashboard/quotes"]],["Orders",["/dashboard/orders","/dashboard/shipments"]],["Payments",["/dashboard/payments"]]],
 FARMER:[["Dashboard",["/farmer"]],["My farm",["/farmer/kyc"]],["My supply",["/farmer/my-supply"]],["Opportunities",["/farmer/opportunities"]],["Orders",["/farmer/orders"]],["Settlements",["/farmer/settlements"]]],
 FIELD_AGENT:[["Dashboard",["/field-agent"]],["Farmers",["/field-agent/farmers"]],["Field visits",["/field-agent/visits","/field-agent/reports"]]],
 OPERATIONS:[["Dashboard",["/operations"]],["Reviews",["/operations/verification","/operations/supply","/operations/field-visits"]],["Procurement",["/operations/requests","/operations/matching","/operations/catalog","/operations/enquiries"]],["Orders & delivery",["/operations/orders","/operations/fulfilment","/operations/inventory","/operations/disputes"]],["Finance",["/operations/payments","/operations/settlements"]]],
 SUPER_ADMIN:[["Dashboard",["/admin"]],["Staff & users",["/admin/staff","/admin/staff/invite","/admin/staff/invites","/admin/users"]],["Governance",["/admin/permissions","/admin/access-review","/admin/audit","/admin/governance","/admin/reports"]],["Operations",["/operations/verification","/operations/supply","/operations/matching","/operations/field-visits","/operations/requests","/admin/quotes","/operations/orders","/operations/fulfilment","/operations/inventory","/operations/disputes"]],["Finance",["/operations/payments","/admin/payments/refunds","/admin/settlements","/operations/settlements"]]]
 };
 const groups=[...config[role].map(([label,hrefs])=>group(label,hrefs)),...common];
 const rest=all.filter(item=>!seen.has(item.href));if(rest.length)groups.push(group("More",rest.map(x=>x.href)));
 return groups.filter(g=>g.items.length);
}
