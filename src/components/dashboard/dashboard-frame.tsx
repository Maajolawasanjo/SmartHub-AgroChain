import type {ReactNode} from "react";
import {DashboardChrome} from "./dashboard-chrome";
import type {WorkspaceRole} from "./navigation";
/** Visual shell only. Caller must authenticate and authorize the role server-side. */
export function DashboardFrame({role,name,title,description,children,avatarUrl}:{role:WorkspaceRole;name:string;title:string;description?:string;children:ReactNode;avatarUrl?:string|null}){
 return <DashboardChrome role={role} displayName={name} title={title} description={description} avatarUrl={avatarUrl}>{children}</DashboardChrome>;
}
