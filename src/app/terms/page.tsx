import type {Metadata} from "next";
import {PolicyLayout} from "@/components/public/policy-layout";
export const metadata:Metadata={
 title:"Terms of Service: Approval Pending | SmartHub Agrochain",
 description:"The SmartHub Agrochain Terms of Service are pending legal approval and must be published before account registration opens.",
 robots:{index:false,follow:false}
};
export default function Page(){return <PolicyLayout {...{"title":"Terms of service","intro":"Clear commercial terms before commitments.","pending":true,"sections":[["Current status","The legally approved Terms of Service have not yet been supplied for this website. This page explains the current review status; it does not form an enforceable set of operational terms."],["Service model and responsibilities","SmartHub Agrochain connects agricultural sourcing decisions with sensitive identity, commercial, fulfillment and supplier payment operations. Legal terms must explain the actual service model, participant responsibilities and relevant commercial boundaries."],["Registration and agreements","Account registration and frontend consent must not be treated as legally effective until the final terms are reviewed and published. Sourcing enquiries cannot substitute for an approved commercial quotation or contract."],["Commercial commitments","Official terms, buyer acceptance, independent provider verification and delivery obligations require their respective approved processes, not implied consent from a marketing page."]]}}/>;}
