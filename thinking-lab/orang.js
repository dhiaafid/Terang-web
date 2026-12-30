// Orang rekaan yang duduk di depan pemain. Raut wajahnya berubah lewat kelas m-biasa, m-senang, dan m-cemas
const ORANG = {
  pelamar: { kulit: '#D89B6E', baju: '#DCE6F7', rambut: '#1B1A22', depan: 'M57 76c-5-36 17-56 45-56 29 0 46 20 41 56-7-9-11-18-13-27-17 8-41 8-57 1-7 7-12 15-16 26z' },
  damar: { kulit: '#C98556', baju: '#E06A1B', rambut: '#22181A', depan: 'M56 74c-7-28 3-46 21-50 11-13 41-12 53 3 14 6 18 27 13 47-5-7-9-15-11-23-20 3-37-1-50-10-11 6-21 18-26 33z' },
  laras: { kulit: '#E2AB80', baju: '#8FA3CF', rambut: '#2A1B1B', depan: 'M56 88c-4-44 17-68 44-68s48 24 44 68c-7-13-13-25-16-37-15 11-38 14-56 13-7 6-12 14-16 24z',
    belakang: 'M52 84c0-42 20-66 48-66s48 24 48 66c0 26 4 44 10 58H42c6-14 10-32 10-58z' }
};
const orang = k => { const o = ORANG[k]; return `<svg class="orang" viewBox="0 0 200 214" aria-hidden="true"><g stroke="#142B5C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<rect x="36" y="96" width="128" height="130" rx="24" fill="#2C4A8C"/>
${o.belakang ? `<path d="${o.belakang}" fill="${o.rambut}"/>` : ''}
<path d="M18 226c0-52 22-74 58-79h48c36 5 58 27 58 79z" fill="${o.baju}"/>
<path d="M83 116h34v30c0 14-34 14-34 0z" fill="${o.kulit}"/><path d="M83 142l-14 6 20 24 11-14 11 14 20-24-14-6-17 16z" fill="#FBF8F2"/>
<circle cx="59" cy="86" r="9" fill="${o.kulit}"/><circle cx="141" cy="86" r="9" fill="${o.kulit}"/>
<path d="M60 76c0-32 16-48 40-48s40 16 40 48c0 34-16 54-40 54s-40-20-40-54z" fill="${o.kulit}"/>
<path d="${o.depan}" fill="${o.rambut}"/></g>
<g class="mata" fill="#141A2B"><ellipse cx="84" cy="86" rx="4.5" ry="6"/><ellipse cx="116" cy="86" rx="4.5" ry="6"/></g>
<g fill="none" stroke="#141A2B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
<g class="r biasa"><path d="M77 73q7-4 14 0M109 73q7-4 14 0M91 109q9 4 18 0"/></g>
<g class="r senang"><path d="M76 71q8-6 15-1M109 70q7-5 15 1"/><path d="M86 104q14 5 28 0-3 15-14 15t-14-15z" fill="#FBF8F2"/></g>
<g class="r cemas"><path d="M76 75l14-5M110 70l14 5M91 112q9-6 18 0"/></g></g></svg>`; };
