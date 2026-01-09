
import React from 'react';

const VERIFICATION_TOOLS = [
{ name: "ZeroBounce", tier: "Free + Paid (100 free credits/mo)", url: "https://www.usebouncer.com/free-email-verification/" },
{ name: "Hunter.io", tier: "Free + Paid (free monthly credits)", url: "https://blog.salesql.com/best-free-and-paid-email-verification-services-compared" },
{ name: "NeverBounce", tier: "Free + Paid (limited free trial)", url: "https://www.usebouncer.com/free-email-verification/" },
{ name: "QuickEmailVerification", tier: "Free + Paid (free credits)", url: "https://www.usebouncer.com/free-email-verification/" },
{ name: "Verifalia", tier: "Free + Paid (daily free credits)", url: "https://www.usebouncer.com/free-email-verification/" },
{ name: "MailerCheck", tier: "Free + Paid (free credits signup)", url: "https://www.emailtooltester.com/en/blog/free-email-verification-tools/" },
{ name: "EmailListVerify", tier: "Free + Paid (some free functionality)", url: "https://medium.com/@abdul_samad/13-free-email-validation-tools-software-60442b73e4d7" },
{ name: "Snov.io Verifier", tier: "Free + Paid (free monthly credits)", url: "https://clean.email/verifier/free-email-verification-service" },
{ name: "Mailfloss", tier: "Free Trial / Paid", url: "https://finder.io/email-verification-tools" },
{ name: "DeBounce", tier: "Free + Paid (free trial/credits)", url: "https://www.usebouncer.com/email-verification-software-free/" },
{ name: "Skrapp.io", tier: "Free + Paid (free monthly credits)", url: "https://moosend.com/blog/best-email-verification-tools/" },
{ name: "XVerify", tier: "Paid (often with trial)", url: "https://blog.thebrokerlist.com/10-email-validation-tools-to-consider-using/" },
{ name: "Clearout", tier: "Free + Paid (free credits on signup)", url: "https://www.softwareworld.co/top-email-verification-tools/" },
{ name: "Bounceless.io", tier: "Free + Paid (trial/free credits)", url: "https://finder.io/email-verification-tools" },
{ name: "MillionVerifier", tier: "Free + Paid (some free tests)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "MyEmailVerifier", tier: "Free + Paid (free on signup)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "Email Checker", tier: "Free + Paid (free checks / paid plans)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "DataValidation", tier: "Paid (with trial options)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "EmailMarker", tier: "Paid (with possible free trial)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "VerifyBee", tier: "Paid (free trial / credits)", url: "https://clearalist.com/best-email-verification-services-list/" },
{ name: "ListClean", tier: "Paid (free trial offers)", url: "https://www.capterra.in/directory/31341/email-verification-tools/pricing/free/software" },
{ name: "EmailListValidation.com", tier: "Paid (some free testing)", url: "https://emaillistvalidation.com/" },
{ name: "EmailValidator.net", tier: "Free + Paid (100 free then paid)", url: "https://images.g2crowd.com/uploads/pricing/file/14373/byteplant-price-list.pdf" },
{ name: "MailChecker", tier: "Free + Paid (free credits)", url: "https://instantly.ai/blog/email-verification-tools/" }];


const VerificationResources = () => {
  return (/*#__PURE__*/
    React.createElement("div", { className: "mt-16 glass p-8 md:p-12 rounded-[60px] border border-white/50 dark:border-slate-800 animate-in fade-in duration-700" }, /*#__PURE__*/
    React.createElement("div", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("h3", { className: "text-3xl font-black text-slate-900 dark:text-white tracking-tighter" }, "Verification Toolkit"), /*#__PURE__*/
    React.createElement("p", { className: "text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-2 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-2 h-2 rounded-full bg-indigo-500 animate-pulse" }), "Recommended stack for lead precision"

    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "px-5 py-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl border border-indigo-100 dark:border-indigo-800 text-[10px] font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-widest" },
    VERIFICATION_TOOLS.length, " Verified Partners"
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "overflow-hidden rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-xl bg-white/50 dark:bg-slate-950/50" }, /*#__PURE__*/
    React.createElement("div", { className: "overflow-x-auto custom-scrollbar" }, /*#__PURE__*/
    React.createElement("table", { className: "w-full text-left border-collapse" }, /*#__PURE__*/
    React.createElement("thead", null, /*#__PURE__*/
    React.createElement("tr", { className: "bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.2em]" }, /*#__PURE__*/
    React.createElement("th", { className: "px-6 py-5" }, "Verification Engine"), /*#__PURE__*/
    React.createElement("th", { className: "px-6 py-5" }, "Tier / Accessibility"), /*#__PURE__*/
    React.createElement("th", { className: "px-6 py-5 text-right" }, "Resource Link")
    )
    ), /*#__PURE__*/
    React.createElement("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800/50" },
    VERIFICATION_TOOLS.map((tool, idx) => /*#__PURE__*/
    React.createElement("tr", { key: idx, className: "hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-colors group" }, /*#__PURE__*/
    React.createElement("td", { className: "px-6 py-4" }, /*#__PURE__*/
    React.createElement("div", { className: "flex items-center gap-3" }, /*#__PURE__*/
    React.createElement("div", { className: "w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" }), /*#__PURE__*/
    React.createElement("span", { className: "text-sm font-black text-slate-800 dark:text-slate-100" }, tool.name)
    )
    ), /*#__PURE__*/
    React.createElement("td", { className: "px-6 py-4" }, /*#__PURE__*/
    React.createElement("span", { className: "text-[11px] font-bold text-slate-500 dark:text-slate-400" }, tool.tier)
    ), /*#__PURE__*/
    React.createElement("td", { className: "px-6 py-4 text-right" }, /*#__PURE__*/
    React.createElement("a", {
      href: tool.url,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 transition-all shadow-sm group-hover:shadow-md" },
    "Visit Tool", /*#__PURE__*/

    React.createElement("svg", { className: "w-3 h-3", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "3", d: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" }))
    )
    )
    )
    )
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "mt-8 p-6 bg-slate-900 dark:bg-indigo-950 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 border border-white/5 shadow-2xl" }, /*#__PURE__*/
    React.createElement("div", { className: "flex items-center gap-5" }, /*#__PURE__*/
    React.createElement("div", { className: "w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-6 h-6 text-indigo-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" }))
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("div", { className: "text-white font-black text-lg tracking-tight" }, "Trust but Verify"), /*#__PURE__*/
    React.createElement("div", { className: "text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1" }, "Combine multiple API checks for >99.9% outreach deliverability")
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] italic" }, "\xA9 2024 Discovery Intelligence Protocol"

    )
    )
    ));

};

export default VerificationResources;