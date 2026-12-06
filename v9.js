(()=>{
const q=(s)=>document.querySelector(s), qa=(s)=>[...document.querySelectorAll(s)];
const original=new Map(qa('[data-i]').map(el=>[el,el.textContent]));
let lang='en';
const localizedEpisodes={ko:[['흥부와 놀부','마법의 박 안에 무엇이 있을지 상상해요.'],['미운 오리 새끼','오리에게 위로 카드를 만들어요.'],['콩쥐팥쥐','어른과 함께 새는 용기를 막을 재료를 비교해요.'],['아기돼지 삼형제','집에 있는 재료로 튼튼한 집을 만들어요.'],['해와 달이 된 오누이','어른과 함께 쌀 반죽 놀이 재료의 모양과 색을 만들어요.'],['잭과 콩나무','콩나무 키 재기 표를 만들어요.'],['토끼의 간','상상 속 바닷속 궁전을 그려요.'],['피노키오','이야기의 여행 지도를 그려요.']],ja:[['フンブとノルブ','魔法のひょうたんの中身を想像します。'],['みにくいアヒルの子','アヒルを励ますカードを作ります。'],['コンジとパッチ','大人と一緒に、水漏れを防ぐ素材を比較します。'],['三匹の子ぶた','身近な素材で丈夫な家を作ります。'],['太陽と月になった兄妹','大人と一緒に米の工作素材を形作り、色をつけます。'],['ジャックと豆の木','豆の木の身長表を作ります。'],['ウサギの肝','想像上の海底宮殿を描きます。'],['ピノキオ','物語の旅の地図を描きます。']]};
const demo=q('#load-demo'),endDemo=q('#end-demo'),demoFrame=q('#demo-frame'),demoThumb=demoFrame.firstElementChild.cloneNode(true); const endLabels={en:'End prototype session',ko:'프로토타입 체험 끝내기',ja:'プロトタイプ体験を終了'}; function updateDemo(){const running=!!demoFrame.querySelector('iframe');demo.textContent=demoLabels[lang][running?1:0];endDemo.textContent=endLabels[lang];endDemo.disabled=!running;} function localizeAlt(){qa('[data-alt-en]').forEach(el=>el.alt=el.dataset['alt'+lang[0].toUpperCase()+lang.slice(1)]||el.dataset.altEn);} const demoLabels={en:['Load interactive demo','Reload interactive demo'],ko:['인터랙티브 데모 실행','인터랙티브 데모 다시 실행'],ja:['インタラクティブデモを起動','デモを再起動']};
function setLang(next){lang=next;document.documentElement.lang=next;for(const [el,en] of original){if(!el.isConnected)continue;el.textContent=next==='en'?en:(TRANSLATIONS[el.dataset.i]?.[next]??en);}qa('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===next)));qa('#episodes details').forEach((d,i)=>{const pair=next==='en'?episodes[i]:localizedEpisodes[next][i]; d.querySelector('summary').textContent=`0${i+1} · ${pair[0]}`;d.querySelector('p').textContent=pair[1]});updateDemo();localizeAlt();q('#earth').setAttribute('aria-label',{en:'Interactive globe: rotate with arrow keys or drag',ko:'지구본: 방향키 또는 드래그로 회전',ja:'地球儀：矢印キーまたはドラッグで回転'}[next]);q('.m-compare-divider').setAttribute('aria-label',{en:'Compare early 2D and later 3D prototype',ko:'초기 2D와 개선 3D 비교',ja:'初期2D版と改善3D版を比較'}[next]); q('#lightbox button').setAttribute('aria-label', {en:'Close image',ko:'이미지 닫기',ja:'画像を閉じる'}[next]);try{localStorage.setItem('portfolio-language',next)}catch{};draw();}
qa('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));demo.addEventListener('click',()=>{const frame=document.createElement('iframe');const appUrl=new URL('./mochi/',document.baseURI);appUrl.searchParams.set('preview',Date.now().toString());frame.src=appUrl.href;frame.title='Interactive MOCHI prototype';demoFrame.replaceChildren(frame);updateDemo();});endDemo.addEventListener('click',()=>{demoFrame.replaceChildren(demoThumb.cloneNode(true));localizeAlt();updateDemo();demo.focus({preventScroll:true});});
// GPU-accelerated orthographic globe with a compact local land texture.
const canvas=q('#earth'),ctx=canvas.getContext('2d'),rad=Math.PI/180;
let lon=-85*rad,lat=25*rad,active='ca',drag=null,holdUntil=0;const places={ca:[-80.54,43.47],kr:[127.73,37.88]};const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=118,C=125,buf=document.createElement('canvas');buf.width=buf.height=250;const bx=buf.getContext('2d'),im=bx.createImageData(250,250),pixels=[];
function prepareFallback(){if(pixels.length)return;for(let y=0;y<250;y++)for(let x=0;x<250;x++){const a=(x-C)/R,b=(C-y)/R,r=a*a+b*b;if(r<=1)pixels.push([(y*250+x)*4,a,b,Math.sqrt(1-r)]);}}
const gpu=document.createElement('canvas');gpu.width=gpu.height=560;let gl=null,program,ulon,ulat;
try{gl=gpu.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(gl){
function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}`));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D map;uniform float lon;uniform float lat;void main(){vec2 p=(gl_FragCoord.xy-vec2(280.))/264.32;float r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}float z=sqrt(max(0.,1.-dot(p,p)));float c=cos(lat),s=sin(lat);float phi=asin(clamp(p.y*c+z*s,-1.,1.));float lam=lon+atan(p.x,z*c-p.y*s);vec2 uv=vec2(fract(lam/6.28318530718+.5),clamp(phi/3.14159265359+.5,0.,1.));float land=texture2D(map,uv).r;vec3 col=mix(vec3(.51,.71,.765),vec3(.835,.914,.675),smoothstep(.25,.75,land));float light=.76+.24*max(0.,dot(vec3(p,z),vec3(-.45,.45,.78)));gl_FragColor=vec4(col*light,1.-smoothstep(.994,1.,r));}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);const map=new Uint8Array(720*360);for(let y=0;y<360;y++)for(let x=0;x<720;x++)map[y*720+x]=WORLD_LAND[y][x]==='1'?255:0;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,720,360,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,map);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ulon=gl.getUniformLocation(program,'lon');ulat=gl.getUniformLocation(program,'lat');gl.viewport(0,0,560,560);}}catch(e){gl=null;}
gpu.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;});canvas.dataset.renderer=gl?'webgl':'canvas';const globeStack=document.createElement('div');globeStack.className='globe-stack';canvas.before(globeStack);globeStack.append(canvas);if(gl){gpu.className='globe-gpu';gpu.setAttribute('aria-hidden','true');globeStack.prepend(gpu);canvas.classList.add('globe-labels');}gpu.addEventListener('webglcontextlost',()=>{gpu.remove();canvas.classList.remove('globe-labels');canvas.dataset.renderer='canvas';draw();});
// Canvas fallback caches latitude-dependent projection, avoiding per-frame trigonometry.
let cachedLat=NaN,lookup=[];function fallback(){prepareFallback();if(cachedLat!==lat){cachedLat=lat;const co=Math.cos(lat),si=Math.sin(lat);lookup=pixels.map(([i,a,b,z])=>[i,(Math.atan2(a,z*co-b*si)/rad+180)*2,Math.max(0,Math.min(359,Math.floor((Math.asin(Math.max(-1,Math.min(1,b*co+z*si)))/rad+90)*2))),.78+.22*Math.max(0,-a*.45+b*.45+z*.78)]);}const data=im.data,offset=lon/rad*2;for(const [i,x,y,light] of lookup){const land=WORLD_LAND[y][((Math.floor(x+offset)%720)+720)%720]==='1';data[i]=(land?213:130)*light;data[i+1]=(land?233:181)*light;data[i+2]=(land?172:195)*light;data[i+3]=255;}bx.putImageData(im,0,0);return buf;}
function draw(){const co=Math.cos(lat),si=Math.sin(lat);let source;if(gl){gl.uniform1f(ulon,lon);gl.uniform1f(ulat,lat);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);source=gpu;}else{source=fallback();}ctx.clearRect(0,0,560,560);ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(!gl)ctx.drawImage(source,0,0,560,560);ctx.restore();const cx=280,rr=R*560/250;for(const [key,[lng,lt]] of Object.entries(places)){let t=lng*rad-lon,p=lt*rad;let X=Math.cos(p)*Math.sin(t),Y=Math.sin(p)*co-Math.cos(p)*Math.cos(t)*si,Z=Math.sin(p)*si+Math.cos(p)*Math.cos(t)*co;if(Z<=0)continue;const x=cx+rr*X,y=cx-rr*Y;ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fillStyle='#F5CFDB';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#252525';ctx.stroke();const label={en:{ca:'Waterloo',kr:'South Korea'},ko:{ca:'워털루',kr:'대한민국'},ja:{ca:'ウォータールー',kr:'韓国'}}[lang][key];ctx.font='bold 20px Arial, sans-serif';const w=ctx.measureText(label).width+20;const lx=Math.max(8,Math.min(552-w,x-w/2)),ly=Math.max(8,y-48);ctx.fillStyle='#F8F7F2';ctx.beginPath();ctx.roundRect(lx,ly,w,30,12);ctx.fill();ctx.fillStyle='#252525';ctx.textAlign='center';ctx.fillText(label,lx+w/2,ly+21);}}
function selectPlace(key){holdUntil=performance.now()+3500;active=key;lon=places[key][0]*rad;lat=places[key][1]*rad*.7;qa('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===key)));qa('.countries>div').forEach(d=>d.classList.toggle('country-active',d.classList.contains('country-'+key)));draw();scheduleGlobe();}
qa('[data-place]').forEach(b=>b.onclick=()=>selectPlace(b.dataset.place));canvas.addEventListener('pointerdown',e=>{holdUntil=0;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);scheduleGlobe();});canvas.addEventListener('pointermove',e=>{if(!drag)return;lon-=(e.clientX-drag[0])*.012;lat=Math.max(-1.35,Math.min(1.35,lat+(e.clientY-drag[1])*.012));drag=[e.clientX,e.clientY];if(reducedMotion||!visible)draw();else scheduleGlobe()});function end(){drag=null;scheduleGlobe();}canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();lon+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);lat=Math.max(-1.35,Math.min(1.35,lat+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0)));draw()});// Schedule rendering only while the globe is visible and moving.
let visible=!('IntersectionObserver' in window),raf=0,timer=0,last=0;
function stopGlobe(){if(raf)cancelAnimationFrame(raf);if(timer)clearTimeout(timer);raf=timer=last=0;}
function scheduleGlobe(){
  if(!visible||document.hidden||reducedMotion){stopGlobe();return;}
  if(timer){clearTimeout(timer);timer=0;}
  const remaining=holdUntil-performance.now();
  if(!drag&&remaining>0){
    if(raf)cancelAnimationFrame(raf);
    raf=last=0;
    timer=setTimeout(()=>{timer=0;scheduleGlobe();},Math.ceil(remaining));
    return;
  }
  if(!raf)raf=requestAnimationFrame(animate);
}
function animate(t){
  raf=0;
  if(!visible||document.hidden||reducedMotion){stopGlobe();return;}
  const interval=gl?33:50;
  if(!last||t-last>=interval){
    const dt=last?Math.min(50,t-last):16;
    last=t;
    if(!drag&&t>=holdUntil)lon=(lon+dt*.00016)%(Math.PI*2);
    draw();
  }
  scheduleGlobe();
}
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;
  if(visible)draw();
  scheduleGlobe();
}).observe(canvas);
document.addEventListener('visibilitychange',scheduleGlobe);
selectPlace('ca');
let stored='en';try{stored=localStorage.getItem('portfolio-language')||'en'}catch{}
setLang(['en','ko','ja'].includes(stored)?stored:'en');
scheduleGlobe();
})();
