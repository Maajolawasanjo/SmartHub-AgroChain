import {uiPreviewAvailable} from "@/server/auth/ui-preview";
import {notFound} from "next/navigation";
import {PreviewJourney} from "@/features/auth/components/preview-journey";
import type {WorkspaceRole} from "@/components/dashboard/navigation";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{role?:string;stage?:string;view?:string}>}){if(!uiPreviewAvailable())notFound();const q=await searchParams;const roles:WorkspaceRole[]=["BUYER","FARMER","FIELD_AGENT","OPERATIONS","SUPER_ADMIN"];const role=roles.find(r=>r===q.role)||"BUYER";return <PreviewJourney key={[role,q.stage??"",q.view??""].join(":")} initialRole={role} initialStage={q.stage==="login"?"login":q.role?"dashboard":"signup"} initialView={q.view||""}/>;}
