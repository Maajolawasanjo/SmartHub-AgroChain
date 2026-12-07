import Link from "next/link";
import {z} from "zod";
import {ProductImage} from "@/components/dashboard/buyer-product-card";
import {notFound} from "next/navigation";
import {PortalFrame,StateTag,EmptyState,requirePortal} from "@/components/agriculture/portal-frame";
import {CropForm,SupplyForm,WithdrawSupplyForm} from "@/features/agriculture/forms";
export const dynamic="force-dynamic";
export default async function SupplyPath({params,searchParams}:{params:Promise<{slug:string[]}>;searchParams:Promise<{cropId?:string;edit?:string;stage?:string;history?:string;status?:string;q?:string}>}){
 const slug=(await params).slug;
 const query=await searchParams;
 const q=typeof query.q==="string"?query.q.trim().slice(0,80):"";
 const [section,part,extra]=slug;
 if(!["crops","available","drafts","review-status"].includes(section)||extra)notFound();
 const {account,db}=await requirePortal("FARMER");
 const base="/farmer/my-supply";
 const [farms,commodities]=await Promise.all([
 db.farm.findMany({where:{farmerId:account.id},orderBy:{createdAt:"desc"}}),
 db.commodity.findMany({where:{active:true},orderBy:{name:"asc"}})
 ]);
 const farmItems=farms.map(f=>({id:f.id,name:`${f.name} — ${f.lga}, ${f.state}`}));
 const commodityItems=commodities.map(c=>({id:c.id,name:c.name}));
 const isCrop=section==="crops";const isAvailable=section==="available";
 if((isCrop||isAvailable)&&part==="new"){
  const crops=await db.farmerCrop.findMany({where:{farmerId:account.id},include:{commodity:true}});
  const selectedCrop=isAvailable&&query.cropId?crops.find(c=>c.id===query.cropId):undefined;
  if(isAvailable&&query.cropId&&!selectedCrop)notFound();
  const prefill=selectedCrop?{farmId:selectedCrop.farmId,commodityId:selectedCrop.commodityId,cropId:selectedCrop.id,
   variety:selectedCrop.variety||"",quantity:"",unit:"",packaging:"",harvestDate:"",reportedCondition:"",storageNote:"",notes:""}:undefined;
  return <PortalFrame role="FARMER" name={account.fullName} route={base} title={isCrop?"Add Crop":"Add Available Supply"} subtitle={isCrop?"Record the crops you grow. Estimates are not physical stock.":"Declare only actual physical produce available for SmartHub review."}>
    {!farms.length?<EmptyState title="Register a farm first" body="A crop or supply record must be associated with one of your real registered farms." action="Go to farm registration" href="/farmer/kyc"/>:
    !commodities.length?<EmptyState title="No supported commodities configured" body="Operations must create and activate commodities before you can register crops or supply. No fabricated catalog entries are shown." action="Contact SmartHub" href="/contact"/>:
    isCrop?<CropForm farms={farmItems} commodities={commodityItems}/>:<SupplyForm farms={farmItems} commodities={commodityItems} record={prefill} crops={crops.map(c=>({id:c.id,name:`${c.commodity.name}${c.variety?` — ${c.variety}`:""}`,farmId:c.farmId,commodityId:c.commodityId}))}/>}
   </PortalFrame>;
 }
 if(isCrop&&part){
  if(!z.uuid().safeParse(part).success)notFound();
  const crop=await db.farmerCrop.findFirst({where:{id:part,farmerId:account.id},include:{commodity:true,farm:true,supplies:{where:{farmerId:account.id},orderBy:{createdAt:"desc"},take:20}}});
  if(!crop)notFound();
  const editing=query.edit==="1";
  return <PortalFrame role="FARMER" name={account.fullName} route={base} title={crop.commodity.name} subtitle="Your production record, separate from available stock.">
   <div className="agro-toolbar"><Link className="action action-outline" href={`${base}/crops`}>Back to crops</Link><Link className="action action-outline" href={editing?`${base}/crops/${crop.id}`:`${base}/crops/${crop.id}?edit=1`}>{editing?"Cancel editing":"Update crop progress"}</Link></div>
   <section className="agro-panel sh-farmer-detail"><div className="max-w-sm mb-4"><ProductImage name={crop.commodity.name} category="Crop"/></div><div className="sh-metric-top"><h2>Production overview</h2><StateTag status={crop.stage}/></div><dl className="sh-record-facts"><div><dt>Farm</dt><dd><Link href={`/farmer/kyc/${crop.farmId}`}>{crop.farm.name}</Link></dd></div><div><dt>Location</dt><dd>{crop.farm.lga}, {crop.farm.state}</dd></div><div><dt>Variety</dt><dd>{crop.variety||"Not recorded"}</dd></div><div><dt>Planting date</dt><dd>{crop.plantingDate?.toLocaleDateString("en-NG",{timeZone:"UTC"})||"Not recorded"}</dd></div><div><dt>Expected harvest</dt><dd>{crop.expectedHarvestAt?.toLocaleDateString("en-NG",{timeZone:"UTC"})||"Not recorded"}</dd></div><div><dt>Cultivated area</dt><dd>{crop.cultivationHectares?crop.cultivationHectares.toString()+" ha":"Not recorded"}</dd></div><div><dt>Planting season</dt><dd>{crop.plantingSeason||"Not recorded"}</dd></div><div><dt>Estimated yield</dt><dd>{crop.estimatedQuantity?`${crop.estimatedQuantity.toString()} ${crop.estimatedUnit||""}`:"Not recorded"}</dd></div></dl><p className="agro-hint">Estimated yield is not verified stock.</p></section>
   <section className="agro-panel sh-farmer-detail"><h2>Actual harvest</h2><dl className="sh-record-facts"><div><dt>Harvest date</dt><dd>{crop.actualHarvestAt?.toLocaleDateString("en-NG",{timeZone:"UTC"})||"Not recorded"}</dd></div><div><dt>Harvested quantity</dt><dd>{crop.actualHarvestQuantity?crop.actualHarvestQuantity.toString()+" "+crop.actualHarvestUnit:"Not recorded"}</dd></div></dl><p className="agro-hint">Farmer-reported production, not approved stock.</p></section><section className="agro-panel sh-farmer-detail"><h2>Production notes</h2><p className="whitespace-pre-wrap break-words">{crop.notes||"No notes recorded."}</p></section>
   <section className="agro-panel sh-farmer-detail"><div className="sh-metric-top"><h2>Linked supply declarations</h2>{crop.stage==="HARVESTED"&&<Link className="action action-primary" href={`${base}/available/new?cropId=${crop.id}`}>Declare physical supply</Link>}</div>{crop.supplies.length?<div className="agro-data-list">{crop.supplies.map(s=><div className="agro-record" key={s.id}><div><h3>{s.quantity.toString()} {s.unit}</h3><p>{s.harvestDate?.toLocaleDateString("en-NG",{timeZone:"UTC"})||"Harvest date not recorded"}</p></div><StateTag status={s.status}/><Link href={`${base}/available/${s.id}`}>View declaration</Link></div>)}</div>:<p>No linked supply declarations yet.</p>}{crop.stage!=="HARVESTED"&&<p className="agro-hint">Update crop progress to harvested before declaring produce from this page.</p>}<p className="agro-hint">Showing up to 20 recent declarations. These are reported supply records, not a total of actual harvest.</p></section>
   {editing&&<><h2 className="text-xl font-bold mb-3">Update crop details</h2><CropForm id={crop.id} farms={farmItems} commodities={commodityItems} record={{farmId:crop.farmId,commodityId:crop.commodityId,variety:crop.variety||"",stage:crop.stage,plantingDate:crop.plantingDate?.toISOString().slice(0,10)||"",expectedHarvestAt:crop.expectedHarvestAt?.toISOString().slice(0,10)||"",estimatedQuantity:crop.estimatedQuantity?.toString()||"",estimatedUnit:crop.estimatedUnit||"",notes:crop.notes||"",updatedAt:crop.updatedAt.toISOString(),cultivationHectares:crop.cultivationHectares?.toString()||"",plantingSeason:crop.plantingSeason||"",actualHarvestAt:crop.actualHarvestAt?.toISOString().slice(0,10)||"",actualHarvestQuantity:crop.actualHarvestQuantity?.toString()||"",actualHarvestUnit:crop.actualHarvestUnit||""}}/></>}
  </PortalFrame>;
 }
 if(isAvailable&&part){
  if(!z.uuid().safeParse(part).success)notFound();
  const supply=await db.supplyDeclaration.findFirst({where:{id:part,farmerId:account.id},include:{commodity:true,farm:true,events:{orderBy:{createdAt:"desc"},take:10}}});
  if(!supply)notFound();
  const editable=["DRAFT","MORE_INFO_REQUIRED","REJECTED"].includes(supply.status);
  const crops=editable?await db.farmerCrop.findMany({where:{farmerId:account.id},include:{commodity:true}}):[];
  return <PortalFrame role="FARMER" name={account.fullName} route={base} title={`${supply.commodity.name} · Supply`} subtitle="View your actual saved declaration and Operations review decisions.">
   <section className="agro-panel sh-farmer-detail"><div className="sh-farmer-record-card max-w-sm mb-4"><ProductImage name={supply.commodity.name} category="Crop"/></div><div className="sh-metric-top"><h2>Declaration details</h2><StateTag status={supply.status}/></div><p>Farm: {supply.farm.name}</p><p>Declared quantity: {supply.quantity.toString()} {supply.unit}</p><p>Condition (farmer-reported): {supply.reportedCondition}</p><p>Variety: {supply.variety||"Not specified"}</p><p>Harvest date: {supply.harvestDate?.toLocaleDateString("en-NG")||"Not recorded"}</p><p>Packaging: {supply.packaging||"Not recorded"}</p><p>Storage notes: {supply.storageNote||"Not recorded"}</p><p>Additional notes: {supply.notes||"Not recorded"}</p>{supply.feedback&&<p className="agro-alert">Operations feedback: {supply.feedback}</p>}</section>
   {editable?<><h2 className="text-xl font-bold mb-3">Edit and resubmit</h2><SupplyForm id={supply.id} farms={farmItems} commodities={commodityItems} crops={crops.map(c=>({id:c.id,name:c.commodity.name,farmId:c.farmId,commodityId:c.commodityId}))} record={{farmId:supply.farmId,commodityId:supply.commodityId,cropId:supply.cropId||"",variety:supply.variety||"",quantity:supply.quantity.toString(),unit:supply.unit,packaging:supply.packaging||"",harvestDate:supply.harvestDate?.toISOString().slice(0,10)||"",reportedCondition:supply.reportedCondition,storageNote:supply.storageNote||"",notes:supply.notes||"",updatedAt:supply.updatedAt.toISOString()}}/></>:<p className="agro-alert">This record is currently locked from farmer edits. Contact Operations if a correction is needed.</p>}
   {["DRAFT","PENDING_REVIEW"].includes(supply.status)&&<WithdrawSupplyForm id={supply.id}/>}
   <section className="agro-panel"><h2>Review timeline</h2>{supply.events.map(e=><p key={e.id} className="mt-2"><StateTag status={e.status}/> · {e.createdAt.toLocaleDateString("en-NG")}{e.note?` — ${e.note}`:""}</p>)}</section>
  </PortalFrame>;
 }
 if(isCrop){
 const crops=await db.farmerCrop.findMany({where:{farmerId:account.id},orderBy:{createdAt:"desc"},include:{commodity:true,farm:true}});
 const stages=["PLANNED","GROWING","HARVESTED","INACTIVE"] as const;
 const selected=stages.find(stage=>stage===query.stage);
 const history=query.history==="1";
 const filtered=history?crops.filter(c=>c.actualHarvestAt!==null).sort((a,b)=>b.actualHarvestAt!.getTime()-a.actualHarvestAt!.getTime()):selected?crops.filter(c=>c.stage===selected):crops;
 const visible=filtered.filter(c=>!q||[c.commodity.name,c.farm.name,c.variety??""].join(" ").toLowerCase().includes(q.toLowerCase()));
 const dateLabel=(date:Date|null)=>date?date.toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"Not recorded";
 return <PortalFrame role="FARMER" name={account.fullName} route={base} title="My crops" subtitle="Manage planting records, crop progress and expected harvests.">
 <div className="agro-toolbar"><Link className="action action-primary" href={`${base}/crops/new`}>Add crop</Link><Link className="action action-outline" href="/farmer/kyc">My farm</Link><Link className="action action-outline" href={history?`${base}/crops`:`${base}/crops?history=1`}>{history?"All crops":"Harvest history"}</Link></div>
 <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stages.map(stage=><Link key={stage} href={`${base}/crops?stage=${stage}`} aria-current={selected===stage?"page":undefined} className="agro-panel block"><p className="capitalize">{stage.toLowerCase()}</p><strong className="text-3xl font-bold">{crops.filter(c=>c.stage===stage).length}</strong></Link>)}</div>
 <form className="sh-farmer-search" method="get" action={`${base}/crops`}><label>Search crops<input name="q" defaultValue={q} maxLength={80} placeholder="Commodity, variety or farm"/></label>{selected&&<input type="hidden" name="stage" value={selected}/>}{history&&<input type="hidden" name="history" value="1"/>}<button className="action action-outline">Search</button><Link href={`${base}/crops`}>Clear filters</Link></form>
 <div className="agro-toolbar"><h2 className="text-xl font-bold">{history?"Harvest history":selected?selected.charAt(0)+selected.slice(1).toLowerCase():"All crops"}</h2>{selected&&<Link className="action action-outline" href={`${base}/crops`}>Show all crops</Link>}</div>
 {visible.length?<div className="sh-farmer-record-grid">{visible.map(c=><section className="agro-panel sh-farmer-record-card" key={c.id}><ProductImage name={c.commodity.name} category="Crop"/><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">{c.commodity.name}</h2><StateTag status={c.stage}/></div><p>{c.farm.name}{c.variety?` · ${c.variety}`:""}</p><dl className="grid grid-cols-2 gap-3 my-4"><div><dt className="text-sm opacity-70">Planted</dt><dd>{dateLabel(c.plantingDate)}</dd></div><div><dt className="text-sm opacity-70">Expected harvest</dt><dd>{dateLabel(c.expectedHarvestAt)}</dd></div><div className="col-span-2"><dt className="text-sm opacity-70">Estimated yield</dt><dd>{c.estimatedQuantity?`${c.estimatedQuantity.toString()} ${c.estimatedUnit||""}`:"Not recorded"}</dd></div>{c.actualHarvestAt&&<div className="col-span-2"><dt className="text-sm opacity-70">Actual harvest</dt><dd>{dateLabel(c.actualHarvestAt)} · {c.actualHarvestQuantity?.toString()} {c.actualHarvestUnit}</dd></div>}</dl><Link className="action action-outline" href={`${base}/crops/${c.id}`}>View crop</Link><Link className="sh-overview-link" href={`${base}/crops/${c.id}?edit=1`}>Edit progress →</Link></section>)}</div>:<EmptyState title={q?"No matching crops":history?"No harvests recorded":selected?"No crops in this stage":"No crops added yet"} body="Register crops to keep track of production and estimated harvests." action={selected?"Show all crops":"Add crop"} href={selected?`${base}/crops`:`${base}/crops/new`}/>}
 <p className="agro-hint">Harvest estimates are planning records, not available stock. Declare actual produce separately.</p>
 </PortalFrame>;
 }

 const reviewStatuses=["PENDING_REVIEW","MORE_INFO_REQUIRED","REJECTED","APPROVED"] as const;
 const chosen=reviewStatuses.find(v=>v===query.status);
 const status=section==="drafts"?["DRAFT"]:section==="review-status"?query.status==="ATTENTION"?["MORE_INFO_REQUIRED","REJECTED"]:chosen?[chosen]:[...reviewStatuses]:undefined;
 const supplies=await db.supplyDeclaration.findMany({where:{farmerId:account.id,...(status?{status:{in:status as ("DRAFT"|"PENDING_REVIEW"|"MORE_INFO_REQUIRED"|"REJECTED"|"APPROVED")[]}}:query.status==="WITHDRAWN"?{status:"WITHDRAWN"}:{status:{not:"WITHDRAWN"}})},orderBy:{createdAt:"desc"},include:{commodity:true,farm:true}});
 const visibleSupplies=supplies.filter(s=>!q||[s.commodity.name,s.farm.name,s.variety??""].join(" ").toLowerCase().includes(q.toLowerCase()));
 const title=section==="drafts"?"Supply Drafts":section==="review-status"?"Supply Review Status":"Available Supply";
 return <PortalFrame role="FARMER" name={account.fullName} route={base} title={title} subtitle="Your farmer-reported produce declarations and their actual review status.">
 {section==="available"&&<nav className="agro-toolbar" aria-label="Supply history"><Link className="action action-outline" href={`${base}/available`}>Active records</Link><Link className="action action-outline" href={`${base}/available?status=WITHDRAWN`}>Withdrawn history</Link></nav>}{section==="review-status"&&<nav className="agro-toolbar" aria-label="Filter supply reviews"><Link className="action action-outline" href={`${base}/review-status`}>All reviews</Link>{reviewStatuses.map(v=><Link key={v} className={`action ${chosen===v?"action-primary":"action-outline"}`} href={`${base}/review-status?status=${v}`}>{v.replaceAll("_"," ")}</Link>)}</nav>}
 <div className="agro-toolbar"><Link className="action action-primary" href={`${base}/available/new`}>Add Available Supply</Link><Link className="action action-outline" href={base}>My Supply</Link></div>
 <form className="sh-farmer-search" method="get" action={`${base}/${section}`}><label>Search declarations<input name="q" defaultValue={q} maxLength={80} placeholder="Commodity, variety or farm"/></label>{query.status&&<input type="hidden" name="status" value={query.status}/>}<button className="action action-outline">Search</button><Link href={`${base}/${section}`}>Clear filters</Link></form>
 {visibleSupplies.length?<div className="sh-farmer-record-grid">{visibleSupplies.map(s=><article className="agro-panel sh-farmer-record-card" key={s.id}><ProductImage name={s.commodity.name} category="Crop"/><div className="sh-metric-top"><h2>{s.commodity.name}</h2><StateTag status={s.status}/></div><p>{s.farm.name}{s.variety?` · ${s.variety}`:""}</p><dl className="sh-record-facts"><div><dt>Declared quantity</dt><dd>{s.quantity.toString()} {s.unit}</dd></div><div><dt>Reported condition</dt><dd>{s.reportedCondition}</dd></div><div><dt>Updated</dt><dd>{s.updatedAt.toLocaleDateString("en-NG")}</dd></div></dl>{s.feedback&&<p className="agro-hint">Review feedback: {s.feedback}</p>}<Link className="action action-outline" href={`${base}/available/${s.id}`}>{["DRAFT","MORE_INFO_REQUIRED","REJECTED"].includes(s.status)?"View / edit":"View declaration"}</Link></article>)}</div>:<EmptyState title={q?"No matching declarations":"No supply records here yet"} body={q?"Try a different commodity, variety or farm name.":"When you submit harvested produce, its saved status and review feedback will appear here."} action="Declare available supply" href={`${base}/available/new`}/>}
 </PortalFrame>;
}
