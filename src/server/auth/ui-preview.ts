import "server-only";
import {authConfigReady} from "./env";
// A disconnected deployment may show an explicitly labelled, client-only demo.
// Never use this predicate in an authorization guard or a real API.
export function uiPreviewAvailable(){return process.env.NODE_ENV==="development"||!authConfigReady()||process.env.SMARTHUB_UI_PREVIEW==="true";}
