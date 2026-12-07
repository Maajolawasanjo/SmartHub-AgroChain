import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
import {FarmerSettingsOverview} from "@/components/dashboard/farmer-settings";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function FarmerSettings(){
 const {account}=await requirePortal("FARMER");
 return <PortalFrame name={account.fullName} role="FARMER" route="/farmer/settings" title="Settings"><FarmerSettingsOverview name={account.fullName} email={account.email} phone={account.phone}/></PortalFrame>;
}
