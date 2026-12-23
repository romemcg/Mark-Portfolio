// @ts-nocheck
"use client";
import { useEffect, useRef } from "react";

// Career as a turning stage: raised company names, and one particle cloud that reshapes for each role.
export function Career3D() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current!; let dead = false, stop = () => {};
    Promise.all([import("three"), import("three/examples/jsm/loaders/FontLoader.js"), import("three/examples/jsm/geometries/TextGeometry.js")]).then(([THREE, { FontLoader }, { TextGeometry }]) => {
      if (dead) return;
      let swap = 0, C = { ink: "#e8f0fc", card: "#0d192e", accent: "#60a5fa" };
const $=(s:string)=>root.querySelector(s) as any,still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<800,N=small?9000:20000;
const R=[
 {n:'MARK',rail:'Hello',y:'Factory floor to smart city.',r:'Scroll through my career',s:'From electronics manufacturing to smart city platforms.',d:[],tags:['Electronics Engineer','CSPO','MBA']},
 {n:'SAMSUNG',rail:'2020',y:'2020 to 2023',r:'Product Development Manager',s:'Where I learned how things are built.',d:['Engineer, then Manager from February 2022','Concept validation to production ramp up','Worked with teams in South Korea','Best Practitioner and Most Improved Process awards'],tags:['Root cause analysis','Reliability testing','NPI']},
 {n:'DISRUPT-X',rail:'2023',y:'2023 to 2024',r:'Product Manager, IoT SaaS',s:'Where devices became products.',d:['Product Engineer to Product Manager in six months','About 15% platform adoption growth','95%+ UAT success rate','Clients across the UAE, Saudi Arabia and Oman'],tags:['LoRaWAN','NB-IoT','BLE','Sigfox']},
 {n:'ALDAR',rail:'2024',y:'2024 to 2025',r:'Product Owner & Smart City Lead',s:'Where a master plan became daily operations.',d:['About 40% faster failure response','About 25% lower energy costs','AED 30M+ digital platforms portfolio','Saadiyat, Mamsha and The Grove'],tags:['Power BI','Jira','Vendor management']},
 {n:'TERMINUS',rail:'2025',y:'2025 to 2026',r:'Product & Presales Manager, AIoT',s:'The same smart city work, from the vendor side.',d:['15 use case smart home library','Market map of 50+ property developers','Digital twin architecture for tunnel infrastructure (presales)','Technical governance standards'],tags:['Digital twin','AIoT','PRDs']}];
const cs=$('.c3-pin'),gl=new THREE.WebGLRenderer({canvas:$('.c3-gl'),antialias:true,alpha:true});gl.setPixelRatio(Math.min(devicePixelRatio,1.75));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,100);
const rnd=(a,b)=>a+Math.random()*(b-a);
// room
const lm=new THREE.LineBasicMaterial({color:0x94b8ff,transparent:true,opacity:.16});
{const v=[],L=(a,b,c,d,e,f)=>v.push(a,b,c,d,e,f);for(let i=-9;i<=9;i+=1.8){L(i,-3,-8,i,-3,8);L(i,-3,-8,i,7,-8);L(i,7,-8,i,7,8)}for(let z=-8;z<=8;z+=2){L(-9,-3,z,9,-3,z);L(-9,-3,z,-9,7,z);L(9,-3,z,9,7,z);L(-9,7,z,9,7,z)}for(let y=-3;y<=7;y+=2){L(-9,y,-8,9,y,-8);L(-9,y,-8,-9,y,8);L(9,y,-8,9,y,8)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));scene.add(new THREE.LineSegments(g,lm))}
// stage
scene.add(new THREE.HemisphereLight(0xffffff,0x1a2a66,1.5));const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.position.set(3,6,5);scene.add(sun);
const stage=new THREE.Group();stage.position.y=-2.1;scene.add(stage);
const dm=new THREE.MeshStandardMaterial({color:0x1b2a5c,roughness:.55});const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.7,.34,96),dm);stage.add(disc);
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.7,.012,8,96),new THREE.MeshBasicMaterial({color:0x5c86ff}));ring.rotation.x=Math.PI/2;ring.position.y=.19;stage.add(ring);
const face=new THREE.MeshBasicMaterial({color:0xe8f0fc}),side=new THREE.MeshStandardMaterial({color:0x26467e,roughness:.6});
const names=new THREE.Group();stage.add(names);let nameM=[];
new FontLoader().load('/font/helvetiker_bold.typeface.json',font=>{if(dead)return;nameM=R.map(r=>{const size=.78,letters=new THREE.Group();let x=0;const gs=[...r.n].map(ch=>{const g=new TextGeometry(ch,{font,size,depth:.28,curveSegments:6,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2});g.computeBoundingBox();return g});const w=gs.map(g=>g.boundingBox.max.x+.09),total=w.reduce((a,b)=>a+b,0),k=Math.min(1,5.6/total),Rr=3.1;
 gs.forEach((g,i)=>{const mid=(x+w[i]/2-total/2)*k,a=mid/Rr;g.translate(-(w[i]-.09)/2,0,0);const m=new THREE.Mesh(g,[face,side]);m.scale.setScalar(k);m.position.set(Math.sin(a)*Rr,.18,Math.cos(a)*Rr-.3);m.rotation.y=a;letters.add(m);x+=w[i]});letters.visible=false;names.add(letters);return letters});show(cur<0?0:cur)});
// particle shapes
function box(out,cx,cy,cz,w,h,d,n,c=0){for(let i=0;i<n;i++){const f=Math.random()*3|0,s=Math.random()<.5?-.5:.5,p=[rnd(-.5,.5),rnd(-.5,.5),rnd(-.5,.5)];p[f]=s;if(Math.random()<.55)p[(f+1)%3]=Math.random()<.5?-.5:.5;out.push([cx+p[0]*w,cy+p[1]*h,cz+p[2]*d,c])}}
function fill(list){const a=new Float32Array(N*3),c=new Float32Array(N);for(let i=list.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[list[i],list[j]]=[list[j],list[i]]}for(let i=0;i<N;i++){const p=list[i%list.length];a.set([p[0]+rnd(-.008,.008),p[1]+rnd(-.008,.008),p[2]],i*3);c[i]=p[3]}return{a,c}}
const shapes=[
 null,
 (()=>{const o=[];box(o,0,.5,0,1.5,1.5,.25,5000);box(o,0,.5,.18,.7,.7,.1,2000,.0);for(let k=-2;k<=2;k++){const t=k*.28;box(o,t,1.45,0,.09,.42,.09,260,.9);box(o,t,-.45,0,.09,.42,.09,260,.9);box(o,.96,.5+t,0,.42,.09,.09,260,.9);box(o,-.96,.5+t,0,.42,.09,.09,260,.9)}return fill(o)})(),
 (()=>{const o=[];box(o,0,0,0,.9,.55,.5,3000);box(o,0,.55,0,.06,.6,.06,500);for(let k=1;k<5;k++)for(let i=0;i<1100;i++){const a=rnd(.35,2.8),r=k*.42;o.push([Math.cos(a)*r,.85+Math.sin(a)*r*.75,rnd(-.04,.04),k==2?.9:0])}for(const [x,z] of [[-1.9,.4],[1.9,.4],[-1.4,-.9],[1.4,-.9]]){box(o,x,-.1,z,.3,.3,.3,500,.9);for(let i=0;i<220;i++){const t=Math.random();o.push([x*(1-t),-.1*(1-t),z*(1-t),0])}}return fill(o)})(),
 (()=>{const o=[];[[-1.7,.2,1.2],[-1.05,-.4,2.1],[-.35,.35,1.5],[.35,-.3,2.7],[1.05,.3,1.9],[1.7,-.2,1.3],[0,.7,.8],[-1.45,-.8,.8],[1.45,-.8,.9]].forEach(([x,z,h],i)=>box(o,x,h/2-.35,z*.9,.42,h,.42,900+h*500|0,i==3?.9:0));return fill(o)})(),
 (()=>{const o=[];for(let k=0;k<4;k++){const y=-.1+k*.52;for(let i=0;i<2600;i++){let u=rnd(-1,1),v=rnd(-1,1);const e=Math.random()<.45;if(e){if(Math.random()<.5)u=Math.sign(u);else v=Math.sign(v)}else{if(Math.random()<.5)u=Math.round(u*5)/5;else v=Math.round(v*5)/5}o.push([u*1.25,y,v*.8,k==3?.9:0])}}for(const x of [-1.25,1.25])for(const z of [-.8,.8])for(let i=0;i<200;i++)o.push([x,rnd(-.1,1.46),z,0]);return fill(o)})()];
const geo=new THREE.BufferGeometry(),from=new Float32Array(N*3),to=new Float32Array(N*3),col=new Float32Array(N),sd=new Float32Array(N);for(let i=0;i<N;i++){from.set([rnd(-7,7),rnd(-2,5),rnd(-6,4)],i*3);sd[i]=Math.random()}to.set(from);
geo.setAttribute('position',new THREE.BufferAttribute(from,3));geo.setAttribute('to',new THREE.BufferAttribute(to,3));geo.setAttribute('hot',new THREE.BufferAttribute(col,1));geo.setAttribute('seed',new THREE.BufferAttribute(sd,1));
const U={m:{value:1},t:{value:0},px:{value:1},base:{value:new THREE.Color(0xdfe8ff)},acc:{value:new THREE.Color(0x4d82ff)},mouse:{value:new THREE.Vector2(9,9)}};
const pm=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute vec3 to;attribute float hot,seed;uniform float m,t,px;uniform vec2 mouse;varying float h;
void main(){float k=clamp(m*1.5-seed*.5,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(position,to,k);float s=sin(k*3.14159);p+=s*vec3(sin(seed*40.),cos(seed*71.),sin(seed*93.))*1.3;p+=.012*vec3(sin(t*1.7+seed*60.),cos(t*1.3+seed*80.),sin(t+seed*50.));
vec4 mv=modelViewMatrix*vec4(p,1.);vec4 c=projectionMatrix*mv;vec2 d=c.xy/c.w-mouse;float q=max(0.,1.-length(d)/.22);c.xy+=normalize(d+1e-4)*q*q*.12*c.w;gl_Position=c;gl_PointSize=(1.5+seed*1.3)*px*9./-mv.z;h=hot;}`,
fragmentShader:`uniform vec3 base,acc;varying float h;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(h>.5?acc:base*(.55+.9*h),1.);}`});
const pts=new THREE.Points(geo,pm);pts.frustumCulled=false;pts.position.y=-.55;scene.add(pts);
// portrait from the real photo
const img=new Image();img.onload=()=>{const W=260,H=Math.round(W*img.height/img.width),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data;let top=0;find:for(;top<H;top++)for(let i=0;i<W;i++)if(d[(top*W+i)*4+3]>200)break find;const crop=Math.min(H-top,H*.46|0),o=[];let guard=0;while(o.length<N&&guard++<N*30){const i=Math.random()*W|0,j=top+(Math.random()*crop|0),k=(j*W+i)*4;if(d[k+3]<200)continue;const l=(d[k]*.3+d[k+1]*.59+d[k+2]*.11)/255;if(Math.random()>.1+l*l*1.4)continue;const s=3/crop;o.push([(i-W/2)*s,(top+crop-j)*s-.25,l*.5,l*.75-.18])}shapes[0]=fill(o);if(cur<=0){cur=-1;pick(0)}};img.src='/img/mark-cutout.webp';
// floating tags
const tags=new THREE.Group();scene.add(tags);
function tag(t,i,n){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 34px "DM Sans",sans-serif';c.width=x.measureText(t).width+44;c.height=64;x.fillStyle=C.card;x.fillRect(0,0,c.width,64);x.fillStyle=C.accent;x.fillRect(0,0,9,64);x.fillStyle=C.ink;x.font='700 34px "DM Sans",sans-serif';x.textBaseline='middle';x.fillText(t,26,34);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx}));s.scale.set(c.width/260,64/260,1);const side=i%2?1:-1;s.userData={x:side*(small?1.1:1.75+(i>1?.15:0)),y:-.2+i*.55,p:i*2};tags.add(s)}
let cur=-1;
function show(i){nameM.forEach((g,k)=>{g.visible=k===i;if(k===i)g.children.forEach((m,j)=>{m.userData.t=-j*.07;m.position.y=-1.2})})}
function pick(i){if(i===cur)return;const first=cur<0;cur=i;const r=R[i];
 if(shapes[i]){const m=U.m.value;for(let p=0;p<N;p++){let k=Math.min(1,Math.max(0,m*1.5-sd[p]*.5));k=k*k*(3-2*k);for(let a=0;a<3;a++){const q=p*3+a;from[q]+=(to[q]-from[q])*k}}to.set(shapes[i].a);col.set(shapes[i].c);for(const n of ['position','to','hot'])geo.attributes[n].needsUpdate=true;U.m.value=still?1:0}
 cs.classList.add('sw');clearTimeout(swap);swap=window.setTimeout(()=>{$('.c3-info').innerHTML=`<h2 class="display">${r.y}</h2><p class="eyebrow">${r.r}</p><p>${r.s}</p>`;$('.c3-did').innerHTML=r.d.map(t=>`<li>${t}</li>`).join('');show(i);tags.clear();r.tags.forEach(tag);cs.classList.remove('sw')},first?0:220);
 [...$('.c3-rail').children].forEach((b,k)=>b.classList.toggle('on',k===i))}
R.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.textContent=r.rail;b.onclick=()=>{const s=root;scrollTo({top:s.offsetTop+(s.offsetHeight-innerHeight)*(i+.5)/R.length,behavior:'smooth'})};$('.c3-rail').appendChild(b)});
let W=0,H=0;const mouse=[0,0];
function size(){W=cs.clientWidth;H=cs.clientHeight;gl.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<800?58:38;cam.updateProjectionMatrix();U.px.value=gl.getPixelRatio()*H/800}
size();addEventListener('resize',size);
function theme(){const s=getComputedStyle(document.documentElement),v=(n:string)=>`rgb(${s.getPropertyValue(n).trim().split(/\s+/).join(',')})`,light=document.documentElement.dataset.theme==='light';
 C={ink:v('--ink'),card:v('--card'),accent:v('--accent')};U.base.value.setStyle(v(light?'--ink':'--soft'));U.acc.value.setStyle(C.accent);(ring.material as any).color.setStyle(C.accent);dm.color.setStyle(light?'rgb(220,228,244)':'rgb(20,36,66)');face.color.setStyle(C.ink);side.color.setStyle(light?'rgb(96,140,214)':'rgb(38,70,126)');lm.color.setStyle(v('--edge'));
 if(cur>=0){tags.clear();R[cur].tags.forEach(tag)}}
theme();const mo=new MutationObserver(theme);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
cs.addEventListener('pointermove',e=>{const b=cs.getBoundingClientRect();mouse[0]=(e.clientX-b.left)/W*2-1;mouse[1]=-((e.clientY-b.top)/H*2-1);U.mouse.value.set(...mouse)});cs.addEventListener('pointerleave',()=>{U.mouse.value.set(9,9);mouse[0]=mouse[1]=0});
let last=0,raf=0;function loop(ms:number){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(ms-last)/1000);last=ms;const b=root.getBoundingClientRect();if(b.top>=innerHeight||b.bottom<=0)return;
 const p=Math.min(.999,Math.max(0,-b.top/(b.height-innerHeight)))*R.length;pick(p|0);const f=p%1,t=ms/1000;U.t.value=t;U.m.value=Math.min(1,U.m.value+dt*.9);
 const turn=still?0:(f-.5);stage.rotation.y=-turn*.55+mouse[0]*.06;pts.rotation.y=(cur===0?mouse[0]*.35+Math.sin(t*.5)*.12:turn*1.5+t*.08-.4);
 cam.position.x+=((mouse[0]*.7)-cam.position.x)*.06;cam.position.y+=((1.15+mouse[1]*.35)-cam.position.y)*.06;cam.position.z=10.2-Math.sin(f*Math.PI)*.45;cam.lookAt(0,W<800?.3:-.15,0);
 (nameM[cur]?.children||[]).forEach(m=>{m.userData.t=Math.min(1,m.userData.t+dt*1.8);const k=Math.max(0,m.userData.t),e=1+2.7*(k-1)**3+1.7*(k-1)**2;m.position.y=-1.2+1.38*e;m.visible=k>0});
 tags.children.forEach(s=>s.position.set(s.userData.x,s.userData.y+Math.sin(t*1.2+s.userData.p)*.09,.6));
 gl.render(scene,cam);}
raf=requestAnimationFrame(loop);

      stop = () => { cancelAnimationFrame(raf); clearTimeout(swap); mo.disconnect(); removeEventListener("resize", size); $(".c3-rail").innerHTML = ""; gl.dispose(); };
    });
    return () => { dead = true; stop(); };
  }, []);
  return (
    <section ref={ref} className="c3" aria-label="Career progression">
      <div className="c3-pin"><canvas className="c3-gl" aria-hidden /><div className="c3-info" /><ul className="c3-did" /><div className="c3-rail" /></div>
    </section>
  );
}
