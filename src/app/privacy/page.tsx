import type {Metadata} from "next";
import {PolicyLayout} from "@/components/public/policy-layout";
export const metadata:Metadata={
 title:"Privacy Notice: Approval Pending | SmartHub AgroChain",
 description:"The SmartHub AgroChain privacy notice is pending legal review. Contact the team about data-protection questions.",
 robots:{index:false,follow:false}
};
export default function Page(){return <PolicyLayout {...{"title":"Privacy notice","intro":"Responsible handling of personal and business information.","pending":true,"sections":[["Current status","The approved SmartHub AgroChain Privacy Notice has not yet been connected to this implementation. This page is a status notice, not a substitute for legally approved privacy information."],["Data handling","Account data, verification evidence and agricultural business records require appropriate purpose limits, authorization and retention measures. These topics must be addressed by the approved notice before live collection is enabled."],["Account registration and consent","Registration, identity verification, data retention and contact-data processing must not go live until the final notice is reviewed, approved and published. No consent is assumed by visiting this page."],["Publication and review","Live features that require a published privacy notice must remain gated until legal review is complete."]]}}/>;}
