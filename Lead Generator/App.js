import React, { useState, useMemo, useEffect, useRef } from 'react';
import SearchPanel from './components/SearchPanel';
import CompanyTable from './components/CompanyTable';
import CompanyMap from './components/CompanyMap';
import VerificationResources from './components/VerificationResources';

import { fetchCompanies } from './services/geminiService';

const DiscoveryLoader = ({ progress, target, estimated, isPaused, currentStatus, startTime, onPause, onCancel }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const percent = Math.min(Math.round(progress / target * 100), 100);

  useEffect(() => {
    if (!startTime || isPaused) return;
    const timer = setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [startTime, isPaused]);

  const formattedElapsed = useMemo(() => `${Math.floor(elapsedSeconds / 60)}:${(elapsedSeconds % 60).toString().padStart(2, '0')}`, [elapsedSeconds]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "mt-12 bg-[#020617] p-8 md:p-12 lg:p-16 rounded-[60px] border border-white/10 text-center relative overflow-hidden animate-in" }, /*#__PURE__*/
    React.createElement("div", { className: "relative z-10 flex flex-col xl:flex-row items-center justify-between gap-12" }, /*#__PURE__*/
    React.createElement("div", { className: "relative w-64 h-64 flex-shrink-0" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-full h-full -rotate-90", viewBox: "0 0 100 100" }, /*#__PURE__*/
    React.createElement("circle", { cx: "50", cy: "50", r: "44", fill: "none", stroke: "rgba(255,255,255,0.02)", strokeWidth: "6" }), /*#__PURE__*/
    React.createElement("circle", { cx: "50", cy: "50", r: "44", fill: "none", stroke: "#4f46e5", strokeWidth: "6", strokeDasharray: "276", strokeDashoffset: 276 - 276 * (percent / 100), strokeLinecap: "round" })
    ), /*#__PURE__*/
    React.createElement("div", { className: "absolute inset-0 flex flex-col items-center justify-center" }, /*#__PURE__*/
    React.createElement("div", { className: "text-5xl font-black text-white" }, percent, "%"), /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] text-slate-500 uppercase mt-2" }, progress, " / ", target, " Nodes")
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "flex-1 w-full text-left" }, /*#__PURE__*/
    React.createElement("div", { className: "bg-white/5 p-8 rounded-[40px] border border-white/10" }, /*#__PURE__*/
    React.createElement("div", { className: "flex justify-between items-center mb-6" }, /*#__PURE__*/
    React.createElement("h4", { className: "text-[11px] font-black text-slate-400 uppercase tracking-widest" }, "Signal Analysis: ", currentStatus), /*#__PURE__*/
    React.createElement("div", { className: "flex gap-2" }, /*#__PURE__*/
    React.createElement("button", { onClick: onPause, className: "p-2 bg-indigo-600 text-white rounded-xl" }, isPaused ? 'Resume' : 'Pause'), /*#__PURE__*/
    React.createElement("button", { onClick: onCancel, className: "p-2 bg-red-600/10 text-red-500 rounded-xl" }, "Cancel")
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-8" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/React.createElement("div", { className: "text-3xl font-black text-white" }, progress), /*#__PURE__*/React.createElement("div", { className: "text-[9px] text-slate-500 uppercase" }, "Found")), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/React.createElement("div", { className: "text-3xl font-black text-indigo-400" }, formattedElapsed), /*#__PURE__*/React.createElement("div", { className: "text-[9px] text-slate-500 uppercase" }, "Time")), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/React.createElement("div", { className: "text-3xl font-black text-fuchsia-400" }, estimated || '---'), /*#__PURE__*/React.createElement("div", { className: "text-[9px] text-slate-500 uppercase" }, "Remaining"))
    )
    )
    )
    )
    ));

};

const App = () => {
  const [companies, setCompanies] = useState([]);
  const [sources, setSources] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [activeCompanyId, setActiveCompanyId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('');
  const [progressCount, setProgressCount] = useState(0);
  const [targetCount, setTargetCount] = useState(100);
  const [startTime, setStartTime] = useState(null);
  const [lastSearchCountry, setLastSearchCountry] = useState('');
  const isPausedRef = useRef(false);
  const isCancelledRef = useRef(false);
  const mapRef = useRef(null);

  const handleSearch = async (filters) => {
    setLoading(true);setCompanies([]);setSources([]);setProgressCount(0);setSelectedIds(new Set());
    setActiveCompanyId(null);
    setTargetCount(filters.targetCount || 100);setStartTime(Date.now());setLastSearchCountry(filters.country);
    isPausedRef.current = false;isCancelledRef.current = false;setIsPaused(false);setIsCancelled(false);

    try {
      // Fix: Corrected typo iPausedRef to isPausedRef
      const result = await fetchCompanies(filters, (batch) => {
        setCompanies((prev) => [...prev, ...batch]);
        setProgressCount((prev) => prev + batch.length);
      }, {
        isPaused: () => isPausedRef.current, isCancelled: () => isCancelledRef.current,
        onStatusChange: (s) => setCurrentStatus(s)
      });

      // Update grounding sources for search results as per requirements
      if (result && result.sources) {
        setSources(result.sources);
      }
    } finally {setLoading(false);}
  };

  const downloadCSV = () => {
    const headers = [
    'Company Name', 'CEO/Decision Maker', 'Country', 'Office Address', 'Direct Email ID',
    'Phone Number', 'Insta', 'Facebook', 'Official Website', 'Latitude', 'Longitude',
    'LinkedIn URL', 'Sent', 'General Company Email', 'Industry Sector', 'Technology Stack',
    'Email Confidence (%)', 'Est. Revenue', 'Enterprise Size'];


    const targets = selectedIds.size > 0 ? companies.filter((c) => selectedIds.has(c.id)) : companies;

    const rows = targets.map((c) => [
    `"${c.name.replace(/"/g, '""')}"`,
    `"${c.ceoName.replace(/"/g, '""')}"`,
    `"${c.country}"`,
    `"${c.address.replace(/"/g, '""')}"`,
    `"${c.email}"`,
    `"${c.phone || ''}"`,
    `"${c.instagramUrl || ''}"`,
    `"${c.facebookUrl || ''}"`,
    `"${c.websiteUrl}"`,
    c.latitude || '',
    c.longitude || '',
    `"${c.linkedInUrl || ''}"`,
    '',
    `"${c.generalEmail || ''}"`,
    `"${c.industry}"`,
    `"${c.technology.join('; ').replace(/"/g, '""')}"`,
    c.emailConfidence,
    `"${c.revenue || ''}"`,
    c.companySize]
    );

    const csvString = [headers.join(','), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `BizScout_Portfolio_${lastSearchCountry || 'Leads'}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  // Deduplicate and filter grounding sources for display
  const uniqueSources = useMemo(() => {
    const seen = new Set();
    return sources.filter((s) => {
      if (s.web?.uri && !seen.has(s.web.uri)) {
        seen.add(s.web.uri);
        return true;
      }
      return false;
    });
  }, [sources]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20" }, /*#__PURE__*/
    React.createElement("header", { className: "bg-slate-950 text-white py-20 text-center" }, /*#__PURE__*/
    React.createElement("h1", { className: "text-5xl font-black mb-2" }, "BizScout ", /*#__PURE__*/React.createElement("span", { className: "text-indigo-400" }, "Elite")), /*#__PURE__*/
    React.createElement("p", { className: "text-slate-400" }, "Deep search lead generation engine.")
    ), /*#__PURE__*/
    React.createElement("main", { className: "container mx-auto px-6 -mt-16" }, /*#__PURE__*/
    React.createElement(SearchPanel, { onSearch: handleSearch, isLoading: loading }),
    loading && /*#__PURE__*/
    React.createElement(DiscoveryLoader, { progress: progressCount, target: targetCount, estimated: null, isPaused: isPaused, currentStatus: currentStatus, startTime: startTime, onPause: () => {isPausedRef.current = !isPaused;setIsPaused(!isPaused);}, onCancel: () => {isCancelledRef.current = true;setIsCancelled(true);} }),

    companies.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "mt-12 space-y-12" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("div", { className: "flex justify-between items-end mb-6" }, /*#__PURE__*/
    React.createElement("h2", { className: "text-4xl font-black tracking-tighter" }, "Verified Intelligence"), /*#__PURE__*/
    React.createElement("button", { onClick: downloadCSV, className: "px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all" }, "Export ",
    selectedIds.size > 0 ? `${selectedIds.size} Leads` : 'Full Dataset'
    )
    ), /*#__PURE__*/
    React.createElement(CompanyTable, {
      companies: companies,
      selectedIds: selectedIds,
      activeCompanyId: activeCompanyId,
      onToggleSelection: (id) => setSelectedIds((prev) => {const n = new Set(prev);n.has(id) ? n.delete(id) : n.add(id);return n;}),
      onSelectAll: (ids) => setSelectedIds((prev) => {const all = ids.every((id) => prev.has(id));const n = new Set(prev);all ? ids.forEach((id) => n.delete(id)) : ids.forEach((id) => n.add(id));return n;}),
      onFocusOnMap: (c) => {setActiveCompanyId(c.id);mapRef.current?.focusOnCompany(c);} }
    )
    ), /*#__PURE__*/

    React.createElement(CompanyMap, {
      ref: mapRef,
      companies: companies,
      selectedIds: selectedIds,
      onMarkerClick: (c) => setActiveCompanyId(c.id) }
    ),


    uniqueSources.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "mt-8 p-8 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl" }, /*#__PURE__*/
    React.createElement("h3", { className: "text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3" }, /*#__PURE__*/
    React.createElement("div", { className: "w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-4 h-4 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }))
    ), "Information Grounding Sources"

    ), /*#__PURE__*/
    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" },
    uniqueSources.map((source, idx) =>
    source.web?.uri && /*#__PURE__*/
    React.createElement("a", {
      key: idx,
      href: source.web.uri,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all group" }, /*#__PURE__*/

    React.createElement("div", { className: "text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1 group-hover:text-indigo-600" }, "Source Verification"), /*#__PURE__*/
    React.createElement("div", { className: "text-xs font-bold text-slate-800 dark:text-slate-200 truncate" }, source.web.title || source.web.uri)
    )

    )
    )
    ), /*#__PURE__*/


    React.createElement(VerificationResources, null)
    )

    )
    ));

};

export default App;