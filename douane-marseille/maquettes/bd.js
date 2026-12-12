const K='#1b1b1b';
const O=(w=4)=>`stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const T=(x,y,s,t,f='Bangers',fill=K,a='start',extra='')=>`<text x="${x}" y="${y}" font-family="'${f}'" font-size="${s}" fill="${fill}" text-anchor="${a}" ${extra}>${t}</text>`;
const DAY={sky1:'#62bdec',sky2:'#bfe6f7',sun:'#ffe066',cloud:'#ffffff',cloudShade:'#d3ecf8',hillFar:'#bcd6b6',hill:'#e8cf9a',hillShade:'#cfae73',stone:'#fbf6ea',stripe:'#7aa38a',city:['#fbe3b8','#fff4e0','#f6cf95','#ffe9c7','#f1d7b5','#f7d9c4'],roof:'#d9603b',winCity:'#5b7fa6',sea1:'#2f9fd9',sea2:'#1c74b6',seaHi:'#c8efff',quay:'#ddd1b8',hull:'#ffffff',hullShade:'#d6e0ea',band:'#1d5fae',funnel:'#d7262e',crane:'#f39a1e',wall:'#f3e2bf',wallShade:'#e0c595',frame:'#b8432f',desk:'#e0a35c',deskShade:'#c2843f',deskLine:'#a86d33',counter:'#efe7d6',night:false,caption:'Terminal ferry de la Joliette — 8 h 42',time:'08:42',weather:'Mistral'};
const NIGHT={...DAY,sky1:'#0b1734',sky2:'#2b3f6e',sun:'#f4f1df',cloud:'#3a4d7a',cloudShade:'#2a3a62',hillFar:'#22325a',hill:'#1d2a4a',hillShade:'#16203a',stone:'#c4cde0',stripe:'#5d7391',city:['#27365e','#2f416b','#233257','#2c3c66'],roof:'#151f3a',winCity:'#ffcf6b',sea1:'#16305a',sea2:'#0a1a36',seaHi:'#ffb75e',quay:'#3a4565',hull:'#c9d3e6',hullShade:'#8f9dbb',band:'#7d1c22',funnel:'#7d1c22',crane:'#7c6a52',wall:'#2a3144',wallShade:'#20263a',frame:'#5e2a25',desk:'#6e4c33',deskShade:'#573b27',deskLine:'#45301f',counter:'#7c7a74',night:true,caption:'Terminal ferry — 23 h 15, soir de match',time:'23:15',weather:'Nuit de match'};

function sky(p){let s=`<rect x="80" y="96" width="1440" height="524" fill="url(#sky)"/>`;
 if(p.night){for(let i=0;i<60;i++){const x=90+(i*197)%1420,y=110+(i*89)%200;s+=`<circle cx="${x}" cy="${y}" r="${1+(i%3)*.7}" fill="#fff" opacity="${.5+(i%4)*.12}"/>`}
  s+=`<circle cx="1180" cy="170" r="40" fill="${p.sun}" ${O(3)}/><circle cx="1166" cy="160" r="8" fill="#dcd8c2"/><circle cx="1192" cy="184" r="6" fill="#dcd8c2"/>`;}
 else{s+=`<g stroke="${p.sun}" stroke-width="6" stroke-linecap="round" opacity=".8">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1="${1180+Math.cos(a)*62}" y1="${160+Math.sin(a)*62}" x2="${1180+Math.cos(a)*84}" y2="${160+Math.sin(a)*84}"/>`}).join('')}</g><circle cx="1180" cy="160" r="48" fill="${p.sun}" ${O(3)}/>`;
  s+=`<rect x="80" y="330" width="1440" height="80" fill="url(#ht)"/>`}
 const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 40 Q-5 10 30 12 Q40 -12 75 0 Q100 -18 125 8 Q160 6 158 40 Z" fill="${p.cloud}" ${O(3/k)}/><path d="M10 40 Q60 30 150 40 Z" fill="${p.cloudShade}"/></g>`;
 s+=cloud(820,140,1)+cloud(420,215,.7)+cloud(1340,250,.55);
 return s}
function hillsCity(p){let s=`<path d="M80 400 Q260 330 460 360 Q700 300 980 370 Q1250 330 1520 380 V470 H80Z" fill="${p.hillFar}" ${O(3)}/>`;
 s+=`<path d="M90 470 Q200 330 310 320 Q380 312 440 330 Q560 380 660 470 Z" fill="${p.hill}" ${O(4)}/><path d="M440 330 Q560 380 660 470 H520 Q500 400 440 330Z" fill="${p.hillShade}"/>`;
 s+=`<path d="M150 440 l20 -14 l14 10 M560 430 l18 -12 l10 8" stroke="${K}" stroke-width="2.5" fill="none"/>`;
 // basilique
 const bands=Array.from({length:5},(_,i)=>`<rect x="268" y="${282+i*8}" width="124" height="4" fill="${p.stripe}"/>`).join('');
 s+=`<g><rect x="268" y="276" width="124" height="46" fill="${p.stone}" ${O(3)}/>${bands}<path d="M290 276 Q310 250 330 276Z" fill="${p.stone}" ${O(3)}/><path d="M346 276 Q362 256 378 276Z" fill="${p.stone}" ${O(3)}/>
 <rect x="306" y="196" width="36" height="84" fill="${p.stone}" ${O(3)}/>${Array.from({length:6},(_,i)=>`<rect x="306" y="${206+i*12}" width="36" height="5" fill="${p.stripe}"/>`).join('')}
 <path d="M314 226 v-10 q10 -10 20 0 v10z" fill="${K}"/><rect x="302" y="188" width="44" height="10" fill="${p.stone}" ${O(3)}/><rect x="312" y="168" width="24" height="22" fill="${p.stone}" ${O(3)}/>
 <path d="M318 168 L324 132 L330 168Z" fill="#f2c230" ${O(2.5)}/><circle cx="324" cy="128" r="6" fill="#f2c230" ${O(2.5)}/>
 ${p.night?`<circle cx="324" cy="150" r="46" fill="url(#glow)"/>`:`<path d="M338 124 l14 -8 M340 136 l16 0 M306 124 l-12 -8" stroke="#fff3a8" stroke-width="3"/>`}</g>`;
 let x=80,i=0;while(x<1520){const w=34+((i*37)%30),h=24+((i*53)%40),c=p.city[i%p.city.length];
  s+=`<rect x="${x}" y="${470-h}" width="${w}" height="${h}" fill="${c}" ${O(2.5)}/><path d="M${x-3} ${470-h} L${x+w/2} ${470-h-10} L${x+w+3} ${470-h}Z" fill="${p.roof}" ${O(2.5)}/>`;
  for(let k=0;k<Math.floor(w/14);k++) for(let r=0;r<Math.floor(h/18);r++) if((k+r+i)%2==0||p.night&&((k*7+r*3+i)%3==0)) s+=`<rect x="${x+5+k*14}" y="${476-h+r*18}" width="6" height="8" fill="${p.night&&((k*7+r*3+i)%3==0)?p.winCity:(p.night?'#1a2442':p.winCity)}"/>`;
  x+=w;i++}
 return s}
function sea(p){let s=`<rect x="80" y="470" width="1440" height="150" fill="url(#sea)"/><path d="M80 470 H1520" stroke="${K}" stroke-width="3"/>`;
 for(let i=0;i<22;i++){const x=110+(i*263)%1380,y=490+(i*47)%115;s+=`<path d="M${x} ${y} q12 -7 24 0 q12 -7 24 0" stroke="${p.seaHi}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${p.night?.8:1}"/>`}
 if(p.night) for(let i=0;i<10;i++){const x=120+i*140;s+=`<rect x="${x}" y="${500+(i%3)*30}" width="${30+(i%2)*20}" height="4" fill="#ffcf6b" opacity=".7"/>`}
 // château d'If
 s+=`<path d="M440 520 Q500 488 580 520 Z" fill="${p.hillShade}" ${O(3)}/><rect x="488" y="496" width="44" height="18" fill="${p.stone}" ${O(2.5)}/><rect x="500" y="484" width="20" height="14" fill="${p.stone}" ${O(2.5)}/>`;
 // pointu
 s+=`<g transform="translate(170 548)"><path d="M0 0 H120 Q112 22 96 26 H22 Q6 22 0 0Z" fill="#ffffff" ${O(3)}/><rect x="4" y="6" width="112" height="6" fill="#2a8fd6"/><path d="M40 0 V-34 L72 0" fill="#f6e7c8" ${O(2.5)}/></g>`;
 return s}
function ferry(p){let s=`<g>
 <path d="M1000 398 H1520 V472 H1036 Z" fill="${p.hull}" ${O(4)}/><path d="M1020 448 H1520 V472 H1036Z" fill="${p.hullShade}"/>
 <rect x="1010" y="418" width="510" height="12" fill="${p.band}"/>
 ${T(1120,456,22,'MISTRAL EXPRESS','Bangers',p.night?'#2a3144':'#1d5fae')}
 <rect x="1060" y="352" width="460" height="46" fill="${p.hull}" ${O(4)}/>
 <rect x="1110" y="318" width="410" height="36" fill="${p.hull}" ${O(4)}/>
 <rect x="1160" y="292" width="150" height="28" fill="${p.hull}" ${O(4)}/>
 <rect x="1340" y="246" width="54" height="74" fill="${p.hull}" ${O(4)}/><rect x="1340" y="246" width="54" height="20" fill="${p.funnel}" ${O(3)}/>
 ${Array.from({length:16},(_,i)=>`<rect x="${1074+i*27}" y="364" width="14" height="12" rx="3" fill="${p.night?'#ffcf6b':'#29507f'}" ${O(2)}/>`).join('')}
 ${Array.from({length:13},(_,i)=>`<rect x="${1124+i*30}" y="328" width="16" height="11" rx="3" fill="${p.night&&i%3?'#ffcf6b':'#29507f'}" ${O(2)}/>`).join('')}
 ${Array.from({length:5},(_,i)=>`<rect x="${1170+i*28}" y="300" width="18" height="12" fill="#29507f" ${O(2)}/>`).join('')}
 ${Array.from({length:6},(_,i)=>`<ellipse cx="${1100+i*70}" cy="392" rx="22" ry="7" fill="#ff8a1e" ${O(2.5)}/>`).join('')}
 </g>`;return s}
function crane(p){return `<g fill="none" stroke="${K}" stroke-width="10" stroke-linejoin="round"><path d="M955 470 V250 M1005 470 V250 M955 250 H1005 M880 236 H1090 M955 330 L1005 400 M1005 330 L955 400"/></g>
<g fill="none" stroke="${p.crane}" stroke-width="5" stroke-linejoin="round"><path d="M955 470 V250 M1005 470 V250 M955 250 H1005 M880 236 H1090 M955 330 L1005 400 M1005 330 L955 400"/></g>
<rect x="960" y="218" width="40" height="24" fill="${p.crane}" ${O(3)}/><path d="M1060 236 V300" stroke="${K}" stroke-width="2"/><rect x="1050" y="300" width="20" height="10" fill="${K}"/>`}
function gulls(){return [[700,250,1],[620,200,.7],[1460,200,.8]].map(([x,y,k])=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-30 0 Q-15 -16 0 0 Q15 -16 30 0 Q15 -8 0 4 Q-15 -8 -30 0Z" fill="#fff" ${O(2.5)}/>`).join('')}
function quay(p){let s=`<rect x="80" y="596" width="1440" height="24" fill="${p.quay}" ${O(3)}/>`;
 for(let i=0;i<8;i++) s+=`<rect x="${150+i*180}" y="582" width="18" height="16" rx="4" fill="#333" ${O(2)}/>`;
 if(p.night) [300,760,1260].forEach(x=>{s+=`<circle cx="${x}" cy="470" r="90" fill="url(#glow)"/><rect x="${x-3}" y="470" width="6" height="128" fill="#2b2b2b"/><path d="M${x-14} 470 h28 l-6 -14 h-16z" fill="#2b2b2b"/><circle cx="${x}" cy="474" r="7" fill="#ffe2a0"/>`});
 return s}
function frame(p){return `<path fill-rule="evenodd" d="M0 64 H1600 V660 H0Z M80 96 H1520 V620 H80Z" fill="${p.wall}" stroke="${K}" stroke-width="4"/>
<rect x="72" y="88" width="1456" height="540" fill="none" stroke="${K}" stroke-width="22"/><rect x="72" y="88" width="1456" height="540" fill="none" stroke="${p.frame}" stroke-width="14"/>
<path d="M120 110 L250 110 L140 300 L100 300Z M290 110 L330 110 L190 360 L160 360Z" fill="#fff" opacity="${p.night?.05:.16}"/>
<rect x="700" y="66" width="200" height="50" rx="6" fill="#1d3f6e" ${O(4)}/>${T(800,102,34,'DOUANE','Bangers','#fff','middle','letter-spacing="2"')}`}
function poster(p){return `<g transform="rotate(-3 190 230)"><rect x="112" y="128" width="160" height="204" fill="#fffbe9" ${O(3)}/>
${T(192,160,26,'RECHERCHÉ','Bangers','#d7262e','middle')}
<rect x="142" y="170" width="100" height="92" fill="#f3ead2" ${O(2)}/><circle cx="192" cy="222" r="26" fill="#e6c3a0" ${O(2.5)}/><path d="M160 206 Q192 168 224 206 Z M150 206 H234" fill="#d7262e" ${O(2.5)}/><path d="M176 236 q16 8 32 0" stroke="${K}" stroke-width="3" fill="none"/><circle cx="182" cy="222" r="3"/><circle cx="202" cy="222" r="3"/>
${T(192,288,19,'Chapeau rouge','Patrick Hand',K,'middle')}${T(192,314,22,'5 000 € de prime','Bangers','#1d5fae','middle')}
<rect x="170" y="120" width="44" height="16" fill="#f4e9a8" opacity=".85" transform="rotate(8 192 128)"/></g>
<g transform="rotate(4 1440 170)"><rect x="1380" y="112" width="124" height="116" fill="#ffe65c" ${O(3)}/>${T(1442,140,18,'RÈGLE DU JOUR','Bangers',K,'middle')}${T(1442,168,19,'Oursins','Patrick Hand',K,'middle')}${T(1442,190,19,'interdits','Patrick Hand',K,'middle')}${T(1442,212,19,'jusqu\'au 1er nov.','Patrick Hand','#d7262e','middle')}</g>`}
function caption(p){return `<rect x="296" y="112" width="440" height="44" fill="#ffe9a8" ${O(3)}/>${T(312,143,24,p.caption,'Bangers',K)}`}
function dede(p){const sk='#eab48f',sd='#cf9067';return `<defs><clipPath id="sh${p.night?1:0}"><path d="M590 660 Q600 530 700 496 L760 482 Q800 474 840 482 L900 496 Q1000 530 1010 660 Z"/></clipPath>
<clipPath id="hd${p.night?1:0}"><path d="M705 360 Q700 270 800 262 Q900 270 895 360 Q897 430 860 462 Q800 494 740 462 Q703 430 705 360Z"/></clipPath></defs>
<path d="M590 660 Q600 530 700 496 L760 482 Q800 474 840 482 L900 496 Q1000 530 1010 660 Z" fill="#fff"/>
<g clip-path="url(#sh${p.night?1:0})">${Array.from({length:8},(_,i)=>`<rect x="580" y="${500+i*26}" width="440" height="13" fill="#1d4f9a"/>`).join('')}<path d="M860 480 Q960 520 1010 660 H900 Q900 560 860 480Z" fill="#000" opacity=".15"/></g>
<path d="M590 660 Q600 530 700 496 L760 482 Q800 474 840 482 L900 496 Q1000 530 1010 660" fill="none" ${O(4)}/>
<path d="M760 430 V492 Q800 510 840 492 V430Z" fill="${sk}" ${O(4)}/><path d="M800 470 Q830 470 840 440 V492 Q820 500 800 500Z" fill="${sd}"/>
<ellipse cx="707" cy="380" rx="16" ry="24" fill="${sk}" ${O(4)}/><ellipse cx="893" cy="380" rx="16" ry="24" fill="${sk}" ${O(4)}/>
<rect x="890" y="346" width="36" height="7" rx="3" fill="#fff" ${O(2)} transform="rotate(-20 905 350)"/><rect x="919" y="337" width="8" height="7" fill="#e07b39" transform="rotate(-20 905 350)"/>
<path d="M705 360 Q700 270 800 262 Q900 270 895 360 Q897 430 860 462 Q800 494 740 462 Q703 430 705 360Z" fill="${sk}"/>
<g clip-path="url(#hd${p.night?1:0})"><path d="M850 262 Q910 300 895 400 Q880 470 800 494 L860 494 L920 300Z" fill="${sd}"/>${Array.from({length:40},(_,i)=>`<circle cx="${730+(i*37)%140}" cy="${440+(i*13)%40}" r="1.6" fill="#7a5a48" opacity=".6"/>`).join('')}</g>
<path d="M705 360 Q700 270 800 262 Q900 270 895 360 Q897 430 860 462 Q800 494 740 462 Q703 430 705 360Z" fill="none" ${O(4)}/>
<path d="M700 318 Q705 236 800 232 Q900 236 904 318 Z" fill="#1d3f6e" ${O(4)}/><path d="M860 240 Q900 260 904 318 H870Z" fill="#000" opacity=".2"/>
<rect x="698" y="298" width="208" height="22" fill="#14294a" ${O(3)}/><path d="M793 302 v14 M786 310 h14 M787 314 q6 6 12 0" stroke="#f2c230" stroke-width="2.5" fill="none"/>
<path d="M702 320 Q800 350 902 320 L908 334 Q800 374 696 334 Z" fill="#0f2140" ${O(4)}/>
<path d="M736 352 Q760 338 790 352 M812 352 Q842 338 866 352" stroke="#8a8a8a" stroke-width="10" fill="none" stroke-linecap="round"/>
<ellipse cx="764" cy="376" rx="17" ry="12" fill="#fff" ${O(3)}/><ellipse cx="838" cy="376" rx="17" ry="12" fill="#fff" ${O(3)}/>
<circle cx="755" cy="378" r="6" fill="${K}"/><circle cx="829" cy="378" r="6" fill="${K}"/><circle cx="753" cy="376" r="2" fill="#fff"/><circle cx="827" cy="376" r="2" fill="#fff"/>
<path d="M745 368 Q764 360 783 368 M819 368 Q838 360 857 368" stroke="${sd}" stroke-width="5" fill="none"/>
<path d="M738 386 l-10 6 M736 380 l-12 0 M864 386 l10 6 M866 380 l12 0" stroke="${K}" stroke-width="2"/>
<path d="M792 382 Q772 420 798 432 Q834 436 824 404 Q815 384 806 382 Z" fill="#e5866a" ${O(3.5)}/><circle cx="812" cy="400" r="4" fill="#fff" opacity=".6"/>
<path d="M800 478 Q785 478 778 470 Q800 488 826 470 Q818 478 800 478Z" fill="#7a2a2a" ${O(3)}/><path d="M784 470 H820 V476 H784Z" fill="#fff"/>
<path d="M728 452 Q752 424 800 438 Q848 424 874 452 Q860 470 828 458 Q800 474 774 458 Q742 470 728 452 Z" fill="#9b9b9b" ${O(3.5)}/><path d="M760 446 l8 8 M780 442 l6 10 M820 442 l-6 10 M840 446 l-8 8" stroke="#6e6e6e" stroke-width="2.5"/>
<path d="M915 300 q9 14 0 20 q-9 -6 0 -20Z M930 352 q7 11 0 16 q-7 -5 0 -16Z" fill="#7cc7ff" ${O(2.5)}/><path d="M940 300 l16 -10 M946 320 l18 0" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`}
function counterItems(p){return `<rect x="0" y="618" width="1600" height="40" fill="${p.counter}" ${O(4)}/><rect x="0" y="658" width="1600" height="12" fill="#000" opacity=".18"/>
<g><path d="M612 566 h60 v52 q0 8 -8 8 h-44 q-8 0 -8 -8z" fill="#d8eef4" opacity=".85" ${O(3)}/><path d="M616 590 h52 v28 q0 4 -4 4 h-44 q-4 0 -4 -4z" fill="#3a3428"/><path d="M606 556 h72 l-4 14 h-64z" fill="#fff" ${O(3)}/>${Array.from({length:4},(_,i)=>`<rect x="${612+i*16}" y="557" width="8" height="12" fill="#d7262e"/>`).join('')}<rect x="618" y="576" width="48" height="16" fill="#fffbe9" ${O(2)}/>${T(642,589,12,'TAPENADE','Bangers',K,'middle')}<rect x="630" y="600" width="18" height="10" fill="#fff" opacity=".8" transform="rotate(-12 640 605)"/></g>
<path d="M560 612 q-6 -30 20 -34 q30 -4 36 22 l2 20z" fill="#eab48f" ${O(3.5)}/><path d="M572 590 q8 -4 14 6 M584 584 q8 -2 12 8" stroke="${K}" stroke-width="2.5" fill="none"/>
<g><ellipse cx="470" cy="618" rx="38" ry="8" fill="#fff" ${O(3)}/><path d="M446 578 h48 v26 q0 14 -24 14 q-24 0 -24 -14z" fill="#fff" ${O(3)}/><path d="M494 588 q16 0 14 12 q-2 10 -16 8" fill="none" ${O(3)}/><ellipse cx="470" cy="580" rx="24" ry="5" fill="#5a3418" ${O(2)}/><path d="M470 606 l-7 -7 a4 4 0 0 1 7 -5 a4 4 0 0 1 7 5z" fill="#d7262e"/>
<path d="M462 568 q-8 -12 0 -22 q8 -10 0 -20 M480 568 q-8 -12 0 -22" stroke="${p.night?'#cfd6e6':'#9aa3ad'}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<g><rect x="1066" y="540" width="40" height="80" rx="8" fill="#2b2b2b" ${O(3)}/><rect x="1094" y="490" width="6" height="52" fill="#2b2b2b" ${O(2)}/><rect x="1072" y="552" width="28" height="18" fill="#6fe08a" ${O(2)}/>${Array.from({length:6},(_,i)=>`<circle cx="${1078+(i%3)*8}" cy="${584+Math.floor(i/3)*10}" r="2.5" fill="#888"/>`).join('')}</g>
<path d="M1118 520 l24 -8 l-6 -18 l26 2 l6 -22 l24 12 l20 -18 l14 20 l40 -14 l4 20 l50 -6 l-6 20 l40 6 l-24 16 l26 18 l-36 8 l8 22 l-40 -8 l-8 22 l-30 -16 l-24 18 l-14 -20 l-36 10 l4 -22 l-30 -2 l18 -16 l-30 -14z" fill="#fffbe9" ${O(3)}/>
${T(1236,516,18,'CASTAGNE (RADIO) :','Bangers','#d7262e','middle')}${T(1236,544,22,'Fouille-le, ce fada !','Patrick Hand',K,'middle')}
<path d="M1112 552 l-12 18" stroke="${K}" stroke-width="3"/>`}
function bubble(p){return `<path d="M900 128 H1300 Q1322 128 1322 150 V236 Q1322 258 1300 258 H990 L916 300 L948 258 H900 Q878 258 878 236 V150 Q878 128 900 128Z" fill="#fff" ${O(4)}/>
${T(1100,170,30,'Rien à déclarer, peuchère !','Patrick Hand',K,'middle','font-weight="700"')}${T(1100,206,26,'Juste deux-trois souvenirs','Patrick Hand',K,'middle')}${T(1100,238,26,'pour la famille…','Patrick Hand',K,'middle')}`}
function desk(p){let s=`<rect x="0" y="670" width="1600" height="176" fill="${p.desk}"/>`;
 for(let i=0;i<5;i++) s+=`<path d="M0 ${700+i*34} H1600" stroke="${p.deskLine}" stroke-width="2.5"/>`;
 for(let i=0;i<8;i++) s+=`<path d="M${80+i*200} ${712+(i%4)*34} q30 -8 60 0" stroke="${p.deskLine}" stroke-width="2" fill="none"/>`;
 if(p.night) s+=`<circle cx="1500" cy="700" r="260" fill="url(#glow)"/>`;
 // passeport
 s+=`<g transform="rotate(-3 340 760)"><rect x="112" y="684" width="456" height="150" rx="8" fill="#6d1d2a" ${O(4)}/>
 <rect x="122" y="692" width="216" height="134" fill="#f7f1e1" ${O(3)}/><rect x="342" y="692" width="216" height="134" fill="#f7f1e1" ${O(3)}/>
 ${T(230,712,15,'PASSEPORT','Bangers','#6d1d2a','middle')}
 <rect x="134" y="720" width="70" height="86" fill="#d6e6f2" ${O(2.5)}/><circle cx="169" cy="758" r="18" fill="#eab48f" ${O(2)}/><path d="M150 746 Q169 726 188 746Z" fill="#1d3f6e" ${O(2)}/><path d="M158 766 q11 -6 22 0" stroke="#9b9b9b" stroke-width="5"/><path d="M140 806 Q169 776 198 806Z" fill="#1d4f9a" ${O(2)}/>
 ${T(212,734,13,'Nom : ROUX','Courier Prime')}${T(212,754,13,'Prénom : André','Courier Prime')}${T(212,774,13,'Né : 14.03.1961','Courier Prime')}${T(212,800,13,'Valide : 02.2026','Courier Prime','#c0392b')}
 ${T(134,820,11,'P&lt;FRAROUX&lt;&lt;ANDRE&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;','Courier Prime','#555')}
 <circle cx="404" cy="740" r="30" fill="none" stroke="#2e9e5b" stroke-width="3"/>${T(404,745,14,'BASTIA','Bangers','#2e9e5b','middle')}
 <rect x="456" y="712" width="84" height="40" fill="none" stroke="#1d5fae" stroke-width="3" transform="rotate(-8 498 732)"/>${T(498,738,15,'TUNIS','Bangers','#1d5fae','middle','transform="rotate(-8 498 732)"')}
 <circle cx="470" cy="790" r="26" fill="none" stroke="#c0392b" stroke-width="3"/>${T(470,795,13,'GÊNES','Bangers','#c0392b','middle')}</g>`;
 // loupe
 s+=`<g><path d="M362 838 L410 870" stroke="${K}" stroke-width="18" stroke-linecap="round"/><path d="M362 838 L410 870" stroke="#5a3418" stroke-width="10" stroke-linecap="round"/><circle cx="330" cy="812" r="40" fill="#eef8ff" ${O(7)}/><circle cx="330" cy="812" r="40" fill="none" stroke="#c9a227" stroke-width="4"/>
 ${T(330,810,19,'02.2026','Courier Prime','#c0392b','middle','font-weight="700"')}${T(330,832,14,'PÉRIMÉ !','Bangers','#c0392b','middle')}<path d="M302 790 q12 -12 28 -10" stroke="#fff" stroke-width="4" fill="none"/></g>`;
 // billet
 s+=`<g transform="rotate(5 700 742)"><rect x="600" y="694" width="210" height="104" rx="6" fill="#fff" ${O(3.5)}/><rect x="600" y="694" width="210" height="30" rx="6" fill="#1d5fae" ${O(3)}/>${T(705,716,20,'FERRY','Bangers','#fff','middle')}
 ${T(612,748,20,'Bastia → Marseille','Patrick Hand')}${T(612,772,17,'Pont 6 · Siège 42','Patrick Hand','#555')}${Array.from({length:22},(_,i)=>`<rect x="${612+i*8}" y="780" width="${i%3?3:5}" height="12" fill="${K}"/>`).join('')}</g>`;
 // tampons
 const st=(x,c,l)=>`<g><ellipse cx="${x}" cy="826" rx="56" ry="13" fill="#000" opacity=".2"/><ellipse cx="${x}" cy="818" rx="54" ry="14" fill="${c}" ${O(3.5)}/><rect x="${x-17}" y="752" width="34" height="62" rx="5" fill="#5a3a26" ${O(3.5)}/><circle cx="${x}" cy="744" r="22" fill="#6b4630" ${O(3.5)}/><circle cx="${x-7}" cy="737" r="5" fill="#fff" opacity=".4"/>${T(x,838,15,l,'Bangers','#fff','middle')}</g>`;
 s+=st(890,'#2e9e5b','ACCEPTÉ')+st(1010,'#d7262e','REFUSÉ');
 // valise
 s+=`<g><path d="M1110 690 L1140 600 H1470 L1500 690Z" fill="#7a4a26" ${O(4)}/><path d="M1130 690 L1152 614 H1458 L1480 690Z" fill="#b47a46" ${O(3)}/>
 <circle cx="1200" cy="640" r="20" fill="#ffe066" ${O(2.5)}/>${T(1200,645,11,'BASTIA','Bangers',K,'middle')}<rect x="1390" y="626" width="60" height="30" rx="4" fill="#9fd8f5" ${O(2.5)}/>${T(1420,646,13,'AJACCIO','Bangers',K,'middle')}
 <rect x="1100" y="690" width="410" height="146" rx="12" fill="#8b5530" ${O(4)}/><rect x="1100" y="690" width="410" height="20" fill="#6b3f22" ${O(3)}/>
 <path d="M1120 694 Q1180 650 1250 690 Z" fill="#fff" ${O(3)}/>${Array.from({length:4},(_,i)=>`<path d="M${1130+i*28} ${688-((i==1||i==2)?16:6)} h24" stroke="#1d4f9a" stroke-width="5"/>`).join('')}
 <g transform="rotate(-10 1300 670)"><rect x="1250" y="644" width="110" height="40" fill="#fff" ${O(3)}/><rect x="1250" y="656" width="110" height="12" fill="#d7262e"/>${T(1305,666,13,'TABAC','Bangers','#fff','middle')}</g>
 <g transform="rotate(8 1360 676)"><rect x="1310" y="652" width="110" height="36" fill="#fff" ${O(3)}/><rect x="1310" y="662" width="110" height="12" fill="#d7262e"/>${T(1365,672,13,'TABAC','Bangers','#fff','middle')}</g>
 <g>${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return `<line x1="${1440+Math.cos(a)*16}" y1="${676+Math.sin(a)*16}" x2="${1440+Math.cos(a)*34}" y2="${676+Math.sin(a)*34}" stroke="#4a1f5c" stroke-width="3"/>`}).join('')}<circle cx="1440" cy="676" r="18" fill="#6b2a82" ${O(3)}/></g>
 <path d="M1420 700 Q1440 680 1470 696 L1470 710 H1420Z" fill="#d0d0d0" ${O(2.5)}/>
 <rect x="1180" y="736" width="20" height="100" fill="#5a3418" ${O(2.5)}/><rect x="1410" y="736" width="20" height="100" fill="#5a3418" ${O(2.5)}/><rect x="1176" y="756" width="28" height="22" rx="3" fill="#f2c230" ${O(2.5)}/><rect x="1406" y="756" width="28" height="22" rx="3" fill="#f2c230" ${O(2.5)}/>
 <path d="M1460 628 l18 -16 M1476 650 l22 -4" stroke="${K}" stroke-width="3" stroke-linecap="round"/>${T(1500,618,22,'?!','Bangers','#d7262e','middle')}</g>`;
 return s}
function hud(p){const g=(x,l,v,c)=>`${T(x,26,17,l,'Bangers','#fff')}<rect x="${x}" y="34" width="130" height="14" rx="7" fill="#0e2442" ${O(2.5)}/><rect x="${x+2}" y="36" width="${126*v}" height="10" rx="5" fill="${c}"/>`;
 return `<rect x="0" y="0" width="1600" height="64" fill="#1d3f6e"/><path d="M0 64 H1600" stroke="${K}" stroke-width="4"/>
 ${T(24,44,34,'JOUR 3','Bangers','#ffe066')}${T(140,44,24,'· '+p.weather,'Bangers','#fff')}${T(420,44,30,p.time,'Bangers','#fff')}
 <rect x="560" y="12" width="150" height="40" rx="20" fill="#ffe066" ${O(3)}/>${T(635,42,28,'1 240 €','Bangers',K,'middle')}
 ${g(760,'Moral',.68,'#ffd23f')}${g(910,'Fatigue',.45,'#ff8a1e')}${g(1060,'Soupçon',.22,'#e0383e')}
 ${T(1240,44,22,'Cellules','Bangers','#fff')}${[0,1,2].map(i=>`<rect x="${1330+i*30}" y="22" width="24" height="28" rx="3" fill="${i<2?'#e0383e':'#0e2442'}" ${O(2.5)}/><path d="M${1336+i*30} 24 v24 M${1342+i*30} 24 v24 M${1348+i*30} 24 v24" stroke="${K}" stroke-width="2"/>`).join('')}
 ${T(1440,44,22,'Voyageurs 7/14','Bangers','#fff')}`}
function bar(p){const b=(x,w,l,c,tc='#fff')=>`<rect x="${x}" y="854" width="${w}" height="38" rx="10" fill="${c}" ${O(3)}/>${T(x+w/2,882,22,l,'Bangers',tc,'middle')}`;
 return `<rect x="0" y="846" width="1600" height="54" fill="#13294a"/><path d="M0 846 H1600" stroke="${K}" stroke-width="4"/>
 ${b(20,170,'Interroger','#ffe066',K)}${b(204,200,'Fouiller la valise','#ffe066',K)}${b(418,150,'Scanner','#ffe066',K)}${b(582,210,'Appeler Castagne','#9fd8f5',K)}
 ${b(1000,180,'Accepter','#2e9e5b')}${b(1194,180,'Taxer','#ff8a1e')}${b(1388,192,'Arrêter','#b3202a')}`}
function scene(p){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky1}"/><stop offset="1" stop-color="${p.sky2}"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sea1}"/><stop offset="1" stop-color="${p.sea2}"/></linearGradient>
<pattern id="ht" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.8" fill="#fff" opacity=".45"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="${p.wall}"/>
${sky(p)}${hillsCity(p)}${sea(p)}${crane(p)}${ferry(p)}${gulls()}${quay(p)}${frame(p)}${poster(p)}${caption(p)}${dede(p)}${bubble(p)}${counterItems(p)}${desk(p)}${hud(p)}${bar(p)}
${p.night?`<rect width="1600" height="900" fill="#0a1430" opacity=".12"/>`:''}
<rect x="2" y="2" width="1596" height="896" fill="none" stroke="${K}" stroke-width="5"/></svg>`}

// ===== voyageurs générés =====
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function face(r,ox,info){const pick=a=>a[Math.floor(r()*a.length)];
 const skins=[['#f6d2b5','#e3b391'],['#eab48f','#cf9067'],['#d39a72','#b47a52'],['#b97a52','#985f3b'],['#8d5a3b','#6f442a'],['#6b432c','#52321f']];
 const [sk,sd]=pick(skins);const old=info.age>60;const hc=old?pick(['#9c9c9c','#d9d9d9','#bdbdbd']):pick(['#1b1b1b','#3b2516','#7a4a22','#c98b3a','#e5c77f']);
 const rx=48+r()*12,ry=58+r()*12,cx=ox+100,cy=150;const hair=info.f?pick(['long','bun','curly','short','long']):pick(['bald','short','curly','short','bald']);const hat=pick(['none','none','cap','beret','bob','none']);
 const glasses=pick(['none','none','round','sun']);const fh=info.f?'none':pick(['none','moust','beard','none']);const mood=pick(['smile','flat','nervous','grin']);
 const shirt=pick(['#d7262e','#1d5fae','#2e9e5b','#f39a1e','#ffffff','#6b2a82','#1b1b1b']);const stripes=r()<.3;
 let s=`<g>`;
 if(hair=='long') s+=`<path d="M${cx-rx-8} ${cy-10} Q${cx-rx-14} ${cy+ry+30} ${cx-rx+10} ${cy+ry+34} H${cx+rx-10} Q${cx+rx+14} ${cy+ry+30} ${cx+rx+8} ${cy-10}Z" fill="${hc}" ${O(3)}/>`;
 s+=`<path d="M${ox+22} 300 Q${ox+28} ${cy+ry+20} ${cx} ${cy+ry+14} Q${ox+172} ${cy+ry+20} ${ox+178} 300Z" fill="${shirt}" ${O(3)}/>`;
 if(stripes) for(let i=0;i<4;i++) s+=`<path d="M${ox+30} ${cy+ry+30+i*14} H${ox+170}" stroke="${shirt=='#ffffff'?'#1d4f9a':'#fff'}" stroke-width="6" opacity=".9"/>`;
 s+=`<rect x="${cx-14}" y="${cy+ry-14}" width="28" height="26" fill="${sk}" ${O(3)}/>`;
 s+=`<ellipse cx="${cx-rx+2}" cy="${cy+6}" rx="9" ry="14" fill="${sk}" ${O(3)}/><ellipse cx="${cx+rx-2}" cy="${cy+6}" rx="9" ry="14" fill="${sk}" ${O(3)}/>`;
 if(info.f&&r()<.7) s+=`<circle cx="${cx-rx+2}" cy="${cy+24}" r="5" fill="#f2c230" ${O(2)}/><circle cx="${cx+rx-2}" cy="${cy+24}" r="5" fill="#f2c230" ${O(2)}/>`;
 s+=`<clipPath id="c${ox}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${sd}"/><ellipse clip-path="url(#c${ox})" cx="${cx-rx*.2}" cy="${cy-4}" rx="${rx}" ry="${ry}" fill="${sk}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${O(3.5)}/>`;
 if(hair=='short'||hair=='long') s+=`<path d="M${cx-rx-2} ${cy-6} Q${cx-rx} ${cy-ry-14} ${cx} ${cy-ry-10} Q${cx+rx} ${cy-ry-14} ${cx+rx+2} ${cy-6} Q${cx+rx*.4} ${cy-ry*.55} ${cx-rx*.2} ${cy-ry*.6} Q${cx-rx*.7} ${cy-ry*.5} ${cx-rx-2} ${cy-6}Z" fill="${hc}" ${O(3)}/>`;
 if(hair=='curly') for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;s+=`<circle cx="${cx+Math.cos(a)*rx*.9}" cy="${cy-12+Math.sin(a)*ry*.85}" r="15" fill="${hc}" ${O(2.5)}/>`}
 if(hair=='bun') s+=`<circle cx="${cx}" cy="${cy-ry-14}" r="18" fill="${hc}" ${O(3)}/><path d="M${cx-rx} ${cy-8} Q${cx} ${cy-ry-24} ${cx+rx} ${cy-8} Q${cx} ${cy-ry*.5} ${cx-rx} ${cy-8}Z" fill="${hc}" ${O(3)}/>`;
 if(hair=='bald'&&hat=='none') s+=`<path d="M${cx-rx+2} ${cy+4} q-4 -20 6 -26 M${cx+rx-2} ${cy+4} q4 -20 -6 -26" stroke="${hc}" stroke-width="8" fill="none"/><path d="M${cx-14} ${cy-ry+14} q10 -6 22 -2" stroke="#fff" stroke-width="4" opacity=".6" fill="none"/>`;
 if(hat=='cap') s+=`<path d="M${cx-rx-2} ${cy-14} Q${cx} ${cy-ry-30} ${cx+rx+2} ${cy-14}Z" fill="#9fd8f5" ${O(3)}/><path d="M${cx-rx-2} ${cy-14} Q${cx-rx-30} ${cy-6} ${cx-rx-34} ${cy-14} Q${cx-rx-10} ${cy-26} ${cx-rx+8} ${cy-22}" fill="#9fd8f5" ${O(3)}/><path d="M${cx-10} ${cy-ry+2} h20" stroke="#fff" stroke-width="4"/>`;
 if(hat=='beret') s+=`<ellipse cx="${cx+6}" cy="${cy-ry+6}" rx="${rx+12}" ry="18" fill="#1b1b1b" ${O(3)}/><path d="M${cx+6} ${cy-ry-12} v-8" stroke="${K}" stroke-width="4"/>`;
 if(hat=='bob') s+=`<path d="M${cx-rx-18} ${cy-12} Q${cx} ${cy-22} ${cx+rx+18} ${cy-12} L${cx+rx-6} ${cy-30} Q${cx} ${cy-ry-34} ${cx-rx+6} ${cy-30}Z" fill="#f2e2b4" ${O(3)}/>`;
 const ey=cy-4,dx=rx*.42,pd=(r()-.5)*8;
 const brow=mood=='nervous'?-10:(mood=='flat'?6:-2);
 s+=`<path d="M${cx-dx-14} ${ey-18} l26 ${brow>0?4:-4} M${cx+dx+14} ${ey-18} l-26 ${brow>0?4:-4}" stroke="${old?'#8a8a8a':hc=='#e5c77f'?'#a8803a':'#2a1a10'}" stroke-width="5" stroke-linecap="round"/>`;
 if(glasses=='sun') s+=`<rect x="${cx-dx-18}" y="${ey-10}" width="34" height="22" rx="8" fill="#1b1b1b" ${O(3)}/><rect x="${cx+dx-16}" y="${ey-10}" width="34" height="22" rx="8" fill="#1b1b1b" ${O(3)}/><path d="M${cx-dx+16} ${ey} h${2*dx-32}" stroke="${K}" stroke-width="3"/><path d="M${cx-dx-10} ${ey-4} l8 -2" stroke="#fff" stroke-width="3"/>`;
 else{s+=`<ellipse cx="${cx-dx}" cy="${ey}" rx="10" ry="8" fill="#fff" ${O(2.5)}/><ellipse cx="${cx+dx}" cy="${ey}" rx="10" ry="8" fill="#fff" ${O(2.5)}/><circle cx="${cx-dx+pd}" cy="${ey+1}" r="4.5" fill="${K}"/><circle cx="${cx+dx+pd}" cy="${ey+1}" r="4.5" fill="${K}"/>`;
  if(glasses=='round') s+=`<circle cx="${cx-dx}" cy="${ey}" r="16" fill="none" ${O(3)}/><circle cx="${cx+dx}" cy="${ey}" r="16" fill="none" ${O(3)}/><path d="M${cx-dx+16} ${ey} h${2*dx-32}" stroke="${K}" stroke-width="3"/>`;
  if(info.f) s+=`<path d="M${cx-dx-10} ${ey-8} l-6 -4 M${cx+dx+10} ${ey-8} l6 -4" stroke="${K}" stroke-width="3"/>`}
 const ns=pick(['M0 0 q-10 22 4 24 q10 0 8 -8','M0 0 q-6 18 -2 20 q8 2 12 -2','M0 0 q-14 26 6 26 q14 -2 6 -14']);
 s+=`<path transform="translate(${cx+2} ${ey+6})" d="${ns}" fill="${sd}" ${O(3)}/>`;
 const my=cy+ry*.55;
 if(fh=='beard') s+=`<path d="M${cx-rx+6} ${cy+10} Q${cx-rx+4} ${cy+ry+16} ${cx} ${cy+ry+18} Q${cx+rx-4} ${cy+ry+16} ${cx+rx-6} ${cy+10} Q${cx+rx*.5} ${my+18} ${cx} ${my+12} Q${cx-rx*.5} ${my+18} ${cx-rx+6} ${cy+10}Z" fill="${hc}" ${O(3)}/>`;
 if(mood=='smile') s+=`<path d="M${cx-18} ${my} q18 16 36 0" fill="none" ${O(3.5)}/>`;
 if(mood=='grin') s+=`<path d="M${cx-22} ${my-2} q22 24 44 0 z" fill="#fff" ${O(3)}/>`;
 if(mood=='flat') s+=`<path d="M${cx-14} ${my+4} h28" ${O(3.5)}/>`;
 if(mood=='nervous') s+=`<path d="M${cx-18} ${my+4} q6 -6 12 0 q6 6 12 0 q6 -6 12 0" fill="none" ${O(3)}/><path d="M${cx+rx-2} ${cy-ry*.5} q8 12 0 18 q-8 -6 0 -18Z" fill="#7cc7ff" ${O(2)}/>`;
 if(fh=='moust') s+=`<path d="M${cx-24} ${my-6} Q${cx} ${my-20} ${cx+24} ${my-6} Q${cx} ${my-10} ${cx-24} ${my-6}Z" fill="${old?'#9b9b9b':hc}" ${O(3)}/>`;
 if(info.f) s+=`<path d="M${cx-14} ${my+2} q14 8 28 0" stroke="#c0392b" stroke-width="5" fill="none"/>`;
 s+=`<circle cx="${cx-rx*.55}" cy="${my-8}" r="7" fill="#e5866a" opacity=".35"/><circle cx="${cx+rx*.55}" cy="${my-8}" r="7" fill="#e5866a" opacity=".35"/>`;
 s+=`<rect x="${ox+10}" y="306" width="180" height="78" rx="8" fill="#fffbe9" ${O(3)}/>${T(cx,334,24,info.n+', '+info.age+' ans','Bangers',K,'middle')}${T(cx,358,18,'De : '+info.o,'Patrick Hand',K,'middle')}${T(cx,378,17,info.t,'Patrick Hand',info.tc,'middle')}</g>`;
 return s}
function faces(seed){const r=rng(seed);const P=[['Mireille',72,'Bastia',1],['Karim',34,'Alger',0],['Giulia',27,'Gênes',1],['Paulo',58,'Ajaccio',0],['Samia',45,'Tunis',1],['Gérard',81,'Croisière',0],['Kévin',22,'Porto-Vecchio',0],['Chiara',64,'Gênes',1]];
 const tags=[['Calme','#2e9e5b'],['Nerveux','#d7262e'],['Bavard','#1d5fae'],['Louche','#b3202a'],['Pressé','#f39a1e']];
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 470" width="1600" height="470"><rect width="1600" height="470" fill="#f3e2bf"/>
 <rect x="0" y="0" width="1600" height="64" fill="#1d3f6e"/><path d="M0 64 H1600" stroke="${K}" stroke-width="4"/>${T(24,44,32,'VOYAGEURS GÉNÉRÉS AU HASARD','Bangers','#ffe066')}${T(1576,44,22,'Graine de partie : PASTIS-4821','Bangers','#fff','end')}`;
 P.forEach((p,i)=>{const t=tags[Math.floor(r()*tags.length)];s+=`<g transform="translate(0 70)">${face(r,i*200,{n:p[0],age:p[1],o:p[2],f:p[3],t:t[0],tc:t[1]})}</g>`});
 return s+`<rect x="2" y="2" width="1596" height="466" fill="none" stroke="${K}" stroke-width="5"/></svg>`}
