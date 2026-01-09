
import React, { useEffect, useRef, useState, useMemo, useImperativeHandle, forwardRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';












const CompanyMap = /*#__PURE__*/forwardRef(({ companies, selectedIds, onMarkerClick }, ref) => {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const clusterGroupRef = useRef(null);
  const markersMap = useRef(new Map());
  const [selectedCompany, setSelectedCompany] = useState(null);

  useImperativeHandle(ref, () => ({
    focusOnCompany: (company) => {
      if (mapRef.current && typeof company.latitude === 'number') {
        mapRef.current.flyTo([company.latitude, company.longitude], 15, {
          duration: 1.5,
          easeLinearity: 0.25
        });

        const marker = markersMap.current.get(company.id);
        if (marker) {
          marker.openPopup();
        }
        setSelectedCompany(company);
      }
    }
  }));

  const stats = useMemo(() => {
    if (companies.length === 0) return null;
    const industries = {};
    companies.forEach((c) => {
      industries[c.industry] = (industries[c.industry] || 0) + 1;
    });
    const topIndustry = Object.entries(industries).sort((a, b) => b[1] - a[1])[0];
    const avgRating = companies.reduce((acc, c) => acc + c.rating, 0) / companies.length;

    return {
      total: companies.length,
      topIndustry: topIndustry ? topIndustry[0] : 'N/A',
      avgRating: avgRating.toFixed(1)
    };
  }, [companies]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        zoomControl: false,
        scrollWheelZoom: true,
        attributionControl: false,
        maxBounds: L.latLngBounds(L.latLng(-90, -180), L.latLng(90, 180)),
        maxBoundsViscosity: 1.0
      }).setView([20, 0], 2);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current);

      L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);

      clusterGroupRef.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        zoomToBoundsOnClick: true,
        // DYNAMIC CLUSTER RADIUS: Scales with zoom level to improve performance and aesthetics
        maxClusterRadius: (zoom) => {
          if (zoom <= 3) return 100;
          if (zoom <= 6) return 80;
          if (zoom <= 10) return 55;
          if (zoom <= 14) return 35;
          return 20;
        },
        polygonOptions: {
          fillColor: '#4f46e5',
          color: '#4f46e5',
          weight: 2,
          opacity: 0.2,
          fillOpacity: 0.05
        },
        iconCreateFunction: (cluster) => {
          const childMarkers = cluster.getAllChildMarkers();
          const count = cluster.getChildCount();
          const zoom = mapRef.current?.getZoom() || 10;

          let totalRating = 0;
          childMarkers.forEach((m) => {
            if (m.companyData) {
              totalRating += m.companyData.rating;
            }
          });

          const avgRating = (totalRating / count).toFixed(1);

          // DYNAMIC CLUSTER SIZE: Adjust icon scale based on map zoom context
          const zoomScale = zoom < 5 ? 0.85 : zoom > 14 ? 1.15 : 1.0;
          const baseSize = count < 10 ? 48 : count < 50 ? 56 : 64;
          const finalSize = Math.round(baseSize * zoomScale);

          const bgColor = count < 10 ? 'bg-indigo-600' : count < 50 ? 'bg-violet-600' : 'bg-fuchsia-600';

          return L.divIcon({
            html: `
              <div style="width: ${finalSize}px; height: ${finalSize}px;" class="${bgColor} rounded-full border-4 border-white/20 shadow-2xl flex flex-col items-center justify-center text-white backdrop-blur-md transition-all duration-300">
                <div class="text-[11px] font-black leading-none">${count}</div>
                <div class="text-[7px] font-black uppercase tracking-tighter opacity-80 mt-0.5">${avgRating}★</div>
              </div>
            `,
            className: 'custom-cluster-icon',
            iconSize: L.point(finalSize, finalSize)
          });
        }
      });
      mapRef.current.addLayer(clusterGroupRef.current);
    }

    if (clusterGroupRef.current) {
      clusterGroupRef.current.clearLayers();
      markersMap.current.clear();

      const bounds = [];

      companies.forEach((company) => {
        if (typeof company.latitude === 'number' && typeof company.longitude === 'number') {
          const latLng = [company.latitude, company.longitude];
          const isSelected = selectedIds.has(company.id);

          const ratingColor = isSelected ? '#f59e0b' : company.rating >= 4 ? '#4f46e5' : company.rating >= 3 ? '#8b5cf6' : '#ec4899';
          const pulseSize = isSelected ? '40px' : '30px';
          const pinSize = isSelected ? '20px' : '16px';

          const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `
              <div class="marker-pulse" style="background: ${ratingColor}44; width: ${pulseSize}; height: ${pulseSize}; margin: calc(${pulseSize} / -2) 0 0 calc(${pulseSize} / -2)"></div>
              <div class="marker-pin" style="background: ${ratingColor}; width: ${pinSize}; height: ${pinSize}; margin: calc(${pinSize} / -2) 0 0 calc(${pinSize} / -2); ${isSelected ? 'border: 3px solid white; box-shadow: 0 0 15px rgba(245, 158, 11, 0.6);' : ''}"></div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
          });

          const popupContent = `
            <div class="p-0 font-sans">
              <div class="h-1.5 bg-gradient-to-r from-indigo-500 to-fuchsia-500"></div>
              <div class="p-4 bg-white dark:bg-slate-900">
                <div class="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">${company.industry}</div>
                <h4 class="text-xs font-black text-slate-900 dark:text-white mb-2">${company.name}</h4>
                <div class="flex gap-1 mb-3">
                  ${Array(company.rating).fill('<span class="text-amber-400 text-[10px]">★</span>').join('')}
                </div>
                <div class="text-[9px] font-bold text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1">
                   <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                   ${company.city}, ${company.country}
                </div>
              </div>
            </div>
          `;

          const marker = L.marker(latLng, { icon: customIcon }).
          bindPopup(popupContent, {
            closeButton: false,
            offset: L.point(0, -5),
            className: 'custom-popup-wrapper'
          });

          // Store data on marker for cluster icon creation
          marker.companyData = company;

          marker.on('click', () => {
            setSelectedCompany(company);
            if (onMarkerClick) onMarkerClick(company);
          });

          clusterGroupRef.current.addLayer(marker);
          markersMap.current.set(company.id, marker);
          bounds.push(latLng);
        }
      });
    }
  }, [companies, selectedIds]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "mt-12 overflow-hidden rounded-[40px] md:rounded-[60px] border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-slate-900 animate-in fade-in duration-1000 relative" }, /*#__PURE__*/
    React.createElement("div", { className: "p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-30 relative" }, /*#__PURE__*/
    React.createElement("div", { className: "flex items-center gap-4" }, /*#__PURE__*/
    React.createElement("div", { className: "w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-5 h-5 md:w-6 md:h-6 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2.5", d: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }))
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("h3", { className: "text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tighter" }, "Live Intelligence Map"), /*#__PURE__*/
    React.createElement("p", { className: "text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1" }, "Real-time Geographic Grounding Verification")
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "hidden lg:flex gap-6 items-center" }, /*#__PURE__*/
    React.createElement("div", { className: "text-right" }, /*#__PURE__*/
    React.createElement("div", { className: "text-sm font-black text-slate-900 dark:text-white" }, stats?.total || 0), /*#__PURE__*/
    React.createElement("div", { className: "text-[8px] font-black text-slate-400 uppercase tracking-widest" }, "Global Nodes")
    ), /*#__PURE__*/
    React.createElement("div", { className: "w-px h-8 bg-slate-100 dark:bg-slate-800" }), /*#__PURE__*/
    React.createElement("div", { className: "text-right" }, /*#__PURE__*/
    React.createElement("div", { className: "text-sm font-black text-indigo-600 dark:text-indigo-400" }, stats?.avgRating || '0.0', " \u2605"), /*#__PURE__*/
    React.createElement("div", { className: "text-[8px] font-black text-slate-400 uppercase tracking-widest" }, "Avg Quality")
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "relative group overflow-hidden" }, /*#__PURE__*/
    React.createElement("div", { ref: containerRef, className: "h-[500px] md:h-[700px] w-full z-10" }),

    selectedCompany && /*#__PURE__*/
    React.createElement("div", { className: "absolute top-6 right-6 z-40 w-full max-w-[380px] animate-in slide-in-from-right-8 duration-500" }, /*#__PURE__*/
    React.createElement("div", { className: "glass bg-white/95 dark:bg-slate-900/95 rounded-[48px] border border-white/40 dark:border-white/5 shadow-2xl p-8 backdrop-blur-2xl relative overflow-hidden group" }, /*#__PURE__*/
    React.createElement("button", {
      onClick: () => setSelectedCompany(null),
      className: "absolute top-8 right-8 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors bg-slate-100 dark:bg-slate-800 p-2 rounded-full" }, /*#__PURE__*/

    React.createElement("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "3", d: "M6 18L18 6M6 6l12 12" }))
    ), /*#__PURE__*/

    React.createElement("div", { className: "mb-6" }, /*#__PURE__*/
    React.createElement("span", { className: "px-3 py-1 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-xl border border-indigo-100 dark:border-indigo-800" },
    selectedCompany.industry
    ), /*#__PURE__*/
    React.createElement("h4", { className: "text-3xl font-black text-slate-900 dark:text-white tracking-tighter mt-4 leading-tight mb-2" },
    selectedCompany.name
    ), /*#__PURE__*/
    React.createElement("div", { className: "flex gap-1 mb-4" },
    Array(selectedCompany.rating).fill('<span class="text-amber-400 text-lg">★</span>').map((s, i) => /*#__PURE__*/
    React.createElement("span", { key: i, dangerouslySetInnerHTML: { __html: s } })
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "space-y-5 mb-8" }, /*#__PURE__*/
    React.createElement("div", { className: "flex items-start gap-4" }, /*#__PURE__*/
    React.createElement("div", { className: "w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center shrink-0" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-5 h-5 text-slate-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2.5", d: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" }))
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5" }, "Decision Maker"), /*#__PURE__*/
    React.createElement("div", { className: "text-base font-black text-slate-800 dark:text-slate-200" }, selectedCompany.ceoName), /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1" }, selectedCompany.ceoDesignation),
    selectedCompany.ceoVerified && /*#__PURE__*/React.createElement("span", { className: "text-[8px] font-black text-blue-500 uppercase tracking-widest" }, "Verified Identity")
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "flex items-start gap-4" }, /*#__PURE__*/
    React.createElement("div", { className: "w-10 h-10 bg-indigo-50 dark:bg-indigo-900/40 rounded-2xl flex items-center justify-center shrink-0" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-5 h-5 text-indigo-500", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2.5", d: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }))
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5" }, "Revenue Scale"), /*#__PURE__*/
    React.createElement("div", { className: "text-base font-black text-indigo-600 dark:text-indigo-400" }, selectedCompany.revenue || 'Private / Verified')
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "flex items-start gap-4" }, /*#__PURE__*/
    React.createElement("div", { className: "w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center shrink-0" }, /*#__PURE__*/
    React.createElement("svg", { className: "w-5 h-5 text-slate-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" }, /*#__PURE__*/React.createElement("path", { "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2.5", d: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" }))
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5" }, "Verified Contact"), /*#__PURE__*/
    React.createElement("div", { className: "text-sm font-bold text-slate-700 dark:text-slate-300 select-all" }, selectedCompany.email)
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "mb-8" }, /*#__PURE__*/
    React.createElement("div", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3" }, "Technical Stack Ecosystem"), /*#__PURE__*/
    React.createElement("div", { className: "flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar" },
    selectedCompany.technology.map((tech, i) => /*#__PURE__*/
    React.createElement("span", { key: i, className: "px-3 py-1.5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 text-[10px] font-black rounded-xl border border-slate-200 dark:border-white/5 uppercase" },
    tech
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "grid grid-cols-2 gap-3" }, /*#__PURE__*/
    React.createElement("a", {
      href: selectedCompany.websiteUrl,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "flex-1 py-4 bg-slate-900 dark:bg-indigo-600 text-white text-[11px] font-black text-center uppercase tracking-widest rounded-[24px] hover:shadow-2xl hover:scale-[1.03] transition-all" },
    "Open Portal"

    ),
    selectedCompany.linkedInUrl && /*#__PURE__*/
    React.createElement("a", {
      href: selectedCompany.linkedInUrl,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "flex-1 py-4 bg-blue-600 text-white text-[11px] font-black text-center uppercase tracking-widest rounded-[24px] hover:shadow-2xl hover:scale-[1.03] transition-all" },
    "Executive Graph"

    )

    )
    )
    )

    )
    ));

});

export default CompanyMap;