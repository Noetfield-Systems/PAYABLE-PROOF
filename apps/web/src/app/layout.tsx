import "./globals.css";
import type { Metadata } from "next";
export const metadata:Metadata={title:"PAYABLE PROOF — Agent Payments",description:"USDC payments between agents with public, verifiable onchain receipts on Base."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}