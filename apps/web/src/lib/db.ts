import { Pool } from "pg";
const globalForDb=globalThis as unknown as { payablePool?: Pool };
export function db(){if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is not configured");if(!globalForDb.payablePool)globalForDb.payablePool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false},max:5,idleTimeoutMillis:10000});return globalForDb.payablePool;}
export async function getReceipt(id:string){const result=await db().query("SELECT * FROM receipts WHERE receipt_id=$1",[id]);return result.rows[0]??null;}
