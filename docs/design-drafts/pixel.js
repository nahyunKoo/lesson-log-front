// 고른 픽셀 캐릭터(B안)를 그리는 코드와, 캐릭터가 돌아다니는 무대
const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const sp=(x,y,z,cx,cy,r,fz=1)=>Math.hypot(x-cx,y-cy,z*fz)-r;
const cp=(x,y,z,ax,ay,bx,by,r)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-ax-dx*t,y-ay-dy*t,z)-r};
const SHAPE={
 bean:{n:'콩',f:(x,y,z)=>sm(sp(x,y,z,0,-.34,.72),sp(x,y,z,.1,.42,.56),.5),hy:.93,hw:.5,ey:.3,ex:.17,side:.6},
 bear:{n:'곰',f:(x,y,z)=>sm(sm(sp(x,y*1.06,z,0,-.12,.84),sp(x,y,z,-.6,.62,.27,1.3),.14),sp(x,y,z,.6,.62,.27,1.3),.14),hy:.66,hw:.52,ey:.08,ex:.2,side:.82},
 star:{n:'별',f:(x,y,z)=>{let d=sp(x,y,z,0,0,.6,1.1);for(let i=0;i<5;i++){const a=Math.PI/2+i*Math.PI*.4;d=sm(d,cp(x,y,z*1.15,0,0,Math.cos(a)*.76,Math.sin(a)*.76,.25),.3)}return d},hy:.82,hw:.34,ey:.1,ex:.17,side:.7},
 drop:{n:'물방울',f:(x,y,z)=>sm(sm(sp(x,y,z,0,-.26,.76),sp(x,y,z,.02,.4,.4),.55),cp(x,y,z,.06,.62,.26,1.02,.12),.32),hy:.66,hw:.42,ey:-.02,ex:.19,side:.75},
 bunny:{n:'토끼',f:(x,y,z)=>sm(sm(sp(x,y*1.05,z,0,-.3,.76),cp(x,y,z*1.2,-.27,.3,-.36,.98,.17),.16),cp(x,y,z*1.2,.27,.3,.42,.94,.17),.16),hy:.42,hw:.3,ey:-.1,ex:.19,side:.74}};
const COLOR={'#ff6242':'주황','#2f8fff':'파랑','#14b887':'초록','#ffc02b':'노랑','#ff74b1':'분홍'};
const ray=(f,dx,dy,dz,max=1.7)=>{let t=max;for(let i=0;i<90;i++){const d=f(dx*t,dy*t,dz*t);if(d<.0015)break;t-=Math.max(d*.6,.002);if(t<.05)break}return t};
const outline={};Object.entries(SHAPE).forEach(([k,s])=>{outline[k]=[...Array(120)].map((_,i)=>{const a=i/120*Math.PI*2,t=ray(s.f,Math.cos(a),Math.sin(a),0);return [Math.cos(a)*t,Math.sin(a)*t]})});
const shade=(h,l)=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return '#'+c.map(v=>Math.round(l<0?v*(1+l):v+(255-v)*l).toString(16).padStart(2,'0')).join('')};
const E=(x,y,a,b,r=0)=>({e:[x,y,a,b,r]}),P=(...p)=>({p}),R=(x,y,r,w)=>({r:[x,y,r,w]}),L=(w,...l)=>({l,w});
const wear=(l)=>{const s=SHAPE[l.shape],o=[],h=s.hy,w=s.hw,ex=s.ex+.03;
 if(l.phones){const a=s.side,t=h+.12;o.push([L(.09,...[...Array(17)].map((_,i)=>{const q=Math.PI*i/16;return [Math.cos(q)*a,s.ey+Math.sin(q)*(t-s.ey)]})),'#26313d'],[E(-a,s.ey,.15,.25),'#26313d'],[E(a,s.ey,.15,.25),'#26313d'],[E(-a-.05,s.ey,.06,.15),'#7ff0d2'],[E(a+.05,s.ey,.06,.15),'#7ff0d2'])}
 if(l.beanie){const c='#26313d';o.push([P(...[...Array(15)].map((_,i)=>{const q=Math.PI*i/14;return [Math.cos(q)*(w+.06),h-.1+Math.sin(q)*.5]})),c],[P([-w-.12,h-.2],[w+.12,h-.2],[w+.12,h],[-w-.12,h]),'#46566a'],[E(0,h+.46,.13,.13),'#fff'])}
 if(l.crown){const y=h-.12;o.push([P([-.34,y],[.34,y],[.42,y+.46],[.19,y+.24],[0,y+.54],[-.19,y+.24],[-.42,y+.46]),'#ffc93c'],[E(0,y+.12,.07,.07),'#ff5a4e'],[E(-.42,y+.48,.05,.05),'#ff5a4e'],[E(.42,y+.48,.05,.05),'#ff5a4e'],[E(0,y+.56,.05,.05),'#ff5a4e'])}
 if(l.glasses)o.push([R(-ex-.02,s.ey,.2,.055),'#26313d'],[R(ex+.02,s.ey,.2,.055),'#26313d'],[L(.055,[-.05,s.ey+.02],[.05,s.ey+.02]),'#26313d']);
 return o};
const inside=(q,x,y)=>{if(q.e){const [a,b,w,h]=q.e;return ((x-a)/w)**2+((y-b)/h)**2<=1}if(q.r)return Math.abs(Math.hypot(x-q.r[0],y-q.r[1])-q.r[2])<q.r[3]*.8;if(q.l){for(let i=1;i<q.l.length;i++){const [ax,ay]=q.l[i-1],[bx,by]=q.l[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<q.w*.7)return true}return false}let r=false;for(let i=0,j=q.p.length-1;i<q.p.length;j=i++){const [a,b]=q.p[i],[c,d]=q.p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
/* pose: a = run phase, run 0..1, up = jump height, sq = squash, wave, blink */
/* ---------- colour paper ---------- */
const pc={};
function pixel(l,fr,blink,wave){const key=JSON.stringify([l,fr,blink,wave]);if(pc[key])return pc[key];const N=30,u=2.9/N,cv=document.createElement('canvas');cv.width=N;cv.height=N+6;const c=cv.getContext('2d'),s=SHAPE[l.shape],g=[...Array(N+6)].map(()=>Array(N).fill(null)),W=wear(l),at=(i,k)=>[(i+.5-N/2)*u,1.62-(k+.5)*u],dark=shade(l.color,-.28),lite=shade(l.color,.38),ink=shade(l.color,-.68);
 for(let k=0;k<N+6;k++)for(let i=0;i<N;i++){const [x,y]=at(i,k);if(s.f(x,y,0)<0)g[k][i]=s.f(x+.13,y-.17,0)>0||s.f(x-.12,y-.2,0)>0&&y<-.2?dark:(s.f(x-.16,y+.17,0)>0&&x<.1&&(i+k)%1===0?lite:l.color)}
 const foot=(x,y)=>{for(let a=0;a<5;a++)for(let b=0;b<3;b++)if(g[y+b]&&!(b===0&&a>3))g[y+b][x+a]=b===2?ink:dark};const base=Math.round((1.62+.93)/u);foot(9-(fr===1?1:0)+(fr===2?1:0),base-(fr===1?2:0));foot(16-(fr===1?1:0)+(fr===2?1:0),base-(fr===2?2:0));
 const ax=Math.round(N/2+s.side/u);if(wave)for(let q=0;q<5;q++){g[14-q][ax+Math.min(3,q>>1)]=dark;g[14-q][ax+1+Math.min(3,q>>1)]=l.color}
 const out=g.map(r=>r.slice());for(let k=0;k<N+6;k++)for(let i=0;i<N;i++)if(!g[k][i]&&[[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>g[k+a]?.[i+b]))out[k][i]=ink;
 const ec=Math.round(s.ex/u)+1,ey=Math.round((1.62-s.ey)/u);for(const x of [N/2-ec-1,N/2+ec-1])for(let b=0;b<4;b++)for(let a=0;a<2;a++)if(!blink||b===2)out[ey-2+b][x+a]=b===0&&a===0&&!blink?'#fff':'#1d2433';
 out[ey+3][N/2-1]=out[ey+3][N/2]='#1d2433';for(const x of [N/2-ec-3,N/2+ec+1])for(let a=0;a<2;a++)if(out[ey+2][x+a])out[ey+2][x+a]=shade('#ff7a8a',l.color==='#ff74b1'||l.color==='#ff6242'?-.12:.1);
 for(const [q,col] of W)if(!(q.e&&q.e[2]<=.05))for(let k=0;k<N+6;k++)for(let i=0;i<N;i++){const [x,y]=at(i,k);if(inside(q,x,y))out[k][i]=col}
 out.forEach((r,k)=>r.forEach((v,i)=>{if(v){c.fillStyle=v;c.fillRect(i,k,1,1)}}));return pc[key]=cv}
/* ---------- plush: shell fur ---------- */
const geo={};const build=(name,f,w=72,h=54,y0=0)=>{if(geo[name])return geo[name];const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,n=g.attributes.normal,q=.004;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=ray(f,x,y,z),X=x*t,Y=y*t,Z=z*t,a=f(X+q,Y,Z)-f(X-q,Y,Z),b=f(X,Y+q,Z)-f(X,Y-q,Z),c=f(X,Y,Z+q)-f(X,Y,Z-q),m=Math.hypot(a,b,c)||1;p.setXYZ(i,X,Y,Z);n.setXYZ(i,a/m,b/m,c/m)}return geo[name]=g};
const inst={};const furG=(key,g,n)=>inst[key+n]||=(()=>{const q=new T.InstancedBufferGeometry();q.index=g.index;q.setAttribute('position',g.attributes.position);q.setAttribute('normal',g.attributes.normal);q.setAttribute('aH',new T.InstancedBufferAttribute(new Float32Array([...Array(n)].map((_,i)=>i/(n-1))),1));q.instanceCount=n;return q})();
const furM=(color,len=.062,dens=74)=>new T.ShaderMaterial({uniforms:{col:{value:new T.Color(color)},len:{value:len},dens:{value:dens},sway:{value:0}},vertexShader:`attribute float aH;uniform float len,dens,sway;varying vec3 vP,vN,vV;varying float vH;void main(){vH=aH;vec3 q=position+.05*sin(position.yzx*7.+1.3)+.03*sin(position.zxy*13.);vP=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*q*dens;float w=sin(position.x*5.+position.y*4.)*.4;vec3 d=normalize(normal+vec3(w*.35+sway,-.38,w*.2)*aH);vec4 m=modelViewMatrix*vec4(position+d*len*aH,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform vec3 col;varying vec3 vP,vN,vV;varying float vH;float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){vec3 c=floor(vP),f=fract(vP)-.5;float r=h(c);vec3 j=vec3(h(c+3.),h(c+7.),h(c+11.))-.5;if(vH>0.&&(vH>.35+r*.65||length(f-j*.35)>.62*(1.-vH*.72)))discard;vec3 n=normalize(vN);float d=dot(n,normalize(vec3(-.45,.8,.55))),l=smoothstep(-.7,1.,d),rim=pow(1.-max(dot(n,vV),0.),2.6);vec3 k=col*mix(.6,1.08,vH)*mix(.55,1.2,l);k+=col*rim*.38*vH+vec3(1.)*rim*.05*vH;k*=.9+r*.2;gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`});
const std=(c,r=.35,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o}),M=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);return q};
const still = matchMedia('(prefers-reduced-motion:reduce)').matches

// 아직 안 온 학생은 한 가지 색 그림자로 그린다
const ghosts = {}
function ghost(look, color) {
  const key = JSON.stringify([look, color])
  if (ghosts[key]) return ghosts[key]
  const src = pixel(look, 0, false, false), cv = document.createElement('canvas')
  cv.width = src.width; cv.height = src.height
  const c = cv.getContext('2d')
  c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'
  c.fillStyle = color; c.fillRect(0, 0, cv.width, cv.height)
  return (ghosts[key] = cv)
}

// kids: {id, look, here, x, y}  opt: z 배율, bg 배경, roam 돌아다니는 바닥 [위, 아래], ghost 그림자 색
function stage(cv, kids, opt) {
  const { z, bg, roam, pad = 16 } = opt
  const c = cv.getContext('2d'), P = kids.map((k, i) => ({
    ...k, i, dir: i % 2 ? 1 : -1, act: 'idle', until: 400 + rnd(i + 3) * 1800, step: 0, up: 0, t0: 0 }))
  let W = 0, H = 0, back = null, front = null, last = 0
  const place = () => { let late = 0; P.forEach((p, i) => {
    if (roam) {
      p.x = p.enter ? W + 14 : pad + (W - pad * 2) * ((i * 0.382 + 0.13) % 1)
      p.y = (roam[0] + (roam[1] - roam[0]) * ((i * 0.618 + 0.2) % 1)) * H
      if (p.enter) { p.wait = 0.45 * late++; p.act = 'run'; p.to = [W * 0.5, (roam[0] + roam[1]) / 2 * H]; p.until = 1e9 }
    } else { const q = opt.at(i, P.length, W, H); p.x = q[0]; p.y = q[1]; if (p.enter) { p.act = 'jump'; p.t0 = 0 } }
  }) }
  const size = () => {
    const w = Math.ceil(cv.parentElement.clientWidth / z), h = Math.ceil(cv.parentElement.clientHeight / z)
    if (!w || !h || (w === W && h === H)) return
    W = cv.width = w; H = cv.height = h
    cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px'
    if (bg) { back = document.createElement('canvas'); back.width = w; back.height = h; bg(back.getContext('2d'), w, h) }
    if (opt.fg) { front = document.createElement('canvas'); front.width = w; front.height = h; opt.fg(front.getContext('2d'), w, h) }
    place()
  }
  const live = (p, t, dt) => {
    if (p.wait > 0) { p.wait -= dt; return }
    if (roam) for (const o of P) if (o !== p && o.here && Math.abs(o.x - p.x) < 25 && Math.abs(o.y - p.y) < 12) {
      p.x = Math.max(pad, Math.min(W - pad, p.x + (p.x > o.x || (p.x === o.x && p.i > o.i) ? 1 : -1) * dt * 16))
    }
    if (p.act === 'run') {
      const dx = p.to[0] - p.x, dy = p.to[1] - p.y, d = Math.hypot(dx, dy)
      if (d < 1.5 || t > p.until) { p.act = 'idle'; p.until = t + 700 + Math.random() * 2600; return }
      const v = 20 * dt / d; p.x += dx * v; p.y += dy * v; p.step += dt * 9
      if (Math.abs(dx) > 2) p.dir = dx > 0 ? 1 : -1
    } else if (p.act === 'jump') {
      if (!p.t0) p.t0 = t
      const e = (t - p.t0) / 480; p.up = Math.abs(Math.sin(e * Math.PI)) * 9
      if (e >= 2) { p.act = 'idle'; p.up = 0; p.t0 = 0; p.until = t + 1500 + Math.random() * 2500 }
    } else if (t > p.until) {
      const r = Math.random()
      if (roam && r < 0.6) { p.act = 'run'; p.until = t + 7000; p.to = [pad + Math.random() * (W - pad * 2), (roam[0] + Math.random() * (roam[1] - roam[0])) * H] }
      else if (r < 0.8 && !opt.calm) p.act = 'jump'
      else { p.waveTo = t + 1100; p.until = t + 2600 + Math.random() * 3000 }
    }
  }
  const draw = t => {
    c.clearRect(0, 0, W, H); if (back) c.drawImage(back, 0, 0)
    for (const p of [...P].sort((a, b) => a.y - b.y)) {
      if (!p.here && !opt.ghost) continue
      const x = Math.round(p.x) - 15, y = Math.round(p.y) - 30
      if (!p.here) { c.drawImage(ghost(p.look, opt.ghost), x, y); continue }
      if (opt.shadow) { c.fillStyle = opt.shadow; c.fillRect(x + 7, y + 28, 16, 2); c.fillRect(x + 9, y + 27, 12, 4) }
      const fr = p.act === 'run' ? 1 + (Math.floor(p.step) % 2) : 0
      const blink = (t + p.i * 911) % 3900 < 130, wave = p.waveTo > t && Math.floor(t / 180) % 2 === 0
      const bob = p.act === 'idle' && Math.sin(t / 430 + p.i) > 0.55 ? 1 : 0
      const s = pixel(p.look, fr, blink, wave)
      c.save(); if (p.dir < 0) { c.translate(x + 30, 0); c.scale(-1, 1); c.translate(-x, 0) }
      c.drawImage(s, x, y - Math.round(p.up) - bob); c.restore()
    }
    if (front) c.drawImage(front, 0, 0)
  }
  const loop = t => {
    if (!cv.isConnected) return
    size()
    if (W && !document.hidden) { const dt = Math.min(0.05, (t - last) / 1000); if (!still) P.forEach(p => p.here && live(p, t, dt)); draw(still ? 1000 : t) }
    last = t; requestAnimationFrame(loop)
  }
  if (still) P.forEach(p => { p.enter = false })
  requestAnimationFrame(loop)
  return { join(id) { const p = P.find(q => q.id === id); if (!p || p.here) return; p.here = true; if (still || !roam) return
      p.x = W + 14; p.y = (roam[0] + roam[1]) / 2 * H; p.act = 'run'; p.wait = 0; p.to = [W * 0.55, p.y]; p.until = 1e9 },
    hop(id) { const p = P.find(q => q.id === id); if (p && p.here && !still) { p.act = 'jump'; p.t0 = 0 } },
    hit(px, py) { return [...P].sort((a, b) => b.y - a.y).find(p => p.here && Math.abs(px / z - p.x) < 13 && py / z < p.y + 3 && py / z > p.y - 32)?.id } }
}
