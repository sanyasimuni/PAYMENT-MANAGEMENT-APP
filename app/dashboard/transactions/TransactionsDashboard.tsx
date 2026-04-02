"use client";

import { useEffect, useMemo, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type TransactionStatus = "COMPLETED" | "PENDING" | "FAILED" | "REFUNDED";
type TransactionCategory =
  | "Food & Drink"
  | "Shopping"
  | "Transport"
  | "Bills & Utilities"
  | "Entertainment"
  | "Income"
  | "Transfer"
  | "Investment"
  | "Healthcare"
  | "Education";

type PaymentSource =
  | "PhonePe"
  | "Google Pay"
  | "Paytm"
  | "BHIM UPI"
  | "Amazon Pay"
  | "HDFC Bank"
  | "SBI Bank"
  | "ICICI Bank"
  | "Axis Bank"
  | "Kotak Bank"
  | "NEFT"
  | "IMPS"
  | "RTGS"
  | "Razorpay"
  | "Credit Card"
  | "Debit Card"
  | "Cash"
  | "Cheque";

type Transaction = {
  id: string;
  date: string;
  merchant: string;
  description: string;
  category: TransactionCategory;
  source: PaymentSource;
  amountPaise: number; // positive = credit, negative = debit
  status: TransactionStatus;
  ref?: string;
};

type DateSort = "NEWEST" | "OLDEST";
type TypeFilter = "ALL" | "CREDIT" | "DEBIT";
type AmountFilter = "ALL" | "UNDER_500" | "500_TO_5000" | "5000_TO_25000" | "OVER_25000";

// ─── Sample Data ──────────────────────────────────────────────────────────────
const TRANSACTIONS: Transaction[] = [
  { id: "t1",  date: "2024-03-18", merchant: "Swiggy",          description: "Food order – Biryani & drinks",  category: "Food & Drink",       source: "PhonePe",     amountPaise: -124900, status: "COMPLETED", ref: "UPI/24031882341" },
  { id: "t2",  date: "2024-03-18", merchant: "Monthly Salary",  description: "March salary credit",            category: "Income",              source: "NEFT",        amountPaise: 5600000, status: "COMPLETED", ref: "NEFT/24031815342" },
  { id: "t3",  date: "2024-03-17", merchant: "Zomato",          description: "Lunch order",                    category: "Food & Drink",       source: "Google Pay",  amountPaise: -34900,  status: "COMPLETED", ref: "UPI/24031722311" },
  { id: "t4",  date: "2024-03-17", merchant: "Amazon",          description: "Order #402-918342",              category: "Shopping",            source: "Amazon Pay",  amountPaise: -359900, status: "PENDING",   ref: "AMZ/24031749023" },
  { id: "t5",  date: "2024-03-16", merchant: "HDFC Credit Card",description: "Monthly bill payment",          category: "Bills & Utilities",  source: "HDFC Bank",   amountPaise: -840000, status: "COMPLETED", ref: "HDFC/24031612345" },
  { id: "t6",  date: "2024-03-16", merchant: "Ola Cabs",        description: "Airport drop",                   category: "Transport",           source: "Paytm",       amountPaise: -74900,  status: "COMPLETED", ref: "UPI/24031688765" },
  { id: "t7",  date: "2024-03-15", merchant: "Netflix",         description: "Monthly subscription",           category: "Entertainment",       source: "Credit Card", amountPaise: -64900,  status: "COMPLETED", ref: "CC/203/24031500" },
  { id: "t8",  date: "2024-03-15", merchant: "Insurance Corp",  description: "LIC premium payment",            category: "Investment",          source: "NACH",        amountPaise: -250000, status: "COMPLETED", ref: "NACH/2024031598" } as any,
  { id: "t9",  date: "2024-03-14", merchant: "Uber",            description: "Daily commute",                  category: "Transport",           source: "PhonePe",     amountPaise: -15900,  status: "COMPLETED", ref: "UPI/24031466781" },
  { id: "t10", date: "2024-03-14", merchant: "Myntra",          description: "Clothing haul",                  category: "Shopping",            source: "Debit Card",  amountPaise: -299900, status: "REFUNDED",  ref: "DC/24031412009" },
  { id: "t11", date: "2024-03-13", merchant: "BSNL Broadband",  description: "Internet bill Mar 2024",         category: "Bills & Utilities",  source: "Paytm",       amountPaise: -99900,  status: "COMPLETED", ref: "UPI/24031302341" },
  { id: "t12", date: "2024-03-13", merchant: "Freelance Client",description: "UI design project payment",      category: "Income",              source: "IMPS",        amountPaise: 2500000, status: "COMPLETED", ref: "IMPS/24031355429" },
  { id: "t13", date: "2024-03-12", merchant: "Apollo Pharmacy", description: "Medicines",                      category: "Healthcare",          source: "Google Pay",  amountPaise: -45600,  status: "COMPLETED", ref: "UPI/24031211456" },
  { id: "t14", date: "2024-03-12", merchant: "Zepto",           description: "Grocery delivery",               category: "Food & Drink",       source: "BHIM UPI",    amountPaise: -88700,  status: "COMPLETED", ref: "UPI/24031289345" },
  { id: "t15", date: "2024-03-11", merchant: "Razorpay",        description: "Pro plan subscription",          category: "Bills & Utilities",  source: "Razorpay",    amountPaise: -2900,   status: "COMPLETED", ref: "RPY/24031100123" },
  { id: "t16", date: "2024-03-11", merchant: "SBI Mutual Fund", description: "SIP investment",                 category: "Investment",          source: "SBI Bank",    amountPaise: -500000, status: "COMPLETED", ref: "SBI/24031189341" },
  { id: "t17", date: "2024-03-10", merchant: "BookMyShow",      description: "Movie tickets – 2 seats",        category: "Entertainment",       source: "Paytm",       amountPaise: -59900,  status: "COMPLETED", ref: "UPI/24031034521" },
  { id: "t18", date: "2024-03-10", merchant: "Rapido",          description: "Bike taxi",                      category: "Transport",           source: "PhonePe",     amountPaise: -4900,   status: "FAILED",    ref: "UPI/24031022311" },
  { id: "t19", date: "2024-03-09", merchant: "Airtel Prepaid",  description: "Mobile recharge 299 plan",       category: "Bills & Utilities",  source: "Google Pay",  amountPaise: -29900,  status: "COMPLETED", ref: "UPI/24030934521" },
  { id: "t20", date: "2024-03-09", merchant: "ICICI Loan",      description: "EMI instalment",                 category: "Bills & Utilities",  source: "ICICI Bank",  amountPaise: -1250000,status: "COMPLETED", ref: "ICICI/24030912" },
  { id: "t21", date: "2024-03-08", merchant: "Flipkart",        description: "Electronics – Headphones",       category: "Shopping",            source: "Amazon Pay",  amountPaise: -179900, status: "COMPLETED", ref: "FK/24030855421" },
  { id: "t22", date: "2024-03-08", merchant: "BBMP Property",   description: "Property tax Q4",                category: "Bills & Utilities",  source: "NEFT",        amountPaise: -340000, status: "COMPLETED", ref: "NEFT/24030812341" },
  { id: "t23", date: "2024-03-07", merchant: "Udemy",           description: "React Pro Course",               category: "Education",           source: "Credit Card", amountPaise: -34900,  status: "COMPLETED", ref: "CC/24030734521" },
  { id: "t24", date: "2024-03-07", merchant: "Rent Transfer",   description: "March rent – Koramangala",       category: "Transfer",            source: "IMPS",        amountPaise: -2200000,status: "COMPLETED", ref: "IMPS/24030712345" },
  { id: "t25", date: "2024-03-06", merchant: "Instamart",       description: "Weekend groceries",              category: "Food & Drink",       source: "PhonePe",     amountPaise: -156700, status: "COMPLETED", ref: "UPI/24030645621" },
  { id: "t26", date: "2024-03-06", merchant: "Axis Bank FD",    description: "FD maturity credit",             category: "Income",              source: "Axis Bank",   amountPaise: 1024500, status: "COMPLETED", ref: "AXIS/24030634521" },
  { id: "t27", date: "2024-03-05", merchant: "Cult.fit",        description: "Gym membership monthly",         category: "Healthcare",          source: "Debit Card",  amountPaise: -149900, status: "COMPLETED", ref: "DC/24030512398" },
  { id: "t28", date: "2024-03-05", merchant: "Kotak Securities",description: "Stock purchase – RELIANCE",      category: "Investment",          source: "Kotak Bank",  amountPaise: -1450000,status: "COMPLETED", ref: "KOTAK/24030534123" },
  { id: "t29", date: "2024-03-04", merchant: "Haldiram's",      description: "Snacks & sweets",                category: "Food & Drink",       source: "BHIM UPI",    amountPaise: -23400,  status: "COMPLETED", ref: "UPI/24030434521" },
  { id: "t30", date: "2024-03-04", merchant: "Freelance – Design", description: "Logo design project",        category: "Income",              source: "Razorpay",    amountPaise: 1800000, status: "COMPLETED", ref: "RPY/24030423451" },
  { id: "t31", date: "2024-03-03", merchant: "DTDC Courier",    description: "Parcel shipping",                category: "Shopping",            source: "Paytm",       amountPaise: -12900,  status: "COMPLETED", ref: "UPI/24030322345" },
  { id: "t32", date: "2024-03-03", merchant: "Jio Fiber",       description: "Home broadband plan",            category: "Bills & Utilities",  source: "NACH",        amountPaise: -89900,  status: "COMPLETED", ref: "NACH/24030312356" } as any,
  { id: "t33", date: "2024-03-02", merchant: "Nykaa",           description: "Skincare products",              category: "Shopping",            source: "Google Pay",  amountPaise: -199900, status: "COMPLETED", ref: "UPI/24030222341" },
  { id: "t34", date: "2024-03-02", merchant: "Reward Cashback", description: "HDFC credit card cashback",      category: "Income",              source: "HDFC Bank",   amountPaise: 45000,   status: "COMPLETED", ref: "HDFC/CR/24030201" },
  { id: "t35", date: "2024-03-01", merchant: "MakeMyTrip",      description: "Flight BLR→DEL – 15 Mar",       category: "Transport",           source: "Credit Card", amountPaise: -785600, status: "COMPLETED", ref: "CC/24030134521" },
  { id: "t36", date: "2024-03-01", merchant: "Reliance Digital", description: "Smart TV – 55 inch",           category: "Shopping",            source: "EMI",         amountPaise: -550000, status: "COMPLETED", ref: "EMI/24030112398" } as any,
  { id: "t37", date: "2024-02-29", merchant: "Stock Dividend",  description: "HDFC dividend payout",           category: "Income",              source: "NEFT",        amountPaise: 234500,  status: "COMPLETED", ref: "NEFT/24022934521" },
  { id: "t38", date: "2024-02-28", merchant: "Decathlon",       description: "Sports equipment",               category: "Shopping",            source: "Debit Card",  amountPaise: -345600, status: "COMPLETED", ref: "DC/24022823345" },
  { id: "t39", date: "2024-02-28", merchant: "Paytm Wallet",    description: "Wallet top-up",                  category: "Transfer",            source: "IMPS",        amountPaise: -200000, status: "COMPLETED", ref: "IMPS/24022845621" },
  { id: "t40", date: "2024-02-27", merchant: "Star Health",     description: "Health insurance premium",       category: "Healthcare",          source: "NACH",        amountPaise: -1200000,status: "COMPLETED", ref: "NACH/24022712398" } as any,
];

// ─── Source config (color, icon label) ───────────────────────────────────────
const SOURCE_CONFIG: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  "PhonePe":     { bg: "bg-purple-100", text: "text-purple-700", dot: "bg-purple-500", label: "PhonePe" },
  "Google Pay":  { bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500",   label: "GPay" },
  "Paytm":       { bg: "bg-sky-100",    text: "text-sky-700",    dot: "bg-sky-500",    label: "Paytm" },
  "BHIM UPI":    { bg: "bg-orange-100", text: "text-orange-700", dot: "bg-orange-500", label: "BHIM" },
  "Amazon Pay":  { bg: "bg-amber-100",  text: "text-amber-700",  dot: "bg-amber-600",  label: "AmazonPay" },
  "HDFC Bank":   { bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-500",    label: "HDFC" },
  "SBI Bank":    { bg: "bg-blue-100",   text: "text-blue-800",   dot: "bg-blue-700",   label: "SBI" },
  "ICICI Bank":  { bg: "bg-orange-100", text: "text-orange-800", dot: "bg-orange-600", label: "ICICI" },
  "Axis Bank":   { bg: "bg-rose-100",   text: "text-rose-700",   dot: "bg-rose-500",   label: "Axis" },
  "Kotak Bank":  { bg: "bg-red-100",    text: "text-red-800",    dot: "bg-red-700",    label: "Kotak" },
  "NEFT":        { bg: "bg-slate-100",  text: "text-slate-700",  dot: "bg-slate-500",  label: "NEFT" },
  "IMPS":        { bg: "bg-teal-100",   text: "text-teal-700",   dot: "bg-teal-500",   label: "IMPS" },
  "RTGS":        { bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500",  label: "RTGS" },
  "Razorpay":    { bg: "bg-indigo-100", text: "text-indigo-700", dot: "bg-indigo-500", label: "Razorpay" },
  "Credit Card": { bg: "bg-violet-100", text: "text-violet-700", dot: "bg-violet-500", label: "CC" },
  "Debit Card":  { bg: "bg-emerald-100",text: "text-emerald-700",dot: "bg-emerald-500",label: "DC" },
  "Cash":        { bg: "bg-lime-100",   text: "text-lime-700",   dot: "bg-lime-500",   label: "Cash" },
  "Cheque":      { bg: "bg-slate-100",  text: "text-slate-600",  dot: "bg-slate-400",  label: "CHQ" },
};

function getSourceConfig(source: string) {
  return SOURCE_CONFIG[source] ?? { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400", label: source.slice(0, 4) };
}

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Drink":      "bg-amber-50 text-amber-800",
  "Shopping":          "bg-blue-50 text-blue-700",
  "Transport":         "bg-cyan-50 text-cyan-700",
  "Bills & Utilities": "bg-rose-50 text-rose-700",
  "Entertainment":     "bg-violet-50 text-violet-700",
  "Income":            "bg-emerald-100 text-emerald-800",
  "Transfer":          "bg-slate-100 text-slate-700",
  "Investment":        "bg-indigo-50 text-indigo-700",
  "Healthcare":        "bg-pink-50 text-pink-700",
  "Education":         "bg-sky-50 text-sky-700",
};

const STATUS_STYLES: Record<TransactionStatus, string> = {
  COMPLETED: "bg-emerald-50 text-emerald-700",
  PENDING:   "bg-amber-50 text-amber-800",
  FAILED:    "bg-rose-50 text-rose-700",
  REFUNDED:  "bg-slate-100 text-slate-600",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatINR(paise: number) {
  const abs = Math.abs(paise) / 100;
  const formatted = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(abs);
  const sign = paise === 0 ? "" : paise > 0 ? "+" : "−";
  return `${sign}${formatted}`;
}

function formatDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getInitials(s: string) {
  const parts = s.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "T";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function parseDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).getTime();
}

function getAmountBucket(p: number): Exclude<AmountFilter, "ALL"> {
  const abs = Math.abs(p) / 100;
  if (abs < 500) return "UNDER_500";
  if (abs < 5000) return "500_TO_5000";
  if (abs <= 25000) return "5000_TO_25000";
  return "OVER_25000";
}

function escapeCsv(v: string) {
  return /[,"\\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
}

function toCsv(rows: Transaction[]) {
  const header = ["Date", "Merchant", "Description", "Category", "Source", "Amount (₹)", "Status", "Reference"];
  const data = rows.map(t => [t.date, t.merchant, t.description, t.category, t.source, (t.amountPaise / 100).toFixed(2), t.status, t.ref ?? ""]);
  return [header, ...data].map(r => r.map(c => escapeCsv(String(c))).join(",")).join("\n");
}

function downloadFile(name: string, contents: string, mime: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([contents], { type: mime })), download: name });
  document.body.appendChild(a); a.click(); a.remove();
}

function generateTransactionReport(t: Transaction) {
  const isCredit = t.amountPaise > 0;
  const sign = isCredit ? "+" : "−";
  const absPaise = Math.abs(t.amountPaise) / 100;
  const formattedAmount = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(absPaise);
  const displayAmount = `${sign}${formattedAmount}`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt - ${t.id}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #f8fafc; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4; margin: 0; }
    @media print { body { background-color: #f8fafc; } }
  </style>
</head>
<body class="p-12 max-w-4xl mx-auto">
  <div class="flex justify-between items-end mb-12">
    <div>
      <p class="text-xs font-semibold tracking-widest text-slate-500 uppercase mb-2">Institutional Ledger Record</p>
      <h1 class="text-6xl font-extrabold tracking-tight text-slate-900 mb-4">${displayAmount}</h1>
      <div class="flex items-center gap-3">
        <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-200 text-green-800 uppercase tracking-widest">${t.status}</span>
        <span class="text-sm font-medium text-slate-500">Ref: ${t.ref || 'N/A'}</span>
      </div>
    </div>
    <div class="text-right">
      <h2 class="text-2xl font-bold text-slate-800">${t.merchant}</h2>
      <p class="text-sm text-slate-500 mt-1">${formatDate(t.date)}</p>
    </div>
  </div>

  <div class="grid grid-cols-12 gap-6 mb-8">
    <div class="col-span-7 bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
      <h3 class="text-lg font-bold text-slate-800 mb-6">Transaction Narrative</h3>
      <div class="space-y-5 text-sm">
        <div class="flex justify-between border-b border-slate-50 pb-4">
          <span class="text-slate-500">Merchant</span>
          <span class="font-semibold text-slate-800">${t.merchant}</span>
        </div>
        <div class="flex justify-between border-b border-slate-50 pb-4">
          <span class="text-slate-500">Description</span>
          <span class="font-semibold text-slate-800">${t.description}</span>
        </div>
        <div class="flex justify-between border-b border-slate-50 pb-4">
          <span class="text-slate-500">Category</span>
          <span class="font-semibold text-slate-800">${t.category}</span>
        </div>
        <div class="flex justify-between border-b border-slate-50 pb-4">
          <span class="text-slate-500">Payment Source</span>
          <span class="font-semibold text-slate-800">${t.source}</span>
        </div>
        <div class="flex justify-between pt-2">
          <span class="text-slate-500">Transaction ID</span>
          <span class="font-mono text-xs text-slate-600 font-semibold">${t.id.toUpperCase()}-TXN-992</span>
        </div>
      </div>
    </div>
    
    <div class="col-span-5 bg-slate-900 rounded-2xl p-8 text-white flex flex-col justify-between shadow-lg">
      <div>
        <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mb-6">
          <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
        </div>
        <h3 class="text-lg font-bold mb-3">Verified Payment</h3>
        <p class="text-sm text-slate-300 leading-relaxed">This transaction has been cryptographically signed and settled through the National Payments Corporation of India (NPCI) network.</p>
      </div>
      <div class="mt-8 pt-6 border-t border-white/10">
        <p class="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-1">Security Token</p>
        <p class="font-mono text-xs text-slate-200">A9X2-K9L1-M8P4-V7Z2</p>
      </div>
    </div>
  </div>

  <div class="mb-8 rounded-xl overflow-hidden border border-slate-200">
    <table class="w-full text-sm text-left">
      <thead class="bg-slate-900 text-white text-[10px] uppercase tracking-widest font-semibold">
        <tr>
          <th class="px-6 py-4">Date</th>
          <th class="px-6 py-4">Reference Code</th>
          <th class="px-6 py-4">Merchant Class</th>
          <th class="px-6 py-4 text-right">Settlement</th>
        </tr>
      </thead>
      <tbody class="bg-white">
        <tr>
          <td class="px-6 py-5 font-medium text-slate-800">${formatDate(t.date)}</td>
          <td class="px-6 py-5 text-slate-600">${t.ref || 'N/A'}</td>
          <td class="px-6 py-5 text-slate-600">Digital Marketplace</td>
          <td class="px-6 py-5 text-right font-bold text-slate-800">${displayAmount}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="bg-slate-100/80 rounded-xl p-6 border-l-4 border-slate-800 mb-12 flex gap-4">
    <svg class="w-5 h-5 text-slate-800 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
    <div>
      <p class="text-sm font-bold text-slate-800 mb-1">Electronic Reporting Policy</p>
      <p class="text-xs text-slate-600 leading-relaxed">This document serves as an official receipt of the transaction processed by UNITRAPAY. For tax purposes, this ledger entry is equivalent to a physical invoice issued by the merchant ${t.merchant}. No signature is required for this electronically generated report.</p>
    </div>
  </div>

  <div class="pt-6 border-t border-slate-200 flex justify-between items-center text-[10px]">
    <p class="font-bold text-slate-800 uppercase tracking-widest">
      UNITRAPAY <span class="font-normal text-slate-500 lowercase tracking-normal ml-2">© UNITRAPAY Financial Authority. Thank you for your continued trust.</span>
    </p>
    <div class="flex gap-4 text-slate-500">
      <span>Support Center</span>
      <span>Contact Us</span>
      <span>Legal Disclosure</span>
    </div>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); }, 1000);
  } else {
    downloadFile(`receipt_${t.id}.html`, html, "text/html");
  }
}

// ─── Subcomponents ────────────────────────────────────────────────────────────
function Pagination({ total, page, onPage }: { total: number; page: number; onPage: (p: number) => void }) {
  const items = useMemo(() => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const s = Math.max(1, page - 1), e = Math.min(total, s + 2);
    const nums = new Set([1, total, s, s + 1, e]);
    const sorted = Array.from(nums).filter(n => n >= 1 && n <= total).sort((a, b) => a - b);
    const out: (number | "…")[] = [];
    for (const n of sorted) {
      const last = out[out.length - 1];
      if (typeof last === "number" && n - last > 1) out.push("…");
      out.push(n);
    }
    return out;
  }, [page, total]);

  return (
    <div className="flex items-center gap-1.5">
      <button onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1}
        className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18 9 12l6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {items.map((item, i) => item === "…"
        ? <span key={`g${i}`} className="px-1 text-slate-400 text-sm">…</span>
        : <button key={item} onClick={() => onPage(item)}
            className={`h-9 min-w-9 px-3 rounded-lg border text-sm font-semibold ${item === page ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
            {item}
          </button>
      )}
      <button onClick={() => onPage(Math.min(total, page + 1))} disabled={page >= total}
        className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function TransactionsDashboard() {
  const [query, setQuery] = useState("");
  const [dateSort, setDateSort] = useState<DateSort>("NEWEST");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");
  const [amountFilter, setAmountFilter] = useState<AmountFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"all" | PaymentSource | string>("all");

  const allSources = useMemo(() => Array.from(new Set(TRANSACTIONS.map(t => t.source))).sort(), []);
  const allCategories = useMemo(() => Array.from(new Set(TRANSACTIONS.map(t => t.category))).sort(), []);

  // Summary stats
  const stats = useMemo(() => {
    const totalCredit = TRANSACTIONS.filter(t => t.amountPaise > 0).reduce((s, t) => s + t.amountPaise, 0);
    const totalDebit  = TRANSACTIONS.filter(t => t.amountPaise < 0).reduce((s, t) => s + Math.abs(t.amountPaise), 0);
    const thisMonth   = TRANSACTIONS.filter(t => t.date.startsWith("2024-03"));
    const thisCredit  = thisMonth.filter(t => t.amountPaise > 0).reduce((s, t) => s + t.amountPaise, 0);
    const thisDebit   = thisMonth.filter(t => t.amountPaise < 0).reduce((s, t) => s + Math.abs(t.amountPaise), 0);
    return { totalCredit, totalDebit, net: totalCredit - totalDebit, thisCredit, thisDebit, count: TRANSACTIONS.length };
  }, []);

  // Source breakdown
  const sourceBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const t of TRANSACTIONS) {
      const prev = map.get(t.source) ?? { count: 0, total: 0 };
      map.set(t.source, { count: prev.count + 1, total: prev.total + Math.abs(t.amountPaise) });
    }
    return Array.from(map.entries())
      .map(([source, d]) => ({ source, ...d }))
      .sort((a, b) => b.total - a.total);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const src = activeTab !== "all" ? activeTab : sourceFilter;
    const rows = TRANSACTIONS.filter(t => {
      if (q && !t.merchant.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q) && !t.source.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q) && !(t.ref ?? "").toLowerCase().includes(q)) return false;
      if (typeFilter !== "ALL" && (typeFilter === "CREDIT" ? t.amountPaise <= 0 : t.amountPaise >= 0)) return false;
      if (src !== "ALL" && t.source !== src) return false;
      if (amountFilter !== "ALL" && getAmountBucket(t.amountPaise) !== amountFilter) return false;
      if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
      return true;
    });
    rows.sort((a, b) => dateSort === "NEWEST" ? parseDate(b.date) - parseDate(a.date) : parseDate(a.date) - parseDate(b.date));
    return rows;
  }, [query, typeFilter, sourceFilter, amountFilter, categoryFilter, dateSort, activeTab]);

  const PAGE_SIZE = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const curPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((curPage - 1) * PAGE_SIZE, curPage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, typeFilter, sourceFilter, amountFilter, categoryFilter, dateSort, activeTab]);

  const showFrom = filtered.length === 0 ? 0 : (curPage - 1) * PAGE_SIZE + 1;
  const showTo = Math.min(filtered.length, curPage * PAGE_SIZE);

  // Top payment sources for quick tabs
  const topSources = [
    { key: "all", label: "All Sources" },
    { key: "PhonePe", label: "PhonePe" },
    { key: "Google Pay", label: "GPay" },
    { key: "Paytm", label: "Paytm" },
    { key: "BHIM UPI", label: "BHIM" },
    { key: "HDFC Bank", label: "HDFC" },
    { key: "SBI Bank", label: "SBI" },
    { key: "ICICI Bank", label: "ICICI" },
    { key: "NEFT", label: "NEFT" },
    { key: "IMPS", label: "IMPS" },
    { key: "Razorpay", label: "Razorpay" },
    { key: "Credit Card", label: "Credit Card" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Transactions</h1>
          <p className="mt-2 text-slate-600">All payments across PhonePe, GPay, Paytm, bank transfers and more.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadFile("transactions.csv", toCsv(filtered), "text/csv")}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12" strokeLinecap="round" /><path d="M7 10l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 21h14" strokeLinecap="round" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Credits", value: formatINR(stats.totalCredit), sub: `${TRANSACTIONS.filter(t => t.amountPaise > 0).length} transactions`, color: "text-emerald-600", icon: "↑" },
          { label: "Total Debits",  value: formatINR(-stats.totalDebit), sub: `${TRANSACTIONS.filter(t => t.amountPaise < 0).length} transactions`, color: "text-rose-600",    icon: "↓" },
          { label: "Net Balance",   value: formatINR(stats.net),         sub: "All time",                                                           color: stats.net >= 0 ? "text-emerald-600" : "text-rose-600", icon: "=" },
          { label: "This Month",    value: formatINR(stats.thisCredit - stats.thisDebit), sub: `Mar 2024 · ${TRANSACTIONS.filter(t => t.date.startsWith("2024-03")).length} txns`, color: "text-blue-600", icon: "📅" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-widest text-slate-500 uppercase">{c.label}</p>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${c.color}`}>{c.value}</p>
            <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Source quick-filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {topSources.map(s => {
          const conf = getSourceConfig(s.key);
          const active = activeTab === s.key;
          return (
            <button key={s.key} onClick={() => setActiveTab(s.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                active ? "border-blue-600 bg-blue-600 text-white shadow" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}>
              {s.key !== "all" && <span className={`h-2 w-2 rounded-full ${active ? "bg-white" : conf.dot}`} />}
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        {/* Main table */}
        <div className="space-y-4">
          {/* Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 21 16.7 16.7" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search merchant, source, reference..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: dateSort, onChange: (v: string) => setDateSort(v as DateSort), options: [["NEWEST","Newest first"],["OLDEST","Oldest first"]], label: "Sort" },
                  { value: typeFilter, onChange: (v: string) => setTypeFilter(v as TypeFilter), options: [["ALL","Type: All"],["CREDIT","Credits"],["DEBIT","Debits"]], label: "Type" },
                  { value: amountFilter, onChange: (v: string) => setAmountFilter(v as AmountFilter), options: [["ALL","Amount: All"],["UNDER_500","Under ₹500"],["500_TO_5000","₹500–₹5K"],["5000_TO_25000","₹5K–₹25K"],["OVER_25000","Over ₹25K"]], label: "Amount" },
                  { value: categoryFilter, onChange: setCategoryFilter, options: [["ALL","Category: All"], ...allCategories.map(c => [c, c])], label: "Category" },
                ].map(f => (
                  <select key={f.label} value={f.value} onChange={e => f.onChange(e.target.value)}
                    className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none hover:bg-slate-50 focus:border-blue-500">
                    {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs font-semibold tracking-widest text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5 text-left">Date</th>
                    <th className="px-5 py-3.5 text-left">Merchant</th>
                    <th className="px-5 py-3.5 text-left">Category</th>
                    <th className="px-5 py-3.5 text-left">Source</th>
                    <th className="px-5 py-3.5 text-right">Amount</th>
                    <th className="px-5 py-3.5 text-right">Status</th>
                    <th className="px-5 py-3.5 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">No transactions match your filters.</td></tr>
                  ) : pageRows.map(row => {
                    const sc = getSourceConfig(row.source);
                    const isCredit = row.amountPaise > 0;
                    return (
                      <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">{formatDate(row.date)}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-bold text-slate-700">
                              {getInitials(row.merchant)}
                            </span>
                            <div>
                              <p className="font-semibold text-slate-900">{row.merchant}</p>
                              <p className="text-xs text-slate-400 truncate max-w-[180px]">{row.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_COLORS[row.category] ?? "bg-slate-100 text-slate-600"}`}>
                            {row.category}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${sc.bg} ${sc.text}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                            {row.source}
                          </span>
                        </td>
                        <td className={`px-5 py-4 text-right font-bold tabular-nums text-sm ${isCredit ? "text-emerald-600" : "text-slate-900"}`}>
                          {formatINR(row.amountPaise)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[row.status]}`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button onClick={() => generateTransactionReport(row)} title="Download Report" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12" strokeLinecap="round" /><path d="M7 10l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 21h14" strokeLinecap="round" /></svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing <span className="font-semibold text-slate-900">{showFrom}</span>–<span className="font-semibold text-slate-900">{showTo}</span> of <span className="font-semibold text-slate-900">{filtered.length}</span>
              </p>
              <Pagination total={totalPages} page={curPage} onPage={setPage} />
            </div>
          </div>
        </div>

        {/* Right: Source breakdown panel */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-900 mb-4">Payment Sources</p>
            <div className="space-y-3">
              {sourceBreakdown.map(({ source, count, total }) => {
                const conf = getSourceConfig(source);
                const maxTotal = sourceBreakdown[0]?.total ?? 1;
                const pct = Math.round((total / maxTotal) * 100);
                return (
                  <button key={source} onClick={() => setActiveTab(s => s === source ? "all" : source)}
                    className={`w-full rounded-xl p-3 text-left transition-all border ${activeTab === source ? "border-blue-200 bg-blue-50" : "border-transparent hover:bg-slate-50"}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${conf.dot}`} />
                        <span className="text-xs font-semibold text-slate-700">{source}</span>
                      </div>
                      <span className="text-xs text-slate-400">{count} txns</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${conf.dot} transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                    <p className={`mt-1 text-xs font-bold ${conf.text}`}>{formatINR(-total)}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-900 mb-4">Status Summary</p>
            <div className="space-y-2">
              {(["COMPLETED", "PENDING", "FAILED", "REFUNDED"] as TransactionStatus[]).map(s => {
                const count = TRANSACTIONS.filter(t => t.status === s).length;
                const pct = Math.round((count / TRANSACTIONS.length) * 100);
                return (
                  <div key={s} className="flex items-center gap-3">
                    <span className={`inline-flex min-w-20 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[s]}`}>{s}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${s === "COMPLETED" ? "bg-emerald-500" : s === "PENDING" ? "bg-amber-400" : s === "FAILED" ? "bg-rose-500" : "bg-slate-400"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 w-5 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
