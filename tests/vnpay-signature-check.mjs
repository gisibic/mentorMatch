// Chạy: node tests/vnpay-signature-check.mjs
// Test implementation of HMAC signature algorithm (not a gateway integration test).
import assert from "node:assert/strict";
import {createHmac,timingSafeEqual} from "node:crypto";
const sign=(payload,key)=>createHmac("sha512",key).update(payload).digest("hex");
const params=new URLSearchParams("vnp_Amount=1000000&vnp_TxnRef=123456&vnp_TmnCode=DEMOV210");
const canonical=[...params].sort(([a],[b])=>a.localeCompare(b,"en")).map(([k,v])=>`${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
const key="test-key-not-a-real-merchant-secret";
const sig=sign(canonical,key);
assert.equal(sig.length,128);
assert.equal(timingSafeEqual(Buffer.from(sig,"hex"),Buffer.from(sign(canonical,key),"hex")),true);
assert.equal(sig!==sign(canonical.replace("1000000","2000000"),key),true);
console.log("HMAC basic tests passed; VNPAY Sandbox end-to-end still required.");
