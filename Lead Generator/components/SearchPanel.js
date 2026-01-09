
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Country, State, City } from 'country-state-city';







const DOMAINS = [
"Software Development", "IT Services & Consulting", "Cloud Computing", "Cybersecurity",
"Data Analytics & AI", "Fintech", "E-commerce", "Healthcare Tech (HealthTech)",
"Education Tech (EdTech)", "Biotechnology", "Pharmaceutical", "Digital Marketing",
"Social Media Management", "Real Estate Tech (PropTech)", "Construction & Engineering",
"Manufacturing (High-Tech)", "Automotive & EV", "Aerospace & Defense", "Logistics & Supply Chain",
"Renewable Energy (CleanTech)", "Oil & Gas", "Telecommunications", "Banking & Finance",
"Insurance (InsurTech)", "Retail & Consumer Goods", "Food & Beverage Tech", "Travel & Hospitality",
"Media & Entertainment", "Gaming & eSports", "Legal Services (LegalTech)", "HR Technology (HRTech)",
"Management Consulting", "Architecture & Design", "Environmental Services", "Non-Profit & Social Impact",
"Government & Public Sector", "Agriculture Tech (AgTech)", "Fashion & Apparel", "Luxury Goods",
"Sports Technology", "Music & Audio Production", "Photography & Video", "Printing & Publishing",
"Chemical Engineering", "Marine & Shipping", "Mining & Metals", "Professional Training",
"Security & Investigations", "Wellness & Fitness", "Veterinary Services", "Interior Design", "Events & Conferences",
"Robotics & Automation", "Blockchain & Web3", "Semiconductors", "Venture Capital", "Public Relations", "Human Resources",
"Content Creation", "Customer Support Outsourcing", "3D Modeling & Rendering", "Apparel & Accessories", "Telemedicine",
"Waste Management", "Quantum Computing", "Nanotechnology", "Embedded Systems", "Public Safety", "Smart Cities"];


const TECH_SUGGESTIONS = {
  "Software Development": ["React", "Node.js", "Python", "TypeScript", "AWS", "Docker", "Kubernetes", "Go", "Rust", "Swift", "Kotlin"],
  "Data Analytics & AI": ["TensorFlow", "PyTorch", "Tableau", "Snowflake", "Spark", "Scikit-learn", "OpenAI API", "Hadoop", "PowerBI"],
  "Cloud Computing": ["AWS", "Azure", "GCP", "Terraform", "Serverless", "CloudFront", "Lambda", "Microservices", "Cloudflare"],
  "Fintech": ["Blockchain", "Stripe API", "Plaid", "Smart Contracts", "PCI Compliance", "Solidity", "QuickBooks", "Ledger", "Open Banking"],
  "Cybersecurity": ["Penetration Testing", "Zero Trust", "SIEM", "Firewalls", "ISO 27001", "SOC2", "CrowdStrike", "Okta", "Splunk"],
  "Healthcare Tech (HealthTech)": ["HL7", "FHIR", "HIPAA Compliance", "Telemedicine", "DICOM", "Epic", "Cerner", "HealthGorilla"],
  "E-commerce": ["Shopify", "Magento", "BigCommerce", "Payment Gateways", "Headless CMS", "WooCommerce", "Stripe", "Klaviyo"],
  "Digital Marketing": ["Google Analytics", "SEO Tools", "HubSpot", "Marketo", "AdTech", "Mailchimp", "SEMrush", "Ahrefs"],
  "Logistics & Supply Chain": ["Fleet Management", "RFID", "WMS", "IoT Tracking", "ERP", "TMS", "EDI", "SAP", "Oracle SCM"],
  "Education Tech (EdTech)": ["LMS", "SCORM", "Canvas API", "Gamification", "Virtual Classrooms", "Moodle", "Blackboard", "Kahoot"],
  "Manufacturing (High-Tech)": ["IoT", "PLC", "SCADA", "SAP", "Oracle ERP", "Digital Twin", "3D Printing", "MES"],
  "Real Estate Tech (PropTech)": ["Zillow API", "MLS", "Matterport", "Buildium", "Smart Home IoT", "Yardi", "AppFolio"],
  "Banking & Finance": ["Core Banking Systems", "SWIFT", "Oracle Financials", "Risk Management Software", "Salesforce Financial Services"],
  "Legal Services (LegalTech)": ["Clio", "Relativity", "LexisNexis", "DocuSign", "Contract Lifecycle Management", "NetDocuments"],
  "HR Technology (HRTech)": ["Workday", "BambooHR", "Lever", "Greenhouse", "ADP Integration", "Gusto", "Zenefits"],
  "Renewable Energy (CleanTech)": ["SCADA", "SmartGrid", "SolarEdge", "EnergyStar", "Carbon Tracking", "PVSyst"],
  "Gaming & eSports": ["Unity", "Unreal Engine", "Photon", "Twitch API", "WebXR", "Discord API", "PlayFab"],
  "Robotics & Automation": ["ROS", "OpenCV", "Arduino", "Raspberry Pi", "SolidWorks", "PLC Programming"],
  "Blockchain & Web3": ["Ethereum", "Solidity", "Web3.js", "IPFS", "Hardhat", "Alchemy", "Moralis"],
  "Interior Design": ["AutoCAD", "SketchUp", "Revit", "3ds Max", "V-Ray", "CoConstruct"],
  "Media & Entertainment": ["Adobe Creative Cloud", "Pro Tools", "DaVinci Resolve", "Unity", "FFmpeg", "Vimeo API"]
};

const COUNT_OPTIONS = [1, 3, 5, 10, 25, 50, 100, 200, 300, 400, 500, 600, 750];

const SearchPanel = ({ onSearch, isLoading }) => {
  const [selectedCountryCode, setSelectedCountryCode] = useState('');
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [cityArea, setCityArea] = useState('');
  const [technology, setTechnology] = useState('');
  const [selectedSizes, setSelectedSizes] = useState(['Small', 'Medium', 'Large']);
  const [targetCount, setTargetCount] = useState(null);

  const [countrySearchTerm, setCountrySearchTerm] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const countryRef = useRef(null);

  const [stateSearchTerm, setStateSearchTerm] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const stateRef = useRef(null);

  const [domainSearchTerm, setDomainSearchTerm] = useState('');
  const [showDomainDropdown, setShowDomainDropdown] = useState(false);
  const domainRef = useRef(null);

  const [citySearchTerm, setCitySearchTerm] = useState('');

  const countries = useMemo(() => Country.getAllCountries(), []);

  const filteredCountries = useMemo(() => {
    if (!countrySearchTerm) return countries;
    return countries.filter((c) =>
    c.name.toLowerCase().includes(countrySearchTerm.toLowerCase()) ||
    c.isoCode.toLowerCase().includes(countrySearchTerm.toLowerCase())
    );
  }, [countries, countrySearchTerm]);

  const filteredDomains = useMemo(() => {
    if (!domainSearchTerm) return DOMAINS;
    return DOMAINS.filter((d) =>
    d.toLowerCase().includes(domainSearchTerm.toLowerCase())
    );
  }, [domainSearchTerm]);

  const states = useMemo(() => selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : [], [selectedCountryCode]);

  const filteredStates = useMemo(() => {
    if (!stateSearchTerm) return states;
    return states.filter((s) => s.name.toLowerCase().includes(stateSearchTerm.toLowerCase()));
  }, [states, stateSearchTerm]);

  const cities = useMemo(() => {
    if (selectedStates.length > 0 && selectedCountryCode) {
      const allCities = [];
      selectedStates.forEach((stateName) => {
        const stateObj = states.find((s) => s.name === stateName);
        if (stateObj) {
          allCities.push(...City.getCitiesOfState(selectedCountryCode, stateObj.isoCode));
        }
      });
      return allCities;
    }
    if (selectedCountryCode) return City.getCitiesOfCountry(selectedCountryCode) || [];
    return [];
  }, [selectedCountryCode, selectedStates, states]);

  const filteredCities = useMemo(() => {
    if (!citySearchTerm) return cities.slice(0, 100);
    return cities.filter((c) => c.name.toLowerCase().includes(citySearchTerm.toLowerCase())).slice(0, 100);
  }, [cities, citySearchTerm]);

  const currentTechSuggestions = useMemo(() => {
    const matchedDomain = DOMAINS.find((d) => d.toLowerCase() === domainSearchTerm.toLowerCase());
    return matchedDomain ? TECH_SUGGESTIONS[matchedDomain] || [] : [];
  }, [domainSearchTerm]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryRef.current && !countryRef.current.contains(event.target)) setShowCountryDropdown(false);
      if (stateRef.current && !stateRef.current.contains(event.target)) setShowStateDropdown(false);
      if (domainRef.current && !domainRef.current.contains(event.target)) setShowDomainDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleCity = (cityName) => {
    setSelectedCities((prev) => prev.includes(cityName) ? prev.filter((c) => c !== cityName) : [...prev, cityName]);
  };

  const toggleState = (stateName) => {
    setSelectedStates((prev) => prev.includes(stateName) ? prev.filter((s) => s !== stateName) : [...prev, stateName]);
    setSelectedCities([]);
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) => prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]);
  };

  const handleSelectCountry = (country) => {
    setSelectedCountryCode(country.isoCode);
    setCountrySearchTerm(country.name);
    setShowCountryDropdown(false);
    setSelectedStates([]);
    setSelectedCities([]);
  };

  const handleSelectDomain = (d) => {
    setDomainSearchTerm(d);
    setShowDomainDropdown(false);
    if (TECH_SUGGESTIONS[d] && !technology) {
      setTechnology(TECH_SUGGESTIONS[d].slice(0, 3).join(', '));
    }
  };

  const addTech = (tech) => {
    setTechnology((prev) => {
      const parts = prev.split(',').map((p) => p.trim()).filter((p) => p !== '');
      if (parts.includes(tech)) return prev;
      return parts.length > 0 ? `${parts.join(', ')}, ${tech}` : tech;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const countryObj = countries.find((c) => c.isoCode === selectedCountryCode);
    onSearch({
      country: countryObj?.name || '',
      states: selectedStates,
      cities: selectedCities,
      cityArea,
      domain: domainSearchTerm,
      technology,
      companySizes: selectedSizes,
      targetCount: targetCount || undefined
    });
  };

  return (/*#__PURE__*/
    React.createElement("div", { className: "glass p-8 rounded-[40px] shadow-2xl dark:shadow-none border border-white/50 dark:border-slate-800 animate-in zoom-in-95 duration-500" }, /*#__PURE__*/
    React.createElement("form", { onSubmit: handleSubmit, className: "space-y-8" }, /*#__PURE__*/

    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8" }, /*#__PURE__*/

    React.createElement("div", { className: "space-y-2 relative", ref: countryRef }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-indigo-500" }), "Country (Required)"

    ), /*#__PURE__*/
    React.createElement("div", { className: "relative" }, /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      placeholder: "Search Country...",
      value: countrySearchTerm,
      onFocus: () => setShowCountryDropdown(true),
      onChange: (e) => {setCountrySearchTerm(e.target.value);setShowCountryDropdown(true);},
      className: "w-full px-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm",
      required: true }
    ), /*#__PURE__*/
    React.createElement("div", { className: "absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }))
    )
    ),
    showCountryDropdown && /*#__PURE__*/
    React.createElement("div", { className: "absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2 animate-in fade-in slide-in-from-top-2" },
    filteredCountries.length > 0 ? filteredCountries.map((c) => /*#__PURE__*/
    React.createElement("button", {
      key: c.isoCode,
      type: "button",
      onClick: () => handleSelectCountry(c),
      className: `w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors flex items-center gap-3 ${selectedCountryCode === c.isoCode ? 'bg-indigo-50 dark:bg-indigo-900/50 font-bold text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'}` }, /*#__PURE__*/

    React.createElement("span", { className: "text-lg" }, c.flag), /*#__PURE__*/
    React.createElement("span", { className: "flex-1" }, c.name), /*#__PURE__*/
    React.createElement("span", { className: "text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase" }, c.isoCode)
    )
    ) : /*#__PURE__*/
    React.createElement("div", { className: "p-4 text-xs text-slate-400 italic text-center" }, "No countries match")

    )

    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-2 relative", ref: stateRef }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" }), "States / Regions"

    ), /*#__PURE__*/
    React.createElement("div", { className: `relative ${!selectedCountryCode ? 'opacity-50 pointer-events-none' : ''}` }, /*#__PURE__*/
    React.createElement("div", { className: "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 min-h-[58px] max-h-[150px] overflow-y-auto shadow-sm" },
    selectedStates.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "flex flex-wrap gap-1 mb-2" },
    selectedStates.map((st) => /*#__PURE__*/
    React.createElement("span", { key: st, className: "inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-[10px] font-bold border border-indigo-100 dark:border-indigo-900/50" },
    st, /*#__PURE__*/
    React.createElement("button", { type: "button", onClick: () => toggleState(st), className: "hover:text-indigo-900 dark:hover:text-indigo-100" }, "\xD7")
    )
    )
    ), /*#__PURE__*/

    React.createElement("input", {
      type: "text",
      placeholder: selectedCountryCode ? "Select state(s)..." : "Select country first",
      className: "w-full text-sm outline-none px-2 py-1 bg-transparent dark:text-slate-100",
      value: stateSearchTerm,
      onFocus: () => setShowStateDropdown(true),
      onChange: (e) => {setStateSearchTerm(e.target.value);setShowStateDropdown(true);} }
    ),
    showStateDropdown && filteredStates.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto p-2" },
    filteredStates.map((s) => /*#__PURE__*/
    React.createElement("button", {
      key: s.isoCode,
      type: "button",
      onClick: () => {toggleState(s.name);setStateSearchTerm('');},
      className: `w-full text-left px-3 py-2 text-sm rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors flex items-center justify-between ${selectedStates.includes(s.name) ? 'bg-indigo-50 dark:bg-indigo-900/50 font-bold text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'}` },

    s.name
    )
    )
    )

    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-2" }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" }), "Cities"

    ), /*#__PURE__*/
    React.createElement("div", { className: `relative ${!selectedCountryCode ? 'opacity-50 pointer-events-none' : ''}` }, /*#__PURE__*/
    React.createElement("div", { className: "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 min-h-[58px] max-h-[150px] overflow-y-auto shadow-sm" },
    selectedCities.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "flex flex-wrap gap-1 mb-2" },
    selectedCities.map((city) => /*#__PURE__*/
    React.createElement("span", { key: city, className: "inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-[10px] font-bold border border-indigo-100 dark:border-indigo-900/50" },
    city, /*#__PURE__*/
    React.createElement("button", { type: "button", onClick: () => toggleCity(city), className: "hover:text-indigo-900 dark:hover:text-indigo-100" }, "\xD7")
    )
    )
    ), /*#__PURE__*/

    React.createElement("input", {
      type: "text",
      placeholder: selectedCountryCode ? "Search cities..." : "Select country first",
      className: "w-full text-sm outline-none px-2 py-1 bg-transparent dark:text-slate-100",
      value: citySearchTerm,
      onChange: (e) => setCitySearchTerm(e.target.value) }
    ),
    citySearchTerm && /*#__PURE__*/
    React.createElement("div", { className: "absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto p-2" },
    filteredCities.length > 0 ? filteredCities.map((c) => /*#__PURE__*/
    React.createElement("button", {
      key: `${c.name}-${c.latitude}`,
      type: "button",
      onClick: () => {toggleCity(c.name);setCitySearchTerm('');},
      className: `w-full text-left px-3 py-2 text-sm rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors flex items-center justify-between ${selectedCities.includes(c.name) ? 'bg-indigo-50 dark:bg-indigo-900/50 font-bold text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'}` },

    c.name
    )
    ) : /*#__PURE__*/React.createElement("div", { className: "p-3 text-xs text-slate-400 italic" }, "No cities found")
    )

    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-2" }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" }), "City Area / Neighborhood"

    ), /*#__PURE__*/
    React.createElement("div", { className: `relative ${!selectedCountryCode ? 'opacity-50 pointer-events-none' : ''}` }, /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      placeholder: "e.g. Downtown, Manhattan...",
      value: cityArea,
      onChange: (e) => setCityArea(e.target.value),
      className: "w-full px-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm" }
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" }, /*#__PURE__*/
    React.createElement("div", { className: "space-y-2 relative", ref: domainRef }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-500" }), "Industry / Sector"

    ), /*#__PURE__*/
    React.createElement("div", { className: "relative" }, /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      placeholder: "Select or search domain...",
      value: domainSearchTerm,
      onFocus: () => setShowDomainDropdown(true),
      onChange: (e) => {setDomainSearchTerm(e.target.value);setShowDomainDropdown(true);},
      className: "w-full px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all shadow-sm" }
    ), /*#__PURE__*/
    React.createElement("div", { className: "absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }))
    )
    ),
    showDomainDropdown && /*#__PURE__*/
    React.createElement("div", { className: "absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2 animate-in fade-in slide-in-from-top-2" },
    filteredDomains.map((d) => /*#__PURE__*/
    React.createElement("button", {
      key: d,
      type: "button",
      onClick: () => handleSelectDomain(d),
      className: `w-full text-left px-4 py-2.5 text-sm rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors ${domainSearchTerm === d ? 'bg-emerald-50 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-600 dark:text-slate-400'}` },

    d
    )
    )
    )

    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-2" }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-fuchsia-500" }), "Tech Stack Focus"

    ), /*#__PURE__*/
    React.createElement("div", { className: "space-y-3" }, /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      placeholder: "e.g. React, Node.js, AWS...",
      className: "w-full px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl focus:ring-4 focus:ring-fuchsia-500/10 focus:border-fuchsia-500 outline-none transition-all shadow-sm",
      value: technology,
      onChange: (e) => setTechnology(e.target.value) }
    ),
    currentTechSuggestions.length > 0 && /*#__PURE__*/
    React.createElement("div", { className: "flex flex-wrap gap-2" },
    currentTechSuggestions.slice(0, 5).map((tech) => /*#__PURE__*/
    React.createElement("button", { key: tech, type: "button", onClick: () => addTech(tech), className: "px-2.5 py-1 bg-fuchsia-50 dark:bg-fuchsia-900/30 text-fuchsia-700 dark:text-fuchsia-300 rounded-lg text-[10px] font-bold border border-fuchsia-100 dark:border-fuchsia-900/50 hover:bg-fuchsia-600 hover:text-white dark:hover:bg-fuchsia-500 transition-all shadow-sm" }, "+ ",
    tech
    )
    )
    )

    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-2" }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-amber-500" }), "Enterprise Scale"

    ), /*#__PURE__*/
    React.createElement("div", { className: "grid grid-cols-3 gap-3" },
    ['Small', 'Medium', 'Large'].map((size) => /*#__PURE__*/
    React.createElement("button", {
      key: size,
      type: "button",
      onClick: () => toggleSize(size),
      className: `flex items-center justify-center py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
      selectedSizes.includes(size) ?
      'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 shadow-sm' :
      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-60'}` },


    size
    )
    )
    )
    )
    ), /*#__PURE__*/


    React.createElement("div", { className: "bg-slate-50/50 dark:bg-slate-900/50 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 relative overflow-hidden" }, /*#__PURE__*/
    React.createElement("div", { className: "absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-full -mr-16 -mt-16 pointer-events-none" }), /*#__PURE__*/
    React.createElement("div", { className: "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6" }, /*#__PURE__*/
    React.createElement("div", { className: "space-y-1" }, /*#__PURE__*/
    React.createElement("label", { className: "text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-3.5 h-3.5 text-indigo-500", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M13 10V3L4 14h7v7l9-11h-7z" })), "Target Discovery Volume"

    ), /*#__PURE__*/
    React.createElement("p", { className: "text-[9px] font-bold text-slate-400 uppercase" }, "Optional performance override for large datasets")
    ), /*#__PURE__*/
    React.createElement("div", { className: "inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/40 rounded-2xl border border-indigo-100 dark:border-indigo-800/50 shadow-sm" }, /*#__PURE__*/
    React.createElement("span", { className: "text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest" },
    targetCount ? `${targetCount} Unique Leads` : 'Automatic Discovery'
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "flex flex-wrap gap-2" }, /*#__PURE__*/
    React.createElement("button", {
      type: "button",
      onClick: () => setTargetCount(null),
      className: `group flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
      targetCount === null ?
      'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-none scale-[1.02]' :
      'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'}` }, /*#__PURE__*/


    React.createElement("div", { className: `w-1.5 h-1.5 rounded-full ${targetCount === null ? 'bg-indigo-300 animate-pulse' : 'bg-slate-300'}` }), "Standard (Auto)"

    ),

    COUNT_OPTIONS.map((count) => /*#__PURE__*/
    React.createElement("button", {
      key: count,
      type: "button",
      onClick: () => setTargetCount(count),
      className: `flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
      targetCount === count ?
      'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-none scale-[1.02]' :
      'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'}` },


    count, " Leads"
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("button", {
      type: "submit",
      disabled: isLoading,
      className: "w-full py-5 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-[0.3em] text-sm shadow-2xl shadow-slate-200 dark:shadow-none hover:bg-black dark:hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group overflow-hidden relative" }, /*#__PURE__*/

    React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-fuchsia-600/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" }),
    isLoading ? /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" }), /*#__PURE__*/
    React.createElement("span", null, "Scanning Intelligence Graph...")
    ) : /*#__PURE__*/

    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" })), /*#__PURE__*/
    React.createElement("span", null, "Initialize ", targetCount ? 'Deep Scan' : 'Discovery')
    )

    )
    )
    ));

};

export default SearchPanel;