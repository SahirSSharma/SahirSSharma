import { writeFileSync } from 'node:fs';

function landscape(phase) {
  const day = phase !== 'night';
  // One coordinate system for both paintings. Keep the details stable across views.
  let seed = 829;
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const n = x => Math.round(x * 10) / 10;
  const repeat = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
  const ink = (night, morning) => day ? morning : night;
  const path = (d, fill, extra = '') => `<path fill="${fill}" d="${d}" ${extra}/>`;
  const at = (id, x, y, k = 1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${k})"/>`;
  const spot = (x,y,r,fill,o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" opacity="${n(o)}"/>`;
  function gradient(id, colors, radial = false) {
    const type = radial ? 'radialGradient' : 'linearGradient';
    const axis = radial ? '' : ' x2="0" y2="1"';
    return `<${type} id="${id}"${axis}>${colors.map(([p,c,o=1]) => `<stop offset="${p}%" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</${type}>`;
  }
  const sun = ink('#fff5da','#fff6d3');
  const dark = ink('#08162c','#173758');
  const paper = ink('#d1eaff','#fff7e6');
  const sky = phase === 'dawn' ? [[0,'#5269a4'],[28,'#d3abbb'],[53,'#ffd6a1'],[69,'#ffda98'],[100,'#e9b8bc']] :
    phase === 'dusk' ? [[0,'#262952'],[23,'#765992'],[48,'#f28078'],[66,'#ffba76'],[100,'#db8590']] :
    day ? [[0,'#418bc6'],[32,'#92cbe7'],[65,'#e6f3fc'],[100,'#addbfb']] :
    [[0,'#06122e'],[25,'#12366e'],[47,'#346ab0'],[63,'#81a8dc'],[78,'#dda6ae'],[100,'#6095ba']];
  const ramp = phase === 'dusk' ? ['#c690ab','#966790','#774f83','#553c70','#3b305f','#282248','#1e1d3e','#12132b'] :
    phase === 'dawn' ? ['#ac9fbe','#9797be','#6d76a6','#495a8e','#3a487e','#283b67','#1e3255','#182747'] :
    day ? ['#93b4d2','#7f9fc2','#587ea0','#476a92','#315578','#284868','#203f59','#142f4b'] :
    ['#5d89c8','#3863a1','#264e89','#1a4078','#133162','#102851','#0b2041','#061328'];
  const definitions = [
    gradient('sky',sky),
    gradient('dawn',[[0,ink('#f4b7ad','#fff4c5'),.9],[42,ink('#e6a6b8','#ffdeb6'),.4],[100,'#ffcda8',0]],true),
    gradient('aura',[[0,'#fff6c0',.56],[24,ink('#85ceff','#fff4cf'),.35],[100,ink('#69b2fc','#fff6e6'),0]],true),
    gradient('lamp',[[0,'#fff5c6'],[18,'#ffbc62',.83],[100,'#ed803c',0]],true),
    gradient('mist',[[0,paper,0],[88,paper,.3],[100,paper,.56]]),
    gradient('water',[[0,phase === 'day' ? '#bce2f4' : ink('#6293c7','#ffc29e')],[36,phase === 'day' ? '#6aabc9' : ramp[2]],[100,ramp[6]]]),
    gradient('cloudbank',[[0,ink('#1b3656','#516d8c')],[65,ink('#314d71','#91a7b9')],[100,ink('#6e88a9','#b0bcce'),.1]]),
    gradient('fogbank',[[0,paper,.68],[100,paper,0]],true),
    `<linearGradient id="trail"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
  ].join('\n');
  const style = `
    .season,.meteor,.clouds,.haze,.cloudbank,.rainfall,.tint,.stormlight{display:none}
    .snowy .snow,.clear.spring .petal,.clear.summer.night .firefly,.clear.autumn .leaf{display:inline}
    .night .meteor{display:inline;opacity:0}
    .light.night .tint{display:inline;fill:#8ebeff;opacity:.082}
    .dark:not(.night) .tint{display:inline;fill:#0c2147;opacity:.12}
    .cloudy .clouds{display:inline;opacity:.58}
    :is(.overcast,.fog,.storm,.rain,.drizzle,.snowy) :is(.cloudbank,.clouds,.haze){display:inline}
    :is(.overcast,.fog,.storm,.rain,.drizzle,.snowy) :is(.stars,#orb){display:none}
    :is(.overcast,.fog,.storm,.rain,.drizzle,.snowy) .world{filter:saturate(.58)}
    .haze{opacity:.35}
    .fog .haze{opacity:1}
    .cloudy .stars{opacity:.35}
    :is(.storm,.rain,.drizzle) .rainfall,.storm .stormlight{display:inline}
    .drizzle .near{display:none}
    .drizzle .rainfall{opacity:.68}
    .windy .rainfall{transform:skewX(-8deg)}
    .summer .caps{opacity:.18}
    .autumn .caps{opacity:.4}
    @keyframes wind{to{transform:translateX(-208px)}}
    @keyframes rain{to{transform:translate(-18px,120px)}}
    @keyframes distant{0%,56%,63%,100%{opacity:0}59%{opacity:.55}}
    @media (prefers-reduced-motion:no-preference) {
      .clouds{animation:wind 66s linear infinite alternate}
      .windy .clouds{animation-duration:24s}
      .far{animation:rain .84s linear infinite}
      .near{animation:rain .5s linear infinite}
      .stormlight{animation:distant 11s linear infinite}
      .flash{animation:glint 5s ease-in-out infinite alternate}
      .shimmer{animation:glint 3s -1s ease-in-out infinite alternate}
      .meteor{animation:fall 14s 1s linear infinite}
      .drift{animation:breeze 13s infinite linear}
      .slow{animation:breeze 21s -9s infinite linear}
      .firefly .drift{animation:float 7s ease-in-out infinite alternate}
      .firefly .slow{animation:float 5s -3s ease-in-out infinite alternate}
    }
    @keyframes glint{from{opacity:.42}to{opacity:1}}
    @keyframes fall{0%{opacity:0;transform:translate(128px,-46px)}2%{opacity:1}8%,100%{opacity:0;transform:translate(-280px,101px)}}
    @keyframes breeze{0%{opacity:0;transform:translate(20px,-72px)}15%,85%{opacity:.88}100%{opacity:0;transform:translate(-32px,74px)}}
    @keyframes float{0%{opacity:.3;transform:translate(8px,4px)}100%{opacity:1;transform:translate(-12px,-15px)}}
  `;
  const star = `<path id="star" d="M-6 0Q-.6-.5 0-8Q.6-.5 6 0Q.6.5 0 8Q-.6.5-6 0" fill="white"/>`;
  const stars = repeat(190, i => {
    const x = n(random()*1600), y = n(random()*224);
    if (Math.hypot(x-1116,y-91)<54) return '';
    return i%19 ? spot(x,y,random()*1.28+.45,'white',.26+random()*.65) : at('star',x,y,n(.45+.45*random()));
  });
  const disk = day ? spot(1116,91,32,sun,1) :
    `<path fill="${sun}" d="M1119 59a32 32 0 1 0 24 49 31 31 0 0 1-24-49"/>`;
  const starlight = day ? '' : `
    <g class="stars" opacity="0.98"><g class="flash">${stars}</g>
    <g class="meteor"><path fill="url(#trail)" d="M540 92l175 -65 -171 67z"/>${spot(540,93,2.3,'white',1)}</g></g>`;
  const atmosphere = `
    <path fill="url(#sky)" d="M0 0h1600v400H0z"/>
    <ellipse cx="855" cy="275" rx="645" ry="136" fill="url(#dawn)"/>${starlight}
    <g id="orb">${spot(1116,91,188,'url(#aura)',1)}${spot(1116,91,76,'url(#aura)',.8)}${disk}</g>
    <g fill="${paper}" opacity="${day ? .43 : .15}">${repeat(22, i=>{
      const x = Math.round(random()*1600), y=Math.round(110+random()*111), w=Math.round(40+random()*211);
      return `<path d="M${x} ${y}q${w*.25} -3 ${w*.45} -3t${w*.55} -2q-28 4 -${w} 5"/>`;
    })}</g>`;
  function ridge(points, noise, pines = 0) {
    let d=`M${points[0].join(' ')}`;
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [end,top]=points[i];
      const steps=Math.ceil((end-x)/(pines? 4 : 7));
      for(let j=1;j<=steps;j++){
        const u=j/steps;
        const px=x+u*(end-x), py=y+u*(top-y)+(random()-.5)*noise;
        if(pines) d+=`L${Math.round(px-2)} ${Math.round(py-random()*pines)}`;
        d+=`L${Math.round(px)} ${Math.round(py)}`;
      }
    }
    return d+'V400H0Z';
  }
  const far = ridge([[0,119],[135,164],[281,141],[360,183],[517,138],[560,174],[614,192],[719,164],[774,200],[852,178],[881,198],[992,172],[1071,189],[1155,170],[1223,199],[1355,152],[1482,164],[1600,98]],13);
  const peaks = ridge([[0,172],[180,217],[305,169],[350,177],[411,129],[443,148],[481,114],[505,138],[530,149],[568,187],[600,178],[656,216],[712,192],[784,223],[820,216],[910,243],[975,201],[1010,196],[1060,153],[1091,183],[1144,210],[1390,166],[1600,226]],7);
  const mountains = `
    ${path(far,ramp[0])}
    ${path(peaks,ramp[1])}
    <g fill="${ramp[2]}" opacity=".7">
      <path d="M481 114l-38 34 -32 -19 -97 90 105 9 32 -41 28 -39 -18 4zM528 151l-40 54 6 -27 -49 66 133 -30 -37 -23zM1060 153l-51 44 -42 18 -39 37 92 -19 26 -40 -12 3z"/>
      <path d="M711 192l-42 22 -68 -36 4 21 -51 37 155 7 -18 -24zM1145 210l-53 -28 -32 -29 13 34 -9 -3 4 16 -26 30z"/>
    </g>
    <g class="caps" fill="${ink('#b6d6ff','#fff9ea')}" opacity="${day?.87:.73}">
      <path d="M481 112l-40 36 17 -6 -12 16 29 -24 -7 12 14 -9 9 9 7 -1 30 22 -10 -18 28 16 -14 -16 -26 -12z"/>
      <path d="M411 127l-37 32 22 -12 -7 11 20 -15 25 14 -11 -14 21 7zM1060 151l-42 40 29 -17 -8 14 19 -17 22 18 -9 -16 23 12z"/>
    </g>
    ${path(ridge([[0,129],[85,155],[178,143],[240,184],[325,195],[384,210],[450,201],[520,234],[628,258],[716,228],[767,249],[932,226],[978,229],[1128,189],[1170,190],[1290,141],[1370,176],[1600,98]],6,4),ramp[2])}
    <path fill="url(#mist)" d="M0 186h1600v89H0z"/>
    ${path(ridge([[0,94],[192,184],[275,177],[423,220],[545,251],[691,275],[894,255],[983,250],[1060,222],[1131,215],[1350,143],[1530,129],[1600,90]],5,7),ramp[3])}
    ${path(ridge([[0,133],[125,149],[287,212],[374,208],[481,256],[580,270],[758,286],[920,277],[1073,241],[1193,237],[1245,221],[1348,205],[1510,151],[1600,154]],5,9),ramp[4])}
    <path fill="url(#mist)" d="M0 225h1600v60H0z"/>`;
  const inlet = `
    <path fill="url(#water)" d="M0 282h1600v118H0z"/>
    <g stroke="${paper}" opacity=".32" stroke-linecap="round" class="shimmer">${repeat(82,()=>{
      const y = Math.round(283+random()*101);
      return `<path d="M${Math.round(525+random()*595)} ${y}h${Math.round(4+random()*34)}"/>`
    })}</g>
    ${path(ridge([[0,114],[95,164],[243,202],[331,236],[413,241],[560,274],[649,278],[727,286],[804,287]],4,9).replace('V400','L670 288L0 358'),ramp[5])}
    ${path('M1600 194L1260 231L1100 263L989 274L945 281L834 285L1025 292L1200 337L1600 400Z',ramp[5])}
    <!-- weekly-lights -->`;
  const pine = `<path id="pine" d="M0 -100l-4 17 2 -2 -6 13 5 -2 -8 11 6 -1 -10 15 10 -4 -13 16 7 -2 -10 13 11 -3 -15 16 10 -1 -11 10 23 -5 0 11h6V-9l21 6 -7 -10 7 2 -15 -18 11 5 -10 -15 9 4 -14 -19 10 5 -11 -16 7 4 -6 -12 4 1 -7 -15 2 3z"/>`;
  function forest(x1,x2,y,height,number) {
    return repeat(number,i=>{
      const t=(i+random())/number, x=x1+t*(x2-x1);
      return `<use href="#pine" transform="translate(${Math.round(x)} ${Math.round(y(t))}) scale(${n((.4+random()*.75)*height(t)/100)})"/>`;
    });
  }
  const forested = `
    <g fill="${ramp[6]}">
      <path d="M0 212L187 219L304 260L402 269L546 326L692 343L629 347L685 353L570 375L813 400H0ZM1600 168L1411 194L1255 249L1168 285L1092 301L977 323L912 343L850 347L968 353L952 357L1120 405H1600Z"/>
      ${forest(0,568,t=>214+t*130-Math.sin(t*6)*13,t=>117-93*t,77)}
      ${forest(1010,1600,t=>331-t*158,t=>21+96*t,73)}
    </g>`;
  const tower = `<g transform="translate(1218 248)">
    <g stroke="${dark}" stroke-width="5" fill="none"><path d="M-28 -10l-11 96m68 -96 12 97M-30 -4l69 68M30 -4l-68 68M-34 33h69M-21 -3l-9 62"/></g>
    <path fill="${dark}" d="M-39 -13v-42l34 -9 40 11v42ZM-56 -50l50 -24 55 22 -4 4 -50 -8 -45 9zM-53 -13h105v7h-105zM14 -70h5v11h-5z"/>
    <path stroke="${dark}" stroke-width="2" fill="none" d="M-23 -56v-45m-7 10h14M-51 -10v-16H51v16M-43 -26v15m11 0v-15m10 0v15m10 0v-15m12 0v15m12 0v-15m12 0v15m12 0v-15m10 0v15M-31 1l-61 69M-31 -8l-68 75"/>
    <path fill="${ink('#41669b','#517697')}" d="M-55 -51l49 -25 54 23 -52 -11Z"/>
    <path fill="${ink('#fdc677','#ffd08e')}" d="M-34 -44l27 -4v17h-27zm31 -4l33 4v13H-3Z"/>
    ${spot(-6,-39,52,'url(#lamp)',day?.2:.48)}
    <path stroke="${dark}" stroke-width="2" d="M-26 -46v19m9 -22v20M7 -47v17m12 -16v17"/>
    <path stroke="${ink('#ffd499','#e5b37d')}" opacity=".8" d="M-45 -52l40 -21 29 13"/>
    ${spot(-23,-101,1.8,'#ffad6d',1)}
  </g>`;
  const foreground = `
    <g fill="${ramp[7]}">
      <path d="M0 198L148 244L274 300L370 311L436 347L541 368L676 393L845 403L1025 367L1127 330L1220 302L1324 291L1446 236L1600 182V400H0Z"/>
      ${forest(0,540,t=>218+t*172,t=>177-151*t,46)}
      ${forest(1132,1600,t=>349-151*t,t=>28+109*t,36)}
      ${forest(1289,1600,t=>321-95*t,t=>114+93*t,22)}
      <use href="#pine" transform="translate(118 310) scale(2.42)"/>
      <use href="#pine" transform="translate(1490 300) scale(2.63)"/>
    </g>`;
  function weather(name,color,count,dot){
    return `<g class="season ${name}" fill="${color}">`+['drift','slow'].map(cls=>`<g class="${cls}">${repeat(count,()=>{
      const x=Math.round(random()*1600),y=Math.round(name==='firefly'? 270+random()*130:random()*434);
      return dot ? spot(x,y,random()*1.9+.6,color,.36+random()*.6) :
        `<path opacity=".75" transform="translate(${x} ${y}) rotate(${Math.round(random()*330)})" d="M0 0Q-2 -6 6 -10Q9 -3 0 0"/>`;
    })}</g>`).join('')+'</g>';
  }
  const particles=weather('snow','white',47,true)+weather('petal','#ffccd9',19,false)+weather('firefly','#fbeb83',24,true)+weather('leaf','#ffaf68',17,false);

  // Clouds move over the sun but behind the ridges. Repeat the same 120-unit
  // strip of rain so both depths scroll without a jump at the loop boundary.
  const clouds = `<path class="cloudbank" fill="url(#cloudbank)" d="M0 0h1600v280H0z"/>
    <ellipse class="stormlight" cx="1124" cy="107" rx="391" ry="164" fill="url(#fogbank)"/>
    <g class="clouds" fill="${ink('#8097b9','#f6faff')}">${repeat(15,i=>{
      const x = Math.round(random()*2020-290), y = Math.round(26+random()*134);
      return `<path transform="translate(${x} ${y}) scale(${n(.6+random()*1.25)})" opacity="${n(.23+random()*.32)}" d="M0 0q33 -5 43 -6q13 -15 41 -11q14 -9 31 -5q35 -43 89 -10q18 -2 31 11q9 -4 26 10l43 5q-89 9 -304 6Z"/>`;
    })}</g>`;
  const fog = `<g class="haze">${repeat(8,()=>`<ellipse cx="${Math.round(random()*1600)}" cy="${Math.round(160+random()*147)}" rx="620" ry="${Math.round(51+random()*48)}" fill="url(#fogbank)"/>`)}</g>`;
  function rain(layer, count, size) {
    const drops = repeat(count,()=>`M${Math.round(random()*1800)} ${Math.round(random()*120)}l${-.15*size} ${size}`);
    const ribbons = repeat(6,i=>`<use href="#${layer}" x="${(2-i)*18}" y="${(i-2)*120}"/>`);
    return `<g class="${layer}"><defs><path id="${layer}" d="${drops}"/></defs>${ribbons}</g>`;
  }
  const rainLayer = `<g class="rainfall" stroke="#e1f2ff" stroke-width="1.4" stroke-opacity=".52">
    ${rain('far',66,10)}${rain('near',46,20)}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="400" viewBox="0 0 1600 400" class="winter" role="img">
<title>A lookout above the lake</title>
<desc>Each light on the far shore represents a week of GitHub contributions. Brighter lights mean more activity.</desc>
<defs>${definitions}${star}${pine}</defs>
<style>${style}</style>
<g class="world">${atmosphere}${clouds}${mountains}${inlet}${fog}${forested}${tower}${foreground}</g>
<path class="tint" d="M0 0h1600v400H0z"/>
${particles}${rainLayer}
</svg>\n`;
}

for (const phase of ['night', 'dawn', 'day', 'dusk']) {
  writeFileSync(new URL(phase + '.svg', import.meta.url), landscape(phase));
}
