// Cloudflare Pages Function: POST /api/contact
// Only used if this repo is deployed as a Pages project (build output directory: public).
// A Workers deployment uses src/index.js instead. Both share the same code.
import { handleContact } from "../../src/contact.js";

export const onRequestPost = ({ request, env }) => handleContact(request, env);
