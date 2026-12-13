const shapes={
 spark:'<path d="M24 3q2 15 18 21-16 5-18 21Q19 30 5 24 20 18 24 3Z" fill="#ffb5fd"/><path d="M24 11q2 9 10 13-9 4-10 12-3-8-11-12 8-4 11-13Z" fill="#fff3bc"/><circle cx="36" cy="12" r="3" fill="#a5f8ff"/>',
 lab:'<path d="M17 5h14m-11 0v13L10 34c-2 4 0 8 5 8h18c5 0 7-4 5-8L28 18V5" fill="#c6a9ff"/><path d="M15 31q9-7 18 0l4 5q2 5-4 5H15q-6 0-4-5Z" fill="#dc65ff"/><path d="M17 25h8m-6 9h1m8 3h1" fill="none" stroke="#fff"/>',
 team:'<path d="M13 25c-8 9-5 16 1 16 5 0 6-4 10-4s6 4 10 4c7 0 8-7 1-16-5-7-17-7-22 0Z" fill="#fcb476"/><ellipse cx="9" cy="21" rx="5" ry="7" fill="#ffb57d"/><ellipse cx="19" cy="12" rx="5" ry="7" fill="#ffe189"/><ellipse cx="29" cy="12" rx="5" ry="7" fill="#ffe189"/><ellipse cx="39" cy="21" rx="5" ry="7" fill="#ffb57d"/>',
 map:'<path d="m6 11 12-4 12 4 12-4v30l-12 5-12-5-12 5Z" fill="#91e794"/><path d="M18 7v30m12-26v31" fill="none"/><path d="M38 13c0 6-8 14-8 14s-8-8-8-14a8 8 0 1 1 16 0Z" fill="#ff9571"/><circle cx="30" cy="13" r="2" fill="#fff"/>',
 puzzle:'<path d="M16 12h16c6 0 11 17 10 22-1 6-7 7-14-2h-8C13 41 7 40 6 34c-1-5 4-22 10-22Z" fill="#c9bcff"/><path d="M16 18v10m-5-5h10" fill="none"/><circle cx="33" cy="19" r="2" fill="#ff89bc"/><circle cx="36" cy="25" r="2" fill="#80f1cc"/>',
 dex:'<path d="M4 10q11-5 20 1 9-6 20-1v29q-11-3-20 1-9-4-20-1Z" fill="#ffe1a1"/><path d="M24 13v25M9 29l8-1m14 0 8 1" fill="none"/><path d="m14 14 2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1Z" fill="#ff9867"/>',
 gold:'<circle cx="24" cy="24" r="19" fill="#ffad20"/><circle cx="24" cy="23" r="13" fill="#ffe16e"/><path d="m24 13 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffab27"/>',
 dna:'<path d="M12 5c35 0 5 38 24 38M36 5C2 5 31 43 12 43M16 11l13 6M16 20l15 7m-12 6 12 4" fill="none" stroke="#ff9bed" stroke-width="4"/>',
 gem:'<path d="m6 16 9-9h18l9 9-18 25Z" fill="#d095ff"/><path d="M6 16h36M15 7l9 34 9-34" fill="none" stroke="#f6dbff"/>',
 bolt:'<path d="M27 4 10 26h13l-2 18 17-24H25Z" fill="#ffe07a"/>',
 chest:'<path d="M6 21q0-12 9-13h18q9 1 9 13v17H6Z" fill="#e1a061"/><path d="M6 22h36v6H6M10 19l3-10m23 10-2-10M12 28v10m24-10v10" fill="none" stroke="#ffe273" stroke-width="4"/><rect x="20" y="21" width="8" height="10" rx="2" fill="#ffdc72"/>',
 star:'<path d="m24 4 6 12 14 2-10 10 2 14-12-7-12 7 2-14L4 18l14-2Z" fill="#ffd66e"/>'
};
export const glyph=(name,cls='')=>`<svg class="glyph ${cls}" viewBox="0 0 48 48" aria-hidden="true" stroke="#4b2a7c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]||shapes.star}</svg>`;
