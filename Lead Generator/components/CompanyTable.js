import React, { useState, useMemo, useEffect, useRef } from 'react';

















const CompanyTable = ({
  companies,
  selectedIds,
  activeCompanyId,
  onToggleSelection,
  onSelectAll,
  onFocusOnMap,
  pageSize = 100
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [filterText, setFilterText] = useState('');
  const [debouncedFilterText, setDebouncedFilterText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState(null);
  const tableRef = useRef(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilterText(filterText);
      setCurrentPage(1);
    }, 150);
    return () => clearTimeout(handler);
  }, [filterText]);

  useEffect(() => {
    if (activeCompanyId) {
      setExpandedId(activeCompanyId);
      const index = filteredAndSortedCompanies.findIndex((c) => c.id === activeCompanyId);
      if (index !== -1) {
        const page = Math.floor(index / pageSize) + 1;
        setCurrentPage(page);

        setTimeout(() => {
          const element = document.getElementById(`row-${activeCompanyId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }
    }
  }, [activeCompanyId]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => prev === id ? null : id);
  };

  const copyToClipboard = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const getLeadTier = (company) => {
    const score = company.rating * 10 + company.emailConfidence / 5 + (company.companySize === 'Large' ? 20 : company.companySize === 'Medium' ? 10 : 0);
    if (score > 65) return { label: 'Elite Priority', class: 'bg-fuchsia-500 text-white shadow-[0_0_15px_rgba(217,70,239,0.3)] animate-pulse' };
    if (score > 45) return { label: 'High Value', class: 'bg-indigo-600 text-white shadow-lg' };
    return { label: 'Qualified', class: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' };
  };

  const filteredAndSortedCompanies = useMemo(() => {
    let items = companies.filter((c) =>
    c.name.toLowerCase().includes(debouncedFilterText.toLowerCase()) ||
    c.ceoName.toLowerCase().includes(debouncedFilterText.toLowerCase()) ||
    c.email.toLowerCase().includes(debouncedFilterText.toLowerCase()) ||
    c.generalEmail.toLowerCase().includes(debouncedFilterText.toLowerCase())
    );

    if (sortConfig.key !== null) {
      items.sort((a, b) => {
        const aValue = (a[sortConfig.key] || '').toString();
        const bValue = (b[sortConfig.key] || '').toString();
        if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [companies, sortConfig, debouncedFilterText]);

  const totalPages = Math.ceil(filteredAndSortedCompanies.length / pageSize);
  const paginatedCompanies = filteredAndSortedCompanies.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const renderStars = (rating) => {
    return (/*#__PURE__*/
      React.createElement("div", { className: "flex gap-0.5" },
      [1, 2, 3, 4, 5].map((s) => /*#__PURE__*/
      React.createElement("svg", { key: s, className: `w-2.5 h-2.5 ${s <= rating ? 'fill-amber-400' : 'fill-slate-200 dark:fill-slate-700'}`, viewBox: "0 0 20 20" }, /*#__PURE__*/
      React.createElement("path", { d: "M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" })
      )
      )
      ));

  };

  const allOnPageSelected = paginatedCompanies.length > 0 && paginatedCompanies.every((c) => selectedIds.has(c.id));

  return (/*#__PURE__*/
    React.createElement("div", { className: "mt-8 space-y-4" }, /*#__PURE__*/
    React.createElement("div", { className: "flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 p-3 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-xl sticky top-4 z-30 glass transition-all duration-300" }, /*#__PURE__*/
    React.createElement("div", { className: "relative flex-1 md:w-80 group" }, /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      placeholder: "Filter verified leads...",
      className: "w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-xs font-bold dark:text-slate-100",
      value: filterText,
      onChange: (e) => setFilterText(e.target.value) }
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("button", { disabled: currentPage === 1, onClick: () => setCurrentPage((p) => p - 1), className: "px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[9px] font-black uppercase tracking-wider" }, "Prev"), /*#__PURE__*/
    React.createElement("div", { className: "px-3 py-1.5 bg-slate-900 dark:bg-indigo-600 rounded-lg text-white text-[10px] font-black" }, currentPage, " / ", totalPages || 1), /*#__PURE__*/
    React.createElement("button", { disabled: currentPage === totalPages || totalPages === 0, onClick: () => setCurrentPage((p) => p + 1), className: "px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[9px] font-black uppercase tracking-wider" }, "Next")
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "rounded-[32px] shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden" }, /*#__PURE__*/
    React.createElement("div", { className: "max-h-[800px] overflow-y-auto scroll-smooth relative custom-scrollbar" }, /*#__PURE__*/
    React.createElement("table", { ref: tableRef, className: "w-full text-left border-collapse table-fixed" }, /*#__PURE__*/
    React.createElement("thead", { className: "sticky top-0 z-40" }, /*#__PURE__*/
    React.createElement("tr", { className: "bg-slate-950 dark:bg-black text-white uppercase text-[8px] font-black tracking-widest border-b border-white/5" }, /*#__PURE__*/
    React.createElement("th", { className: "p-4 w-12 text-center sticky left-0 z-50 bg-slate-950 dark:bg-black" }, /*#__PURE__*/
    React.createElement("input", { type: "checkbox", checked: allOnPageSelected, onChange: () => onSelectAll(paginatedCompanies.map((c) => c.id)), className: "w-4 h-4 rounded border-slate-700 text-indigo-500 focus:ring-indigo-500 cursor-pointer" })
    ), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-[18%] cursor-pointer hover:bg-slate-900", onClick: () => requestSort('name') }, "Company / Rating"), /*#__PURE__*/
    React.createElement("th", { className: "px-2 py-5 w-24 text-center cursor-pointer hover:bg-slate-900", onClick: () => requestSort('emailConfidence') }, "Prec %"), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-[12%] cursor-pointer hover:bg-slate-900", onClick: () => requestSort('city') }, "Region"), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-[15%]" }, "Decision Maker"), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-[18%] text-center" }, "Contact Hub (Direct)"), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-[15%] text-center" }, "Company Email"), /*#__PURE__*/
    React.createElement("th", { className: "px-4 py-5 w-24 text-center" }, "Lead Tier")
    )
    ), /*#__PURE__*/
    React.createElement("tbody", { className: "divide-y divide-slate-100 dark:divide-slate-800" },
    paginatedCompanies.map((company, index) => {
      const isSelected = selectedIds.has(company.id);
      const isExpanded = expandedId === company.id;
      const tier = getLeadTier(company);
      const stickyColClass = index % 2 !== 0 ? 'bg-slate-50 dark:bg-slate-800' : 'bg-white dark:bg-slate-900';

      const getConfidenceStyles = (score) => {
        if (score >= 90) return {
          text: 'text-green-600 dark:text-green-400',
          bg: 'bg-green-100/50 dark:bg-green-900/30',
          border: 'border-green-200 dark:border-green-800',
          dot: 'bg-green-500'
        };
        if (score >= 70) return {
          text: 'text-orange-600 dark:text-orange-400',
          bg: 'bg-orange-100/50 dark:bg-orange-900/30',
          border: 'border-orange-200 dark:border-orange-800',
          dot: 'bg-orange-500'
        };
        return {
          text: 'text-red-600 dark:text-red-400',
          bg: 'bg-red-100/50 dark:bg-red-900/30',
          border: 'border-red-200 dark:border-red-800',
          dot: 'bg-red-500'
        };
      };
      const confStyles = getConfidenceStyles(company.emailConfidence);

      return (/*#__PURE__*/
        React.createElement(React.Fragment, { key: company.id }, /*#__PURE__*/
        React.createElement("tr", {
          id: `row-${company.id}`,
          onClick: () => toggleExpand(company.id),
          className: `group cursor-pointer transition-all hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 ${index % 2 !== 0 ? 'bg-slate-50/50 dark:bg-slate-800/10' : 'bg-white dark:bg-slate-900'} ${isSelected ? 'bg-indigo-50 dark:bg-indigo-900/10 border-l-4 border-indigo-500' : ''} ${activeCompanyId === company.id ? '!bg-amber-50/50 dark:!bg-amber-900/10 border-l-4 border-amber-500' : ''}` }, /*#__PURE__*/

        React.createElement("td", { className: `px-4 py-4 text-center sticky left-0 z-10 ${stickyColClass} ${isSelected ? '!bg-indigo-50 dark:!bg-indigo-900/30' : ''} ${activeCompanyId === company.id ? '!bg-amber-50 dark:!bg-amber-900/20' : ''}`, onClick: (e) => e.stopPropagation() }, /*#__PURE__*/
        React.createElement("input", { type: "checkbox", checked: isSelected, onChange: () => onToggleSelection(company.id), className: "w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" })
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4" }, /*#__PURE__*/
        React.createElement("div", { className: "font-black text-slate-900 dark:text-slate-100 truncate text-xs" }, company.name), /*#__PURE__*/
        React.createElement("div", { className: "mt-1 flex items-center gap-1.5" },
        renderStars(company.rating), /*#__PURE__*/
        React.createElement("span", { className: "text-[7px] text-slate-400 font-black uppercase tracking-widest truncate max-w-[80px]" }, company.industry)
        )
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-2 py-4 text-center" }, /*#__PURE__*/
        React.createElement("div", { className: `inline-flex items-center gap-1.5 px-2 py-1 rounded-full border ${confStyles.bg} ${confStyles.border} shadow-sm transition-all duration-300` }, /*#__PURE__*/
        React.createElement("div", { className: `w-1.5 h-1.5 rounded-full ${confStyles.dot} animate-pulse` }), /*#__PURE__*/
        React.createElement("div", { className: `text-[10px] font-black ${confStyles.text}` },
        company.emailConfidence, "%"
        )
        )
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4" }, /*#__PURE__*/
        React.createElement("div", { className: "text-[10px] font-bold text-slate-600 dark:text-slate-400 truncate" }, company.city), /*#__PURE__*/
        React.createElement("div", { className: "text-[7px] font-black text-slate-300 uppercase truncate" }, company.country)
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4" }, /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col gap-0.5" }, /*#__PURE__*/
        React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" }, /*#__PURE__*/
        React.createElement("div", { className: "font-black text-[11px] text-slate-800 dark:text-slate-200 truncate max-w-[120px]" },
        company.ceoName
        ),
        company.ceoVerificationSource && /*#__PURE__*/
        React.createElement("span", { className: "px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[7px] font-black uppercase tracking-tighter rounded border border-blue-100 dark:border-blue-800 shrink-0" }, "Via ",
        company.ceoVerificationSource
        )

        ), /*#__PURE__*/
        React.createElement("div", { className: "text-[9px] font-bold text-slate-500 dark:text-slate-400 truncate" },
        company.ceoDesignation
        ), /*#__PURE__*/
        React.createElement("div", { className: "flex items-center gap-1 mt-0.5" }, /*#__PURE__*/
        React.createElement("span", { className: "w-1 h-1 rounded-full bg-blue-500 shrink-0" }), /*#__PURE__*/
        React.createElement("span", { className: "text-[7px] font-black text-blue-500 uppercase tracking-widest truncate" },
        company.ceoVerified ? 'Identity Verified' : 'Deep Trace Active'
        )
        )
        )
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4 text-center", onClick: (e) => e.stopPropagation() }, /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col items-center gap-1.5" }, /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col items-center gap-1" }, /*#__PURE__*/
        React.createElement("div", { className: "flex items-center gap-2 px-2 py-1 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100/50 dark:border-indigo-800/30" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[9px] font-bold text-slate-800 dark:text-slate-200 select-all truncate max-w-[120px]" }, company.email), /*#__PURE__*/
        React.createElement("button", { onClick: () => copyToClipboard(company.email, `email-${company.id}`), className: "text-slate-400 hover:text-indigo-600 transition-colors" }, /*#__PURE__*/
        React.createElement("svg", { className: `w-3 h-3 ${copyFeedback === `email-${company.id}` ? 'text-emerald-500' : 'currentColor'}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
        copyFeedback === `email-${company.id}` ? /*#__PURE__*/
        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "3", d: "M5 13l4 4L19 7" }) : /*#__PURE__*/
        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3" })

        )
        )
        ),
        company.directEmailVerificationSource && /*#__PURE__*/
        React.createElement("div", { className: "px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[6px] font-black uppercase tracking-tighter rounded border border-emerald-100 dark:border-emerald-800" }, "Verified by ",
        company.directEmailVerificationSource
        )

        ),
        company.phone && /*#__PURE__*/
        React.createElement("span", { className: "text-[8px] font-black text-slate-400 select-all tracking-wider" }, company.phone)

        )
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4 text-center", onClick: (e) => e.stopPropagation() }, /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col items-center gap-1.5" }, /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col items-center gap-1" }, /*#__PURE__*/
        React.createElement("div", { className: "flex items-center justify-center gap-1.5 px-2 py-1 bg-slate-100/60 dark:bg-slate-800/40 rounded-lg border border-slate-200/50 dark:border-slate-700/30" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[10px] font-bold text-slate-800 dark:text-slate-100 select-all truncate max-w-[140px]" }, company.generalEmail || 'N/A'),
        company.generalEmail && /*#__PURE__*/
        React.createElement("button", { onClick: () => copyToClipboard(company.generalEmail, `gen-${company.id}`), className: "text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors" }, /*#__PURE__*/
        React.createElement("svg", { className: `w-3 h-3 ${copyFeedback === `gen-${company.id}` ? 'text-emerald-500' : 'currentColor'}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
        copyFeedback === `gen-${company.id}` ? /*#__PURE__*/
        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "3", d: "M5 13l4 4L19 7" }) : /*#__PURE__*/
        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3" })

        )
        )

        ),
        company.generalEmailVerificationSource && company.generalEmail && /*#__PURE__*/
        React.createElement("div", { className: "px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[6px] font-black uppercase tracking-tighter rounded border border-slate-200 dark:border-slate-700" }, "Trace: ",
        company.generalEmailVerificationSource
        )

        )
        )
        ), /*#__PURE__*/
        React.createElement("td", { className: "px-4 py-4 text-center" }, /*#__PURE__*/
        React.createElement("div", { className: `inline-flex px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest ${tier.class}` },
        tier.label
        )
        )
        ),

        isExpanded && /*#__PURE__*/
        React.createElement("tr", { className: "bg-white dark:bg-slate-950" }, /*#__PURE__*/
        React.createElement("td", { colSpan: 8, className: "p-0 border-none" }, /*#__PURE__*/
        React.createElement("div", { className: "px-8 py-8 bg-indigo-50/10 dark:bg-indigo-900/5 border-b border-slate-100 dark:border-slate-800" }, /*#__PURE__*/
        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6" }, /*#__PURE__*/
        React.createElement("div", { className: "bg-white dark:bg-slate-900 p-6 rounded-[24px] shadow-lg border border-slate-100 dark:border-slate-800" }, /*#__PURE__*/
        React.createElement("h4", { className: "text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-3" }, "Office Location"), /*#__PURE__*/
        React.createElement("div", { className: "text-xs font-black text-slate-800 dark:text-slate-100 leading-relaxed mb-4" }, company.address, ", ", company.city), /*#__PURE__*/
        React.createElement("div", { className: "flex gap-2" }, /*#__PURE__*/
        React.createElement("button", { onClick: () => onFocusOnMap(company), className: "flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all" }, "Show on Map"), /*#__PURE__*/
        React.createElement("a", { href: company.websiteUrl, target: "_blank", rel: "noreferrer", className: "flex-1 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest text-center" }, "Visit Portal")
        )
        ), /*#__PURE__*/
        React.createElement("div", { className: "bg-slate-950 p-6 rounded-[24px] text-white shadow-xl" }, /*#__PURE__*/
        React.createElement("h4", { className: "text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3" }, "Executive Channels"), /*#__PURE__*/
        React.createElement("div", { className: "flex flex-col gap-3" },
        company.linkedInUrl && /*#__PURE__*/
        React.createElement("a", { href: company.linkedInUrl, target: "_blank", rel: "noreferrer", className: "flex items-center justify-between p-3 bg-blue-600 rounded-xl hover:scale-[1.02] transition-all" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[10px] font-black uppercase tracking-widest" }, "LinkedIn Profile"), /*#__PURE__*/
        React.createElement("svg", { className: "w-4 h-4", fill: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { d: "M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" }))
        ),

        company.instagramUrl && /*#__PURE__*/
        React.createElement("a", { href: company.instagramUrl, target: "_blank", rel: "noreferrer", className: "flex items-center justify-between p-3 bg-pink-600 rounded-xl hover:scale-[1.02] transition-all" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[10px] font-black uppercase tracking-widest" }, "Instagram Business"), /*#__PURE__*/
        React.createElement("svg", { className: "w-4 h-4", fill: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" }))
        )

        )
        ), /*#__PURE__*/
        React.createElement("div", { className: "bg-white dark:bg-slate-900 p-6 rounded-[24px] shadow-lg border border-slate-100 dark:border-slate-800" }, /*#__PURE__*/
        React.createElement("h4", { className: "text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-3" }, "Enterprise Detail"), /*#__PURE__*/
        React.createElement("div", { className: "space-y-4" }, /*#__PURE__*/
        React.createElement("div", { className: "flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[9px] font-black text-slate-400 uppercase tracking-widest" }, "Employee Count"), /*#__PURE__*/
        React.createElement("span", { className: "text-[11px] font-black text-slate-800 dark:text-slate-100" }, company.companySize)
        ), /*#__PURE__*/
        React.createElement("div", { className: "flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800" }, /*#__PURE__*/
        React.createElement("span", { className: "text-[9px] font-black text-slate-400 uppercase tracking-widest" }, "Estimated Revenue"), /*#__PURE__*/
        React.createElement("span", { className: "text-[11px] font-black text-emerald-600" }, company.revenue)
        ), /*#__PURE__*/
        React.createElement("div", null, /*#__PURE__*/
        React.createElement("span", { className: "text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2" }, "Technology Stack"), /*#__PURE__*/
        React.createElement("div", { className: "flex flex-wrap gap-1.5" },
        company.technology.map((t, i) => /*#__PURE__*/React.createElement("span", { key: i, className: "px-2 py-1 bg-slate-100 dark:bg-slate-800 text-[8px] font-bold rounded uppercase tracking-tighter" }, t))
        )
        )
        )
        )
        )
        )
        )
        )

        ));

    })
    )
    )
    )
    )
    ));

};

export default CompanyTable;