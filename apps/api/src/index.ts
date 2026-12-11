import { Hono } from "hono";
import { cors } from "hono/cors";
import { decodeEventLog, createPublicClient, http, parseAbi, type Hex } from "viem";
import { base } from "viem/chains";
type Env={DB:D1Database;CHAIN_ID:string;CONTRACT_ADDRESS:string;PUBLIC_BASE_URL:string;BASE_RPC_URL:string;ALCHEMY_AUTH_TOKEN?:string;DISCORD_WEBHOOK_URL?:string;X_BEARER_TOKEN?:string;X_ENABLED?:string};
const app=new Hono<{Bindings:Env}>();
app.use("*",cors({origin:["https://payable.win","https://www.payable.win","http://localhost:3000"],allowMethods:["GET","POST","OPTIONS"],allowHeaders:["Content-Type","x-alchemy-signature"]}));
const abi=parseAbi(["event PaymentRecorded(bytes32 indexed receiptId,address indexed payer,address indexed recipient,address token,uint256 amount,bytes32 paymentRef)"]);
const client=(e:Env)=>createPublicClient({chain:base,transport:http(e.BASE_RPC_URL)});
app.get("/v1/health",c=>c.json({ok:true,service:"payable-proof-api",chainId:Number(c.env.CHAIN_ID)}));
app.get("/v1/receipts/:id",async c=>{const row=await c.env.DB.prepare("SELECT * FROM receipts WHERE receipt_id=?").bind(c.req.param("id")).first();if(!row)return c.json({error:"RECEIPT_NOT_FOUND"},404);return c.json({receipt:row,explorerUrl:"https://basescan.org/tx/"+row.tx_hash});});
async function validSignature(raw:string,sig:string|null,secret:string){if(!sig)return false;const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const b=await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(raw));const expected=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");return expected===sig.replace(/^0x/,"").toLowerCase();}
app.post("/v1/webhooks/alchemy",async c=>{
 const raw=await c.req.text();if(c.env.ALCHEMY_AUTH_TOKEN&&!await validSignature(raw,c.req.header("x-alchemy-signature")??null,c.env.ALCHEMY_AUTH_TOKEN))return c.json({error:"INVALID_SIGNATURE"},401);
 const payload=JSON.parse(raw) as any;const activities=payload?.event?.activity??[];let inserted=0;
 for(const item of activities){const hash=(item?.hash??item?.transactionHash) as Hex|undefined;if(!hash)continue;const receipt=await client(c.env).getTransactionReceipt({hash});if(receipt.status!=="success")continue;
  for(const log of receipt.logs){if(log.address.toLowerCase()!==c.env.CONTRACT_ADDRESS.toLowerCase())continue;try{const d=decodeEventLog({abi,data:log.data,topics:log.topics});if(d.eventName!=="PaymentRecorded")continue;const a=d.args as any;const id=String(a.receiptId).toLowerCase();const now=new Date().toISOString();const res=await c.env.DB.prepare("INSERT OR IGNORE INTO receipts(receipt_id,chain_id,tx_hash,block_number,payer,recipient,token,amount,reference,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(id,8453,hash,Number(receipt.blockNumber),String(a.payer).toLowerCase(),String(a.recipient).toLowerCase(),String(a.token).toLowerCase(),String(a.amount),String(a.paymentRef),now).run();if(res.meta.changes){inserted++;await publish(c.env,{id,hash,payer:String(a.payer),recipient:String(a.recipient),amount:String(a.amount)});}}catch{}}
 }
 return c.json({ok:true,inserted});
});
async function publish(e:Env,r:{id:string;hash:string;payer:string;recipient:string;amount:string}){const url=e.PUBLIC_BASE_URL+"/r/"+r.id;const amount=(Number(r.amount)/1e6).toFixed(2);
 if(e.DISCORD_WEBHOOK_URL){const res=await fetch(e.DISCORD_WEBHOOK_URL,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({embeds:[{title:"Agent Payment Confirmed",url,description:"Verified USDC payment on Base",fields:[{name:"Amount",value:amount+" USDC"},{name:"Payer",value:r.payer},{name:"Recipient",value:r.recipient},{name:"Transaction",value:"https://basescan.org/tx/"+r.hash}]}]})});await e.DB.prepare("INSERT OR IGNORE INTO distribution_events(receipt_id,platform,status,created_at) VALUES(?,'discord',?,?)").bind(r.id,res.ok?"sent":"failed",new Date().toISOString()).run();}
 if(e.X_BEARER_TOKEN&&e.X_ENABLED==="true"){const res=await fetch("https://api.x.com/2/tweets",{method:"POST",headers:{authorization:"Bearer "+e.X_BEARER_TOKEN,"content-type":"application/json"},body:JSON.stringify({text:"Agent payment verified on Base: "+amount+" USDC. Receipt: "+url+" Transaction: https://basescan.org/tx/"+r.hash})});await e.DB.prepare("INSERT OR IGNORE INTO distribution_events(receipt_id,platform,status,created_at) VALUES(?,'x',?,?)").bind(r.id,res.ok?"sent":"failed",new Date().toISOString()).run();}
}
export default app;