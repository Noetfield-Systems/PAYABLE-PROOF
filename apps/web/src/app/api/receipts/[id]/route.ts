import {NextResponse} from "next/server";
import {getReceipt} from "@/lib/db";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const receipt=await getReceipt(id.toLowerCase());if(!receipt)return NextResponse.json({error:"RECEIPT_NOT_FOUND"}, {status:404});return NextResponse.json({receipt,explorerUrl:"https://basescan.org/tx/"+receipt.tx_hash});}catch(e:any){return NextResponse.json({error:e?.message??"DATABASE_ERROR"},{status:503});}}
