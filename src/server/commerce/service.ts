import "server-only";
import {Prisma} from "@/generated/prisma/client";
import {PublicError} from "@/server/auth/http";
import {requireActor} from "@/server/agriculture/policies";
import {requireBuyerApi} from "@/server/buyer/guard";
import {hasPermission} from "@/server/admin/permissions";
import {publishInboxEvent} from "@/server/communications/inbox";
import {getPrisma} from "@/server/db/prisma";
import {proposeMatch,farmerRespond,prepareQuotation,transitionQuotation,decideQuotation,inviteDeadline,closeMatch,uid} from "./validation";

type Tx=Prisma.TransactionClient;
function conflict(message:string):never{throw new PublicError(409,message);}
function invalid(message:string):never{throw new PublicError(400,message);}
const serial={isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:30000,maxWait:10000} as const;
async function atomic<T>(db:ReturnType<typeof getPrisma>,fn:(tx:Tx)=>Promise<T>):Promise<T>{
 try{return await db.$transaction(fn,serial);}
 catch(e){
  if(e instanceof Prisma.PrismaClientKnownRequestError&&["P2002","P2034"].includes(e.code))conflict("Record was changed by another action. Refresh and retry.");
  throw e;
 }
}
async function audit(tx:Tx,actorId:string,subjectId:string,action:string,details:Record<string,unknown>={}){
 await tx.auditEvent.create({data:{actorId,subjectId,action,details:details as Prisma.InputJsonValue}});
}
async function operations(){
 const ctx=await requireActor("OPERATIONS");
 if(!hasPermission(ctx.account.role,"operations.requests.review"))throw new PublicError(403,"Operations sourcing access required.");
 return ctx;
}
async function ensureAssigned(tx:Tx,requestId:string,actorId:string){
 await tx.$queryRaw`SELECT "id" FROM "buyer_requests" WHERE "id" = ${requestId}::uuid FOR UPDATE`;
 const request=await tx.buyerRequest.findUnique({where:{id:requestId},include:{assignment:true}});
 if(!request||request.status!=="SOURCING_IN_PROGRESS"||!request.submittedAt)conflict("The request must be actively in sourcing.");
 if(request.assignment?.assignedToId!==actorId)throw new PublicError(403,"Claim the sourcing case before preparing matches or quotes.");
 return request;
}
async function validateCandidate(tx:Tx,requestLineId:string,supplyId:string,quantity:Prisma.Decimal){
 await tx.$queryRaw`SELECT "id" FROM "supply_declarations" WHERE "id" = ${supplyId}::uuid FOR UPDATE`;
 const line=await tx.buyerRequestLine.findUnique({where:{id:requestLineId},include:{request:true}});
 const supply=await tx.supplyDeclaration.findUnique({where:{id:supplyId},include:{supplyLot:true,qualityAssessments:{orderBy:{createdAt:"desc"},take:1}}});
 if(!line||!supply)throw new PublicError(404,"Buyer line or supply declaration was not found.");
 if(!line.commodityId||line.commodityId!==supply.commodityId)conflict("Only catalogue-linked matching commodities are eligible; unlisted products need Operations classification.");
 if(line.unit!==supply.unit)conflict("Request and supply units differ. A conversion and approval is required.");
 if(supply.status!=="APPROVED")conflict("Only approved physical supply is eligible.");
 const farmer=await tx.account.findUnique({where:{id:supply.farmerId},select:{role:true,status:true}});
 const verified=await tx.farmerVerification.findUnique({where:{farmerId:supply.farmerId},select:{status:true}});
 if(!farmer||farmer.role!=="FARMER"||farmer.status!=="ACTIVE"||verified?.status!=="VERIFIED")conflict("The farmer is not currently eligible.");
 const assessment=supply.qualityAssessments[0];
 if(!assessment||assessment.observedUnit!==supply.unit)conflict("Physical quality and quantity evidence must be reviewed before matching.");
 if(line.specificationId&&assessment.specificationId!==line.specificationId)conflict("The most recent inspection does not establish the requested grade.");
 if(quantity.lte(0)||quantity.gt(line.quantity)||quantity.gt(supply.quantity)||quantity.gt(assessment.observedQuantity))
  conflict("The proposed quantity exceeds requested or independently observed supply.");
 if(supply.supplyLot&&(supply.supplyLot.status!=="AVAILABLE"||quantity.gt(supply.supplyLot.quantity.sub(supply.supplyLot.reservedQuantity).sub(supply.supplyLot.consumedQuantity))))conflict("The verified lot is on hold or has insufficient unreserved quantity.");
 return {line,supply,assessment};
}
async function verifiedMatch(tx:Tx,id:string,requestId:string){
 const match=await tx.matchProposal.findUnique({where:{id},include:{requestLine:true,supply:true,interests:true}});
 if(!match||match.requestLine.requestId!==requestId||match.status!=="INTERESTED"||!match.interests.some(i=>i.response==="INTERESTED"&&i.farmerId===match.supply.farmerId))
  conflict("Only a current, interested farmer's match can support a quotation.");
 const result=await validateCandidate(tx,match.requestLineId,match.supplyId,match.quantity);
 return {match,...result};
}
async function validateRevisionSupply(tx:Tx,lines:{matchId:string;quantity:Prisma.Decimal}[],requestId:string){
 const totals=new Map<string,Prisma.Decimal>();const coverage=new Map<string,Prisma.Decimal>();
 for(const line of lines){
  const {match,supply,assessment}=await verifiedMatch(tx,line.matchId,requestId);
  if(!line.quantity.eq(match.quantity))conflict("Quotation quantity no longer matches the farmer's response.");
  const total=(totals.get(supply.id)||new Prisma.Decimal(0)).add(line.quantity);
  if(total.gt(supply.quantity)||total.gt(assessment.observedQuantity)||(supply.supplyLot&&total.gt(supply.supplyLot.quantity.sub(supply.supplyLot.reservedQuantity).sub(supply.supplyLot.consumedQuantity))))conflict("Combined quotation quantities exceed available supply.");
  totals.set(supply.id,total);coverage.set(match.requestLineId,(coverage.get(match.requestLineId)||new Prisma.Decimal(0)).add(line.quantity));
 }
 const requested=await tx.buyerRequestLine.findMany({where:{requestId}});for(const line of requested)if(!coverage.get(line.id)?.eq(line.quantity))conflict("Quotation no longer covers the full requested quantity.");
}
export async function createMatch(input:unknown){
 const value=proposeMatch.parse(input);const {account,db}=await operations();
 if(account.role!=="OPERATIONS")throw new PublicError(403,"An Operations reviewer must propose sourcing candidates.");
 const amount=new Prisma.Decimal(value.quantity);
 return atomic(db,async tx=>{
  const line=await tx.buyerRequestLine.findUnique({where:{id:value.requestLineId}});
  if(!line)throw new PublicError(404,"Buyer request line not found.");
  await ensureAssigned(tx,line.requestId,account.id);
  await validateCandidate(tx,line.id,value.supplyId,amount);
  if(await tx.matchProposal.findUnique({where:{requestLineId_supplyId:{requestLineId:line.id,supplyId:value.supplyId}}}))conflict("A proposal already exists for this request line and supply. Open the existing candidate.");
  const match=await tx.matchProposal.create({data:{requestLineId:line.id,supplyId:value.supplyId,quantity:amount,unit:line.unit,createdById:account.id,note:value.note||null}});
  await audit(tx,account.id,match.id,"MATCH_CANDIDATE_CREATED",{requestLineId:line.id,supplyId:value.supplyId});
  return {id:match.id,status:match.status};
 });
}
export async function inviteFarmer(matchId:string,input:unknown){
 const due=new Date(inviteDeadline.parse(input).responseDueAt);if(due.getTime()<=Date.now()||due.getTime()>Date.now()+30*86400000)invalid("Choose a future response deadline within 30 days.");
 uid.parse(matchId);const {account,db}=await operations();
 if(account.role!=="OPERATIONS")throw new PublicError(403,"An Operations reviewer must invite the farmer.");
 return atomic(db,async tx=>{
  const match=await tx.matchProposal.findUnique({where:{id:matchId},include:{requestLine:true,supply:{select:{farmerId:true}}}});
  if(!match)throw new PublicError(404,"Candidate not found.");
  const request=await ensureAssigned(tx,match.requestLine.requestId,account.id);
  if(request.requiredDate&&due.toISOString().slice(0,10)>request.requiredDate.toISOString().slice(0,10))invalid("Response deadline must not follow the required delivery date.");
  if(match.status!=="CANDIDATE")conflict("Only new candidate matches can be invited.");
  await validateCandidate(tx,match.requestLineId,match.supplyId,match.quantity);
  const updated=await tx.matchProposal.updateMany({where:{id:matchId,status:"CANDIDATE"},data:{status:"INVITED",invitedAt:new Date(),responseDueAt:due}});
  if(updated.count!==1)conflict("This invitation has changed.");
  await audit(tx,account.id,matchId,"MATCH_FARMER_INVITED");
  await publishInboxEvent(tx,{eventKey:"match:"+matchId+":invited",eventType:"MATCH_FARMER_INVITED",actorId:account.id,subjectId:matchId,recipients:[{accountId:match.supply.farmerId,category:"PROCUREMENT",title:"New procurement opportunity",body:"Review the proposed supply opportunity and respond.",actionPath:"/farmer/opportunities"}]});
  return {id:matchId,status:"INVITED"};
 });
}
export async function respondToOpportunity(matchId:string,input:unknown){
 uid.parse(matchId);const value=farmerRespond.parse(input);const {account,db}=await requireActor("FARMER");
 return atomic(db,async tx=>{
  const match=await tx.matchProposal.findUnique({where:{id:matchId},include:{supply:true,requestLine:true}});
  if(!match||match.supply.farmerId!==account.id)throw new PublicError(404,"Opportunity not found.");
  if(match.status!=="INVITED")conflict("This opportunity is no longer awaiting a response.");
  const request=await tx.buyerRequest.findUnique({where:{id:match.requestLine.requestId}});
  if(request?.status!=="SOURCING_IN_PROGRESS")conflict("This sourcing request is no longer active.");
  if(match.responseDueAt&&match.responseDueAt.getTime()<=Date.now())conflict("This invitation has expired.");
  const amount=value.quantity===undefined?match.quantity:new Prisma.Decimal(value.quantity);
  if(value.action==="DECLINED"&&value.quantity!==undefined)invalid("Declining does not require a quantity.");
  if(amount.lte(0)||amount.gt(match.quantity))invalid("Counteroffer must be positive and no larger than the invitation.");
  if(value.action==="INTERESTED")await validateCandidate(tx,match.requestLineId,match.supplyId,amount);
  await tx.opportunityInterest.create({data:{matchId,farmerId:account.id,response:value.action,note:value.note||null}});
  const updated=await tx.matchProposal.updateMany({where:{id:matchId,status:"INVITED"},data:{status:value.action,...(value.action==="INTERESTED"?{quantity:amount,originalQuantity:match.originalQuantity??match.quantity}:{})}});
  if(updated.count!==1)conflict("Opportunity already changed.");
  await audit(tx,account.id,matchId,"FARMER_OPPORTUNITY_"+value.action);
  const assignment=await tx.buyerRequestAssignment.findUnique({where:{requestId:match.requestLine.requestId},select:{assignedToId:true}});
  if(assignment)await publishInboxEvent(tx,{eventKey:"match:"+matchId+":"+value.action,eventType:"FARMER_OPPORTUNITY_"+value.action,actorId:account.id,subjectId:matchId,recipients:[{accountId:assignment.assignedToId,category:"PROCUREMENT",title:"Farmer opportunity response",body:value.action.replaceAll("_"," "),actionPath:"/operations/matching/"+match.requestLine.requestId}]});
  return {id:matchId,status:value.action};
 });
}
export async function saveQuotation(input:unknown){
 const value=prepareQuotation.parse(input);const {account,db}=await operations();
 if(account.role!=="OPERATIONS")throw new PublicError(403,"Only Operations may prepare commercial quotations.");
 const expiry=new Date(value.validUntil);
 if(expiry.getTime()<=Date.now()+60*60*1000)invalid("Quotation validity must extend at least one hour into the future.");
 if(expiry.getTime()>Date.now()+30*24*60*60*1000)invalid("Validity may not exceed 30 days without approved policy.");
 return atomic(db,async tx=>{
  await ensureAssigned(tx,value.requestId,account.id);
  const requestLines=await tx.buyerRequestLine.findMany({where:{requestId:value.requestId}});
  if(!requestLines.length)conflict("No buyer request items.");
  const rows=[];const seen=new Set<string>();const coverage=new Map<string,Prisma.Decimal>();const quantitiesBySupply=new Map<string,Prisma.Decimal>();
  let grand=new Prisma.Decimal(0);
  for(const inputLine of value.lines){
   const {match,line,supply,assessment}=await verifiedMatch(tx,inputLine.matchId,value.requestId);
   if(seen.has(match.id))conflict("A supplier match cannot be used twice in the same quote.");
   seen.add(match.id);
   coverage.set(line.id,(coverage.get(line.id)||new Prisma.Decimal(0)).add(match.quantity));
   const unitPrice=new Prisma.Decimal(inputLine.unitPriceNgn);
   if(unitPrice.lte(0)||unitPrice.gt("999999999999.99"))invalid("Enter a positive NGN unit price.");
   const lineTotal=match.quantity.mul(unitPrice).toDecimalPlaces(2,Prisma.Decimal.ROUND_HALF_UP);
   if(lineTotal.lte(0)||lineTotal.gt("9999999999999999.99"))invalid("Quote line exceeds supported monetary precision.");
   const allocated=(quantitiesBySupply.get(supply.id)||new Prisma.Decimal(0)).add(match.quantity);
   if(allocated.gt(supply.quantity)||allocated.gt(assessment.observedQuantity)||(supply.supplyLot&&allocated.gt(supply.supplyLot.quantity.sub(supply.supplyLot.reservedQuantity).sub(supply.supplyLot.consumedQuantity))))conflict("Multiple proposed quote lines exceed observed quantity of the same supply.");
   quantitiesBySupply.set(supply.id,allocated);
   rows.push({requestLineId:line.id,matchId:match.id,description:line.commodityName,quantity:match.quantity,unit:match.unit,unitPriceNgn:unitPrice,totalNgn:lineTotal});
   grand=grand.add(lineTotal);
  }
  for(const line of requestLines)if(!coverage.get(line.id)?.eq(line.quantity))conflict("Selected suppliers must cover the full requested quantity for every item.");
  if(grand.lte(0)||grand.gt("9999999999999999.99"))invalid("Total quote value exceeds supported precision.");
  let quote=await tx.quotation.findUnique({where:{requestId:value.requestId}});
  let revision;
  if(!quote){
   if(value.expectedVersion!==undefined)conflict("Quotation was not found; refresh the workspace.");
   quote=await tx.quotation.create({data:{requestId:value.requestId,createdById:account.id}});
   revision=await tx.quoteRevision.create({data:{quoteId:quote.id,number:1,createdById:account.id,terms:value.terms,validUntil:expiry,totalNgn:grand,lines:{create:rows}}});
  }else{
   if(value.expectedVersion!==quote.version)conflict("This quotation changed. Reload before editing.");
   if(quote.status==="DRAFT"){
    const changed=await tx.quotation.updateMany({where:{id:quote.id,status:"DRAFT",version:quote.version},data:{version:{increment:1}}});
    if(changed.count!==1)conflict("Quotation changed during draft update.");
    revision=await tx.quoteRevision.findUnique({where:{quoteId_number:{quoteId:quote.id,number:quote.currentRevision}}});
    if(!revision)conflict("Current quote revision not found.");
    await tx.quoteLine.deleteMany({where:{revisionId:revision.id}});
    revision=await tx.quoteRevision.update({where:{id:revision.id},data:{terms:value.terms,validUntil:expiry,totalNgn:grand,lines:{create:rows}}});
   }else if(["REJECTED","DECLINED","EXPIRED"].includes(quote.status)){
    const next=quote.currentRevision+1;
    const changed=await tx.quotation.updateMany({where:{id:quote.id,version:quote.version},data:{status:"DRAFT",version:{increment:1},currentRevision:next,buyerDecidedAt:null}});
    if(changed.count!==1)conflict("Quotation changed during revision.");
    revision=await tx.quoteRevision.create({data:{quoteId:quote.id,number:next,createdById:account.id,terms:value.terms,validUntil:expiry,totalNgn:grand,lines:{create:rows}}});
   }else conflict("This quotation cannot be edited in its current approval or buyer-decision state.");
  }
  await tx.quoteApprovalEvent.create({data:{revisionId:revision.id,actorId:account.id,kind:"DRAFT_SAVED"}});
  await audit(tx,account.id,quote.id,"QUOTE_DRAFT_SAVED",{revision:revision.number});
  return {id:quote.id,status:"DRAFT"};
 });
}
export async function transitionQuote(id:string,input:unknown){
 uid.parse(id);const value=transitionQuotation.parse(input);const {account,db}=await operations();
 return atomic(db,async tx=>{
  const quote=await tx.quotation.findUnique({where:{id},include:{request:true}});
  if(!quote)throw new PublicError(404,"Quotation not found.");
  if(quote.version!==value.expectedVersion)conflict("Quotation changed. Refresh before deciding.");
  const revision=await tx.quoteRevision.findUnique({where:{quoteId_number:{quoteId:id,number:quote.currentRevision}},include:{lines:true}});
  if(!revision||!revision.lines.length)conflict("Quotation has no completed revision.");
  const isAdmin=account.role==="SUPER_ADMIN";
  if(value.action==="approve"||value.action==="reject"){
   if(!isAdmin)throw new PublicError(403,"Only Super Admin may approve or return quotations.");
   if(revision.createdById===account.id)throw new PublicError(403,"The quotation author cannot approve the same revision.");
  }else{
   if(account.role!=="OPERATIONS")throw new PublicError(403,"An assigned Operations reviewer must submit or issue quotations.");
   await ensureAssigned(tx,quote.requestId,account.id);
  }
  if(value.action==="withdraw"){
   if(!["APPROVED","ISSUED","ACCEPTED"].includes(quote.status))conflict("Only approved or issued commercial terms can be withdrawn here.");
   if(value.note.trim().length<20)invalid("Document why the supplier or terms are no longer available.");
   if(await tx.order.count({where:{quotationId:id}}))conflict("An existing order requires the order exception workflow.");
   const changed=await tx.quotation.updateMany({where:{id,version:quote.version,status:quote.status},data:{status:"EXPIRED",version:{increment:1}}});
   if(changed.count!==1)conflict("Quotation changed.");
   await tx.quoteApprovalEvent.create({data:{revisionId:revision.id,actorId:account.id,kind:"EXPIRED",note:"Withdrawn: "+value.note}});
   await audit(tx,account.id,id,"QUOTE_WITHDRAWN",{revision:revision.number,reason:value.note});
   if(revision.issuedAt){const members=await tx.buyerMembership.findMany({where:{organizationId:quote.request.organizationId},select:{accountId:true}});await publishInboxEvent(tx,{eventKey:"quote:"+id+":"+revision.number+":withdrawn",eventType:"QUOTE_WITHDRAWN",actorId:account.id,subjectId:id,recipients:members.map(m=>({accountId:m.accountId,category:"PROCUREMENT",title:"Quotation withdrawn",body:"SmartHub must prepare revised commercial terms for your approval.",actionPath:"/dashboard/quotes/"+id}))});}
   return {id,status:"EXPIRED"};
  }
  const expected={submit:"DRAFT",approve:"PENDING_APPROVAL",reject:"PENDING_APPROVAL",issue:"APPROVED",expire:"ISSUED"} as const;
  if(quote.status!==expected[value.action])conflict("Quotation state does not permit this action.");
  if(value.action==="reject"&&value.note.length<10)invalid("Explain the required changes for the quotation.");
  if(value.action==="expire"&&revision.validUntil.getTime()>Date.now())conflict("The buyer's valid quotation has not expired.");
  if(["submit","approve","issue"].includes(value.action)&&revision.validUntil.getTime()<=Date.now()+5*60*1000)
   conflict("Quotation validity is too short or expired. Prepare a revised draft.");
  if(["submit","approve","issue"].includes(value.action)){
   if(quote.request.status!=="SOURCING_IN_PROGRESS")conflict("The sourcing request is not active.");
   await validateRevisionSupply(tx,revision.lines,quote.requestId);
  }
  const to={submit:"PENDING_APPROVAL",approve:"APPROVED",reject:"REJECTED",issue:"ISSUED",expire:"EXPIRED"} as const;
  const kind={submit:"APPROVAL_REQUESTED",approve:"APPROVED",reject:"CHANGES_REQUESTED",issue:"ISSUED",expire:"EXPIRED"} as const;
  const changed=await tx.quotation.updateMany({where:{id,version:quote.version,status:quote.status},data:{status:to[value.action],version:{increment:1}}});
  if(changed.count!==1)conflict("Quotation changed during approval.");
  if(value.action==="issue")await tx.quoteRevision.update({where:{id:revision.id},data:{issuedAt:new Date()}});
  await tx.quoteApprovalEvent.create({data:{revisionId:revision.id,actorId:account.id,kind:kind[value.action],note:value.note||null}});
  await audit(tx,account.id,id,"QUOTE_"+kind[value.action],{revision:revision.number});
  if(value.action==="submit"){const admins=await tx.account.findMany({where:{role:"SUPER_ADMIN",status:"ACTIVE"},select:{id:true}});await publishInboxEvent(tx,{eventKey:"quote:"+id+":"+revision.number+":approval-requested",eventType:"QUOTE_APPROVAL_REQUESTED",actorId:account.id,subjectId:id,recipients:admins.map(a=>({accountId:a.id,category:"PROCUREMENT",title:"Quotation awaiting approval",body:quote.request.reference,actionPath:"/operations/quotes/"+id}))});}
  if(value.action==="approve"||value.action==="reject"){const reviewer=await tx.buyerRequestAssignment.findUnique({where:{requestId:quote.requestId},select:{assignedToId:true}});if(reviewer)await publishInboxEvent(tx,{eventKey:"quote:"+id+":"+revision.number+":"+value.action,eventType:"QUOTE_"+kind[value.action],actorId:account.id,subjectId:id,recipients:[{accountId:reviewer.assignedToId,category:"PROCUREMENT",title:value.action==="approve"?"Quotation approved":"Quotation returned for changes",body:quote.request.reference,actionPath:"/operations/quotes/"+id}]});}
  if(value.action==="issue"||value.action==="expire"){const members=await tx.buyerMembership.findMany({where:{organizationId:quote.request.organizationId},select:{accountId:true}});await publishInboxEvent(tx,{eventKey:"quote:"+id+":"+revision.number+":"+value.action,eventType:"QUOTE_"+kind[value.action],actorId:account.id,subjectId:id,recipients:members.map(m=>({accountId:m.accountId,category:"PROCUREMENT",title:value.action==="issue"?"New quotation issued":"Quotation expired",body:quote.request.reference+" · Review your quotation.",actionPath:"/dashboard/quotes/"+id}))});}
  return {id,status:to[value.action]};
 });
}
export async function decideQuote(id:string,input:unknown){
 uid.parse(id);const value=decideQuotation.parse(input);const {account,db}=await requireBuyerApi();
 return atomic(db,async tx=>{
  const member=await tx.buyerMembership.findUnique({where:{accountId:account.id}});
  if(!member||member.role!=="OWNER")throw new PublicError(403,"Only a verified active buyer organization's owner may accept or decline a quotation.");
  const quote=await tx.quotation.findUnique({where:{id},include:{request:true}});
  if(!quote||quote.request.organizationId!==member.organizationId)throw new PublicError(404,"Quotation not found.");
  if(quote.status!=="ISSUED"||quote.version!==value.expectedVersion)conflict("Quotation changed or is no longer open for a decision.");
  if(quote.request.status!=="SOURCING_IN_PROGRESS")conflict("This buyer request is no longer available.");
  const revision=await tx.quoteRevision.findUnique({where:{quoteId_number:{quoteId:id,number:quote.currentRevision}}});
  if(!revision||!revision.issuedAt)conflict("Quotation was not officially issued.");
  if(revision.validUntil.getTime()<=Date.now())conflict("Quotation expired. Request a fresh quotation from SmartHub.");
  if(value.decision==="accept"){const lines=await tx.quoteLine.findMany({where:{revisionId:revision.id}});if(!lines.length)conflict("Quotation has no items.");await validateRevisionSupply(tx,lines,quote.requestId);}
  const decision=value.decision==="accept"?"ACCEPTED":"DECLINED";
  const changed=await tx.quotation.updateMany({where:{id,status:"ISSUED",version:quote.version},data:{status:decision,version:{increment:1},buyerDecidedAt:new Date()}});
  if(changed.count!==1)conflict("Another buyer action changed the quotation.");
  await tx.quoteApprovalEvent.create({data:{revisionId:revision.id,actorId:account.id,kind:decision,note:value.note||null}});
  await audit(tx,account.id,id,"QUOTE_BUYER_"+decision,{revision:revision.number});
  const reviewer=await tx.buyerRequestAssignment.findUnique({where:{requestId:quote.requestId},select:{assignedToId:true}});if(reviewer)await publishInboxEvent(tx,{eventKey:"quote:"+id+":"+revision.number+":"+decision,eventType:"QUOTE_BUYER_"+decision,actorId:account.id,subjectId:id,recipients:[{accountId:reviewer.assignedToId,category:"PROCUREMENT",title:"Buyer "+decision.toLowerCase()+" quotation",body:quote.request.reference+" · Buyer decision recorded.",actionPath:"/operations/quotes/"+id}]});
  return {id,status:decision};
 });
}

export async function closeOpportunity(id:string,input:unknown){
 uid.parse(id);const {reason}=closeMatch.parse(input);const {account,db}=await operations();
 if(account.role!=="OPERATIONS")throw new PublicError(403,"Assigned Operations reviewer required.");
 return atomic(db,async tx=>{
  const match=await tx.matchProposal.findUnique({where:{id},include:{requestLine:true,supply:{select:{farmerId:true}}}});
  if(!match)throw new PublicError(404,"Opportunity not found.");
  await ensureAssigned(tx,match.requestLine.requestId,account.id);
  if(!["CANDIDATE","INVITED","INTERESTED"].includes(match.status))conflict("This opportunity is already closed or declined.");
  const quote=await tx.quotation.findUnique({where:{requestId:match.requestLine.requestId}});
  if(quote&&["PENDING_APPROVAL","APPROVED","ISSUED","ACCEPTED"].includes(quote.status)){
   const revision=await tx.quoteRevision.findUnique({where:{quoteId_number:{quoteId:quote.id,number:quote.currentRevision}}});
   if(revision&&await tx.quoteLine.count({where:{revisionId:revision.id,matchId:id}}))conflict("Resolve the active quotation before closing this supplier match.");
  }
  const changed=await tx.matchProposal.updateMany({where:{id,status:match.status},data:{status:"CLOSED",closedAt:new Date(),closureReason:reason}});
  if(changed.count!==1)conflict("Opportunity changed. Refresh.");
  await audit(tx,account.id,id,"MATCH_CLOSED",{reason});
  if(match.status!=="CANDIDATE")await publishInboxEvent(tx,{eventKey:"match:"+id+":closed",eventType:"MATCH_CLOSED",actorId:account.id,subjectId:id,recipients:[{accountId:match.supply.farmerId,category:"PROCUREMENT",title:"Opportunity closed",body:reason,actionPath:"/farmer/opportunities"}]});
  return {id,status:"CLOSED"};
 });
}
