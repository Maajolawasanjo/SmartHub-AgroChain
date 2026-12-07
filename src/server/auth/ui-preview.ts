import "server-only";
// UI demonstrations are local-development only; missing production credentials
// must never turn a deployed authentication surface into a demo.
export function uiPreviewAvailable(){return process.env.NODE_ENV==="development";}
