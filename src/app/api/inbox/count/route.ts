import {requireWorkspaceAccount} from "@/server/communications/inbox";
import {reply,errorReply} from "@/server/auth/http";
export const dynamic="force-dynamic";
export async function GET(){try{const {account,db}=await requireWorkspaceAccount();const unread=await db.notification.count({where:{accountId:account.id,readAt:null}});return reply({ok:true,unread});}catch(e){return errorReply(e);}}
