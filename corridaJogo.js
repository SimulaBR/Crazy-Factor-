'use strict';
{
const $=i=>document.getElementById(i),{sin,cos,PI,abs,min,max,hypot,floor,sqrt,atan2}=Math;
// quando roda dentro do Crazy Factor, a página corrida.html entrega o jogador e guarda o progresso na conta
const HOST=window.CORRIDA||null,STORE=HOST||{ler:()=>{try{return localStorage.getItem('neonapex')}catch{return null}},gravar:t=>{try{localStorage.setItem('neonapex',t)}catch{}}},DN=n=>n=='Você'&&HOST&&HOST.nick?HOST.nick:n;
const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a));
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// a tela do jogo é sempre deitada: no celular em pé, o palco gira 90 graus
const APP={rot:false,s:1};function fit(){const w=innerWidth,h=innerHeight,touch=matchMedia('(pointer:coarse)').matches,rot=touch&&h>w,a=$('app'),vw=rot?h:w;let vh=rot?w:h;if(!touch&&h>w)vh=w*.6;let s=min(vw/690,vh/350);if(s>1)s=max(1,min(vw/1040,vh/560));APP.rot=rot;APP.s=s;a.style.width=vw/s+'px';a.style.height=vh/s+'px';a.style.transform=rot?`translate(${w}px,0) rotate(90deg) scale(${s})`:`translate(0,${(h-vh)/2}px) scale(${s})`;a.classList.toggle('rot',rot)}
fit();addEventListener('resize',fit);
// posição do toque ao longo da largura do jogo, com a tela girada ou não
const along=e=>APP.rot?e.clientY:e.clientX,span=el=>{const r=el.getBoundingClientRect();return APP.rot?[r.top,r.height]:[r.left,r.width]},BOOT=n=>window.boot&&window.boot(n);
const fail=t=>{$('load').hidden=false;$('loadT').textContent=t};

// ---------- matrizes (coluna primeiro) ----------
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const RY=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])};
const RZ=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])};
const RX=a=>{const c=cos(a),s=sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])};
const SCL=s=>new Float32Array([s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1]);
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const norm=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const apply=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);

// ---------- WebGL ----------
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,stencil:true,alpha:false,powerPreference:'high-performance'});
if(!gl){fail('Este aparelho não abriu o 3D (WebGL 2). Tente em outro navegador.');throw Error('sem webgl2')}
const SUN=norm([-.45,.62,.5]);
const COMMON=`#version 300 es
precision highp float;
const vec3 SUN=vec3(${SUN.map(v=>v.toFixed(4))});
uniform vec3 uSun,uAmb,uHor,uTop,uCloud;uniform float uFog,uW,uR,uT,uNi,uCl;
vec3 sky(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uTop,pow(h,.55));
 float s=max(dot(d,SUN),0.);return c+vec3(1.,.85,.6)*uSun*(1.-uNi)*(pow(s,900.)*2.+pow(s,14.)*.16);}
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,COMMON+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['p','n','t','k','pd'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
const FOG=`float f=1.-exp(-pow(length(w-eye)/uFog,1.6));c=mix(c,uHor,f);`;
// ruído e sombra do cenário, usados nos fragmentos
const SHADE=`uniform sampler2D NT;uniform highp sampler2DShadow SM;uniform mat4 SVP;
float shade(vec3 w,vec3 n){vec3 q=(SVP*vec4(w+n*.35,1.)).xyz*.5+.5;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;q.z-=.0006;vec2 e=vec2(.00022,.00011);
 return (texture(SM,q+vec3(e.x,e.y,0.))+texture(SM,q+vec3(-e.y,e.x,0.))+texture(SM,q+vec3(-e.x,-e.y,0.))+texture(SM,q+vec3(e.y,-e.x,0.)))*.25;}
`;
const pCar=prog(`in vec3 p;in vec3 n;in vec2 t;uniform mat4 VP,M;uniform float q;out vec3 w,N,lp;out vec2 uv;
void main(){lp=p*q;vec4 a=M*vec4(lp,1.);w=a.xyz;N=mat3(M)*n;uv=t;gl_Position=VP*a;}`,
SHADE+`in vec3 w,N,lp;in vec2 uv;uniform sampler2D tx;uniform vec3 eye,tint,flat_,line;uniform vec4 uFg[2];uniform float wet_,gir_,emi,useTex,tintOn,gloss,lineOn,lo_,glow_;out vec4 o;
void main(){if(glow_>.5){o=vec4(flat_,1.);return;}vec3 c=useTex>.5?texture(tx,uv).rgb:flat_,t0=c;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),l=dot(c,vec3(.3,.59,.11));
 float m=tintOn*smoothstep(.32+lo_,.55+lo_,l)*(1.-smoothstep(.12,.3,(hi-lo)/max(hi,.01)));c=mix(c,tint*min(l*1.25,1.1),m);
 if(lineOn>.5){float red=smoothstep(.10,.42,c.r-max(c.g,c.b));c=mix(c,line*min(1.,c.r*1.05),red);}
 // pneu de chuva: sulcos em volta e blocos em V, que borram quando a roda gira rápido
 float tr=0.,bl=0.;if(wet_>.5){float rr=length(lp.xy),z=abs(lp.z);tr=smoothstep(.90,.94,rr)*(1.-smoothstep(.86,.93,z));if(tr>0.){float fz=fwidth(lp.z)+.001,fa=length(fwidth(lp.xy))/rr*7.0+.001,g1=0.;for(int k=0;k<4;k++)g1=max(g1,1.-smoothstep(.014,.014+fz*1.3+.01,abs(z-(.02+.235*float(k)))));
  float x=fract(atan(lp.y,lp.x)*7.0028+z*2.2+step(.24,z)*.5+step(.55,z)*.5),g2=1.-smoothstep(.045,.045+fa*1.3+.04,min(x,1.-x));g2*=1.-smoothstep(.25,.8,fa);bl=max(g1*(1.-smoothstep(.10,.30,fz)),mix(g2,.2,gir_));c=mix(c,mix(vec3(.172,.175,.18),vec3(.05),bl),tr);}}
 c*=c;vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;
 float sh=shade(w,n),d=max(dot(n,SUN),0.)*sh;vec3 amb=mix(vec3(.30,.31,.30),vec3(.52,.62,.74),n.y*.5+.5);
 float paint=smoothstep(.02,.25,l)*gloss,fr=pow(1.-max(dot(n,v),0.),4.);
 vec3 r=reflect(-v,n);c=c*(amb*uAmb+d*vec3(1.15,1.05,.9)*uSun);
 c+=sky(vec3(r.x,abs(r.y),r.z))*((.03+.32*fr)*paint+tr*(1.-bl)*(.025+.30*fr))+pow(max(dot(r,SUN),0.),60.)*.7*sh*paint*vec3(1.,.95,.85)*uSun;c+=t0*t0*emi;for(int i=0;i<2;i++)if(uFg[i].w>0.){vec3 q=uFg[i].xyz-w;float d2=dot(q,q);c+=(t0*t0+.035)*vec3(1.,.44,.12)*uFg[i].w*(.35+.65*max(dot(n,q/sqrt(d2+.001)),0.))*2.6/(d2+.55)*smoothstep(30.,4.,d2);}
 c=sqrt(c/(1.+c*.38)*1.12);${FOG}o=vec4(c,1.);}`);
const pSh=prog(`in vec3 p;uniform mat4 VP,M;uniform float q;uniform vec3 pl;void main(){vec3 a=(M*vec4(p*q,1.)).xyz;float h=max(a.y-(pl.x*a.x+pl.y*a.z+pl.z),0.),k=h/(SUN.y-pl.x*SUN.x-pl.y*SUN.z);gl_Position=VP*vec4(a-SUN*k-vec3(0.,0.,0.),1.);}`,`uniform float al;out vec4 o;void main(){o=vec4(.03,.05,.09,al);}`);
const pW=prog(`in vec3 p;in vec3 n;in vec4 t;uniform mat4 VP;out vec3 w,N;out vec4 c0;void main(){w=p;N=n;c0=t;gl_Position=VP*vec4(p,1.);}`,
SHADE+`in vec3 w,N;in vec4 c0;uniform vec3 eye;out vec4 o;float band2(float x,float a,float b){float f=fwidth(x)+.0001;return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}void main(){vec3 c=c0.rgb,n=normalize(N);float D=length(w-eye);
 if(c0.a>.2){vec2 u=vec2(w.x+w.z,w.y*1.6);vec4 a=texture(NT,u*.06),b=texture(NT,vec2(u.x*.5,u.y*.05));c*=.84+a.b*.16+a.g*.08;c*=1.-.13*smoothstep(.45,.8,b.g)*(1.-smoothstep(0.,1.6,fract(u.y*.2)*5.));}
 else if(c0.a>.05){float f=fwidth(w.y)*3.3+.001,y=abs(fract(w.y*3.3)-.5)*2.,k=1.-smoothstep(.35,1.1,f);c*=mix(.88,.70+.34*smoothstep(.0,.55,y),k);
  float x=abs(fract(w.x*.72)-.5),j=band2(w.y,1.78,2.16)*(1.-smoothstep(.36,.36+fwidth(w.x)*.72+.01,x));c=mix(c,vec3(.13,.16,.19),j);c*=1.-.25*smoothstep(.55,.0,w.y)-.10*texture(NT,vec2(w.x*.05,w.y*.02)).g;}
 else c*=.95+.08*texture(NT,w.xz*.07+w.y*.05).g;
 float sh=shade(w,n);c*=c;c*=1.-.25*uW;c=c*(mix(vec3(.33,.33,.31),vec3(.47,.57,.70),n.y*.5+.5)*uAmb+max(dot(n,SUN),0.)*sh*vec3(1.28,1.15,.95)*uSun);c=sqrt(c/(1.+c*.22));${FOG}o=vec4(c,1.);}`);
const pSky=prog(`out vec2 u;void main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=a*2.-1.;gl_Position=vec4(u,1.,1.);}`,
`in vec2 u;uniform vec3 fx,rx,ux;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(fx+rx*u.x+ux*u.y);vec3 c=sky(d);if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.6;float n=ns(p)*.5+ns(p*2.1)*.28+ns(p*4.3)*.15+ns(p*9.)*.07;c=mix(c,uCloud*(1.-.25*uCl*n),smoothstep(mix(.5,.05,uCl),mix(.8,.45,uCl),n)*mix(.75,.95,uCl)*smoothstep(.02,.2,d.y));}o=vec4(c,1.);}`);

let BUFS=null,BUFS_=null;
const b64=(s,C)=>{if(typeof s!='string')return s;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
const buf=(t,d)=>{const b=gl.createBuffer();if(BUFS)BUFS.push(b);gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
function meshM(m){const v=gl.createVertexArray();gl.bindVertexArray(v);
 const at=(i,d,n,ty,no)=>{buf(gl.ARRAY_BUFFER,d);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,ty,no,0,0)};
 const p=b64(m.p,Int16Array),p4=new Int16Array(p.length/3*4);for(let i=0;i<p.length/3;i++)for(let k=0;k<3;k++)p4[i*4+k]=p[i*3+k];
 gl.bindBuffer(gl.ARRAY_BUFFER,buf(gl.ARRAY_BUFFER,p4));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,8,0);
 at(1,b64(m.n,Int8Array),4,gl.BYTE,true);at(2,b64(m.t,Uint16Array),2,gl.UNSIGNED_SHORT,true);
 const i=b64(m.i,Uint16Array);buf(gl.ELEMENT_ARRAY_BUFFER,i);gl.bindVertexArray(null);return{v,n:i.length,q:m.q,ix:1}}
class Geo{constructor(){this.a=[]}
 tri(a,b,c,k){const n=norm(cross(sub(b,a),sub(c,a)));for(const p of[a,b,c])this.a.push(p[0],p[1],p[2],n[0],n[1],n[2],k[0],k[1],k[2],k[3]||0)}
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 // caixa orientada: centro na base, eixo f (frente) e r (lado)
 box(x,y,z,h,l,H,w,k,top){const c=cos(h),s=-sin(h),P=(a,b,e)=>[x+c*a*l/2-s*e*w/2,y+b*H,z+s*a*l/2+c*e*w/2];
  const q=(a,b,c2,d,k2)=>this.quad(P(...a),P(...b),P(...c2),P(...d),k2);
  q([-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1],top||k);q([-1,0,1],[1,0,1],[1,1,1],[-1,1,1],k);q([1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1],k);q([1,0,1],[1,0,-1],[1,1,-1],[1,1,1],k);q([-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1],k)}
 done(){const v=gl.createVertexArray();gl.bindVertexArray(v);buf(gl.ARRAY_BUFFER,new Float32Array(this.a));[[0,3,0],[1,3,12],[2,4,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);return{v,n:this.a.length/10,q:1}}}
const draw=m=>{gl.bindVertexArray(m.v);m.ix==2?gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0):m.ix?gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0):gl.drawArrays(gl.TRIANGLES,0,m.n)};

// ---------- pista ----------
// sky: horizonte, topo, sol, ambiente, nuvem, neblina. rel: [fração da volta, altura]. rain: chance de chuva
const TRACKS=[
 {id:'vale',name:'Vale Kitsune',info:'colinas e bosques',wall:16.5,rain:.3,hill:1,mt:1,trees:2300,rel:[[.11,6],[.235,14],[.36,4],[.47,-2],[.6,7],[.74,18],[.89,8],[.98,1]],sky:{hor:[.80,.89,.94],top:[.23,.52,.82],sun:[1,1,1],amb:[1,1,1],cloud:[1,1,1],fog:1500},cp:[[-330,0],[-120,0],[110,0],[320,0],[440,25],[485,110],[440,200],[330,225],[255,290],[290,385],[410,430],[440,540],[340,610],[170,580],[70,470],[0,340],[-110,295],[-185,370],[-215,500],[-330,570],[-470,510],[-515,370],[-440,265],[-425,175],[-500,105],[-455,15]]},
 {id:'porto',name:'Porto Neon',info:'rua, à noite',wall:12,rain:.35,hill:.06,mt:.25,trees:260,night:1,city:1,rel:[[.3,1.5],[.6,3],[.85,1]],sky:{hor:[.10,.105,.17],top:[.018,.024,.06],sun:[.26,.27,.34],amb:[.62,.62,.74],cloud:[.12,.12,.17],fog:1100},cp:[[-330,0],[-120,0],[110,0],[320,0],[415,3],[452,28],[458,75],[455,150],[432,184],[380,192],[330,196],[300,226],[297,280],[318,318],[370,326],[430,332],[462,362],[466,410],[462,455],[430,486],[380,492],[250,492],[170,488],[134,456],[128,400],[120,330],[86,298],[20,294],[-40,298],[-74,330],[-80,390],[-88,442],[-122,472],[-200,476],[-290,474],[-340,450],[-356,400],[-360,330],[-388,288],[-440,274],[-490,250],[-508,200],[-508,110],[-496,42],[-440,5]]},
 {id:'serra',name:'Serra Alta',info:'rápida, com muita subida',wall:16.5,rain:.35,hill:1.9,mt:2.1,trees:2500,pine:1,rel:[[.14,9],[.36,33],[.52,40],[.66,25],[.82,9],[.95,2]],sky:{hor:[.95,.84,.70],top:[.30,.47,.72],sun:[1.12,.93,.70],amb:[.92,.88,.90],cloud:[1,.95,.89],fog:1700},cp:[[-330,0],[-120,0],[110,0],[320,0],[470,18],[590,95],[610,225],[520,320],[400,365],[345,460],[365,570],[300,680],[150,705],[30,635],[-25,510],[-120,440],[-240,465],[-310,570],[-430,650],[-560,600],[-605,460],[-550,330],[-575,200],[-545,75],[-450,10]]},
 {id:'baia',name:'Baía dos Ventos',info:'litoral, sempre pode chover',wall:16.5,rain:.7,hill:.55,mt:.8,trees:1500,sea:1,rel:[[.2,5],[.42,2],[.6,1],[.78,6],[.93,2]],sky:{hor:[.79,.89,.95],top:[.17,.50,.83],sun:[1.05,1.03,.98],amb:[1.03,1.03,1.04],cloud:[1,1,1],fog:1600},cp:[[-330,0],[-120,0],[110,0],[320,0],[430,8],[505,65],[525,160],[475,240],[385,262],[325,320],[335,410],[290,480],[190,495],[115,440],[55,365],[-45,350],[-110,405],[-200,440],[-300,400],[-345,305],[-425,240],[-505,180],[-515,90],[-455,14]]}];
let TK=TRACKS[0],LEN=0,WALL=16.5;const STEP=3,HW=7;let N,PX,PZ,TX,TZ,K,LN,VL,KL;
function mkPath(CP){const raw=[],n=CP.length;for(let i=0;i<n;i++){const[a,b,c,d]=[0,1,2,3].map(k=>CP[(i+k)%n]);
  const t0=0,t1=t0+sqrt(hypot(b[0]-a[0],b[1]-a[1])),t2=t1+sqrt(hypot(c[0]-b[0],c[1]-b[1])),t3=t2+sqrt(hypot(d[0]-c[0],d[1]-c[1]));
  for(let s=0;s<60;s++){const t=t1+(t2-t1)*s/60,L=(p,q,x,y)=>[0,1].map(k=>((y-t)*p[k]+(t-x)*q[k])/(y-x));const A1=L(a,b,t0,t1),A2=L(b,c,t1,t2),A3=L(c,d,t2,t3);raw.push(L(L(A1,A2,t0,t2),L(A2,A3,t1,t3),t1,t2))}}
 let len=0;const cum=raw.map((p,i)=>{const o=len,q=raw[(i+1)%raw.length];len+=hypot(q[0]-p[0],q[1]-p[1]);return o});N=floor(len/STEP);
 PX=new Float64Array(N);PZ=new Float64Array(N);let j=0;for(let i=0;i<N;i++){const s=i*len/N;while(j<raw.length-1&&cum[j+1]<=s)j++;const q=raw[(j+1)%raw.length],e=(j+1<raw.length?cum[j+1]:len),t=(s-cum[j])/(e-cum[j]);PX[i]=lerp(raw[j][0],q[0],t);PZ[i]=lerp(raw[j][1],q[1],t)}
 TX=new Float64Array(N);TZ=new Float64Array(N);K=new Float64Array(N);
 for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,l=hypot(PX[b]-PX[a],PZ[b]-PZ[a]);TX[i]=(PX[b]-PX[a])/l;TZ[i]=(PZ[b]-PZ[a])/l}
 for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N;K[i]=wrap(atan2(TZ[b],TX[b])-atan2(TZ[a],TX[a]))/(4*STEP)}
}
const ix=i=>((i%N)+N)%N;
// Acerto: asa e marchas vão de -2 a 2. Asa dá curva e tira reta; marcha curta arranca e corta antes.
const BASE={neon:{df:.96,drag:.86},white:{df:1.05,drag:1.04},flecha:{df:.98,drag:.79,pow:1.04,lim:2.6},aero:{df:1.12,drag:.98,pow:1.03,mu:1.01},bravo:{df:1,drag:.86,pow:1.05,mu:1.005},fator:{df:1.05,drag:.90,pow:1.05,mu:1.01},kitsune:{df:1.08,drag:.90,pow:1.06,mu:1.015}};
// carros à venda e equipes que oferecem contrato (team): vitórias exigidas, corridas e salário por corrida
const CARS=[{k:'neon',name:'Carro 01',price:0,info:'o seu primeiro carro'},{k:'white',name:'Carro V',price:8000,info:'melhor na curva'},{k:'flecha',name:'Flecha',price:45000,info:'feito para a reta'},{k:'aero',name:'Aero',price:60000,info:'gruda na curva'},
 {k:'bravo',name:'Bravo',team:1,wins:3,races:10,pay:700,info:'contrato de equipe'},{k:'fator',name:'Fator Extremo',team:1,wins:8,races:12,pay:1100,info:'contrato de equipe'},{k:'kitsune',name:'Kitsune Racing',team:1,wins:15,races:15,pay:1700,info:'contrato de equipe'}];
const carOf=k=>CARS.find(c=>c.k==k),PAINT={c_car:500,c_eng:300,c_line:200,c_crew:200},LOSE=5,SECS=4;
const TYRE={S:{name:'Macio',mu:1.05,wear:.36,c:'#ff3b2f'},M:{name:'Médio',mu:1,wear:.2,c:'#ffd21f'},H:{name:'Duro',mu:.965,wear:.125,c:'#ffffff'},R:{name:'Chuva',mu:1,wear:.16,c:'#3b9bff'}};
// corrida longa: voltas que um tanque cheio aguenta e quanto o pneu poupa em cada distância
const NC=15,ME=9,TANK={3:3.7,5:3.6,10:6.5,20:9,30:12,50:16.5},WK={3:1,5:1,10:1,20:.75,30:.55,50:.4},tankL=()=>TANK[S.laps],wearK=()=>WK[S.laps],stops=()=>Math.ceil(S.laps/tankL())-1;
// Loja: mesmo modelo 3D, muda nome, cor e desempenho
const ENGINE=[{name:'Kitsune K1',price:0,pow:1,cap:0,hit:1},{name:'Kitsune K2',price:2500,pow:1.045,cap:.3,hit:.85},{name:'Kitsune K3',price:7000,pow:1.09,cap:.6,hit:.7},{name:'Kitsune K4',price:16000,pow:1.14,cap:1,hit:.55}];
const LINE=[{name:'Street',price:0,mu:1,wear:1,hit:1},{name:'Sport',price:2000,mu:1.02,wear:.9,hit:.85},{name:'Pro',price:6000,mu:1.04,wear:.8,hit:.7},{name:'Apex',price:14000,mu:1.06,wear:.7,hit:.55}];
const CREW=[{name:'Novata',price:0,t:6},{name:'Regional',price:1800,t:4.5},{name:'Profissional',price:5000,t:3.2},{name:'Elite',price:12000,t:2.3}];
const spec=(kind,wing=0,gear=0,eng=0,tl=0)=>({pow:ENGINE[eng].pow*(BASE[kind].pow||1),km:BASE[kind].mu||1,eh:ENGINE[eng].hit,tl:LINE[tl],df:.0055*BASE[kind].df*(1+.08*wing),drag:.00133*BASE[kind].drag*(1+.22*wing),gear,lim:(BASE[kind].lim||0)*.6+97+gear*5+ENGINE[eng].cap});
// aderência na água: pneu liso sofre na pista molhada e nas poças; o de chuva gasta rápido no seco
const wetMu=c=>{const w=WX.w,p=(c.pw||0)*sm(.3,.75,w);return c.ty=='R'?(.85-.04*w)*(1-.09*p):(1-.40*w**1.15)*(1-.34*p)};
const muOf=c=>(1-.045*(c.fuel||0))*wetMu(c)*TYRE[c.ty].mu*c.sp.tl.mu*c.sp.km*(1-min(.32,.1*c.wear*c.wear))*(1-.13*(c.flats||0))*(c.dm?1-.085*(c.dm.off[0]+c.dm.off[1])-.03*min(1,max(...c.dm.wing))-.07*min(1,abs(c.dm.susp)):1);
const grip=(c,v)=>c.mu*(25+c.sp.df*v*v),brakeA=v=>24+.0045*v*v;
// torque dos motores no online: K2 1%, K3 2% e K4 3%. Some perto da velocidade final, que é igual para todos
const TORQ=[0,.01,.02,.03];
const accelA=(c,v)=>{const p=c.sp,tq=p.tq?1+p.tq*clamp((92-v)/8,0,1):1,d=c.dr||0,kg=1-.11*(c.fuel||0),L=p.lim+d*3+(c.boost?5:0),G=9.8*(c.sl||0);return kg*(tq*min((c.boost?12.6:11)*(1+.0004*v*v)*(1-.03*p.gear)*min(1.08,c.mu)*(1+(p.pow-1)*.6),937*p.pow*(c.em||1)*(c.dm?1-.32*c.dm.eng:1)*(1-.022*p.gear)/max(v,1))*clamp((L-v)/1.5,0,1)-p.drag*(1-.36*d)*v*v)-G};
function mkLine(){
 LN=new Float64Array(N);for(const s of[32,16,8,4])for(let it=0;it<260;it++)for(let i=0;i<N;i++){const a=ix(i-s),b=ix(i+s);
  const X=j=>PX[j]-TZ[j]*LN[j],Z=j=>PZ[j]+TX[j]*LN[j];const dx=(X(a)+X(b))/2-X(i),dz=(Z(a)+Z(b))/2-Z(i);LN[i]=clamp(LN[i]+(-TZ[i]*dx+TX[i]*dz)*.6,-5.2,5.2)}
 KL=new Float64Array(N);for(let i=0;i<N;i++){const P=j=>[PX[ix(j)]-TZ[ix(j)]*LN[ix(j)],PZ[ix(j)]+TX[ix(j)]*LN[ix(j)]],[a,b,c]=[P(i-4),P(i),P(i+4)];
  KL[i]=abs(wrap(atan2(c[1]-b[1],c[0]-b[0])-atan2(b[1]-a[1],b[0]-a[0])))/((hypot(b[0]-a[0],b[1]-a[1])+hypot(c[0]-b[0],c[1]-b[1]))/2)}
}
// velocidade ideal em cada ponto para uma dada pressão aerodinâmica
let vlC={};function speeds(df){const id=df.toFixed(6);if(vlC[id])return vlC[id];const V=new Float64Array(N);for(let i=0;i<N;i++){const k=KL[i]-df*.88;V[i]=min(104,k>0?sqrt(25*.88/k):112)}
 for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const v=V[ix(i+1)];V[i]=min(V[i],sqrt(v*v+2*brakeA(v)*.72*STEP))}return vlC[id]=V}
const at=(s,n)=>{const f=((s/STEP)%N+N)%N,i=floor(f),j=ix(i+1),t=f-i,tx=lerp(TX[i],TX[j],t),tz=lerp(TZ[i],TZ[j],t);return[lerp(PX[i],PX[j],t)-tz*n,lerp(PZ[i],PZ[j],t)+tx*n,tx,tz]};
const sample=(A,s)=>{const f=((s/STEP)%N+N)%N,i=floor(f);return lerp(A[i],A[ix(i+1)],f-i)};
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// faixa de box: entra em PIT.a, sai em PIT.b, muro entre a pista e os boxes
const PIT={a:40,b:330,wall:11.6,lane:20,box:24.5,v:27.8};
const outer=s=>WALL+(29-WALL)*sm(8,38,s)*(1-sm(348,400,s)),boxS=i=>START-100+i*13;
const START=60*3; // linha de chegada (m a partir do primeiro ponto)
const distTrack=(x,z)=>{let m=1e9;for(let i=0;i<N;i+=4)m=min(m,(PX[i]-x)**2+(PZ[i]-z)**2);return sqrt(m)};

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

// ---------- relevo ----------
// altura do asfalto ao longo da volta (m, m); a reta dos boxes é plana
let HY,BK,PUD=[];
function mkRelief(){const HP=[[0,0],[440,0],...TK.rel.map(([f,h])=>[440+f*(LEN-630),h]),[LEN-90,0],[LEN,0]];HY=new Float64Array(N);BK=new Float64Array(N);
 for(let i=0;i<N;i++){const s=i*STEP;let k=0;while(k<HP.length-2&&HP[k+1][0]<=s)k++;const[a,b]=[HP[k],HP[k+1]];HY[i]=lerp(a[1],b[1],sm(a[0],b[0],s));let q=0;for(let j=-9;j<=9;j++)q+=K[ix(i+j)];BK[i]=clamp(-q/19*2,-.055,.055)*sm(440,560,s)*(1-sm(LEN-190,LEN-90,s))*(TK.city?.3:1)}
 for(let r=0;r<12;r++){const o=HY.slice();for(let i=0;i<N;i++)if(i>150&&i<N-34)HY[i]=(o[ix(i-1)]+2*o[i]+o[ix(i+1)])/4}
 // poças: preferem os pontos baixos e o lado de dentro da inclinação
 PUD=[];for(let t=0;t<900&&PUD.length<30;t++){const s=rnd()*(LEN-60)+20,i=ix(floor(s/STEP)),lo=(HY[ix(i-22)]+HY[ix(i+22)])/2-HY[i];if(rnd()>.25+lo*.9)continue;if(PUD.some(p=>abs(p[0]-s)<38))continue;const b=BK[i];PUD.push([s,clamp((rnd()*2-1)*5.4-Math.sign(b)*(abs(b)>.02?2.2:0),-5.8,5.8),8+rnd()*15,1.5+rnd()*2])}}
const pud=(s,n)=>{let m=0;s=((s%LEN)+LEN)%LEN;for(const p of PUD){const a=(s-p[0])/p[2],b=(n-p[1])/p[3];if(a>1||a<-1||b>1||b<-1)continue;m=max(m,1-a*a-b*b)}return m};
const gy=(s,n)=>{const f=((s/STEP)%N+N)%N,i=floor(f),j=ix(i+1),t=f-i;return lerp(HY[i],HY[j],t)+n*lerp(BK[i],BK[j],t)};
const vn=(x,z)=>{const h=(a,b)=>{const q=sin(a*127.1+b*311.7)*43758.5453;return q-floor(q)},i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b)};
// terreno em volta: acompanha a pista de perto e vira morro ao longe
function terr(x,z){let a=0,b=0,m=1e9;for(let i=0;i<N;i+=4){const d=(PX[i]-x)**2+(PZ[i]-z)**2,w=1/((d+40)**2);a+=HY[i]*w;b+=w;if(d<m)m=d}const d=sqrt(m),far=sm(45,230,d);
 const pit=sm(-372,-352,x)*(1-sm(105,125,x))*sm(-2,8,z)*(1-sm(50,72,z));
 return[a/b-.55*max(1-sm(21,34,d),pit)+(far*((vn(x/170,z/170)-.35)*46+(vn(x/60,z/60)-.5)*10)*TK.hill+sm(24,60,d)*(vn(x/38,z/38)-.5)*2.2*min(1,TK.hill*2))*(1-pit)-(TK.sea?sm(525,625,z)*sm(18,60,d)*(16+a/b):0),d]}

// ---------- texturas desenhadas ----------
function mkTex(c,rep,mip=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// ruído: R fino, G médio, B grosso, A manchas; repete sem emenda
const NOISE=(()=>{const n=256,d=new Uint8Array(n*n*4),lay=(cell,ch)=>{const m=n/cell,g=Array.from({length:m*m},()=>rnd());for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=x/cell,fy=y/cell,i=floor(fx),j=floor(fy),u=fx-i,v=fy-j,a=u*u*(3-2*u),b=v*v*(3-2*v),G=(p,q)=>g[(q%m)*m+p%m];d[(y*n+x)*4+ch]=255*lerp(lerp(G(i,j),G(i+1,j),a),lerp(G(i,j+1),G(i+1,j+1),a),b)}};lay(1,0);lay(4,1);lay(16,2);lay(32,3);
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t})();
// placas, em uma imagem de 2048x1536: seis muretas (8:1), Neon Apex, números, seis painéis inteiros (4:1) e janelas
let ADS=null;const stripUV=k=>[k%2*.5+.002,(k>>1)/12+.002,k%2*.5+.498,((k>>1)+1)/12-.002],bigUV=k=>[k%2*.5+.002,(2+(k>>1))/6+.002,k%2*.5+.498,(3+(k>>1))/6-.002],numUV=k=>[.5+k*.0625+.001,3/12+.002,.5+k*.0625+.0615,4/12-.002],WINUV=[0,5/6+.004,.5,.998];
async function loadAds(){const[c,x]=canvas(2048,1536),im=new Image();im.src=window.ADSIMG;await im.decode();x.drawImage(im,0,0);window.ADSIMG=null;try{await Promise.race([document.fonts.load('800 92px "Saira Condensed"'),new Promise(k=>setTimeout(k,2500))])}catch{}const F='"Saira Condensed","Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';
 x.fillStyle='#14171a';x.fillRect(0,384,1024,128);x.fillStyle='#f7b718';x.font='italic 800 104px '+F;x.fillText('NEON APEX',512,452,900);
 ['150','100','50'].forEach((t,i)=>{const X=1024+i*128;x.fillStyle='#fff';x.fillRect(X,384,128,128);x.fillStyle='#d8261c';x.fillRect(X,384,128,16);x.fillStyle='#14171a';x.font='800 84px '+F;x.fillText(t,X+64,456,110)});
 x.fillStyle='#e9ecee';x.fillRect(0,1280,1024,256);for(let i=0;i<16;i++)for(let j=0;j<2;j++){const g=x.createLinearGradient(0,1288+j*124,0,1392+j*124);g.addColorStop(0,'#86a9bd');g.addColorStop(1,'#2d4450');x.fillStyle=g;x.fillRect(i*64+4,1296+j*124,56,92);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i*64+4,1296+j*124,18,92)}ADS=mkTex(c,false)}
// torcida: fileira que se repete
const CROWD=(()=>{const[c,x]=canvas(2048,128),K=['#e8e4da','#c4281f','#e0a81c','#0b7f8a','#2d5fb0','#2a2e33','#f1f1ee','#d9803a','#5b6b7a','#7a2f55'],P=['#e2b48f','#c98f68','#8a5a3c','#5a3a28'];x.fillStyle='#4a5258';x.fillRect(0,0,2048,128);for(let r=0;r<2;r++)for(let i=0;i<52;i++){if(rnd()<.1)continue;const X=i*39.4+rnd()*9+r*18,Y=52+r*18+rnd()*9,k=K[floor(rnd()*K.length)];x.fillStyle=k;x.beginPath();x.ellipse(X+18,Y+52,17,44,0,0,7);x.fill();if(rnd()<.22){x.strokeStyle=k;x.lineWidth=8;x.beginPath();x.moveTo(X+6,Y+26);x.lineTo(X-2,Y-22);x.moveTo(X+30,Y+26);x.lineTo(X+38,Y-22);x.stroke()}x.fillStyle=P[floor(rnd()*4)];x.beginPath();x.arc(X+18,Y-4,11,0,7);x.fill();x.fillStyle=rnd()<.4?k:['#2b1d14','#1b1b1d','#7a5230'][floor(rnd()*3)];x.beginPath();x.arc(X+18,Y-7,11.5,PI,0);x.fill()}const t=mkTex(c,true);return t})();
// árvores: 2 copas largas, 1 pinheiro, 1 cipreste
const TREES=(()=>{const[c,x]=canvas(1280,512),leaf=(X,Y,r,h,l)=>{x.fillStyle=`hsl(${h} ${34+rnd()*16}% ${l}%)`;x.beginPath();x.ellipse(X,Y,r,r*.62,rnd()*3,0,7);x.fill()};
 for(let v=0;v<2;v++){const X=v*256+128;x.strokeStyle='#4b3b2c';x.lineCap='round';x.lineWidth=15;x.beginPath();x.moveTo(X,512);x.lineTo(X+4,300);x.stroke();x.lineWidth=7;for(const a of[-60,-30,35,62]){x.beginPath();x.moveTo(X+2,390-abs(a)*.6);x.lineTo(X+a,250);x.stroke()}
  const B=Array.from({length:v?9:12},(_,i)=>{const a=rnd()*2*PI,r=sqrt(rnd());return[X+cos(a)*r*(v?56:72),(v?170:190)+sin(a)*r*(v?105:82),42+rnd()*20]});B.sort((a,b)=>b[1]-a[1]);for(let p=0;p<3;p++)for(const[bx,by,R]of B)for(let i=0;i<190;i++){const a=rnd()*2*PI,r=sqrt(rnd())*R,lx=bx+cos(a)*r,ly=by+sin(a)*r*.88;leaf(clamp(lx,X-120,X+120),max(8,ly),3+rnd()*4.5,82+rnd()*26+v*8,13+p*5+(1-(ly-by+R)/(2*R))*15+rnd()*5)}}
 {const X=640;x.strokeStyle='#4a3626';x.lineWidth=12;x.beginPath();x.moveTo(X,512);x.lineTo(X,60);x.stroke();for(let y=470;y>14;y-=5){const w=(y-6)/470*112*(.72+.28*abs(sin(y*.19)));for(let i=0;i<w*.9;i++){const o=(rnd()*2-1)*w;x.strokeStyle=`hsl(${118+rnd()*24} ${26+rnd()*14}% ${11+rnd()*12+(o<0?5:0)}%)`;x.lineWidth=2.6;x.beginPath();x.moveTo(X+o,y+abs(o)*.16);x.lineTo(X+o*1.07+(rnd()-.5)*5,y+abs(o)*.16+11+rnd()*7);x.stroke()}}}
 {const X=896;for(let i=0;i<4200;i++){const t=rnd(),y=20+t*486,w=74*sin(PI*min(1,.1+t*.95))**.7;leaf(X+(rnd()*2-1)*w,y,3+rnd()*4,92+rnd()*24,12+rnd()*15+(1-t)*5)}}
 {const X=1152;x.strokeStyle='#6b5640';x.lineWidth=11;x.beginPath();x.moveTo(X-14,512);x.quadraticCurveTo(X+6,330,X+2,128);x.stroke();x.strokeStyle='#8a7355';x.lineWidth=2;for(let y=140;y<505;y+=11){x.beginPath();x.moveTo(X-9,y);x.lineTo(X+9,y-3);x.stroke()}
  for(let i=0;i<17;i++){const a=-PI*(.02+i/16*.96)+(rnd()-.5)*.12,L=100+rnd()*18,ex=X+cos(a)*L,ey=128+sin(a)*L*.75+38;for(let t=0;t<=1;t+=.022){const bx=(1-t)**2*X+2*t*(1-t)*(X+cos(a)*L*.6)+t*t*ex,by=(1-t)**2*128+2*t*(1-t)*(128+sin(a)*L*1.05)+t*t*(ey+22),w=(26*sin(PI*min(1,t*.9+.12)));x.strokeStyle=`hsl(${84+rnd()*22} ${40+rnd()*14}% ${17+rnd()*15}%)`;x.lineWidth=2.2;for(const q of[-1,1]){x.beginPath();x.moveTo(bx,by);x.lineTo(bx+q*w*.45+cos(a)*8,by+w*.8);x.stroke()}}}}
 const d=x.getImageData(0,0,1280,512),q=d.data;for(let i=0;i<q.length;i+=4)if(q[i+3]<8){q[i]=52;q[i+1]=72;q[i+2]=34}const o=new ImageData(q,1280,512);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);return mkTex(o,false)})();

// fachadas da cidade: cada azulejo tem 8x8 janelas de 3 m
const CITYT=(()=>{const[c,x]=canvas(512,512);x.fillStyle='#23262d';x.fillRect(0,0,512,512);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const on=rnd()<.42;x.fillStyle=on?['#ffd9a0','#fff1d2','#bfe3ff','#ffc676'][floor(rnd()*4)]:['#161a21','#1b2029','#10141a'][floor(rnd()*3)];x.globalAlpha=on?.55+rnd()*.45:1;x.fillRect(i*64+9,j*64+12,46,38);x.globalAlpha=1;if(on&&rnd()<.5){x.fillStyle='rgba(20,22,28,.45)';x.fillRect(i*64+9,j*64+12,46,8+rnd()*20)}x.fillStyle='#2e323a';x.fillRect(i*64+30,j*64+12,3,38)}return mkTex(c,true)})();

// ---------- programas do cenário ----------
const pG=prog(`in vec3 p;in vec3 n;in vec4 t;in vec4 k;in float pd;uniform mat4 VP;out vec3 w,N;out vec4 T,F;out float Pd;void main(){w=p;N=n;T=t;F=k;Pd=pd;gl_Position=VP*vec4(p,1.);}`,
SHADE+`in vec3 w,N;in vec4 T,F;in float Pd;uniform vec2 uRs;uniform vec3 eye;uniform float line;uniform sampler2D RF;uniform float uRF;uniform vec4 uLp[6];uniform float uQ;out vec4 o;
float band(float x,float a,float b){float f=fwidth(x)+.0001;return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
void main(){float s=T.x,n=T.y,an=abs(n),D=length(w-eye);vec3 V=(eye-w)/D,nn=normalize(N);
 vec4 a=texture(NT,w.xz*.011),b=texture(NT,w.xz*.09),d=texture(NT,w.xz*.8);float gr=d.r*.5+d.g*.5-.5,spec=0.;
 // grama
 vec3 g=mix(vec3(.21,.31,.095),vec3(.36,.43,.15),a.b*.55+b.g*.45);g=mix(g,vec3(.47,.44,.23),smoothstep(.56,.86,a.a)*.55);g*=.9+gr*.75*exp(-D/70.)+(b.r-.5)*.22*exp(-D/300.);
 g*=mix(1.,.93+.14*step(.5,fract(s/24.)),step(an,16.)*exp(-D/500.));if(uQ>.5&&an<18.){float z=exp(-D/26.),bo=smoothstep(10.2,7.6,an+(b.g-.5)*1.6+(d.g-.5)*.7);g*=1.+((d.g-.5)*.55+(d.r-.5)*.30)*z;g=mix(g,vec3(.34,.30,.20)*(.8+.45*d.g),bo*.62*(.55+.45*exp(-D/120.)));g=mix(g,g*vec3(1.16,1.10,.82),smoothstep(.5,.75,b.b)*.5);}
 vec3 c=g;
 float kr=n>0.?F.x:F.y,ru=n>0.?F.z:F.w,edge=(b.g-.5)*.9;
 // brita ou área de escape asfaltada
 float gv=smoothstep(.35,.65,ru)*(1.-smoothstep(1.35,1.6,ru))*step(an,40.)*band(an+edge*.5,8.45,14.6);
 vec3 gc=mix(vec3(.56,.49,.38),vec3(.73,.66,.53),d.g*.6+b.r*.4)*(.86+gr*.9*exp(-D/45.)+(b.b-.5)*.2);gc*=.94+.09*sin(n*9.+b.g*5.)*exp(-D/30.);c=mix(c,gc,gv);
 float pav=smoothstep(1.4,1.6,ru)*step(an,40.)*band(an,7.,14.4);
 // asfalto
 vec2 q=vec2(floor(s/31.),floor((n+7.)/4.7));float ph=fract(sin(dot(q,vec2(12.99,78.2)))*43758.5),inP=step(.80,ph);
 float as=.225+(a.b-.5)*.035+(b.g-.5)*.03+gr*.13*exp(-D/38.)+(d.r-.5)*.09*exp(-D/14.);as*=1.-inP*.13;
 vec2 e=vec2(fract(s/31.)*31.,fract((n+7.)/4.7)*4.7);as*=1.-inP*.35*(1.-smoothstep(.02,.09,min(min(e.x,31.-e.x),min(e.y,4.7-e.y))))*exp(-D/60.);
 float cr=texture(NT,vec2(s*.012,n*.05)).g;as*=1.-.35*smoothstep(.014,0.,abs(cr-.5))*step(.55,a.g)*exp(-D/35.);
 float st=texture(NT,vec2(s*.0035,n*.33)).g,rb=exp(-pow((n-T.z)/1.9,2.))*(.17+.2*T.w)*step(an,7.4);as*=1.-rb*(.55+.9*st);
 vec3 ac=vec3(as,as*1.005,as*1.02);if(uQ>.5&&D<140.){float z=exp(-D/16.),z2=exp(-D/6.);as*=1.+(d.r-.5)*.42*z+(d.g-.5)*.38*z;as+=smoothstep(.80,.96,d.r)*.075*z2-smoothstep(.24,.06,d.r)*.05*z2;
  // marcas de pneu: pares finos, mais fortes onde se freia
  float mk=0.;for(int k=0;k<3;k++){float fk=float(k),se=texture(NT,vec2(s*.0019+fk*.37,.11+fk*.23)).b,la=n-T.z-(texture(NT,vec2(s*.0011+fk*.51,.61+fk*.17)).a-.5)*5.;float pr=abs(abs(la)-.79);mk=max(mk,(1.-smoothstep(.07,.17,pr))*smoothstep(.50,.66,se));}
  as*=1.-mk*(.26+.34*T.w)*(.6+.6*b.g)*step(an,7.4)*exp(-D/90.);}
 ac=vec3(as,as*1.005,as*1.02);float road=1.-smoothstep(7.55,7.62,an);road=max(road,F.x>8.?step(0.,n)*step(F.x-9.,n):0.);road=max(road,pav);
 if(pav>.5&&an>8.6)ac=mix(ac,mix(vec3(.05,.34,.38),vec3(.75),step(.5,fract((s+an*1.2)/9.))),step(ru,2.5)*.55*band(an,9.2,13.6)*(.7+.3*b.g));
 c=mix(c,ac,road);
 float dirt=.8+.2*b.g;c=mix(c,vec3(.80,.80,.77)*dirt,band(an,6.62,6.84)*.92*(1.-uQ*.42*smoothstep(.52,.80,d.g*.55+b.g*.45)));
 // zebra
 float kb=smoothstep(.4,.6,kr)*step(kr,2.)*band(an,7.,8.3),sf=fwidth(s)/1.1+.001,sp=abs(fract(s/2.2)-.5)*2.;float red=smoothstep(.5-sf,.5+sf,sp);red=mix(red,.5,clamp(sf*1.4-.4,0.,1.));
 c=mix(c,mix(vec3(.80,.79,.76),vec3(.62,.065,.05),red)*(dirt-.25*smoothstep(7.7,7.1,an)*st),kb);
 // linha ideal
 float ln=line*band(n-T.z,-.17,.17)*step(fract(s/9.),.66);vec3 lc=T.w<.5?mix(vec3(.02,.62,.52),vec3(.95,.62,.04),T.w*2.):mix(vec3(.95,.62,.04),vec3(.88,.09,.05),T.w*2.-1.);c=mix(c,lc,ln*.85);
 // água: asfalto escurece, brilha e as poças viram espelho
 float hard=max(road,kb),pm=smoothstep(.34,.52,Pd*(.62+.75*b.b)+(uW-.6)*.12)*smoothstep(.3,.72,uW)*road;c*=1.-uW*(.34*hard+.14*(1.-hard));c*=1.-.45*pm;
 float fl=0.;if(uQ>.5&&uW>.3){vec2 dw=(b.gb-.5)*.035;vec2 e1=texture(NT,w.xz*.021+dw).ba;fl=texture(NT,vec2(s*.0105,n*.031)+dw).a*.42+e1.x*.16+texture(NT,w.xz*.047+dw*2.).b*.20+b.g*.13+d.g*.09;fl=smoothstep(.527,.615,fl+(uW-.85)*.3+(d.r-.5)*.03)*smoothstep(.35,.75,uW)*road;c*=1.-.22*fl*(1.-pm);}float pf=max(pm,fl*.60);
 // calha de água na beira
 if(uQ>.5&&D<90.&&road<.5&&kr<.4&&ru<2.6){float ca=band(an,7.58,7.94)*exp(-D/70.),fv=smoothstep(.20,.32,abs(fract(s*9.)-.5)),k=1.-smoothstep(.4,1.2,fwidth(s)*9.);c=mix(c,mix(vec3(.27)*(.85+.3*b.g),mix(vec3(.07),vec3(.25),mix(.55,fv,k)),band(an,7.66,7.87)),ca*.9);}
 vec2 rp=texture(NT,w.xz*.23+uT*vec2(.05,.04)).rg+texture(NT,w.xz*.61-uT*vec2(.09,.07)).rg-1.;vec3 nw=normalize(nn+vec3(rp.x,0.,rp.y)*(.018+.10*uR)*exp(-D/60.)*max(uW*.8,pm));
 // anéis das gotas na água, só perto da câmera
 if(uQ>.5&&uR>.05&&D<15.&&pf>.05)for(int k=0;k<2;k++){vec2 z=w.xz*(2.1+1.3*float(k))+float(k)*.5,id=floor(z);float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),t=fract(uT*1.5+h);vec2 dl=fract(z)-(.32+.36*vec2(fract(h*17.),fract(h*31.)));float r=length(dl)+.001,x=(r-t*.30)*22.;nw+=vec3(dl.x,0.,dl.y)/r*sin(x*2.2)*exp(-x*x)*(1.-t)*.20*uR*pf*exp(-D/7.);}nw=normalize(nw);
 float sh=shade(w,nn);vec3 r=reflect(-V,nw);r.y=abs(r.y);spec=hard*(pow(1.-max(dot(nn,V),0.),5.)*.30+pow(max(dot(r,SUN),0.),24.)*.10)*(.6+.8*b.g)*(1.-uW);
 float pool=exp(-pow((fract(s/36.)-.5)*3.,2.)),lp=uNi*(.5+.8*pool)*exp(-max(an-9.,0.)/8.);
 float df=max(dot(nn,SUN),0.)*sh;c*=c*1.65;c=c*(mix(vec3(.30,.31,.28),vec3(.47,.57,.70),nn.y*.5+.5)*uAmb+df*vec3(1.32,1.18,.98)*uSun+lp*vec3(1.05,.95,.80))+spec*mix(vec3(.45,.55,.65)*uAmb,vec3(1.,.93,.82)*uSun,sh*.7);
 vec3 sk=sky(r);sk=mix(sk,uCloud,uCl*.35);sk+=uNi*vec3(1.,.86,.62)*.75*exp(-pow((fract(s/36.)-.5)*8.,2.))*step(an,12.);float fw=.03+.97*pow(1.-max(dot(nw,V),0.),4.);fw=mix(fw,max(fw*1.15,.30),pf);sk*=1.+.22*pf*(1.-uNi);sk+=pm*uNi*vec3(.20,.18,.15);sk*=sk;float kw=clamp(fw*mix(uW*mix(.62,.34,uQ)*hard,1.,pf),0.,1.);
 // o carro refletido: nítido na poça, borrado no asfalto só molhado
 if(uRF>.5){vec2 z=vec2(textureSize(RF,0)),q0=gl_FragCoord.xy/uRs+vec2(rp.x,rp.y*2.)*(.004+.02*uR)*mix(1.6,1.,pm);vec4 m=texture(RF,q0);if(pf<.95){float bl=.035;vec4 g2=(m+texture(RF,q0+vec2(0.,bl))+texture(RF,q0-vec2(0.,bl))+texture(RF,q0+vec2(.004,bl*2.))+texture(RF,q0-vec2(.004,bl*2.)))*.2;m=mix(g2,m,pf);}
  float km=m.a*hard*mix(.42*smoothstep(.3,.8,uW),.80,pf);c=mix(c,sk,kw*(1.-km));c=mix(c,m.rgb*m.rgb/max(m.a,.01),km*mix(.62,.85,pf));}else c=mix(c,sk,kw);
  // luz vermelha: rastro comprido no molhado e um clarão no chão perto da lanterna
  for(int i=0;i<6;i++){if(uLp[i].w<=0.)continue;vec3 q=uLp[i].xyz-w;float d2=dot(q,q);if(d2>4900.)continue;vec3 l=q/sqrt(d2);vec3 rl=reflect(-V,normalize(nn+vec3(rp.x,0.,rp.y)*(.05+.09*uR)));vec2 fd=normalize(V.xz),sd=vec2(-fd.y,fd.x);float la=dot(rl.xz-l.xz,sd),ve=rl.y-l.y;
   float ray=exp(-la*la*mix(420.,1100.,pm))*exp(-ve*ve*mix(22.,90.,pm))*exp(-d2/420.)*smoothstep(.0,.4,dot(rl.xz,l.xz)),near=.07/(d2+.3);if(uLp[i].w>2.5){float fo=uLp[i].w-2.5,g1=texture(NT,w.xz*1.9+rp*.02).r,g2=texture(NT,w.xz*.62).g,gr2=smoothstep(.50,.78,g1)*.9+smoothstep(.62,.9,g1*g2*1.9)*1.6,pool=exp(-d2/1.7)*1.1+exp(-d2/6.)*.20;c+=vec3(1.,.42,.09)*hard*fo*(pool*(.16+gr2*mix(.45,1.25,uW))+ray*exp(-d2/14.)*uW*mix(.7,1.5,pm)*(.34+.75*gr2));c+=vec3(1.,.80,.45)*hard*fo*exp(-d2/.35)*.9;}else c+=(uLp[i].w>1.5?vec3(.03,.22,1.):vec3(1.,.045,.02))*uW*hard*(ray*mix(.42,.95,pm)*(.5+1.*b.g)+near);}
 c=sqrt(c/(1.+c*.25));${FOG}o=vec4(c,1.);}`);
const pT=prog(`in vec3 p;in vec3 n;in vec2 t;uniform mat4 VP;uniform vec3 eye;out vec2 uv;out vec3 w,N;out float v;
void main(){vec3 d=normalize(vec3(eye.x-p.x,0.,eye.z-p.z)),r=vec3(d.z,0.,-d.x);float a=(t.x-.5)*2.;w=p+r*a*n.y*.5+vec3(0.,t.y*n.x,0.);uv=vec2((floor(n.z)+.015+t.x*.97)/5.,1.-t.y);v=fract(n.z);N=normalize(r*a*.9+d*.75+vec3(0.,t.y*1.1-.15,0.));gl_Position=VP*vec4(w,1.);}`,
SHADE+`in vec2 uv;in vec3 w,N;in float v;uniform vec3 eye;uniform sampler2D tx;uniform float dep;out vec4 o;void main(){vec4 c4=texture(tx,uv);if(dep>.5){if(c4.a<.4)discard;o=vec4(1.);return;}
 float al=clamp((c4.a-.38)/max(fwidth(c4.a),.02)+.5,0.,1.);if(al<.1)discard;vec3 c=c4.rgb*mix(vec3(.82,.9,.8),vec3(1.2,1.1,.9),v);c*=c*1.9;float d=max(dot(normalize(N),SUN),0.);
 c*=vec3(.42,.50,.56)*uAmb+d*vec3(1.5,1.35,1.05)*uSun;c=sqrt(c/(1.+c*.25));${FOG}o=vec4(c,al);}`);
const pF=prog(`in vec3 p;in vec2 t;uniform mat4 VP;out vec2 u;out vec3 w;void main(){u=t;w=p;gl_Position=VP*vec4(p,1.);}`,
`in vec2 u;in vec3 w;uniform vec3 eye;out vec4 o;void main(){vec2 q=vec2(u.x+u.y,u.x-u.y)/.16,f=fwidth(q),g=abs(fract(q)-.5);vec2 l=smoothstep(f*1.2+.06,vec2(.03),.5-g);float a=max(l.x,l.y),m=clamp(max(f.x,f.y)*1.5,0.,1.);a=mix(a*.75,.17,m);
 float cb=1.-smoothstep(.02,.05,abs(fract(u.y/1.15)-.5)*1.15);a=max(a,cb*.6*(1.-m*.6));vec3 c=vec3(.56,.59,.61);c*=1.-.45*uNi;float D=length(w-eye);a*=smoothstep(1.,5.,D)*exp(-D/420.);o=vec4(c,a);}`);
const pSea=prog(`in vec3 p;uniform mat4 VP;out vec3 w;void main(){w=p;gl_Position=VP*vec4(p,1.);}`,`uniform sampler2D NT;in vec3 w;uniform vec3 eye;out vec4 o;void main(){vec3 V=eye-w;float D=length(V);V/=D;
 vec2 a=texture(NT,w.xz*.012+uT*vec2(.010,.006)).ba+texture(NT,w.xz*.05-uT*vec2(.02,.028)).gb-1.;vec3 n=normalize(vec3(a.x,0.,a.y)*(.22+.25*uCl)*exp(-D/900.)+vec3(0.,1.,0.)),r=reflect(-V,n);r.y=abs(r.y);float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);
 vec3 c=mix(vec3(.02,.16,.20),vec3(.05,.27,.30),smoothstep(700.,540.,w.z))*uAmb*mix(1.,.6,uCl);c*=c*3.;c=mix(c,pow(sky(r),vec3(2.)),fr*.9)+pow(max(dot(r,SUN),0.),180.)*2.*uSun*(1.-uCl);float fo=smoothstep(.62,.8,texture(NT,vec2(w.x*.02,w.z*.06-uT*.02)).g)*smoothstep(640.,560.,w.z);c+=fo*.35*uAmb;c=sqrt(c/(1.+c*.25));${FOG}o=vec4(c,1.);}`);
// chuva: riscos em uma caixa que acompanha a câmera
const pR=prog(`in vec3 p;in vec2 t;uniform mat4 VP;uniform vec3 eye,vel;out float a;void main(){vec3 B=vec3(26.,16.,26.),q=p*B+vec3(0.,-uT*22.,0.);vec3 w=eye+mod(q-eye,B)-B*.5;vec3 d=vec3(vel.x*-.012,.42,vel.z*-.012);w+=d*t.x;a=smoothstep(13.,5.,length(w-eye))*smoothstep(.4,1.6,length(w-eye));gl_Position=VP*vec4(w,1.);}`,`in float a;out vec4 o;void main(){o=vec4(mix(vec3(.80,.85,.90),vec3(.62,.62,.70),uNi),a*.34);}`);
const RAIN=(()=>{const a=[];for(let i=0;i<1500;i++){const p=[rnd(),rnd(),rnd()];a.push(...p,0,0,...p,1,0)}const v=gl.createVertexArray();gl.bindVertexArray(v);buf(gl.ARRAY_BUFFER,new Float32Array(a));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);return v})();
function drawRain(VP,e){if(WX.r<.03)return;env(pR,VP,e);gl.uniform3fv(pR.u.vel,S.mode=='menu'?[0,0,0]:[me.v*cos(me.h),0,-me.v*sin(me.h)]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(RAIN);gl.drawArrays(gl.LINES,0,2*floor(1500*min(1,WX.r*1.2)));gl.depthMask(true);gl.disable(gl.BLEND)}
const pD=prog(`in vec3 p;uniform mat4 VP;void main(){gl_Position=VP*vec4(p,1.);}`,`out vec4 o;void main(){o=vec4(1.);}`);

// ---------- malhas ----------
let gGround,gTerr,gDetail,gWorld,gAds,gCrowd,gTrees,gFence,gHub,gCubo,gStand,gBase,gCube,gLed,ramp,gCity,gLamp,gSea;let POSTS=[],LAMPS=[],BBS=[];
const rawVAO=(a,lay,idx)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const st=lay.reduce((q,l)=>q+l[1],0);buf(gl.ARRAY_BUFFER,new Float32Array(a));let o=0;for(const[i,n]of lay){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4);o+=n}if(idx)buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx));gl.bindVertexArray(null);return{v,n:idx?idx.length:a.length/st,q:1,ix:idx?2:0}};
function mkWorld(){ const C=(h,k=0)=>[...rgb(h),k/4];POSTS=[];LAMPS=[];
 // marcações por ponto da pista
 const kf=new Float32Array(N),gR=new Float32Array(N),gL=new Float32Array(N);for(let i=0;i<N;i++){let m=0,r=0,l=0;for(let k=-7;k<8;k++)m=max(m,abs(K[ix(i+k)]));for(let k=-14;k<10;k++){r=max(r,-K[ix(i+k)]);l=max(l,K[ix(i+k)])}kf[i]=m>.006?1:0;const ty=floor(i/130)%3==1?2:1;gR[i]=TK.city?3:r>.008?ty:0;gL[i]=TK.city?3:l>.008?ty:0}
 const pitZ=s=>s>=8&&s<=400;
 // fita da pista: cada ponto tem uma seção transversal completa, sem camadas sobrepostas
 {const A=[],I=[],ST=[-18,-16.5,-14.6,-11.5,-8.45,-8.3,-7.65,-7,-5.25,-3.5,-1.75,0,1.75,3.5,5.25,7,7.65,8.3,8.45,11.5,14.6,16.5,18],W=ST.length;
  for(let i=0;i<=N;i++){const j=ix(i),s=i*STEP,sr=j*STEP,ou=outer(sr);for(let k=0;k<W;k++){let n=ST[k];if(abs(n)>8.4)n=Math.sign(n)*(8.45+(abs(n)-8.45)*((n>0?ou:WALL)-8.45)/8.05);const e=k==0||k==W-1,kb=abs(ST[k])==7.65&&kf[j]&&!(n>0&&pitZ(sr));
    const y=HY[j]+n*BK[j]-(e?1:0)+(kb?.075:0);A.push(PX[j]-TZ[j]*n,y,PZ[j]+TX[j]*n);
    const a=ix(j-1),b=ix(j+1),sl=(HY[b]-HY[a])/(2*STEP),m=norm([-(TX[j]*sl-TZ[j]*BK[j]),1,-(TZ[j]*sl+TX[j]*BK[j])]);A.push(...m,s,n,LN[j],clamp((VL[j]-VL[ix(j+3)])/4,VL[j]<62?.5:0,1));
    const pz=pitZ(sr)&&n>0;A.push(pz?9+(sr>=PIT.a&&sr<=PIT.b?PIT.wall:7.4):kf[j],kf[j],pz?0:gR[j],gL[j],abs(n)<8?pud(sr,n):0)}
   if(i<N)for(let k=0;k<W-1;k++){const a=i*W+k,b=a+W;I.push(a,a+1,b,a+1,b+1,b)}}
  gGround=rawVAO(A,[[0,3],[1,3],[2,4],[3,4],[4,1]],I)}
 // terreno
 {const c=11,x0=-900,z0=-420,nx=165,nz=136,A=[],I=[],Y=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)Y[j*nx+i]=terr(x0+i*c,z0+j*c)[0];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const g=(a,b)=>Y[clamp(b,0,nz-1)*nx+clamp(a,0,nx-1)],m=norm([g(i-1,j)-g(i+1,j),2*c,g(i,j-1)-g(i,j+1)]);A.push(x0+i*c,Y[j*nx+i],z0+j*c,...m,0,90,0,0,0,0,0,0,0);if(i<nx-1&&j<nz-1){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}}
  // anel até o horizonte e serra ao fundo
  const cx=0,cz=325,ring=[];for(let r=0;r<7;r++){const R=[600,980,1350,1700,2050,2500,3000][r],row=[];for(let i=0;i<=120;i++){const a=i/120*2*PI,q=vn(cos(a)*4+9,sin(a)*4+9)*.6+vn(cos(a)*11+3,sin(a)*11+7)*.3+vn(cos(a)*27+5,sin(a)*27+2)*.14,x=cx+cos(a)*R*1.35,z=cz+sin(a)*R;row.push([x,(TK.sea&&sin(a)>-.35?lerp([-14,-6,25+40*q,60+150*q,110+330*q,60+120*q,-20][r]*TK.mt,-40,sm(-.35,.05,sin(a))):[-14,-6,25+40*q,60+150*q,110+330*q,60+120*q,-20][r]*(r>1?TK.mt:1))-(r<1?16:0),z])}ring.push(row)}
  for(let r=0;r<6;r++)for(let i=0;i<120;i++){const[a,b,c2,d]=[ring[r][i],ring[r][i+1],ring[r+1][i+1],ring[r+1][i]],b0=A.length/15;const m=norm(cross(sub(d,a),sub(b,a)));if(m[1]<0)for(let k=0;k<3;k++)m[k]*=-1;for(const p of[a,b,c2,d])A.push(...p,...m,0,90,0,0,0,0,0,0,0);I.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
  gTerr=rawVAO(A,[[0,3],[1,3],[2,4],[3,4],[4,1]],I)}
 // pinturas da reta e dos boxes (trecho plano)
 {const g=new Geo(),q=(s,n,l,w,k)=>{const P=(a,b)=>{const p=at(s+a,n+b);return[p[0],.004,p[1]]};g.quad(P(0,w),P(l,w),P(l,0),P(0,0),k)},wh=C('#dcdcd8');
  for(let a=0;a<3;a++)for(let b=0;b<18;b++)q(START+a*.75,-HW+b*14/18,.75,14/18,(a+b)%2?wh:C('#1c1f22'));
  for(let i=0;i<NC;i++){const s=START-8-i*9,n=i%2?3:-3;q(s,n-1.3,.2,2.6,wh);q(s-1.6,n-1.3,1.6,.15,wh);q(s-1.6,n+1.15,1.6,.15,wh)}
  for(let x=PIT.a+4;x<PIT.b-4;x+=4){q(x,17.2,4,.15,wh);if(x%8<4)q(x,22.3,2.4,.12,C('#d9a11a'))}for(const x of[PIT.a,PIT.b])for(let n=12;n<22;n+=1)q(x,n,.6,.6,wh);
  for(let i=0;i<NC;i++){const b=boxS(i),k=C(['#c42a20','#1f58ad','#d29310','#168a73','#7739a6','#e06a9e','#4e5c69','#dcdcd8'][i%8]);q(b-3.3,22.9,6.8,.2,k);q(b-3.3,26.1,6.8,.2,k);q(b+3.3,22.9,.2,3.4,k);q(b-3.3,22.9,.2,3.4,k);q(b-3.3,26.6,6.8,2.3,k)}gDetail=g.done()}
 const w=new Geo(),AD=[],CR=[],FN=[],TR=[];
 const tq=(L,a,b,c,d,u0,v0,u1,v1)=>{const n=norm(cross(sub(b,a),sub(d,a)));[[a,u0,v1],[b,u1,v1],[c,u1,v0],[a,u0,v1],[c,u1,v0],[d,u0,v0]].forEach(([p,u,v])=>L.push(...p,...n,u,v))};
 const PP=(i,n,y=0)=>{const m=ix(i);return[PX[m]-TZ[m]*n,HY[m]+clamp(n,-18,18)*BK[m]+y,PZ[m]+TX[m]*n]};
 // muros com placas e alambrado
 const wc=['#c9ccce','#c2c6c8','#ced0d1'];
 for(const s of[-1,1])for(let i=0;i<N;i++){const sr=i*STEP;if(s>0&&i>30&&i<84)continue;const nw=m=>s>0?outer(ix(m)*STEP):-WALL,P=(m,y,e=0)=>PP(m,nw(m)+e,y),j=i+1,H=1.08,Q=(a,b,c,d,k)=>s>0?w.quad(b,a,d,c,k):w.quad(a,b,c,d,k);
  const blk=floor(i/3),ad=blk%3==0,ex=.03*-s;Q(P(i,-.4),P(j,-.4),P(j,H),P(i,H),C(wc[blk%3],1));Q(P(i,H),P(j,H),P(j,H,s*.45),P(i,H,s*.45),C('#b4b9bc',1));Q(P(j,-.6,s*.45),P(i,-.6,s*.45),P(i,H,s*.45),P(j,H,s*.45),C('#a7adb1',1));
  if(ad){const[a0,v0,a1,v1]=stripUV((blk/3*5+(s>0?3:0))%6),f=i%3,U=q=>lerp(a0,a1,q),u0=U(s>0?1-f/3:f/3),u1=U(s>0?1-(f+1)/3:(f+1)/3);s>0?tq(AD,P(j,.05,ex),P(i,.05,ex),P(i,H-.04,ex),P(j,H-.04,ex),u1,v0,u0,v1):tq(AD,P(i,.05,ex),P(j,.05,ex),P(j,H-.04,ex),P(i,H-.04,ex),u0,v0,u1,v1)}
  const near=[START-40,START+60,START+400,LEN*.5,LEN*.75].some(q=>abs(((sr-q+LEN*1.5)%LEN)-LEN/2)<62)&&(s<0||abs(sr-LEN*.5)<62),fen=near||(s>0?gR:gL)[i]>0;
  if(fen){const e=s*.3;tq(FN,P(i,H,e),P(j,H,e),P(j,4.4,e),P(i,4.4,e),0,3.3,3,0);if(i%2==0){const p=P(i,H,e+s*.06);w.box(p[0],p[1],p[2],atan2(-TZ[i],TX[i]),.09,3.5,.09,C('#8b9297'))}}}
 // muro do box e placas
 for(let x=PIT.a;x<PIT.b;x+=STEP){const p=at(x+1.5,PIT.wall);w.box(p[0],-.2,p[1],atan2(-p[3],p[2]),STEP+.03,1.2,.4,C('#c6cacc',1),C('#b4b9bc',1))}
 // barreiras de pneu na brita
 const tyre=(x,y,z,k)=>{const r=.36,n=7;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[cos(a)*r,sin(a)*r],B=[cos(b)*r,sin(b)*r];for(const[y0,y1,c]of[[0,.42,'#1b1c1e'],[.42,.72,k],[.72,1.1,'#1b1c1e']])w.quad([x+B[0],y+y0,z+B[1]],[x+A[0],y+y0,z+A[1]],[x+A[0],y+y1,z+A[1]],[x+B[0],y+y1,z+B[1]],C(c));w.tri([x+B[0],y+1.1,z+B[1]],[x+A[0],y+1.1,z+A[1]],[x,y+1.04,z],C('#101112'))}};
 for(const s of[-1,1])for(let i=0;i<N;i++){const f=s>0?gR:gL;if(!f[i]||(s>0&&pitZ(i*STEP)))continue;let pk=0;for(let k=-4;k<4;k++)pk=max(pk,-s*K[ix(i+k)]);if(pk<.017)continue;for(let k=0;k<4;k++){const S0=i*STEP+k*.75,p=at(S0,s*(WALL-.42));tyre(p[0],gy(S0,s*(WALL-.42))-.02,p[1],floor(i/3)%2?'#d9dad7':'#0b7f8a')}}
 // placas de distância antes das freadas fortes
 for(let i=0;i<N;i++){const v=VL[i];if(v>VL[ix(i-1)]||v>VL[ix(i+1)])continue;let mx=0;for(let k=0;k<60;k++)mx=max(mx,VL[ix(i-k)]);if(mx-v<24)continue;const s=K[ix(i)]>0?-1:1;[50,100,150].forEach((d,k)=>{const S0=i*STEP-d*.8-12,n=s*9.6;if(s>0&&pitZ(((S0%LEN)+LEN)%LEN))return;const p=at(S0,n),y=gy(S0,n),h=atan2(-p[3],p[2]),R=[-p[3],p[2]],o=.45,A=q=>[p[0]+R[0]*q,0,p[1]+R[1]*q];w.box(p[0],y-.1,p[1],h,.07,.75,.07,C('#5d656b'));const a=A(-o),b=A(o);tq(AD,[a[0],y+.6,a[2]],[b[0],y+.6,b[2]],[b[0],y+1.5,b[2]],[a[0],y+1.5,a[2]],...numUV(2-k))})}
 // arquibancadas
 let nS=0;const stand=(s,side,len)=>{const p=at(s,side*(WALL+13));if(distTrack(p[0],p[1])<WALL+10)return;const y0=gy(s,side*17),h=atan2(-p[3],p[2]),fx=p[2],fz=p[3],rx=-fz*side,rz=fx*side,V=(a,o,y)=>[p[0]+rx*o+fx*a,y0+y,p[1]+rz*o+fz*a];
  for(let r=0;r<11;r++){const o=-8+r*1.45,y=1.5+r*.82;w.box(p[0]+rx*o,y0-3,p[1]+rz*o,h,len,y+3,1.45,C('#a9afb3',1));const a=-len/2+.3,b=len/2-.3,z=o-.15,u=rnd();const q=[V(a,z,y),V(b,z,y),V(b,z,y+1.12),V(a,z,y+1.12)];side<0?tq(CR,q[0],q[1],q[2],q[3],u,.0,u+len/21,1):tq(CR,q[1],q[0],q[3],q[2],u,0,u+len/21,1)}
  const f=V(0,-9,0);w.box(f[0],y0-3,f[2],h,len,4.4,.3,C('#0b7f8a'));for(const e of[-1,1]){const q=V(e*(len/2+.2),-.6,0);w.box(q[0],y0-3,q[2],h,.35,14.4,17,C('#8f979c',1))}
  const ro=V(0,-.6,0);w.box(ro[0],y0+14,ro[2],h,len+3,.35,20,C('#e3e6e7'),C('#c9ced1'));for(let a=-len/2+4;a<=len/2-4;a+=(len-8)/4){const q=V(a,8,0);w.box(q[0],y0,q[2],h,.4,14,.4,C('#6d757b'));const e=V(a,-.6,0);w.box(e[0],y0+13.5,e[2],h,.3,.5,19,C('#7c858b'))}
  for(let q=0;q<2;q++){const A=V(-14.2+q*14.4,-10.75,14.05),B=V(-.2+q*14.4,-10.75,14.05),uv=stripUV(nS++%6);side<0?tq(AD,A,B,[B[0],B[1]+1.85,B[2]],[A[0],A[1]+1.85,A[2]],...uv):tq(AD,B,A,[A[0],A[1]+1.85,A[2]],[B[0],B[1]+1.85,B[2]],...uv)}};
 stand(START-40,-1,70);stand(START+60,-1,70);stand(START+400,-1,46);stand(LEN*.5,1,46);stand(LEN*.75,-1,46);
 // prédio dos boxes
 {const p=at(START-10,36.5),h=atan2(-p[3],p[2]),X=p[0],Z=p[1];w.box(X+1,-1,Z,h,200,9,14,C('#d5d9db',1),C('#8f979c',1));w.box(X+1,3.5,Z-7.6,h,201,.35,2.4,C('#eceeef'));w.box(X+1,8,Z-6.2,h,201,.9,1.2,C('#0b7f8a'));
  for(let i=0;i<NC;i++){const D=X+boxS(i)-START+10;const ab=i%6==4;w.box(D,0,Z-7.05,h,8.4,3.3,.3,C(ab?'#23282c':'#9aa3a8',ab?0:.4));for(const q of[-4.35,4.35])w.box(D+q,0,Z-7.12,h,.3,3.45,.34,C('#6c757b'));w.box(D,3.3,Z-7.12,h,9,.22,.34,C('#6c757b'));if(!ab)w.box(D,0,Z-7.22,h,8.4,.12,.1,C('#30363b'));w.box(D+4.95,.75,Z-7.16,h,.26,.62,.22,C('#c2241a'));
   const a=[D+5.6,4.1,Z-7.06],b=[D-5.6,4.1,Z-7.06];tq(AD,a,b,[b[0],7.8,b[2]],[a[0],7.8,a[2]],...WINUV);tq(AD,[D+4,4.9,Z-7.14],[D-4,4.9,Z-7.14],[D-4,6.9,Z-7.14],[D+4,6.9,Z-7.14],...bigUV(i%6))}
  for(let i=0;i<6;i++)w.box(X-70+i*28,8,Z+1,h,7,1.6,5,C('#aab0b4',1))}
 // pórtico de largada
 {const p=at(START+4,0),h=atan2(-p[3],p[2]);for(const s of[-1,1]){const e=at(START+4,s<0?-15.6:12.7);w.box(e[0],0,e[1],h,.9,8.6,.9,C('#30363b'))}w.box(p[0],7,p[1],h,1.1,1.9,33,C('#171b1f'));const x=p[0]-.58;tq(AD,[x,7.12,-6.6],[x,7.12,6.6],[x,8.78,6.6],[x,8.78,-6.6],...stripUV(6));tq(AD,[x+1.16,7.12,6.6],[x+1.16,7.12,-6.6],[x+1.16,8.78,-6.6],[x+1.16,8.78,6.6],...stripUV(6))}
 // tufos de grama na beira, com sorteio próprio para não mudar o resto da pista
 {const G=[],H=(a,b)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)};GRk=[0];
  for(let i=0;i<N;i++){const sr=i*STEP;for(const sd of[-1,1]){const f=sd>0?gR:gL;if(sd>0&&pitZ(sr)||f[i]||kf[i])continue;for(let k=0;k<44;k++){const a=H(i,k+sd*9),b=H(k+sd*5,i*1.7),c=H(i+k*31,sd*3),S0=sr+a*STEP,n=sd*(8.02+b*b*5.4),p=at(S0,n),h=.10+c*c*.17;G.push(p[0],gy(S0,n)+h*.46,p[1],h,H(i*3+k,7))}}GRk.push(G.length/5)}
  gTuf=G.length?rawVAO(G,[[0,3],[2,2]]):null}
 // passarela sobre a pista
 {const S0=LEN*.605,p=at(S0,0),y=gy(S0,0),h=atan2(-p[3],p[2]);for(const s of[-1,1]){const e=at(S0,s*18.6);w.box(e[0],y-3,e[1],h,2.2,10.2,1.2,C('#aeb4b8',1))}w.box(p[0],y+6.6,p[1],h,3,2,39,C('#d8261c'));for(const e of[-1,1])for(let q=0;q<2;q++){const n0=-13.8+q*13.9,a=at(S0+e*1.53,n0),b=at(S0+e*1.53,n0+13.7),A=[a[0],y+6.75,a[1]],B=[b[0],y+6.75,b[1]],[P0,P1]=e<0?[A,B]:[B,A];tq(AD,P0,P1,[P1[0],y+8.45,P1[2]],[P0[0],y+8.45,P0[2]],...stripUV([1,0,5,2][(e+1)+q]))}}
 // painéis grandes de frente para quem chega nas curvas
 const BB=[];{const cand=[];for(let i=0;i<N;i++){const v=VL[i];if(v>VL[ix(i-1)]||v>VL[ix(i+1)])continue;let mx=0;for(let k=0;k<70;k++)mx=max(mx,VL[ix(i-k)]);if(mx-v>9)cand.push([mx-v,i])}cand.sort((a,b)=>b[0]-a[0]);
  for(const[,i]of cand){if(BB.length>=9)break;const m=ix(i-8),tx=TX[m],tz=TZ[m];for(let d=34;d<150;d+=5){const x=PX[m]+tx*d,z=PZ[m]+tz*d,rx=-tz,rz=tx,h=9.2;if([-1,0,1].some(q=>distTrack(x+rx*h*q,z+rz*h*q)<WALL+5)||BB.some(b=>hypot(b[0]-x,b[1]-z)<60)||(z<62&&z>-60&&x>-352&&x<175))continue;const y=max(terr(x,z)[0],HY[m]-1.5);if(TK.sea&&terr(x,z)[0]<-1)break;if([[START+400,-1],[LEN*.5,1],[LEN*.75,-1]].some(([s,q])=>{const p=at(s,q*(WALL+13));return hypot(p[0]-x,p[1]-z)<46}))break;
   BB.push([x,z]);BBS.push([x,z,tx,tz,y]);const a=atan2(-tz,tx),uv=bigUV((BB.length-1)%6),T0=y+3.4,T1=T0+4.6,fx=-tx*.32,fz=-tz*.32;for(const q of[-.72,0,.72])w.box(x+rx*h*q,y-4,z+rz*h*q,a,.34,T0-y+4,.34,C('#4c545a'));w.box(x,T0-.16,z,a,.5,4.92,h*2+.34,C('#20262b'));
   tq(AD,[x-rx*h+fx,T0,z-rz*h+fz],[x+rx*h+fx,T0,z+rz*h+fz],[x+rx*h+fx,T1,z+rz*h+fz],[x-rx*h+fx,T1,z-rz*h+fz],...uv);break}}}
 // postos de fiscais
 for(let k=0;k<9;k++){const S0=LEN*(.17+k*.09),s=k%2?1:-1,p=at(S0,s*(WALL+2.2)),y=gy(S0,s*17)-.4,h=atan2(-p[3],p[2]);w.box(p[0],y,p[1],h,2.4,2.3,1.6,C('#d9671c'),C('#e9ebec'));const q=at(S0+2.4,s*(WALL+1.6));POSTS.push([q[0],y+.05,q[1],h+(s>0?PI/2:-PI/2),S0+2.4])}
 // árvores
 {let c=0;for(let k=0;k<26000&&c<TK.trees;k++){const x=-840+rnd()*1690,z=-380+rnd()*1420;let[y,d]=terr(x,z);if(d<WALL+9||d>330||BB.some(b=>(b[0]-x)**2+(b[1]-z)**2<600)||(TK.sea&&y<-1))continue;if(TK.city&&d>34)continue;const cl=TK.city?1:vn(x/75+20,z/75+4);if(cl<.42+(d<60?.08:0)&&rnd()<.9)continue;if((z<0&&z>-52&&x>-250&&x<160)||(z>0&&z<64&&x>-352&&x<102))continue;let bad=0;for(const[s,sd]of[[START+400,-1],[LEN*.5,1],[LEN*.75,-1]]){const p=at(s,sd*(WALL+13));if(hypot(p[0]-x,p[1]-z)<34)bad=1}if(bad)continue;
   const v=TK.city?rnd()<.5?1:3:TK.sea?(z>330||rnd()<.45?4:rnd()<.7?0:1):TK.pine?(rnd()<.88?2:0):vn(x/140,z/140)>.52?(rnd()<.8?2:3):(rnd()<.85?(rnd()<.5?0:1):3),h=[9,11,14,8,10][v]*(.65+rnd()*.75),wd=h*[.62,.56,.5,.34,.62][v],m=v+rnd()*.98;c++;for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])TR.push(x,y-.25,z,h,wd,m,a,b)}}
 // cidade: prédios com janelas acesas e postes
 const CT=[],LP=new Geo();if(TK.city){let c=0;const used=[];for(let k=0;k<9000&&c<230;k++){const x=-690+rnd()*1370,z=-190+rnd()*860,d=distTrack(x,z);if(d<40||d>210||(z<14&&z>-62&&x>-265&&x<175)||(z>=14&&z<74&&x>-372&&x<125))continue;const a=16+rnd()*14,b=16+rnd()*14;if(d<WALL+7+hypot(a,b)/2||BB.some(q=>hypot(q[0]-x,q[1]-z)<34)||used.some(q=>abs(q[0]-x)<(q[2]+a)/2+3&&abs(q[1]-z)<(q[3]+b)/2+3))continue;used.push([x,z,a,b]);c++;const h=(10+rnd()*rnd()*66)*(d>70?1.25:.8),u=floor(rnd()*8)/8,v0=floor(rnd()*8)/8,X0=x-a/2,X1=x+a/2,Z0=z-b/2,Z1=z+b/2,f=(p,q,l)=>tq(CT,[p[0],-2,p[1]],[q[0],-2,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],u,v0,u+l/24,v0+(h+2)/24);
   f([X0,Z1],[X1,Z1],a);f([X1,Z0],[X0,Z0],a);f([X0,Z0],[X0,Z1],b);f([X1,Z1],[X1,Z0],b);w.box(x,h-.2,z,0,a+.6,.8,b+.6,C('#3a3f48'));if(h>38)LP.box(x,h+.6,z,0,.5,.5,.5,C('#ff3a2a'))}
  for(let i=6;i<N;i+=12)for(const s of[-1,1]){const sr=i*STEP;if(s>0&&sr<410)continue;const n=s*(WALL+1),p=at(sr,n),y=gy(sr,n),q=at(sr,s*(WALL-2.6)),h=atan2(-p[3],p[2]);w.box(p[0],y-1,p[1],h,.22,10.6,.22,C('#5b626b'));const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];w.box(m[0],y+9.4,m[1],h,.16,.16,3.8,C('#5b626b'));LP.box(q[0],y+9.25,q[1],h,1.3,.14,.5,C('#fff0cf'));LAMPS.push([q[0],y+9.2,q[1]])}}
 gCity=CT.length?rawVAO(CT,[[0,3],[1,3],[2,2]]):null;gLamp=LP.a.length?LP.done():null;gSea=null;if(TK.sea){const g=[],y=-3.4;for(const[a,b]of[[-4200,470],[4200,470],[4200,4600],[-4200,470],[4200,4600],[-4200,4600]])g.push(a,y,b);gSea=rawVAO(g,[[0,3]])}
 gWorld=w.done();gAds=rawVAO(AD,[[0,3],[1,3],[2,2]]);gCrowd=rawVAO(CR,[[0,3],[1,3],[2,2]]);gFence=rawVAO(FN,[[0,3],[1,3],[2,2]]);gTrees=rawVAO(TR,[[0,3],[1,3],[2,2]]);
}
// ---------- sombras do cenário: mapa desenhado uma vez a partir do sol ----------
let SMT=null,SVP=null;
function mkShadow(){const z=SUN,x=norm(cross([0,1,0],z)),y=cross(z,x),b=[[1e9,-1e9],[1e9,-1e9],[1e9,-1e9]];const ex=[min(...PX)-62,max(...PX)+62],ez=[min(...PZ)-75,max(...PZ)+62],ey=[-8,max(...HY)+(TK.city?60:28)];for(const X of ex)for(const Z of ez)for(const Y of ey)[x,y,z].forEach((a,i)=>{const q=dot(a,[X,Y,Z]);b[i][0]=min(b[i][0],q);b[i][1]=max(b[i][1],q)});
 const s=b.map(q=>2/(q[1]-q[0])),o=b.map(q=>-(q[1]+q[0])/(q[1]-q[0]));SVP=new Float32Array([x[0]*s[0],y[0]*s[1],-z[0]*s[2],0,x[1]*s[0],y[1]*s[1],-z[1]*s[2],0,x[2]*s[0],y[2]*s[1],-z[2]*s[2],0,o[0],o[1],-o[2],1]);
 const n=min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));if(SMT)gl.deleteTexture(SMT);SMT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SMT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,n,n);for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,v);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SMT,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,n,n);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pD.p);gl.uniformMatrix4fv(pD.u.VP,false,SVP);draw(gWorld);draw(gAds);if(gCity)draw(gCity);
 gl.useProgram(pT.p);gl.uniformMatrix4fv(pT.u.VP,false,SVP);gl.uniform3fv(pT.u.eye,SUN.map(v=>v*1e5));gl.uniform1f(pT.u.dep,1);gl.uniform1i(pT.u.tx,0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(pT.u.SM,2);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,TREES);draw(gTrees);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f)}
// liga ruído e sombra em qualquer programa do cenário
// luz da cena: mistura o clima da pista com o céu fechado
const LIT={sh:1};
function lit(p){const u=p.u,L=LIT;if(u.uSun)gl.uniform3fv(u.uSun,L.sun);if(u.uAmb)gl.uniform3fv(u.uAmb,L.amb);if(u.uHor)gl.uniform3fv(u.uHor,L.hor);if(u.uTop)gl.uniform3fv(u.uTop,L.top);if(u.uCloud)gl.uniform3fv(u.uCloud,L.cloud);if(u.uFog)gl.uniform1f(u.uFog,L.fog);if(u.uW)gl.uniform1f(u.uW,WX.w);if(u.uR)gl.uniform1f(u.uR,WX.r);if(u.uT)gl.uniform1f(u.uT,performance.now()/1000%600);if(u.uNi)gl.uniform1f(u.uNi,TK.night?1:0);if(u.uCl)gl.uniform1f(u.uCl,WX.cl)}
function sceneLight(){const t=TK.sky,g=TK.night?{hor:[.085,.09,.115],top:[.03,.032,.045],sun:[.16,.16,.18],amb:[.60,.60,.66],cloud:[.10,.10,.125],fog:620}:{hor:[.68,.715,.75],top:[.47,.515,.565],sun:[.09,.09,.095],amb:[1.02,1.03,1.06],cloud:[.73,.765,.80],fog:820},k=sm(.25,1,WX.cl),q=(a,b)=>a.map((v,i)=>lerp(v,b[i],k));LIT.hor=q(t.hor,g.hor);LIT.top=q(t.top,g.top);LIT.sun=q(t.sun,g.sun);LIT.amb=q(t.amb,g.amb);LIT.cloud=q(t.cloud,g.cloud);LIT.fog=lerp(t.fog,g.fog,k)*(1-.3*WX.r);LIT.sh=lerp(TK.night?.55:1,.22,k)}
const env=(p,VP,e)=>{gl.useProgram(p.p);lit(p);gl.uniformMatrix4fv(p.u.VP,false,VP);if(p.u.eye)gl.uniform3fv(p.u.eye,e);if(p.u.NT){gl.uniform1i(p.u.NT,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,NOISE)}if(p.u.SM){gl.uniform1i(p.u.SM,2);gl.uniformMatrix4fv(p.u.SVP,false,SVP);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,SMT)}gl.activeTexture(gl.TEXTURE0)};
const ID=T(0,0,0);
// monta uma pista inteira; a reta dos boxes é igual em todas
function buildTrack(k){if(BUFS_)for(const b of BUFS_)gl.deleteBuffer(b);for(const g of[gTuf,gGround,gTerr,gDetail,gWorld,gAds,gCrowd,gTrees,gFence,gCity,gLamp,gSea])if(g)gl.deleteVertexArray(g.v);BUFS=[];TK=TRACKS[k];seed=7+k*131;WALL=TK.wall;vlC={};mkPath(TK.cp);LEN=N*STEP;BBS=[];mkLine();VL=speeds(.0055);mkRelief();mkWorld();mkShadow();BUFS_=BUFS;BUFS=null;mkMap()}
function drawWorld(VP,e,line){env(pG,VP,e);gl.uniform1f(pG.u.line,line);gl.uniform1f(pG.u.uQ,leve()?0:1);draw(gGround);draw(gTerr);if(gSea){env(pSea,VP,e);draw(gSea)}env(pW,VP,e);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-6);draw(gDetail);gl.disable(gl.POLYGON_OFFSET_FILL);draw(gWorld);
 env(pCar,VP,e);gl.uniform1i(pCar.u.tx,0);fgLuz();gl.uniformMatrix4fv(pCar.u.M,false,ID);gl.uniform1f(pCar.u.q,1);for(const k of['tintOn','lineOn','lo_','glow_','emi','wet_'])gl.uniform1f(pCar.u[k],0);gl.uniform1f(pCar.u.useTex,1);gl.uniform1f(pCar.u.gloss,.12);gl.uniform1f(pCar.u.emi,TK.night?.55:0);gl.bindTexture(gl.TEXTURE_2D,ADS);draw(gAds);gl.uniform1f(pCar.u.gloss,0);if(gCity){gl.uniform1f(pCar.u.emi,1.15);gl.bindTexture(gl.TEXTURE_2D,CITYT);draw(gCity)}gl.uniform1f(pCar.u.emi,0);if(gLamp){gl.uniform1f(pCar.u.glow_,1);gl.uniform1f(pCar.u.useTex,0);gl.uniform3fv(pCar.u.flat_,[1,.93,.78]);draw(gLamp);gl.uniform1f(pCar.u.glow_,0);gl.uniform1f(pCar.u.useTex,1)}gl.bindTexture(gl.TEXTURE_2D,CROWD);draw(gCrowd);
 env(pT,VP,e);gl.uniform1f(pT.u.dep,0);gl.uniform1i(pT.u.tx,0);gl.bindTexture(gl.TEXTURE_2D,TREES);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);draw(gTrees);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}
// só a grama entre 6 m atrás e 45 m à frente da câmera
let gTuf=null,GRk=[0];const pTu=prog(`in vec3 p;in vec2 t;uniform mat4 VP;uniform vec3 eye;uniform float ky;out vec2 u;out vec3 w;void main(){w=p;float d=length(p-eye);gl_Position=VP*vec4(p,1.);gl_PointSize=clamp(t.x*2.*ky/gl_Position.w,1.,120.)*smoothstep(46.,30.,d);u=vec2(t.y,sin(uT*2.1+p.x*.6+p.z)*.07);}`,`in vec2 u;in vec3 w;uniform vec3 eye;out vec4 o;void main(){vec2 q=vec2(gl_PointCoord.x*2.-1.,1.-gl_PointCoord.y);float m=9.,hh=0.;for(int i=0;i<6;i++){float a=fract(sin(float(i)*37.7+u.x*913.)*4375.5),b=fract(a*57.3),t=.45+.5*b,x=(a-.5)*.7+(a-.5)*1.5*q.y*q.y+u.y*q.y,d=abs(q.x-x)-.075*(1.-q.y/t);if(q.y<t&&d<m){m=d;hh=b;}}if(m>.012)discard;vec3 g=mix(vec3(.25,.31,.10),vec3(.40,.41,.18),hh);g*=mix(.80,1.16,q.y);g*=1.-.14*uW;g*=g*1.65;g*=uAmb*vec3(.47,.57,.62)+uSun*.85;vec3 c=sqrt(g/(1.+g*.25));${FOG}o=vec4(c,1.);}`);
function drawTuf(VP,e,ky){if(!gTuf||leve()||S.mode=='menu'&&0)return;const i=floor((((me.s||0)/STEP)%N+N)%N),n=S.esp>=0||ON&&ON.jz?22:16,D=(a,b)=>{const x=GRk[a],y=GRk[b];if(y>x)gl.drawArrays(gl.POINTS,x,y-x)};env(pTu,VP,e);gl.uniform1f(pTu.u.ky,ky);gl.bindVertexArray(gTuf.v);const a=i-5,b=i+n;if(a<0){D(a+N,N);D(0,b)}else if(b>N){D(a,N);D(0,b-N)}else D(a,b)}
// gotas na lente: poucas, só nas bordas, e escorrem com o vento
const LG=[],lgV=gl.createVertexArray(),lgB=gl.createBuffer(),lgA=new Float32Array(12*5);gl.bindVertexArray(lgV);gl.bindBuffer(gl.ARRAY_BUFFER,lgB);gl.bufferData(gl.ARRAY_BUFFER,lgA,gl.DYNAMIC_DRAW);[[0,3,0],[2,2,12]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,o)});gl.bindVertexArray(null);
const pLg=prog(`in vec3 p;in vec2 t;out vec2 k;void main(){gl_Position=vec4(p.xy,0.,1.);gl_PointSize=p.z;k=t;}`,`in vec2 k;out vec4 o;void main(){vec2 q=(gl_PointCoord-.5)*2.;float a=atan(q.y,q.x),r=length(q)*(1.+.10*sin(a*2.+k.y)+.06*sin(a*3.+k.y*2.3));if(r>1.)discard;float e=smoothstep(1.,.72,r),z=q.y*.5+.5;vec3 c=mix(uHor*.42,uHor*1.18,smoothstep(.25,.85,z));c+=smoothstep(.30,.0,length(q-vec2(-.30,-.38)))*.55*(1.-.6*uNi);c*=1.-.35*smoothstep(.62,.95,r);o=vec4(c,k.x*e*mix(.55,1.,smoothstep(.2,.9,r)));}`);
function drawLente(dt){if(leve()||S.mode=='menu'||WX.r<.12){LG.length=0;return}const v=min(1,abs(me.v)/80);if(LG.length<9&&Math.random()<dt*2.6*WX.r){let x=Math.random()*2-1,y=Math.random()*2-1;if(abs(x)<.52&&abs(y)<.62)x=(x<0?-1:1)*(.55+Math.random()*.42);LG.push({x,y,z:.014+Math.random()**2*.030,l:0,L:1.6+Math.random()*2.6,k:Math.random()*6})}
 for(let i=LG.length-1;i>=0;i--){const q=LG[i];q.l+=dt;const u=q.l/q.L;if(u>1){LG.splice(i,1);continue}q.x+=q.x*v*dt*.10*u;q.y+=(q.y*v*.10-.05*(1-v))*dt*u*2}
 if(!LG.length)return;LG.forEach((q,i)=>lgA.set([q.x,q.y,q.z*cv.width*1.15,min(1,q.l*9)*(1-sm(.6,1,q.l/q.L))*.42,q.k],i*5));gl.useProgram(pLg.p);lit(pLg);gl.bindVertexArray(lgV);gl.bindBuffer(gl.ARRAY_BUFFER,lgB);gl.bufferSubData(gl.ARRAY_BUFFER,0,lgA.subarray(0,LG.length*5));gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,LG.length);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null)}
function drawFence(VP,e){env(pF,VP,e);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);draw(gFence);gl.depthMask(true);gl.disable(gl.BLEND)}

{const g=new Geo(),n=20,k=[.07,.07,.08,0];for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;g.tri([0,0,.02],[cos(a),sin(a),.02],[cos(b),sin(b),.02],k)}gHub=g.done();const f=new Geo(),f2=new Geo(),R=(z0,r0,z1,r1,k)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;(k==L?f2:f).quad([cos(a)*r0,sin(a)*r0,z0],[cos(b)*r0,sin(b)*r0,z0],[cos(b)*r1,sin(b)*r1,z1],[cos(a)*r1,sin(a)*r1,z1],k)}},E=[.10,.10,.11,0],L=[.40,.41,.44,0],Q=[.055,.055,.06,0];R(.03,1,.80,1,E);R(.80,1,.88,.93,L);R(.88,.93,.80,.80,Q);R(.80,.80,.80,.42,Q);R(.80,.42,1.02,.38,E);R(1.02,.38,1.05,.24,L);R(1.05,.24,1.05,.001,E);gCubo=[f.done(),f2.done()];
 const q=new Geo();q.box(0,0,0,0,1.15,.42,.85,[1,1,1,0]);gBase=q.done();const cu=new Geo();cu.box(0,0,0,0,1,1,1,[1,1,1,0]);gCube=cu.done();const le=new Geo();for(let i=0;i<3;i++)for(let j=0;j<5;j++)le.box(0,j*.036-.088,(i-1)*.046,0,.02,.026,.036,[1,1,1,0]);gLed=le.done();
 ramp=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ramp);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(256).map((_,i)=>i%4==3?255:(i>>2)*4));for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);

 const s=new Geo();for(const[x,w]of[[-.6,1],[.9,.5]])s.box(x,0,0,0,.5,.2,w,[1,1,1,0]);gStand=s.done()}

// ---------- modelos ----------
const M={},CAMX={bravo:[-.12,1.30,0],fator:[0,1.38,0],kitsune:[.02,1.33,0],flecha:[-.12,1.30,0],aero:[-.05,1.28,0],neon:[-.24,1.34,0],white:[.16,1.24,0]};
const SEAT={bravo:{x:.22,y:.79,s:.86},fator:{x:.24,y:.84,s:.86},kitsune:{x:.30,y:.82,s:.86},flecha:{x:.16,y:.78,s:.86},aero:{x:.24,y:.77,s:.86},neon:{x:.1,y:.79,s:.86},white:{x:.36,y:.78,s:.86}};
function tex(src){return new Promise((ok,no)=>{const im=new Image;im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);ok(t)};im.onerror=no;im.src=src})}
function lowMesh(m,cell){const p=b64(m.p,Int16Array),n=b64(m.n,Int8Array),t=b64(m.t,Uint16Array),ix_=b64(m.i,Uint16Array),V=p.length/3,nn=n.length/V,g=cell/m.q,U=new Int32Array(V).map((_,i)=>i),fd=a=>{while(U[a]!=a)a=U[a]=U[U[a]];return a};
 for(let i=0;i<ix_.length;i+=3){const a=fd(ix_[i]);U[fd(ix_[i+1])]=a;U[fd(ix_[i+2])]=a}
 const C=new Map(),K=new Map(),cid=[],vid=[],S_=[];for(let i=0;i<V;i++){const q=Math.round(p[i*3]/g)+','+Math.round(p[i*3+1]/g)+','+Math.round(p[i*3+2]/g);let c=C.get(q);if(c===undefined){C.set(q,c=S_.length);S_.push([0,0,0,0])}const e=S_[c];e[0]+=p[i*3];e[1]+=p[i*3+1];e[2]+=p[i*3+2];e[3]++;cid[i]=c;const q2=c+'_'+fd(i);let v=K.get(q2);if(v===undefined)K.set(q2,v=i);vid[i]=v}
 const I=[],used=new Map(),O=[];const id=v=>{let k=used.get(v);if(k===undefined){used.set(v,k=O.length);O.push(v)}return k};for(let i=0;i<ix_.length;i+=3){const[a,b,c]=[ix_[i],ix_[i+1],ix_[i+2]];if(cid[a]!=cid[b]&&cid[b]!=cid[c]&&cid[a]!=cid[c])I.push(id(vid[a]),id(vid[b]),id(vid[c]))}
 const P=new Int16Array(O.length*3),Q=new Int8Array(O.length*nn),R=new Uint16Array(O.length*2);O.forEach((v,k)=>{const e=S_[cid[v]];for(let j=0;j<3;j++)P[k*3+j]=e[j]/e[3];for(let j=0;j<nn;j++)Q[k*nn+j]=n[v*nn+j];R[k*2]=t[v*2];R[k*2+1]=t[v*2+1]});return meshM({p:P,n:Q,t:R,i:new Uint16Array(I),q:m.q})}
async function addModel(k,m){if(k=='resgate'){await addModel('fiscal',m.fiscal);return addModel('guincho',m.guincho)}const g={};for(const n in m.g){const q=m.g[n];g[n]=meshM(q.t?q:{...q,t:m.g.stand.t,i:m.g.stand.i})}if(k=='fiscal'){g.corpoL=lowMesh(m.g.corpo,.05);g.bracoL=lowMesh(m.g.braco,.045);g.bracoBL=lowMesh(m.g.bracoB,.045)}if(k=='guincho'){g.bodyL=lowMesh(m.g.body,.12);g.camaL=lowMesh(m.g.cama,.12)}if(g.fr)g.bodyL=lowMesh(m.g.body,.085);if(k=='pilot')g.sitL=lowMesh(m.g.sit,.05);if(k=='tyre')g.xl=lowMesh(m.g.lo,.24);const t=m.tex&&await tex(m.tex);M[k]={g,wheels:m.wheels,tex:t}}
async function loadModels(){await loadAds();BOOT(4);for(const k in MODELS)await addModel(k,MODELS[k])}
// carros extras chegam em arquivos separados, depois que a garagem já abriu
const pend={};function loadCar(k){if(M[k=='resgate'?'guincho':k])return Promise.resolve(true);return pend[k]||(pend[k]=new Promise(ok=>{const e=document.createElement('script');e.src=HOST?HOST.arquivo('car-'+k):'car-'+k+'.js';e.onload=()=>addModel(k,CARPARTS[k]).then(()=>{delete CARPARTS[k];ok(true)},()=>ok(false));e.onerror=()=>{delete pend[k];ok(false)};document.head.append(e)}))}
async function loadRest(){await loadCar('resgate');for(const c of CARS){await loadCar(c.k);if(S.mode=='menu'&&me&&viewK()==c.k&&me.kind!=c.k)ui()}}

// apoia um carro no asfalto: altura, inclinação para frente/lado e plano para a sombra
function setGround(c){const s=c.s,n=clamp(c.n,-18,18),i=ix(floor(s/STEP)),tx=TX[i],tz=TZ[i],sl=(gy(s+1.8,n)-gy(s-1.8,n))/3.6,b=gy(s,1)-gy(s,0),d=wrap(c.h-atan2(-tz,tx)),cd=cos(d),sd=sin(d);c.hy=gy(s,n);c.sl=sl*cd-b*sd;c.hp=Math.atan(c.sl);c.hb=-Math.atan(b*cd+sl*sd);
 const gx=tx*sl-tz*b,gz=tz*sl+tx*b;c.pl=[gx,gz,c.hy-gx*c.x-gz*c.z]}
const base=(c,y=0)=>mul(mul(T(c.x,(c.hy||0)+y,c.z),RY(c.h)),mul(RZ(c.hp||0),RX(c.hb||0)));
// peças de um carro com suas matrizes; é aqui que as rodas viram e giram
function parts(c){const m=M[c.kind],o=[];let B=mul(base(c,c.y||0),mul(RZ(c.pitch||0),RX((c.roll||0)+(c.flats?(c.flat[0]+c.flat[2]-c.flat[1]-c.flat[3])*.022:0))));
 let W=base(c,c.y||0);if(c.tb){const q=mul(base(c),mul(T(0,c.tb.y,0),mul(RX(c.tb.r),T(0,-.38,0))));W=q;B=q}if(c.rgM)W=B=c.rgM;
 o.push({m:c.vfar?m.g.bodyL:m.g.body,M:B,t:m.tex,tint:1,gl:1});
 tail(o,B,c);
 const d=c.dm;for(const sd of[0,1])if(!d.off[sd]){const g=min(1,d.wing[sd]),z=sd?-.2:.2;o.push({m:m.g[sd?'fl':'fr'],M:g>.3?mul(B,mul(T(1.9,.25,z),mul(mul(RX(g*.13*(sd?-1:1)),RZ(-g*.05)),T(-1.9,-.25,-z)))):B,t:m.tex,tint:1,gl:1})}
 for(const w of m.wheels){const wi=w.ax*2+w.sd;if(!c.vfar){const s=w.sd?1:-1,H=mul(W,mul(T(w.x,w.y,w.z),RY((w.sd?0:PI)+(w.ax?0:-c.st)))),a=w.r*.585;const X=mul(H,new Float32Array([a,0,0,0,0,a,0,0,0,0,w.w*.5,0,0,0,0,1]));o.push({m:gCubo[0],M:X,flat:[.13,.13,.14],gl:.35,tube:1},{m:gCubo[1],M:X,flat:[.52,.54,.58],gl:.8,tube:1});if(!c.far){barra(o,W,[w.x,w.y,w.z+s*.03],[w.x,w.y+.015,-s*.20],.052,[.30,.31,.34]);barra(o,W,[w.x,w.y,w.z+s*(w.w*.5+.015)],[w.x,w.y,w.z+s*(w.w*.5+.085)],.095,[.11,.11,.12])}}if(c.tb&&(c.sem||0)>>wi&1)continue;const pu=c.pit&&c.pit.ph==1?c.pit.t/c.pit.T:0,off=pu?(pu<.5?sm(.2,.42,pu):1-sm(.52,.72,pu))*.95:0;let hub=mul(W,mul(T(w.x,w.y,w.z+(w.sd?-off:off)),RY(w.ax?0:-c.st)));if(!w.ax&&c.dm.susp&&(c.dm.susp<0)==!!w.sd)hub=mul(hub,mul(RY(c.dm.susp*.12),RX(c.dm.susp*.2)));if(c.flat[wi])hub=mul(hub,new Float32Array([1.04,0,0,0,0,.82,0,0,0,0,1.05,0,0,-w.r*.18,0,1]));const R=mul(hub,RZ(-c.spin*(w.ax?1:.97))); // eixo 0 = dianteiro
  const D=new Float32Array([w.r,0,0,0,0,w.r,0,0,0,0,w.w/2,0,0,0,0,1]);
  o.push({m:M.tyre.g[c.vfar?'xl':c.far?'lo':'hi'],M:w.sd?mul(mul(hub,RY(PI)),mul(RZ(c.spin),D)):mul(R,D),t:M.tyre.tex,line:c.line||rgb(TYRE[c.ty].c),gl:.35,chu:c.ty=='R',gir:S.mode=='menu'?0:sm(5,28,c.v)});
  o.push({m:gHub,M:mul(hub,new Float32Array([w.r*.6,0,0,0,0,w.r*.6,0,0,0,0,(w.sd?-1:1)*w.w,0,0,0,0,1])),flat:[.07,.07,.08],gl:0,tube:1});
  if(!w.ax&&m.g['k'+w.sd])o.push({m:m.g['k'+w.sd],M:hub,t:m.tex,tint:1,gl:1})}
 if(!c.noPilot){const s=SEAT[c.kind];o.push({m:M.pilot.g[c.far?'sitL':'sit'],M:mul(B,mul(T(s.x,s.y,0),mul(RY(-(c.st||0)*.35),SCL(s.s)))),t:M.pilot.tex,tint:1,gl:.6,pilot:1})}
 return o}

// luzes traseiras: [x,y] da lanterna central e as pontas da faixa em cada lateral da asa
const slow=c=>c.v<5.6; // 20 km/h: acende o âmbar dos retrovisores
// luz vermelha: apagada no ritmo normal; pisca sem parar em situação de risco e em sequência conforme a bateria
// situações de risco: a luz pisca sem parar (vale também para a azul)
const pisca=c=>c.ty=='R'||c.pit||c.out||c.flats||SC.on||c.v<14||c.dm.eng>=.8;
function lampOn(c){if(S.mode=='menu'||S.mode=='count'&&!c.pit)return true;const t=S.t+c.id*.13;if(pisca(c))return t*4%1<.5;
 if(c.phase==3)return t*8%1<.5;const k=t%1.5;return c.phase==1?k<.16:c.phase==2?k<.16||(k>.32&&k<.48):false}
const MIR={bravo:[.55,.80,.63],fator:[.60,.83,.56],kitsune:[.50,.84,.57],flecha:[.45,.80,.52],aero:[.55,.78,.42],neon:[.13,.80,.70],white:[.50,.775,.6]};
const TAIL={bravo:{c:[-2.74,.5],a:[-2.775,1,.62],b:[-2.765,.76,.615]},fator:{c:[-2.67,.5],a:[-2.78,.93,.615],b:[-2.64,.62,.585]},kitsune:{c:[-2.66,.5],a:[-2.775,1,.51],b:[-2.67,.68,.5]},flecha:{c:[-2.585,.45],a:[-2.765,.98,.625],b:[-2.75,.74,.605]},aero:{c:[-2.755,.38],a:[-2.715,1,.6],b:[-2.75,.72,.545]},neon:{c:[-2.62,.5],a:[-2.835,.99,.695],b:[-2.70,.76,.575]},white:{c:[-2.735,.45],a:[-2.80,.85,.665],b:[-2.715,.56,.6]}};
// LED premium: bit 1 = lanterna redonda, bit 2 = contorno da asa. Pontos [x,y,z] de cada linha, só o lado direito (o outro é espelho)
const ASA={neon:[[[-2.647,1.1,0],[-2.657,1.1,0.3],[-2.664,1.1,0.56],[-2.663,1.082,0.625],[-2.684,1.02,0.66]],[[-2.608,1.03,0.012],[-2.612,1.032,0.3],[-2.615,1.045,0.52]]],white:[[[-2.672,0.885,0],[-2.687,0.885,0.3],[-2.706,0.88,0.6],[-2.732,0.865,0.645]],[[-2.516,0.775,0.012],[-2.535,0.775,0.3],[-2.585,0.782,0.6]]],flecha:[[[-2.682,0.935,0.028],[-2.663,0.95,0.15],[-2.681,0.962,0.3],[-2.683,0.955,0.45],[-2.694,0.94,0.6]],[[-2.627,0.865,0.028],[-2.566,0.885,0.3],[-2.59,0.89,0.585]]],aero:[[[-2.668,1.0,0],[-2.673,1.002,0.3],[-2.676,1.004,0.45],[-2.707,0.978,0.58]],[[-2.618,0.93,0.012],[-2.602,0.93,0.3],[-2.596,0.925,0.565]]],bravo:[[[-2.736,1.015,0],[-2.735,1.015,0.3],[-2.776,1.012,0.6]],[[-2.668,0.945,0.012],[-2.671,0.945,0.3],[-2.772,0.945,0.59]]],fator:[[[-2.613,0.975,0],[-2.612,0.975,0.3],[-2.619,0.97,0.585]],[[-2.57,0.905,0.012],[-2.569,0.905,0.3],[-2.579,0.905,0.575]]],kitsune:[[[-2.638,0.985,0],[-2.637,0.99,0.25],[-2.768,0.985,0.49]],[[-2.542,0.915,0.012],[-2.542,0.915,0.25],[-2.754,0.915,0.48]]]};
const LED=[{name:'Padrão',price:0},{name:'Lanterna',price:6000},{name:'Asa',price:15000},{name:'Kit',price:18000}],ledTem=i=>!i||S.free||own.led.includes(i)||(i==3&&own.led.includes(1)&&own.led.includes(2)),ledPreco=i=>i==3?18000-(own.led.includes(1)?6000:0)-(own.led.includes(2)?15000:0):LED[i].price;
const ledM={};
function ledAsa(k){if(ledM[k])return ledM[k];const luz=new Geo(),fundo=new Geo(),K=[1,1,1,0],faixa=(q,a,b,l,x)=>{const v=norm(sub(b,a)),t=norm(cross([1,0,0],v)).map(n=>n*l/2),e=v.map(n=>n*l*.3),P=(p,s,m)=>[p[0]+x+t[0]*s+e[0]*m,p[1]+t[1]*s+e[1]*m,p[2]+t[2]*s+e[2]*m],Q=(p,s,m)=>{const u=P(p,s,m);u[0]+=.02;return u};
  q.quad(P(a,-1,-1),P(b,-1,1),P(b,1,1),P(a,1,-1),K);q.quad(P(a,1,-1),P(b,1,1),Q(b,1,1),Q(a,1,-1),K);q.quad(P(a,-1,-1),P(b,-1,1),Q(b,-1,1),Q(a,-1,-1),K)};
 for(const l of ASA[k])for(const s of[-1,1])for(let i=1;i<l.length;i++){const[a,b]=[l[i-1],l[i]].map(p=>[p[0],p[1],p[2]*s]);faixa(luz,a,b,.015,-.004);faixa(fundo,a,b,.042,0)}
 return ledM[k]={luz:luz.done(),fundo:fundo.done()}}
let ledR=null;function ledRed(){if(ledR)return ledR;const luz=new Geo(),fundo=new Geo(),K=[1,1,1,0],disco=(q,y,z,r,x,n)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;q.tri([x,y,z],[x,y+sin(a)*r,z+cos(a)*r],[x,y+sin(b)*r,z+cos(b)*r],K);q.quad([x,y+sin(a)*r,z+cos(a)*r],[x,y+sin(b)*r,z+cos(b)*r],[x+.05,y+sin(b)*r,z+cos(b)*r],[x+.05,y+sin(a)*r,z+cos(a)*r],K)}};
 disco(fundo,0,0,.112,0,28);for(const[n,r]of[[16,.086],[9,.046]])for(let i=0;i<n;i++){const a=i/n*2*PI;disco(luz,sin(a)*r,cos(a)*r,.0125,-.007,8)}return ledR={luz:luz.done(),fundo:fundo.done()}}
let GLOW=[];
function tail(o,B,c){const ld=c.led||0;const q=TAIL[c.kind],nv=c.nov&&S.mode!='menu',lig=lampOn(c),on=lig&&!nv,az=nv&&(lig||!pisca(c)),col=az?[.16,.45,1]:nv?[.03,.05,.17]:on?[1,.2,.1]:[.17,.03,.03],led=az?[.25,.55,1]:nv?[.03,.06,.17]:on?[1,.42,.26]:col;
 if(ld&1){const r=ledRed(),m=mul(B,T(q.c[0]-.03,q.c[1],0));o.push({m:r.fundo,M:m,flat:[.02,.02,.025],gl:.4},{m:r.luz,M:m,flat:on?[1,.72,.56]:az?[.6,.84,1]:led,glow:1,gl:0,tube:1})}else o.push({m:gCube,M:mul(B,mul(T(q.c[0]+.025,q.c[1]-.115,0),new Float32Array([.05,0,0,0,0,.21,0,0,0,0,.17,0,0,0,0,1]))),flat:[.03,.03,.035],gl:0},{m:gLed,M:mul(B,T(q.c[0]-.005,q.c[1],0)),flat:led,glow:1,gl:0,tube:1});
 if((on||az)&&!c.vfar&&WX.w>.2)GLOW.push([apply(B,[q.c[0]-.09,q.c[1],0]),.95,.16,az?3:0]);
 for(const z of[-1,1]){const a=[q.a[0],q.a[1],q.a[2]*z],b=[q.b[0],q.b[1],q.b[2]*z],v=sub(a,b);o.push({m:gCube,M:mul(B,new Float32Array([.03,0,0,0,v[0],v[1],v[2],0,0,0,.026,0,b[0],b[1],b[2],1])),flat:col,glow:1,gl:0,tube:1});if(on||az)GLOW.push([apply(B,[(a[0]+b[0])/2-.05,(a[1]+b[1])/2,(a[2]+b[2])/2]),.34,az?.36:.3,az?3:0])}
 if(ld&2){const r=ledAsa(c.kind);o.push({m:r.fundo,M:B,flat:[.02,.02,.025],gl:.3},{m:r.luz,M:B,flat:on?[1,.4,.24]:az?[.36,.66,1]:col,glow:1,gl:0,tube:1});if((on||az)&&!c.vfar){const l=ASA[c.kind][0];for(const s of[-1,1])for(let i=0;i<4;i++){const u=(i+.5)/4*(l.length-1),j=floor(u),p=l[j],n=l[j+1],f=u-j;GLOW.push([apply(B,[lerp(p[0],n[0],f)-.05,lerp(p[1],n[1],f)-.03,lerp(p[2],n[2],f)*s]),.36,.17,az?3:0])}}}
 if(S.mode=='menu'||slow(c)){const am=S.mode!='race'||S.t*2%1<.5,m=MIR[c.kind];for(const z of[-1,1]){o.push({m:gCube,M:mul(B,new Float32Array([.03,0,0,0,0,.035,0,0,0,0,.11,0,m[0],m[1],m[2]*z,1])),flat:am?[1,.6,.08]:[.25,.13,.02],glow:1,gl:0,tube:1});if(am)GLOW.push([apply(B,[m[0]-.05,m[1]+.02,m[2]*z]),.22,.35,1])}}
 if(on||az)GLOW.push([apply(B,[q.c[0]-.06,q.c[1],0]),.5,az?.5:.42,az?3:0])}
// equipe de box em volta do carro c; u vai de 0 a 1 durante a parada
function man(o,W,m,x,y,z,h,t){o.push({m:M.crew.g[m],M:mul(W,mul(T(x,y,z),mul(RY(h),SCL(.98)))),t:M.crew.tex,tint:1,gl:.18})}
const flatBox=(o,W,x,y,z,a,b,c,col)=>o.push({m:gCube,M:mul(W,mul(T(x,y,z),new Float32Array([a,0,0,0,0,b,0,0,0,0,c,0,0,0,0,1]))),flat:col,gl:.3});
function crewParts(c,time){const p=at(boxS(c.id),PIT.box),W=mul(T(p[0],0,p[1]),RY(atan2(-p[3],p[2]))),o=[],u=c.pit?c.pit.ph==1?c.pit.t/c.pit.T:c.pit.ph==2?1:0:0;
 const go=(A,B,face)=>{const k=u<.16?sm(0,.15,u):u>.82?1-sm(.83,1,u):1,x=lerp(A[0],B[0],k),z=lerp(A[1],B[1],k);if(k<=.001)return man(o,W,'stand',x,0,z,atan2(A[1],-A[0]));if(k<.999){const d=u<.5?1:-1;return man(o,W,'run'+floor(time*13+x*3)%8*1,x,0,z,atan2(-(B[1]-A[1])*d,(B[0]-A[0])*d))}return face(x,z)};
 for(const w of M[c.kind].wheels){const R=w.sd==0,sg=R?1:-1,B=[w.x+(w.ax?-.72:.72),sg*1.72];go(R?[B[0],4.1]:[w.ax?-4.4:4.9,-1.75],B,(x,z)=>{man(o,W,'work',x,-.06,z,sg*PI/2+(w.ax?-.5:.5)*-sg*-1);flatBox(o,W,x,0,z+sg*.18,.42,.36,.42,[.75,.1,.08]);flatBox(o,W,w.x+(w.ax?-.25:.25),.5,sg*1.2,.1,.1,.4,[.1,.1,.11])})}
 if(c.pit&&c.pit.fu>c.pit.f0+.03)go([-1.9,4.2],[-1.0,1.75],(x,z)=>{man(o,W,'stand',x,0,z+.15,PI/2);flatBox(o,W,x,.72,z-.55,.16,.16,.9,[.85,.1,.08]);flatBox(o,W,x-.25,.1,z+.9,.12,.12,1.6,[.12,.12,.13])});
 go([4.3,2.9],[3.75,0],(x,z)=>{man(o,W,'stand',x+.35,0,z,PI);flatBox(o,W,x-.7,0,0,1.5,.1,.5,[.8,.62,.05])});
 return o}

// ---------- estado ----------
const COL=['#ffffff','#e23126','#1f63c9','#f0a911','#17a589','#8b45c4'];
const NAMES=['Rocha','Keller','Moretti','Tanaka','Dubois','Lindqvist','Okafor','Barros','Novak','Sorensen','Ferraz','Haddad','Yilmaz','Costa'];
const RC=['','','','#5b6b7a','#e23126','#1f63c9','','','','#f0a911','#17a589','#8b45c4','#ff7ab0','#22a7c9'];
// cores da linha do pneu: a primeira segue o composto
const LC=['','#ff1f3d','#ff7a1a','#ffd21f','#25d07a','#22c3ff','#b06bff','#ffffff'],own={led:[0],eng:[0],tl:[0],crew:[0],car:['neon'],c_car:[0],c_eng:[0],c_line:[0],c_crew:[0]};
const CTL=['pad','brk','gas','bst','rev','box'],CTN={pad:'Direção',brk:'Freio',gas:'Acelera',bst:'Boost',rev:'Ré',box:'Box'},ctl=k=>S.ui[k]||{k:1,x:0,y:0};
// fora do modo de teste, só vale o que foi comprado
function clampOwned(){if(S.free)return;if(!own.car.includes(S.car))S.car='neon';for(const k of['eng','tl','crew'])if(!own[k].includes(S[k]))S[k]=max(...own[k]);for(const[a,b]of[['col','c_car'],['engC','c_eng'],['lineC','c_line'],['crewC','c_crew']])if(!own[b].includes(S[a]))S[a]=0;if(!ledTem(S.led))S.led=0;if(S.ct&&S.ct.free)S.ct=null}
const S={ui:{},op:55,rec:0,dir:'volante',sens:1,hnd:0,mode:'menu',tab:'title',car:'neon',col:0,lvl:0,help:true,cam:0,laps:3,ty:'M',wing:0,gear:0,eng:0,tl:0,wx:'auto',trk:0,play:'champ',champ:null,led:0,pvL:-1,engC:0,lineC:0,crew:0,crewC:0,fl:100,shop:'eng',bal:1500,t:0,sound:true,free:false,ct:null,adm:'',wins:0,ban:{},view:null,ask:''};
try{const o=JSON.parse(STORE.ler()||'{}');if(o.car in BASE)S.car=o.car;if(COL[o.col])S.col=o.col;if([0,1,2].includes(o.lvl))S.lvl=o.lvl;if('help'in o)S.help=!!o.help;S.leve=!!o.leve;S.tut=o.tut?1:0;if(['volante','setas','barra'].includes(o.dir))S.dir=o.dir;if(o.sens>=.6&&o.sens<=1.5)S.sens=+o.sens;if([0,1,2].includes(o.hnd))S.hnd=o.hnd;if(o.ty in TYRE)S.ty=o.ty;if(o.laps in TANK)S.laps=o.laps;else if(o.laps>5)S.laps=10;if(Number.isInteger(o.rec))S.rec=o.rec;if(o.op>=15&&o.op<=100)S.op=+o.op;if(o.ui&&typeof o.ui=='object')for(const k of CTL){const v=o.ui[k];if(v&&[v.k,v.x,v.y].every(Number.isFinite))S.ui[k]={k:clamp(v.k,.6,1.8),x:clamp(v.x,-900,900),y:clamp(v.y,-500,500)}}if(o.fl>=40&&o.fl<=100)S.fl=+o.fl;for(const k of['wing','gear'])if(Number.isInteger(o[k]))S[k]=clamp(o[k],-2,2);for(const[k,n]of[['eng',4],['tl',4],['engC',COL.length],['lineC',LC.length],['crew',4],['crewC',COL.length]])if(Number.isInteger(o[k])&&o[k]>=0&&o[k]<n)S[k]=o[k];if([0,1,2,3].includes(o.led))S.led=o.led;if(o.bal>0)S.bal=floor(o.bal);if(['auto','seco','chuva','vira'].includes(o.wx))S.wx=o.wx;if(TRACKS[o.trk])S.trk=o.trk;if(o.play=='solo'||(o.play=='online'&&HOST&&HOST.rede))S.play=o.play;if(o.champ&&o.champ.pts&&o.champ.rd>=0&&o.champ.rd<=4&&typeof o.champ.pts['Você']=='number'){S.champ=o.champ;for(const n of NAMES)if(!(n in S.champ.pts))S.champ.pts[n]=0}if(o.own)for(const k in own)if(Array.isArray(o.own[k]))own[k]=o.own[k].filter(v=>k=='car'?v in BASE&&!carOf(v).team:Number.isInteger(v));if(!own.car.includes('neon'))own.car.push('neon');S.free=o.free===true&&(!HOST||HOST.admin);if((!HOST||HOST.admin)&&carOf(o.adm)?.team)S.adm=o.adm;if(o.wins>0)S.wins=floor(o.wins);if(o.ban&&typeof o.ban=='object')for(const c of CARS)if(o.ban[c.k]>0)S.ban[c.k]=+o.ban[c.k];const q=o.ct;if(q&&carOf(q.k)?.team&&q.left>0)S.ct={k:q.k,left:floor(q.left),lose:clamp(floor(q.lose)||0,0,4),sec:clamp(floor(q.sec)||0,0,3),free:!!q.free};if(!o.own||!o.own.c_car){own.c_car.push(S.col);own.c_eng.push(S.engC);own.c_line.push(S.lineC);own.c_crew.push(S.crewC)}clampOwned()}catch{}
// gráficos leves: escolha do jogador, ou sozinho quando o celular já está no limite
const leve=()=>S.leve||RES<.6;
const TUTO={};
const save=()=>{try{STORE.gravar(JSON.stringify({leve:S.leve,tut:S.tut,led:S.led,car:S.car,col:S.col,lvl:S.lvl,fl:S.fl,help:S.help,dir:S.dir,sens:S.sens,op:S.op,ui:S.ui,hnd:S.hnd,ty:S.ty,laps:S.laps,wing:S.wing,gear:S.gear,eng:S.eng,tl:S.tl,engC:S.engC,lineC:S.lineC,crew:S.crew,crewC:S.crewC,bal:S.bal,wx:S.wx,trk:S.trk,play:S.play,champ:S.champ,own,free:S.free,ct:S.ct,adm:S.adm,wins:S.wins,ban:S.ban,rec:S.rec,...(ON&&ON.old||{})}))}catch{}};
let cars=[],me=null,cd=0,camP=null,camL=null,orb=.72,drag=null;
const inp={l:0,r:0,g:0,b:0,e:0,pad:0};
function mk(kind,tint,name,ty='M',sp=spec(kind)){return{kind,tint:rgb(tint),tintOn:tint=='#ffffff'?0:1,name,x:0,z:0,h:0,v:0,vl:0,st:0,spin:0,pitch:0,roll:0,s:0,n:0,lap:0,prog:0,t0:0,best:0,done:0,steer:0,ty,fuel:0,wear:0,tw:[0,0,0,0],flat:[0,0,0,0],flats:0,pit:null,want:null,dm:{wing:[0,0],off:[0,0],susp:0,eng:0,bill:0,smk:0},out:0,cd:0,y:0,id:0,bat:.8,boost:false,phase:0,em:1,clip:false,lock:0,mu:TYRE[ty].mu,dr:0,sp,VL:speeds(sp.df)}}
// ---------- corrida online: cada celular dirige o próprio carro; os outros chegam do servidor
let ON=null;const RD=HOST&&HOST.rede||null,ONL=()=>HOST&&HOST.online||null,FORA={combustivel:'sem combustível',quebrou:'motor quebrado',acidente:'acidente',irregular:'desclassificado',saiu:'desistiu',contramao:'expulso por contramão',expulso:'expulso pelo juiz',desclassificado:'desclassificado'};
const netSpec=()=>({pow:1,km:1,eh:1,tl:LINE[0],df:.0055*(1+.08*S.wing),drag:.0012*(1+.22*S.wing),gear:S.gear,lim:97+S.gear*5}),netRt=()=>performance.now()/1000+(ON.off||0);
// vitórias, contrato e moedas ganhos online vêm da conta; as moedas entram pela diferença
function netConta(o){if(!o)return;HOST.online=o;S.wins=o.v;S.ct=o.ct?{...o.ct}:null;S.ban={...o.volta};if(S.rec!==o.m){S.bal=max(0,S.bal+o.m-(S.rec||0));S.rec=o.m}save()}
function netPacote(d){if(!ON)return;if(d.f=='corrida')netBand(d.b);const t=performance.now()/1000,o=d.a-t;if(ON.alvo==null||abs(o-ON.alvo)>.5)ON.alvo=ON.off=o;else ON.alvo+=(o-ON.alvo)*(o>ON.alvo?.25:.02);if(d.ini&&!ON.ini){ON.ini=d.ini;netPrepara()}if(d.c){ON.c=d.c;ON.a=d.a;const F=ON.fila=ON.fila||[];if(!F.length||d.a>F[F.length-1].a)F.push({a:d.a,c:d.c});if(F.length>14)F.shift()}ON.pk=d;if(ON.jz&&ON.pronto){if((ON.jt=(ON.jt||0)+1)%4==0)jzPinta()}else if((d.eu.pen||0)!=(ON.pen||0)){const x=d.eu.pen||0;say(x>(ON.pen||0)?'Punição do juiz: +'+(x-(ON.pen||0))+' s no tempo final':'O juiz tirou uma punição',3.5);ON.pen=x}if(d.f=='grid')ON.rz=d.eu.rz;else if(ON.pronto&&me.nid&&d.c){const q=d.c[me.id];if(d.eu.rz!==ON.rz)netAdota(d);else if(!me.done&&!me.out&&abs(me.prog-q[0])>90){if((ON.longe=(ON.longe||0)+1)>25)netAdota(d)}else ON.longe=0;if(S.mode=='race'&&!me.out){if(d.eu.cm)say('Contramão! Vire o carro',.7);const n=(d.eu.gr||[]).length;if(n>(ON.gr||0))say('Falta grave: '+(GRAVE[d.eu.gr[n-1]]||''),3);ON.gr=n}if(d.eu.fora=='acidente'&&!me.out&&!me.done)espiar();else if(d.eu.fora&&!me.out&&!me.done){me.out=1;me.why=d.eu.fora;me.outT=0;boxUI();finish()}}if(d.f=='fim')netFim(d)}
function netPrepara(){const i=ON.ini;ON.old={laps:S.laps,lvl:S.lvl,trk:i.trk,play:'online',wx:S.wx};Object.assign(S,{laps:i.L,lvl:1,trk:i.trk,play:'solo',wx:'auto'});const vai=()=>{if(!ON)return;WX.ty=i.ceu.ty;ON.jz=!i.g.some(q=>q[0]==RD.meu);race();{const w=i.ceu.ty=='molhada'||i.ceu.ty=='seca';me.ty=w?'R':S.ty=='R'?'M':S.ty;me.mu=TYRE[me.ty].mu}WX.on=i.ceu.on;WX.off=i.ceu.off;WX.nx=1e9;const rt=netRt();if(rt>2){WX.said=9;for(let k=0;k<rt;k+=.25)wxStep(.25)}ON.pronto=true};useTrack(vai)}
// põe o meu carro onde o servidor diz que ele está (voltei de uma queda ou o celular ficou parado)
function netAdota(d){const q=d.c[me.id];if(d.eu.cx&&(me.tb||abs(q[1])>15)){me.caps=d.eu.cx;ON.rz=d.eu.rz;ON.longe=0;return voltaBox(q[0],true)}me.tb=me.rd=null;me.prog=q[0];me.s=START+q[0];me.n=clamp(q[1],-14,14);me.v=max(0,q[2]);me.vl=0;const p=at(me.s,me.n);me.x=p[0];me.z=p[1];me.h=atan2(-p[3],p[2])+q[3];me.i=ix(floor(me.s/STEP));me.lap=q[6];me.fuel=max(.02,d.eu.comb);me.pit=null;me.want=null;me.steer=0;camP=null;S.t=max(.01,netRt());me.t0=S.t;ON.rz=d.eu.rz;ON.longe=0;boxUI()}
const ATRASO=.22; // desenha com um pouco de atraso, para ter sempre duas posições, e soma a distância que o carro anda nesse tempo
function netOnde(i,t){const F=ON.fila;let k=F.length-1;while(k>0&&F[k].a>t)k--;const A=F[k],B=F[k+1],a=A.c[i];if(!a)return null;if(!B||!B.c[i]){const u=clamp(t-A.a,0,.7);return[a[0]+a[2]*u,a[1],a[2],a[3],a[4]]}
 const b=B.c[i],h=B.a-A.a,u=clamp((t-A.a)/h,0,1),u2=u*u,u3=u2*u;if(abs(b[0]-a[0])>60)return b;const hm=(p,q,m,n)=>(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*m+(3*u2-2*u3)*q+(u3-u2)*h*n,C=F[k-1]&&F[k-1].c[i],D=F[k+2]&&F[k+2].c[i],mn=C?(b[1]-C[1])/(B.a-F[k-1].a):(b[1]-a[1])/h,nn=D?(D[1]-a[1])/(F[k+2].a-A.a):(b[1]-a[1])/h;return[hm(a[0],b[0],a[2],b[2]),hm(a[1],b[1],mn,nn),lerp(a[2],b[2],u),a[3]+wrap(b[3]-a[3])*u,lerp(a[4],b[4],u)]}
function netCar(c,dt){const q=ON.c&&ON.c[c.id],o=q&&netOnde(c.id,(ON.cl??netRt())-ATRASO);if(!o){pose(c,dt,0,0,.4);return}const f=q[5],v0=c.v,n0=c.n;c.vf=c.vf==null?o[2]:c.vf+(o[2]-c.vf)*min(1,dt*6);const alvo=o[0]+c.vf*ATRASO,e=alvo-c.prog;
 if(abs(e)>25){c.prog=alvo;c.n=o[1];c.vf=o[2]}else{c.prog+=c.vf*dt+(alvo-c.prog-c.vf*dt)*min(1,dt*7);c.n+=(o[1]-c.n)*min(1,dt*9)}
 c.v=c.vf;c.s=START+c.prog;c.i=ix(floor(c.s/STEP));const p=at(c.s,c.n);c.x=p[0];c.z=p[1];const lado=c.v>4?-(c.n-n0)/max(dt,.001)/c.v*.8:0;c.im=f&1024?1:0;if(q.length>8){c.tb=c.tb||{rede:1,r:q[8],y:q[9]};c.tb.r+=wrap(q[8]-c.tb.r)*min(1,dt*10);c.tb.y=lerp(c.tb.y,q[9],min(1,dt*10));{const s=(q[10]||0)>>1,i0=c.i||0;for(let k=0;k<4;k++)if(s>>k&1&&!((c.sem||0)>>k&1))soltaRoda(c,k,c.v*TX[i0],c.v*TZ[i0],30)}if((q[10]&1)&&Math.cos(c.tb.r)<-.6&&abs(c.v)<5)fumega(c);if(c.tb.y<alturaTb(c.tb.r)+.12){const i=c.i||0;arrasta(c,dt,c.v*TX[i],c.v*TZ[i])}}else{c.tb=null;c.sem=0}c.dhs=c.dhs||0;c.dhs=wrap(c.dhs+wrap((g_(q)?o[3]:clamp(lado,-.3,.3))-c.dhs)*min(1,dt*(c.im?14:6)));const h=atan2(-p[3],p[2])+c.dhs,w=wrap(h-c.h);c.h+=w*min(1,dt*14);
 const cur=sample(K,c.s+3);c.steer=lerp(c.steer,g_(q)?clamp(o[4],-1,1):clamp(cur*26-c.dhs*1.5,-1,1),min(1,dt*4.5));c.lap=q[6];c.done=q[7]||0;c.ty='SMHR'[f>>5&3];c.boost=!!(f&4);c.out=f&8?1:0;c.dm.eng=f&512?c.out?1:.85:0;dmgFx(c,dt);c.tw.fill(0);c.wear=0;if(f&16){c.flat[2]=1;c.flats=1}else if(c.flats){c.flat.fill(0);c.flats=0}
 if(f&1){c.pit=c.pit||{ph:0,t:0,T:5.5,f0:0,fu:1};if(f&2){c.pit.ph=1;c.pit.t=min(5.4,c.pit.t+dt);c.y=.13*min(1,c.pit.t/.2)}else{if(c.pit.ph==1)c.pit.ph=2;c.y=0}}else{c.pit=null;c.y=0}pose(c,dt,(c.v-v0)/max(dt,.001),c.v*cur,.4)}
const g_=q=>q[4]!==0;
let netEm=0;function netManda(){if(ON.jz)return;const t=performance.now();if(t-netEm<118||!ON.pronto||!ON.pk||ON.pk.f!='corrida')return;netEm=t;const c=me,p=at(c.s,0),u=v=>Math.round(v*100)/100,f=(c.pit?1|(c.pit.ph==1?2:0):0)|(c.boost?4:0)|(c.out&&!c.done?8:0)|(c.flats?16:0)|(c.dm.eng>=.8?512:0)|(c.rd||c.tb||c.im>0||c.pit&&c.pit.cap?1024:0)|('SMHR'.indexOf(c.ty)<<5);const bt=ON.bat;ON.bat=null;RD.enviar({...(bt?{h:bt}:{}),...(c.tb&&c.tb.fim&&!(c.tb.esp>0)&&!c.out?{c:1}:{}),p:[u(c.prog),u(c.n),u(c.v),u(wrap(c.h-atan2(-p[3],p[2]))),u(c.steer)||.01,f,ON.rz,...(c.tb?[u(c.tb.r),u(c.tb.y),(c.tb.fogo?1:0)|(c.sem||0)<<1]:[])]})}
const comMot=c=>DN(c.name)+(c.nid&&c.nid[0]=='p'?' · K'+((c.eng||0)+1):''),netNome=id=>{const c=cars.find(c=>c.nid==id);return c?comMot(c):'?'};
// chegada: mostra a classificação ao vivo até todos terminarem
function netChegou(){fimEspia();S.mode='end';const v=!me.out;$('endT').textContent=v?'Você chegou em '+(order().indexOf(me)+1)+'º':(TIT[me.why]?'':'Abandono: ')+(TIT[me.why]?TIT[me.why]:me.why=='fuel'?'sem combustível':FORA[me.why]||'motor quebrado');$('prize').textContent='Esperando os outros pilotos…';$('fix').hidden=$('cht').hidden=$('chs').hidden=$('ctl').hidden=true;$('kit').textContent=TK.name+', '+S.laps+' voltas';$('again').textContent='Correr outra';netTabela();setTimeout(()=>{if(ON&&S.mode=='end'){$('hud').hidden=true;$('end').hidden=false}},v?2600:1800)}
function netTabela(r){const l=r?r.map(([id,f,b,t,pn])=>[netNome(id),f?FORA[f]||'fora':t?fmt(t)+(pn?' (+'+pn+' s)':''):'não chegou',id==me.nid]):order().map(c=>[comMot(c),c.done?fmt(c.done):c.out?'fora':'volta '+clamp(c.lap,1,S.laps),c==me]);$('tab').replaceChildren(...l.map(([n,t,eu],i)=>row([i+1+'º',n,t],eu)))}
function netFim(d){if(ON.fim)return;ON.fim=true;if(TV){S.mode='end';tvFim(d);return}if(ON.jz){netChegou();netTabela(d.r);$('endT').textContent='Corrida encerrada';$('prize').textContent='Você foi o juiz desta corrida.';return}if(S.mode!='end'){me.done=me.done||S.t;netChegou()}const p=d.r.findIndex(q=>q[0]==me.nid);netTabela(d.r);if(!me.out)$('endT').textContent=p==0?'Vitória!':d.r[p][3]?'Você chegou em '+(p+1)+'º':'A corrida acabou';if(!ON.pago)$('prize').textContent='Guardando o resultado…'}
// resultado da prova da Superlicença nesta corrida
function licFim(o){if(!('lic'in o))return;const gr=(o.gr||[]).map(k=>GRAVE[k]||k).join(', '),e=o.licenca,n=limpas(o.md||[]);$('fix').hidden=false;$('fix').textContent=!o.av?'Corrida não avaliada para a Superlicença.':(gr?'Falta grave: '+gr+'. ':'Corrida limpa. ')+(e=='ganhou'?'Você ganhou a Superlicença!':e=='perdeu'?'Você perdeu a Superlicença.':e=='recomeca'?'A MD5 recomeça.':o.lic?'':n+' de '+LIC+' limpas na MD5.')}
function netPago(d){if(!ON)return;if(ON.jz){ON.pago=true;return}const o=d.ilha;ON.pago=true;if(!d.ok||!o||o.premio==null){$('prize').textContent=d.ok?'':'O resultado não foi guardado. Avise o suporte.';return}netConta(o);licFim(o);$('prize').textContent='Prêmio: '+nf(o.premio)+' moedas'+(o.vale?'':' (metade: faltou gente de verdade)');const n=o.equipe&&carOf(o.equipe);if(n){$('ctl').hidden=false;$('ctl').textContent=n.name+': +'+nf(o.salario)+' moedas. '+(o.fim=='derrotas'?'Contrato encerrado: '+LOSE+' derrotas seguidas.':o.fim=='segundos'?'Contrato encerrado: '+SECS+' segundos lugares seguidos.':o.fim=='cumprido'?'Contrato cumprido, com bônus!':'Faltam '+o.ct.left+' corridas.')}}
function netSai(ab,buscar){const o=ON&&ON.old;RD.sairSala(ab);if(o)Object.assign(S,o);ON=null;S.tab='corrida';$('pz').hidden=true;garage();RD.ligar();if(buscar)setTimeout(()=>RD.buscar(),900)}
// ---------- bandeiras do juiz: 1 amarela, 2 vermelha, 3 safety car
const TIT={contramao:'Expulso por contramão',expulso:'Expulso pelo juiz',desclassificado:'Desclassificado pelo juiz'},BAND=['Bandeira verde!','Bandeira amarela: devagar, sem ultrapassar','Bandeira vermelha: pare o carro','Safety car!'];
const bandCap=c=>!ON||!ON.b||ON.b==3?999:ON.b==2?0:max(20,sample(c.VL,c.s)*.6);
function netBand(b){b=b||0;if(b==(ON.b||0)||!ON.pronto)return;const a=ON.b||0;ON.b=b;if(b==3){if(SC.ph=='park'){SC.ph='wait';SC.on=true;SC.t=0;SC.led=0}SC.told=0}else if(a==3){if(SC.ph=='wait'){scPark();SC.on=false}else SC.told=1}
 if(!(b==0&&a==3&&SC.on))say(BAND[b],3);noise(.25,.25,b?1500:2400);if(ON.jz)jzPinta()}
// ---------- juiz: assiste, escolhe a câmera, pune e controla as bandeiras
const JZ={cam:'segue',pt:0,p:[0,30,0],yaw:0,pit:-.4,mv:null,lk:null,ask:'',sel:false},ult={e:[0,20,0],l:[0,0,0]};
const jzId=()=>alvo()&&alvo().nid,jzManda=o=>RD.enviar(o);
const jzPt=k=>{const s=(k+.5)/12*LEN,i=ix(floor(s/STEP)),n=(K[i]>0?-1:1)*(WALL-2.6),p=at(s,n);return[p[0],gy(s,0)+5.5,p[1],s]};
function jzCam(dt){if(!ON||!ON.jz||S.mode=='menu')return null;const a=alvo();if(!a)return null;const m=JZ.cam,Y=a.hy||0;if(m=='segue')return null;
 if(m=='cima'){const c=cos(a.h),s=-sin(a.h);return{e:[a.x-c*6,Y+58,a.z-s*6],l:[a.x+c*4,Y,a.z+s*4],fov:.95}}
 if(m=='tv'||m=='ponto'){if(m=='tv'){const s=mod(a.s,LEN);let b=JZ.pt,q=1e9;for(let k=0;k<12;k++){const d=abs(wrap((s+25-(k+.5)/12*LEN)/LEN*2*PI));if(d<q){q=d;b=k}}JZ.pt=b}const e=jzPt(JZ.pt),d=hypot(e[0]-a.x,e[2]-a.z);return{e:e.slice(0,3),l:[a.x,Y+.6,a.z],fov:clamp(13/max(d,1),.1,.9)}}
 const c=cos(JZ.yaw),s=-sin(JZ.yaw),cp=cos(JZ.pit);if(JZ.mv){const v=dt*(8+JZ.p[1]*.5)/60,fx=-JZ.mv[1]*v,lx=JZ.mv[0]*v;JZ.p[0]+=c*fx-s*lx;JZ.p[2]+=s*fx+c*lx;JZ.p[1]+=sin(JZ.pit)*fx*.35}const i0=JZ.p;let gmin=0;{let b=1e9,j=0;for(let i=0;i<N;i+=6){const d=(PX[i]-i0[0])**2+(PZ[i]-i0[2])**2;if(d<b){b=d;j=i}}gmin=HY[j]}JZ.p[1]=clamp(JZ.p[1],gmin+1.6,gmin+160);
 return{e:[...JZ.p],l:[JZ.p[0]+c*cp*10,JZ.p[1]+sin(JZ.pit)*10,JZ.p[2]+s*cp*10],fov:.95}}
function jzModo(m){if(m=='ponto'&&JZ.cam=='ponto')JZ.pt=(JZ.pt+1)%12;if(m=='segue'&&JZ.cam=='segue')S.cam=(S.cam+1)%3;else if(m!='segue')S.cam=0;if(m=='livre'&&JZ.cam!='livre'){const{e,l}=ult,d=sub(l,e),h=hypot(d[0],d[2]);JZ.p=[...e];JZ.yaw=atan2(-d[2],d[0]);JZ.pit=clamp(atan2(d[1],h),-1.4,.5)}JZ.cam=m;camP=null;jzPinta()}
const BF={capotou:'capotou',derrubou:'derrubou',batidas:'batidas',contramao:'contramão'};let jzT='';
function jzPinta(){if(!ON||!ON.jz)return;if(TV)return tvPinta();document.querySelectorAll('[data-jc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.jc==JZ.cam));document.querySelectorAll('[data-jb]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.jb==(ON.b||0)));$('jzD').hidden=JZ.cam!='livre';
 const J=new Map((ON.pk&&ON.pk.j||[]).map(q=>[q[0],q])),o=order(),l=o.map((c,i)=>{const q=J.get(c.nid)||[];return[c,i+1+'º '+c.name,(q[5]?FORA[q[5]]||'fora':c.done?'chegou':'volta '+clamp(c.lap,1,S.laps))+(q[2]?' · +'+q[2]+' s':''),(q[1]||[]).filter(k=>BF[k]).map(k=>BF[k]).join(', '),q[3]]}),t=JSON.stringify([l.map(x=>x.slice(1)),ON.pk&&ON.pk.j])+jzId()+JZ.sel+JZ.ask;if(t==jzT)return;jzT=t;
 $('jzL').replaceChildren(...l.map(([c,a,b,f,cm])=>{const e=document.createElement('button'),s=document.createElement('small');e.textContent=a;s.textContent=b;e.append(s);if(f||cm){const x=document.createElement('em');x.textContent=cm?'NA CONTRAMÃO':f;e.append(x)}e.setAttribute('aria-pressed',c==alvo());e.onclick=()=>{if(c==alvo())JZ.sel=!JZ.sel;else{S.esp=cars.indexOf(c);JZ.sel=true}JZ.ask='';camP=null;jzPinta()};return e}));
 const a=alvo(),q=a&&J.get(a.nid)||[];$('jzP').hidden=!JZ.sel||!a;if(a){$('jzN').textContent=a.name;document.querySelectorAll('[data-jp]').forEach(b=>{const k=b.dataset.jp,x=JZ.ask==k;b.classList.toggle('ask',x);b.disabled=k=='-5'?!q[2]:k=='des'?!!q[5]:k=='exp'?q[5]=='expulso':k=='ped'?!!q[4]:!!q[5];b.textContent={5:'+5 s',10:'+10 s','-5':'Tirar 5 s',des:x?'Confirmar?':'Desclassificar',exp:x?'Confirmar?':'Expulsar',ped:q[4]?'Pedido enviado':x?'Confirmar?':'Pedir a licença'}[k]})}}
function jzLiga(){me=mk('neon','#ffffff','Juiz','M',netSpec());me.out=1;me.gone=1;me.id=-1;me.s=START-20;me.n=0;const p=at(me.s,0);me.x=p[0];me.z=p[1];me.h=atan2(-p[3],p[2]);me.i=floor(me.s/STEP);S.esp=0;JZ.cam='segue';JZ.sel=false;JZ.ask='';JZ.mv=JZ.lk=null;S.cam=0;jzT='';$('hud').classList.add('esp','ejz');if(TV){$('tvE').hidden=$('tvF').hidden=true;$('tv').hidden=false;Object.assign(D,{t:0,dur:9,pr:0,man:0,leg:'',ord:[],lt:0});D.viu.clear();tvT='';JZ.cam='tv';JZ.pt=0}else $('jz').hidden=false}
// ---------- transmissão: diretor automático, torre de posições e legendas
const TV=!!(HOST&&HOST.tv),D={t:0,dur:0,pr:0,man:0,leg:'',ord:[],viu:new Map(),lt:0};
function tvCorta(c,pr,dur,leg,cam){S.esp=cars.indexOf(c);D.pr=pr;D.t=0;D.dur=dur;D.leg=leg||'';const x=Math.random();JZ.cam=cam||(x<.55?'tv':x<.88?'segue':'cima');S.cam=0;camP=null}
function tvStep(dt){D.t+=dt;if(D.man>0){D.man-=dt;return}const o=order(),v=o.filter(c=>!c.out&&!c.gone),lid=v[0];if(!lid)return;const livre=D.t>=D.dur,ev=[];
 for(const c of cars){const e=c.tb?2:c.im&&!c.pit?1:0,a=D.viu.get(c)||0;D.viu.set(c,e);if(e>a&&S.t>6)ev.push([c,e==2?5:3,e==2?8:5,e==2?c.name+' capotou!':c.name+' rodou!',e==2?'segue':'tv'])}
 // ultrapassagem: quem estava atrás agora está na frente do mesmo carro
 if((D.lt+=dt)>.4){D.lt=0;const n=v.map(c=>c.nid);if(D.ord.length&&S.t>12&&!ON.b)for(let i=0;i<n.length-1;i++){const a=D.ord.indexOf(n[i]),b=D.ord.indexOf(n[i+1]);if(a>b&&b>=0&&!v[i+1].pit&&!v[i+1].tb){ev.push([v[i],i<3?4:2,6,v[i].name+' passou para '+(i+1)+'º!','segue']);break}}D.ord=n}
 const falta=S.laps*LEN-lid.prog;if(!lid.done&&falta<420&&falta>0)ev.push([lid,6,12,'Chegada!','tv']);
 ev.sort((a,b)=>b[1]-a[1]);if(ev.length&&(ev[0][1]>D.pr||livre)&&!(ev[0][1]==6&&D.pr==6))return tvCorta(...ev[0]);if(!livre)return;
 const pr=v.filter(c=>!c.done);if(!pr.length)return tvCorta(v[0],0,8,'','tv');let m=null,q=1e9;for(let i=0;i<v.length-1;i++){const d=v[i].prog-v[i+1].prog;if(!v[i].done&&d<32&&d+i*3<q&&v[i+1]!=alvo()){q=d+i*3;m=[v[i+1],i+1]}}
 if(m&&Math.random()<.8)return tvCorta(m[0],1,10+Math.random()*5,'Disputa pelo '+m[1]+'º lugar');const c=pr[Math.random()<.45?0:floor(Math.random()*pr.length)];tvCorta(c,0,8+Math.random()*4,c==lid?'Líder da corrida':'')}
let tvT='';function tvPinta(){const J=new Map((ON.pk&&ON.pk.j||[]).map(q=>[q[0],q])),o=order(),a=alvo(),l0=o[0],l=o.map((c,i)=>{const q=J.get(c.nid)||[],f=q[5],d=i?o[i-1].prog-c.prog:0;return[c,i+1,c.name,f?FORA[f]||'fora':c.pit?'box':c.tb?'acidente':c.done?i?'+'+(c.done-l0.done).toFixed(1).replace('.',','):fmt(c.done):i?d>LEN?'+'+floor(d/LEN)+' v':'+'+(d/max(c.v,22)).toFixed(1).replace('.',','):'líder',q[2]?'+'+q[2]+' s':'',f?1:0]}),t=JSON.stringify(l.map(x=>x.slice(1)))+(a&&a.nid)+D.leg+D.man+(ON.b||0);if(t==tvT)return;tvT=t;
 $('tvV').textContent=o.some(c=>c.done)?'Bandeirada':'Volta '+clamp(l0?l0.lap:1,1,S.laps)+' de '+S.laps;$('tvL').replaceChildren(...l.map(([c,p,n,g,pn,f])=>{const e=document.createElement('button');for(const x of[p,n,g+(pn?' '+pn:'')]){const s=document.createElement('span');s.textContent=x;e.append(s)}e.classList.toggle('eu',c==a);e.classList.toggle('fr',!!f);e.style.setProperty('--c',`rgb(${c.tint.map(v=>v*255|0)})`);e.onclick=()=>{D.man=30;S.esp=cars.indexOf(c);JZ.cam='segue';camP=null;D.leg='';tvPinta()};return e}));
 $('tvN').hidden=!a;if(a){$('tvN').firstElementChild.textContent=o.indexOf(a)+1+'º';$('tvN').children[1].textContent=a.name;$('tvN').lastElementChild.textContent=D.leg||carOf(a.kind).name}
 const b=ON.b||0;$('tvB').hidden=!b;$('tvB').dataset.b=b;$('tvB').textContent=['','Bandeira amarela','Corrida parada','Safety car na pista'][b];$('tvA').hidden=!(D.man>0)}
function tvEspera(){if(ON)return;const c=RD.grupo.cp;$('tvE').hidden=false;$('tvEt').textContent=RD.recado?'Fora do ar':c?c.fim?c.tab.length?'Campeão: '+c.tab[0][0]:'Campeonato encerrado':'Campeonato, etapa '+min(c.n+1,c.de)+' de '+c.de:'A corrida já vai começar';$('tvEx').textContent=RD.recado||(c&&!c.fim&&!c.on&&c.falta?'Próxima pista: '+TRACKS[min(c.n,3)].name+'. '+(c.pr>=c.tot&&c.tot>1?'Começa em '+max(0,Math.ceil((c.ate-Date.now())/1000))+' s':c.pr+' de '+c.tot+' pilotos prontos'):'Deixe esta tela aberta');const t=$('tvEq');t.hidden=!c||!c.tab.length;if(c)t.replaceChildren(...c.tab.slice(0,10).map(([n,p],i)=>row([i+1+'º',n,p+' pts'])))}
function tvFim(d){$('hud').hidden=$('tv').hidden=true;$('tvF').hidden=false;$('tvFt').replaceChildren(...d.r.map(([id,f,b,t,pn],i)=>row([i+1+'º',netNome(id),f?FORA[f]||'fora':t?fmt(t)+(pn?' (+'+pn+' s)':''):'não chegou'])));setTimeout(()=>RD.deixar(),14000)}
// ---------- campeonato online
const cpFalta=()=>max(0,Math.ceil((RD.grupo.cp.ate-Date.now())/1000)),cpTab=(t,c)=>t.replaceChildren(...c.tab.map(([n,p,eu,pr],i)=>row([i+1+'º',n,p+' pts'+(pr?' · +'+nf(pr):'')],!!eu)));
const premioT=v=>'Prêmio: 1º '+nf(v[0])+' · 2º '+nf(v[1])+' · 3º '+nf(v[2]);
let cpT=0;function netCamp(){const c=RD.grupo.cp;if(!ON||!c||S.mode!='end')return;$('cht').hidden=$('chs').hidden=false;$('cht').textContent=c.fim?'Classificação final do campeonato':'Campeonato, etapa '+c.n+' de '+c.de;cpTab($('chs'),c);$('again').textContent=c.fim?'Ver o campeão':'Próxima etapa';
 clearInterval(cpT);if(!c.fim)cpT=setInterval(()=>{if(!ON||S.mode!='end')return clearInterval(cpT);const f=cpFalta();$('kit').textContent='Próxima pista: '+TRACKS[c.n].name;if(f<=c.max-24){clearInterval(cpT);netSai(false)}},500)}
// tela de procurar corrida
const LIC=4,GRAVE={capotou:'capotou sozinho',derrubou:'fez alguém capotar',batidas:'bateu demais nos outros',contramao:'contramão',abandono:'abandonou a corrida',irregular:'corrida irregular'},limpas=m=>m.reduce((a,b)=>a+b,0),
 lic=()=>{const o=ONL()||{},m=o.md||[];if(!('lic'in o))return '';if(o.lic)return 'Superlicença: luz vermelha.'+(o.gv?' Faltas graves: '+o.gv+' de 3.':'');return 'Prova da Superlicença (MD5): '+limpas(m)+' de '+LIC+' limpas '+m.map(x=>x?'✓':'✗').join('')+'–'.repeat(5-m.length)};
function netUI(){if(!RD)return;const on=S.play=='online',g=RD.grupo,p=RD.passo;$('onl').hidden=!on;if(!on||S.mode!='menu')return;const lid=!g.c||g.lider,b=$('go'),tx=(a,c)=>{const e=document.createElement('small');e.textContent=c;b.textContent=a;b.append(e)},f=RD.fila,op=g.c&&g.op||{s:0,p:-1,v:0},sf=op.s,cp=g.c&&g.cp||null;if(cp&&cp.conta&&cp.conta.m>(S.rec||0)){netConta(cp.conta);$('coins').textContent=nf(S.bal)+' moedas'}b.disabled=p=='ligando'||p=='sala'||(!lid&&p!='fila');
 if(p=='fila'&&f)tx('Cancelar',f.n+(f.n==1?' piloto':' pilotos')+(f.falta>0?', começa em '+f.falta+' s':', começando'));else if(p=='sala')tx('Entrando…','preparando o grid');else if(p=='ligando')tx('Ligando…','falando com o servidor');else if(cp&&!cp.fim){const n=g.l.filter(q=>!q.fora&&!q.juiz).length;if(cp.on){tx('Corrida em andamento','você entra na próxima etapa');b.disabled=true}else{const ft=cp.nao||[];b.disabled=false;if(cp.pr>=cp.tot&&cp.tot>1)tx('Começa em '+cpFalta()+' s','todos prontos');else if(cp.eu)tx('Pronto!',ft.length?'faltam: '+ft.slice(0,3).join(', ')+(ft.length>3?' e mais '+(ft.length-3):''):'esperando mais pilotos');else tx('Estou pronto','toque quando acabar de mexer no carro')}}else if(sf){const n=g.l.filter(q=>!q.fora&&!q.juiz).length;tx(lid?op.c?'Começar':'Correr com amigos':'Aguarde o líder',lid?n<2?'falta chamar alguém':op.c?'campeonato com '+n+' pilotos':n+' pilotos, sem computador':'só ele começa a corrida');if(n<2)b.disabled=true}else tx(lid?'Procurar corrida':'Aguarde o líder',lid?'até 15 pilotos':'só ele procura a corrida');
 const cv=cp&&!cp.fim;const pn=sf&&op.p>=0?TRACKS[op.p].name:'sorteada',vn=sf&&op.v?op.v+' voltas':'voltas sorteadas';$('onO').hidden=!g.c||p!='pronto'||cv;$('onE').hidden=!cv||!lid||cp.on||p!='pronto';$('onJ').hidden=$('onE').hidden||!(cp.nao||[]).length;$('onQ').hidden=!cp;if(cp)cpTab($('onQ'),cp);$('onK').hidden=!sf;$('onK').setAttribute('aria-pressed',!!op.c);{const pm=cv?cp.pm:sf&&op.c?g.pm:null,b=$('onPm');if(b){const pode=HOST.admin&&!cv&&p=='pronto';b.hidden=!pm||p!='pronto';b.disabled=!pode;if(pm)b.textContent=premioT(pm)+(pode?' (mudar)':'')}}$('onP').hidden=!!cp;{const j=g.l.find(q=>q.juiz);$('onZ').hidden=!sf||p!='pronto'||!!(cp&&cp.on);$('onZ').textContent=j?'Juiz: '+j.nick:'Juiz: ninguém';$('onZ').disabled=!lid;$('onZ').setAttribute('aria-pressed',!!j);$('onW').hidden=!sf||p!='pronto'||!lid&&!g.tv;$('onV').textContent=!g.tv?'Transmissão: desligada':lid?'Mandar link da transmissão':'Esta sala está sendo transmitida';$('onV').disabled=!lid;$('onV').setAttribute('aria-pressed',!!g.tv);$('onVx').hidden=!g.tv||!lid}$('onF').textContent='Só amigos';$('onF').setAttribute('aria-pressed',!!sf);$('onT').hidden=!sf||!!op.c;$('onN').hidden=!sf;$('onT').textContent=sf&&op.p>=0?pn:'Pista: sorteio';$('onN').textContent=sf&&op.v?vn:'Voltas: sorteio';for(const k of['onF','onT','onN','onK'])$(k).disabled=!lid;$('onL').textContent=lic();
 $('onS').textContent=RD.recado||(p=='fila'?'O computador completa as vagas que sobrarem.':cp?cp.fim?cp.tab.length&&!cp.parou?'Campeão: '+cp.tab[0][0]+'!'+(cp.pago==1?cp.tab.some(q=>q[3])?'':' Sem prêmio extra: precisa de 4 pilotos.':cp.pago==-1?' O prêmio extra não foi guardado.':''):'Campeonato encerrado.':cp.on?'Etapa '+(cp.n+1)+' de '+cp.de+' em andamento.':'Etapa '+(cp.n+1)+' de '+cp.de+', '+TRACKS[cp.n].name+'. '+cp.pr+' de '+cp.tot+' prontos. Espera máxima: '+floor(cpFalta()/60)+':'+String(cpFalta()%60).padStart(2,'0')+'. Mude o pneu em Acerto.':sf?op.c?'4 pistas em sequência, somando pontos, com motores iguais. O prêmio sai com 4 pilotos ou mais que terminem 2 corridas.':'Sala fechada: de 2 a 15 amigos, sem o computador.':'3, 5 ou 10 voltas, com pista sorteada. Carros iguais; o motor dá até 3% a mais de força.');$('onS').classList.toggle('mal',!!RD.recado);$('onVolta').hidden=!RD.volta||p!='pronto';$('onJa').hidden=!(p=='fila'&&f&&f.so&&f.ha>=9);
 $('onG').hidden=!!g.c;$('onM').hidden=!g.c;if(g.c){$('onC').textContent='Código '+g.c;$('onP').textContent=g.l.map(q=>q.nick+(q.lider?' (líder)':'')+(q.juiz?' (juiz)':'')).join(', ')}}
if(RD){RD.aoMudar=()=>{if(RD.passo=='sala'&&!ON){ON={off:null,rz:-1};$('loadT').textContent='Entrando na corrida';}if(HOST.volta&&RD.volta&&RD.passo=='pronto'){HOST.volta=false;return RD.voltar()}if(S.mode=='menu'&&me)ui()};RD.aoEntrar=()=>RD.enviar({k:carNow(),cor:S.col,led:S.led,eng:S.eng});RD.aoPacote=netPacote;RD.aoPago=netPago;RD.aoCaiu=()=>{if(S.mode=='race')say('Sem internet: voltando…',3)};RD.aoFim=m=>{if(!ON)return;if(S.mode=='end'&&ON.fim)return;const e=S.mode=='end';netSai(false);RD.recado=e?'':m=='outro'?'Sua conta foi aberta em outro lugar.':m=='acabou'?'Essa corrida já acabou.':'A internet caiu e a corrida continuou sem você.';ui()}}
let warned=0,zAv=0;const myCrew=()=>({tint:rgb(S.crewC?COL[S.crewC]:tintOf(carNow())),tintOn:S.crewC||(S.col&&!carOf(carNow()).team)?1:0});
// o administrador usa qualquer carro de equipe, sem contrato (S.adm)
const ADM=()=>!HOST||!!HOST.admin,carNow=()=>S.adm&&ADM()?S.adm:S.ct?S.ct.k:S.car,viewK=()=>S.view||carNow(),kindOr=k=>M[k]?k:'neon',tintOf=k=>carOf(k).team?'#ffffff':COL[S.col];
const mySpec=(k=carNow())=>spec(k,S.wing,S.gear,S.eng,S.tl),myLine=()=>{const i=S.mode=='menu'?pvC('c_line'):S.lineC;return i?rgb(LC[i]):null};
// troca de pista com aviso, porque montar leva um instante
let built=-1;const curTrk=()=>S.play=='champ'?min(TRACKS.length-1,S.champ?S.champ.rd:0):S.trk;
function useTrack(then){const k=curTrk();if(k==built)return then();$('loadT').textContent='Montando '+TRACKS[k].name;$('load').hidden=false;const first=built<0;BOOT(first?5:3);setTimeout(()=>{buildTrack(k);built=k;rollWx();BOOT(0);$('load').hidden=true;then()},first?120:60)}
function garage(){fimEspia();solta();if(curTrk()!=built)return useTrack(garage);if(S.play=='champ'&&!S.champ)S.champ=champNew();if(S.mode!='menu')rollWx();S.mode='menu';S.fin=0;S.view=null;S.ask='';me=mk(kindOr(carNow()),tintOf(carNow()),'Você',S.ty,mySpec());const p=at(START-30,0);me.x=p[0];me.z=p[1];me.h=atan2(-p[3],p[2]);me.y=.2;me.line=myLine();cars=[me];S.hold=0;$('hud').hidden=$('pz').hidden=$('end').hidden=$('intro').hidden=true;$('menu').hidden=false;camP=null;ui()}
// rivais: as equipes correm com a própria pintura
const RK=['kitsune','fator','bravo','aero','flecha','white','kitsune','fator','bravo','neon','aero','flecha','white','neon'];
function rival(i,ty){const k=M[RK[i]]?RK[i]:i%2?'white':'neon',sp=spec(k);sp.pow=sp.km=1;return mk(k,carOf(k).team?'#ffffff':RC[i]||'#5b6b7a',NAMES[i],ty,sp)}
function race(){fimEspia();solta();resetWx();WX.tip='';S.mode='count';S.t=0;cd=-INTRO;cars=[];const sk=[.80,.88,.95][S.lvl]+(S.help?S.lvl*.022:0);
 const G=ON&&ON.ini.g;for(let i=0;i<(G?G.length:NC);i++){const g=G&&G[i],pl=G?g[0]==RD.meu:i==ME,rv=i>ME?i-1:i,c=G?mk(kindOr(g[2]),carOf(g[2]).team?'#ffffff':COL[g[3]]||'#ffffff',pl?'Você':g[1],pl?S.ty:'M',netSpec()):pl?mk(kindOr(carNow()),tintOf(carNow()),'Você',S.ty,mySpec()):rival(rv,S.laps==3?'SMS'[rv%3]:'MHMSHMH'[rv%7]);if(!ON&&!pl&&Math.random()<[.05,.07,.06][S.lvl])c.erra=LEN*(.25+Math.random()*(S.laps-.5));c.fuel=S.laps==3?1:pl?S.fl/100:[1,.8,.9,.7,1,.85][rv%6];c.s=START-10.6-i*9;c.n=i%2?3:-3;const p=at(c.s,c.n);c.x=p[0];c.z=p[1];c.h=atan2(-p[3],p[2]);c.lap=0;c.id=i;if(pl)c.led=S.led;else if(G)c.led=g[6]||0;if(G){c.eng=g[7]||0;if(!ON.ini.ig)c.sp.tq=TORQ[c.eng]||0;if(pl)ON.mot=c.eng}if(G){c.nid=g[0];c.nov=g[5]===1}c.hy=0;if(!pl&&!G&&wetNow())c.ty='R';c.mu=TYRE[c.ty].mu;c.fail=!pl&&!G&&Math.random()<[0,.07,.12][S.lvl]?LEN*S.laps*(.25+Math.random()*.65):0;c.prog=c.s-START;c.sk=sk+.035-i*.0056;c.i=floor(c.s/STEP);cars.push(c);if(pl){me=c;c.line=myLine();c.crew=myCrew()}}if(ON&&ON.jz)jzLiga();
 $('iT').textContent=TK.name;$('skip').hidden=!!ON;$('iE').textContent=ON?'Corrida online, '+ON.ini.g.filter(g=>!g[4]).length+' na pista':S.play=='champ'?'Campeonato, etapa '+(S.champ.rd+1)+' de '+TRACKS.length:'Corrida única';$('iD').textContent=S.laps+' voltas · '+forecast()+(ON&&!ON.jz&&!TV?ON.ini.ig?' · motores iguais':S.eng&&ON.mot!==S.eng?' · motor K'+(S.eng+1)+' não conferido, você corre com o K1':' · seu motor: K'+(ON.mot+1):'');$('intro').hidden=false;$('hud').classList.add('off');PT.length=0;DB.length=0;SP.length=FG.length=FO.length=FU.length=RO.length=0;RG.length=0;OB=[];zAv=0;SC.uses=0;SC.told=0;scPark();warned=0;$('pitT').hidden=true;boxUI();
 $('menu').hidden=$('end').hidden=$('pz').hidden=true;$('hud').hidden=false;$('lights').hidden=false;[...$('lights').children].forEach(e=>e.className='');say('');camP=null;Object.keys(inp).forEach(k=>inp[k]=0)}
let sayT=0;const say=(t,d=2)=>{$('msg').innerHTML='';if(t){const s=document.createElement('span');s.textContent=t;$('msg').append(s)}sayT=d};
const fmt=t=>{if(!t)return'–';const d=Math.round(t*10);return floor(d/600)+':'+(d%600/10).toFixed(1).padStart(4,'0')};

// ---------- faíscas, borracha e fumaça ----------
const PT=[];const puff=(p,c,sz,l,v,g=9,al=1)=>{if(PT.length<420)PT.push({fl:FL,p:[...p],c,sz,l,L:l,v,g,al})};
let FL=0;const wpos=(c,x,y,z)=>{FL=c.hy||0;return[c.x+cos(c.h)*x+sin(c.h)*z,FL+(c.y||0)+y+x*(c.sl||0),c.z-sin(c.h)*x+cos(c.h)*z]};
// centelhas de metal: riscos claros que saem do ponto que arrasta. FG guarda os pontos acesos, para o brilho no chão
const SP=[],FG=[];
function centelha(c,p,vx,vz,n,alto=1){const fl=c.hy||0;for(let k=0;k<n&&SP.length<560;k++){const u=.22+Math.random()*.74,L=.22+Math.random()**2*.75,r=()=>(Math.random()-.5);SP.push({p:[p[0]+r()*.12,p[1]+Math.random()*.04,p[2]+r()*.12],v:[vx*u+r()*5.5,(.4+Math.random()**2*5.5)*alto,vz*u+r()*5.5],l:L,L,w:.7+Math.random()**2*1.5,fl})}
 const q=FG.find(q=>q.c==c&&hypot(q.p[0]-p[0],q.p[2]-p[2])<1.2);if(q){q.p=p;q.t=.11;q.v=[vx,vz]}else if(FG.length<6)FG.push({c,p,t:.11,v:[vx,vz]})}
const quantas=x=>floor(x)+(Math.random()<x%1?1:0);
const sparks=(c,z,n)=>{const v=vetor(c);centelha(c,wpos(c,Math.random()*3.4-1.7,.28,z),v[0],v[1],n*3,.8)};
// carro capotado arrastando: acha a quina mais baixa e solta centelhas na frente e atrás dela. Na grama não sai
function arrasta(c,dt,vx,vz){const sp=hypot(vx,vz);if(sp<2.5||abs(c.n)>HW+1.5)return;let b=1e9,z=0;for(const[y,q]of CASCO){const h=y*cos(c.tb.r)-q*sin(c.tb.r);if(h<b){b=h;z=y*sin(c.tb.r)+q*cos(c.tb.r)}}const f=min(1,sp/26);const inv=cos(c.tb.r)<-.45,PT_=inv?[[-2.72,.60],[-2.72,-.60],[.15,.30],[.15,-.30]]:[[-2.55,z],[1.5,z*1.03]];for(const[x,q]of PT_)centelha(c,wpos(c,x,.05,q),vx,vz,quantas(dt*(inv?270:520)*f),.75+f*.35);if(Math.random()<dt*26*f)puff(wpos(c,Math.random()<.5?-2.1:1.55,.2,z),[.66,.52,.40],.42,.9,[vx*.45,1.1,vz*.45],-.6,.20);
 if((c.rasp=(c.rasp||0)-dt)<0&&(c==me||c==alvo())){c.rasp=.07;noise(.1,.05+.12*f,3400+Math.random()*900)}}
function spStep(dt){for(let i=FG.length-1;i>=0;i--){const q=FG[i];if((q.t-=dt)<=0){FG.splice(i,1);continue}q.p=[q.p[0]+q.v[0]*dt,q.p[1],q.p[2]+q.v[1]*dt]}for(let i=SP.length-1;i>=0;i--){const q=SP[i];if((q.l-=dt)<=0){SP.splice(i,1);continue}q.v[1]-=9.8*dt;const k=Math.exp(-dt*1.1);q.v[0]*=k;q.v[2]*=k;for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;if(q.p[1]<q.fl+.015){q.p[1]=q.fl+.015;q.v[1]=abs(q.v[1])*.38;q.v[0]*=.8;q.v[2]*=.8}}}
const spV=gl.createVertexArray(),spB=gl.createBuffer(),spA=new Float32Array(1100*6*6);gl.bindVertexArray(spV);gl.bindBuffer(gl.ARRAY_BUFFER,spB);gl.bufferData(gl.ARRAY_BUFFER,spA,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.bindVertexArray(null);
const pSp=prog(`in vec3 p;in vec3 n;uniform mat4 VP;out vec3 u;void main(){u=n;gl_Position=VP*vec4(p,1.);}`,`in vec3 u;uniform float k;out vec4 o;void main(){if(u.z>1.5){float r=dot(u.xy,u.xy),q=max(0.,exp(-r*4.)-.02);vec3 c=u.z>2.5?vec3(1.,.82,.52)*q*1.35:vec3(1.,.40,.09)*q*.46;o=vec4(c*k,q*.5);return;}float a=exp(-u.y*u.y*5.)*smoothstep(0.,.35,u.x)*(1.-smoothstep(.93,1.,u.x)),h=u.z;vec3 c=mix(vec3(1.,.20,.03),mix(vec3(1.,.52,.13),vec3(1.,.93,.72),smoothstep(.45,.95,h)),smoothstep(0.,.4,h));c+=vec3(.9,.8,.6)*exp(-u.y*u.y*26.)*h*.7;a*=k*min(1.,h*4.);o=vec4(c*a,a*.8);}`);
// rodas soltas: saem voando, quicam, rolam e tombam. Só enfeite, não batem em ninguém
const RO=[];
function soltaRoda(c,i,vx,vz,f){const b=1<<i;if((c.sem||0)&b)return;c.sem=(c.sem||0)|b;const m=M[c.kind]&&M[c.kind].wheels.find(w=>w.ax*2+w.sd==i);if(!m||RO.length>11)return;const p=wpos(c,m.x,max(m.y,c.tb?c.tb.y:.4),m.z),r=()=>Math.random()-.5,lz=m.sd?-1:1,s=sin(c.h),k=cos(c.h),o=(2.5+Math.random()*5)*lz,u=.8+Math.random()*.55;
 const q={c,x:p[0],y:p[1]-(c.hy||0),z:p[2],vx:vx*u+s*o+r()*4,vz:vz*u+k*o+r()*4,vy:3.5+Math.random()*4.5+min(f||20,45)*.06,h:c.h+r()*.8,tl:r()*1.2,wt:r()*9,sp:0,ws:30+Math.random()*40,r:m.r,w:m.w,t:0,s:c.s,n:c.n,i:ix(floor(c.s/STEP)),prog:0,v:0,line:c.line||rgb(TYRE[c.ty].c),de:0};RO.push(q);for(let j=0;j<7;j++)puff(p,[.05,.05,.06],.02+Math.random()*.03,1.1,[vx*.6+r()*8,2+Math.random()*4,vz*.6+r()*8])}
// quantas saem: depende da força. As do lado que bateu vão primeiro
function quebraRodas(c,f,vx,vz){const sd=c.n>0?0:1,l=[sd,sd+2,1-sd,3-sd],n=f<26?0:f<31?+(Math.random()<.45):f<36?1+(Math.random()<.35):2+(Math.random()<.4);for(let i=0;i<n;i++)soltaRoda(c,l[i],vx,vz,f)}
function roStep(dt){for(let i=RO.length-1;i>=0;i--){const q=RO[i];if((q.t+=dt)>16&&!(q.c.rg&&q.c.rg.t<30)&&!(M.guincho&&q.c.out&&!q.c.gone&&!q.c.rg&&q.t<110)){RO.splice(i,1);continue}if(q.de>1.2)continue;q.vy-=9.8*dt;q.y+=q.vy*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;locate(q);
  // mureta: bate se estiver baixa, passa por cima se estiver alta
  const lim=WALL-.5;if(abs(q.n)>lim&&abs(q.n)<lim+1.6&&q.y<1.25&&!q.fora){const s=Math.sign(q.n),j=q.i,ox=-TZ[j]*s,oz=TX[j]*s,e=abs(q.n)-lim,a=q.vx*ox+q.vz*oz;q.x-=ox*e;q.z-=oz*e;q.n=s*lim;if(a>0){q.vx-=ox*a*1.5;q.vz-=oz*a*1.5;q.vy+=min(4,a*.18)}}else if(abs(q.n)>lim+1.6)q.fora=1;
  const sp=hypot(q.vx,q.vz),A=abs(sin(q.tl)),y0=q.r*sqrt(max(0,1-A*A))+q.w/2*A;q.tl+=q.wt*dt;if(q.y<y0){const forte=q.vy<-1.6;if(forte&&q.vy<-3){puff([q.x,(q.hy||0)+.1,q.z],[.6,.58,.54],.4,.6,[0,1,0],-.4,.2)}q.y=y0;q.vy=forte?-q.vy*.56:0;q.wt=forte?q.wt*.5+(Math.random()-.5)*3:q.wt*Math.exp(-dt*4);const gr=abs(q.n)>HW+1.3?6:1.6,k=max(0,sp-(forte?1.2:gr*dt))/max(sp,.01);q.vx*=k;q.vz*=k;q.ws=lerp(q.ws,sp/q.r,forte?.6:min(1,dt*10));
   if(sp>4)q.wt+=-wrap2(q.tl)*26*dt;else{const alvo=Math.sign(wrap2(q.tl)||1)*PI/2;q.wt+=(alvo-wrap2(q.tl))*30*dt;q.wt*=Math.exp(-dt*5);if(sp<.3&&abs(alvo-wrap2(q.tl))<.06)q.de+=dt}
   if(sp>1){const d=wrap(atan2(-q.vz,q.vx)-q.h);q.h+=d*min(1,dt*5)}}q.sp+=q.ws*dt}
 for(const q of RO)setGround(q)}
const wrap2=a=>{a=wrap(a);return abs(a)>PI/2?a-Math.sign(a)*PI:a};
const roParts=(q,d)=>{const B=mul(mul(T(q.x,(q.hy||0)+q.y,q.z),RY(q.h)),mul(RX(q.tl),RZ(-q.sp)));return[{m:M.tyre.g[d>40?'xl':d>18?'lo':'hi'],M:mul(B,new Float32Array([q.r,0,0,0,0,q.r,0,0,0,0,q.w/2,0,0,0,0,1])),t:M.tyre.tex,line:q.line,gl:.35},{m:gHub,M:mul(B,new Float32Array([q.r*.6,0,0,0,0,q.r*.6,0,0,0,0,q.w,0,0,0,0,1])),flat:[.07,.07,.08],gl:0,tube:1}]};
// coluna de fumaça preta de carro virado: a fonte fica no lugar do acidente por um tempo, mesmo que o carro já tenha ido para o box
const FO=[],FU=[];
function fumega(c){const p=wpos(c,-1.1,.75,0),q=FO.find(q=>q.c==c&&hypot(q.p[0]-p[0],q.p[2]-p[2])<9);if(q){q.t=14;q.p=p;return}if(FO.length>=4)FO.shift();FO.push({c,p,t:14,e:0,k:0,id:0})}
function fuStep(dt){for(let i=FO.length-1;i>=0;i--){const q=FO[i];if((q.t-=dt)<=0){FO.splice(i,1);continue}q.k=min(1,q.k+dt*.5);q.id+=dt;const ch=min(1,WX.r*1.7+WX.w*.2),va=ch*sm(1.2,5.5,q.id),f=q.k*min(1,q.t/5)*(1-.36*ch);if((q.e-=dt)<0&&FU.length<300){q.e=.115;const r=()=>Math.random()-.5;FU.push({p:[q.p[0]+r()*.9,q.p[1]+Math.random()*.2,q.p[2]+r()*.9],v:[r()*.7,(3.6+Math.random()*1.8)*(1-.42*ch),r()*.7],l:0,L:(9+Math.random()*3)*(1-.32*ch),s:.55+Math.random()*.35,a:f*(.62+Math.random()*.25),r:Math.random()*6.28,w:r()*.7,u:Math.random(),va,ch,c:lerp(.018+Math.random()*.03,.80+Math.random()*.12,va)})}}
 for(let i=FU.length-1;i>=0;i--){const q=FU[i];if((q.l+=dt)>q.L){FU.splice(i,1);continue}const h=min(1,q.l/4);q.v[0]+=(1.9*h-q.v[0]*.25)*dt;q.v[2]+=(.8*h-q.v[2]*.25)*dt;q.v[1]*=Math.exp(-dt*.035);for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;q.r+=q.w*dt}}
const fuV=gl.createVertexArray(),fuB=gl.createBuffer(),FUN=660,fuA=new Float32Array(FUN*6*11);gl.bindVertexArray(fuV);gl.bindBuffer(gl.ARRAY_BUFFER,fuB);gl.bufferData(gl.ARRAY_BUFFER,fuA,gl.DYNAMIC_DRAW);[[0,3,0],[2,3,12],[3,4,24],[4,1,40]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)});gl.bindVertexArray(null);
// cada tufo tem ruído próprio, volume falso iluminado pelo sol e borda que se desfaz com a idade
const pFu=prog(`in vec3 p;in vec3 t;in vec4 k;in float pd;uniform mat4 VP;out vec3 w;out vec3 u;out vec4 q;out float ag;void main(){w=p;u=t;q=k;ag=pd;gl_Position=VP*vec4(p,1.);}`,`in vec3 w;in vec3 u;in vec4 q;in float ag;uniform vec3 eye,rt,up;uniform sampler2D NT;out vec4 o;
void main(){float r2=dot(u.xy,u.xy);if(r2>1.)discard;float an=u.z*6.2832+ag*.9*(u.z-.5),ca=cos(an),sa=sin(an);vec2 m=mat2(ca,sa,-sa,ca)*u.xy,s0=vec2(u.z*7.13,u.z*3.77);
 vec2 wv=texture(NT,m*.011+s0*1.3+ag*.01).rg-.5;float a1=texture(NT,m*.017+s0+wv*.012).r,a2=texture(NT,m*.041+s0*2.1-wv*.02+ag*.015).g,a3=texture(NT,m*.10+s0*.7).b,n=a1*.52+a2*.32+a3*.16;
 float rr=sqrt(r2),d=smoothstep(.98,.18+.25*ag,rr+(n-.5)*(1.15+.9*ag));float a=q.a*d*(.45+1.05*n);if(a<.005)discard;
 vec3 fw=normalize(eye-w),N=normalize(rt*(u.x+wv.x*1.6)+up*(u.y+wv.y*1.6)+fw*sqrt(max(.05,1.-r2)));float sl=.5+.5*dot(N,SUN),oc=mix(.62,1.12,smoothstep(.30,.68,n))*mix(.78,1.08,u.y*.5+.5);
 vec3 c=q.rgb*(uAmb*.92+uSun*.34*sl*sl)*oc+uSun*vec3(.105,.098,.09)*pow(sl,3.)*(.35+n)*step(q.r+q.g,.5)*(.55+.45*ag);${FOG}o=vec4(c,clamp(a,0.,.95));}`);
function drawFu(VP,e,r,u){const l=[];for(const q of FU){const d=(q.p[0]-e[0])**2+(q.p[1]-e[1])**2+(q.p[2]-e[2])**2;if(d<1.7e6)l.push([q,d,1])}for(const q of PT)if(q.g<0){const d=(q.p[0]-e[0])**2+(q.p[1]-e[1])**2+(q.p[2]-e[2])**2;if(d<62500)l.push([q,d,0])}if(!l.length)return;l.sort((a,b)=>b[1]-a[1]);if(l.length>FUN)l.splice(0,l.length-FUN);
 let j=0;for(const[q,d2,fu]of l){let s,a,t,c,sd;if(fu){t=q.l/q.L;s=q.s+q.l*.62+q.l*q.l*.035;a=q.a*min(1,q.l*2.4)*(1-sm(.45,1,t))*(1-t*.3)*1.12;const cl=sm(.12,.6,t)*.55*q.ch*(1-q.va),g=q.c+t*.05+cl,f=max(0,1-q.l*2.6)*(1-q.ch*.8),b=max(q.va,cl*1.4);c=[g+f*.34,g*lerp(.96,1.01,b)+f*.12,g*lerp(.93,1.03,b)+f*.03];sd=q.u}else{const v=q.l/q.L;t=1-v;s=q.sz*(1.15+1.15*t)*.62;a=q.al*min(1,v*1.8)*min(1,t*9+.25)*1.55;c=q.c;sd=q.sd??(q.sd=Math.random())}a*=sm(.3,2.4,sqrt(d2));
  for(const[x,y]of FUQ){const X=x*s,Y=y*s;for(let i=0;i<3;i++)fuA[j++]=q.p[i]+r[i]*X+u[i]*Y;fuA[j++]=x;fuA[j++]=y;fuA[j++]=sd;fuA[j++]=c[0];fuA[j++]=c[1];fuA[j++]=c[2];fuA[j++]=a;fuA[j++]=t}}
 env(pFu,VP,e);gl.uniform3fv(pFu.u.rt,r);gl.uniform3fv(pFu.u.up,u);gl.bindVertexArray(fuV);gl.bindBuffer(gl.ARRAY_BUFFER,fuB);gl.bufferSubData(gl.ARRAY_BUFFER,0,fuA.subarray(0,j));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,j/11);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
const FUQ=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
let camAnt=null,camVel=[0,0,0];
function spMonta(e,dt){if(camAnt&&dt>0){const v=e.map((x,i)=>(x-camAnt[i])/dt),h=hypot(...v);camVel=h<130?v.map((x,i)=>lerp(camVel[i],x,.4)):[0,0,0]}camAnt=[...e];let j=0;for(const q of SP){const d=sub(q.p,e),D=hypot(...d);if(D>160)continue;const v=q.v.map((x,i)=>x-camVel[i]*.8),h=hypot(...v)||1,L=clamp(h*.034,.07,1.1),a=q.p,b=q.p.map((x,i)=>x-v[i]/h*L),s=norm(cross(d,v)),w=q.w*max(.014,D*.0021),t=q.l/q.L;const P=(p,x,y,h=t)=>{spA[j++]=p[0]+s[0]*w*y;spA[j++]=p[1]+s[1]*w*y;spA[j++]=p[2]+s[2]*w*y;spA[j++]=x;spA[j++]=y;spA[j++]=h};P(b,0,-1);P(b,0,1);P(a,1,1);P(b,0,-1);P(a,1,1);P(a,1,-1)}
 // leque branco e denso colado no metal: nasce de novo a cada quadro, por isso cintila
 for(const q of FG){const d0=sub(q.p,e),D=hypot(...d0),sp=hypot(...q.v);if(D>90||sp<2)continue;const bx=-q.v[0]/sp,bz=-q.v[1]/sp,F=min(1,.35+sp/34),G=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5,nf=D<30?FG.length>2?64:96:30;for(let i=0;i<nf;i++){const a=G()*.95,up=.02+abs(G())*.62,cu=1/hypot(1,up),dx=(bx*cos(a)-bz*sin(a))*cu,dz=(bz*cos(a)+bx*sin(a))*cu,dy=up*cu,r0=Math.random()**2.2*.55*F,L=(.14+Math.random()**2*1.25)*F,r1=r0+L,w=max(.0075,D*.0013)*(.8+Math.random()*1.3),A=[q.p[0]+dx*r0,q.p[1]+dy*r0,q.p[2]+dz*r0],B=[q.p[0]+dx*r1,q.p[1]+dy*r1-r1*r1*.10,q.p[2]+dz*r1],s=norm(cross(d0,[dx,dy,dz])),h0=clamp(1.12-r0*.7,.3,1),h1=clamp(.95-r1*.55,.22,1),V=(p,x,y,h)=>{for(let k=0;k<3;k++)spA[j++]=p[k]+s[k]*w*y;spA[j++]=x;spA[j++]=y;spA[j++]=h};V(B,.12,-1,h1);V(B,.12,1,h1);V(A,.9,1,h0);V(B,.12,-1,h1);V(A,.9,1,h0);V(A,.9,-1,h0)}}
 for(const q of FG)for(const[R,h]of[[.40,3],[1.7,2]]){const p=[q.p[0],q.p[1]+.08,q.p[2]],d=norm(sub(p,e)),x=norm(cross(d,[0,1,0])),y=cross(x,d),z=R*(.8+Math.random()*.4),V=(a,b)=>{for(let i=0;i<3;i++)spA[j++]=p[i]+x[i]*a*z+y[i]*b*z*.8;spA[j++]=a;spA[j++]=b;spA[j++]=h};V(-1,-1);V(1,-1);V(1,1);V(-1,-1);V(1,1);V(-1,1)}return j/6}
function drawSp(VP,n,k){if(!n)return;gl.useProgram(pSp.p);gl.uniformMatrix4fv(pSp.u.VP,false,VP);gl.uniform1f(pSp.u.k,k);gl.bindVertexArray(spV);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,n);gl.depthMask(true);gl.disable(gl.BLEND)}
let spN=0;const FL4=new Float32Array(8);function fgLuz(){FL4.fill(0);for(let i=0;i<min(2,FG.length);i++)FL4.set([FG[i].p[0],FG[i].p[1]+.12,FG[i].p[2],.75+Math.random()*.5],i*4);gl.uniform4fv(pCar.u['uFg[0]']||pCar.u.uFg,FL4)}
function flatFx(c,dt){for(const w of M[c.kind].wheels)if(c.flat[w.ax*2+w.sd]&&Math.random()<dt*70){const p=wpos(c,w.x,.05,w.z),r=()=>(Math.random()-.5)*4,f=[c.v*cos(c.h),-c.v*sin(c.h)];centelha(c,p,f[0],f[1],quantas(1.3),.8);if(Math.random()<.25)puff(p,[.05,.05,.06],.07,.8,[f[0]*.4+r(),2+Math.random()*3,f[1]*.4+r()]);if(Math.random()<.3)puff(p,[.6,.62,.65],.45,.7,[f[0]*.3,1,f[1]*.3],-1,.35)}}
const DB=[];function dmgFx(c,dt){const e=c.dm.eng;if(e>.45&&Math.random()<dt*(e>=1?28:10+e*16)&&(c.v>2||e>=1)){const g=e>.8?.18:.55,p=wpos(c,-1.7,.85,0);puff(p,[g,g,g],.4+e*.35,1.1,[c.v*cos(c.h)*.55,1.2,-c.v*sin(c.h)*.55],-1,.2+e*.4)}
 if(c.dm.off[0]+c.dm.off[1]&&c.v>14&&!c.tb&&abs(c.n)<HW+1.5&&Math.random()<dt*16)centelha(c,wpos(c,2.05,.05,c.dm.off[0]?.45:-.45),c.v*cos(c.h),-c.v*sin(c.h),2+quantas(c.v/30),.7);
 // assoalho raspando em alta velocidade, onde a pista fecha num vale
 if(c.v>74&&!c.pit&&!c.tb&&abs(c.n)<HW&&WX.w<.6){const s=c.s,q=gy(s+9,c.n)+gy(s-9,c.n)-2*gy(s,c.n);if(q>.045&&Math.random()<dt*26)centelha(c,wpos(c,-1.5,.04,(Math.random()-.5)*.8),c.v*cos(c.h),-c.v*sin(c.h),4+quantas(3),.55)}}
function fx(dt){spStep(dt);fuStep(dt);roStep(dt);for(let i=DB.length-1;i>=0;i--){const q=DB[i];if((q.l-=dt)<=0){DB.splice(i,1);continue}q.v[1]-=11*dt;for(let k=0;k<3;k++){q.p[k]+=q.v[k]*dt;q.r[k]+=q.w[k]*dt}if(q.p[1]<q.fl+.12){q.p[1]=q.fl+.12;const s=abs(q.v[1])>1.2;q.v[1]=s?-q.v[1]*.4:0;const f=s?.75:Math.exp(-dt*3);for(const k of[0,2])q.v[k]*=f;for(let k=0;k<3;k++)q.w[k]*=s?.7:Math.exp(-dt*6);if(!s){q.r[0]*=Math.exp(-dt*8);q.r[2]*=Math.exp(-dt*8)}}}
for(let i=PT.length-1;i>=0;i--){const q=PT[i];q.l-=dt;if(q.l<=0){PT.splice(i,1);continue}q.v[1]-=q.g*dt;for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;if(q.p[1]<q.fl+.03){q.p[1]=q.fl+.03;q.v[1]*=-.35}}}
const ptV=gl.createVertexArray(),ptB=gl.createBuffer(),ptA=new Float32Array(480*8);gl.bindVertexArray(ptV);gl.bindBuffer(gl.ARRAY_BUFFER,ptB);gl.bufferData(gl.ARRAY_BUFFER,ptA,gl.DYNAMIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)});gl.bindVertexArray(null);
const pPt=prog(`in vec3 p;in vec3 n;in vec2 t;uniform mat4 VP;uniform float k;out vec4 c;void main(){gl_Position=VP*vec4(p,1.);gl_PointSize=clamp(t.x*k/gl_Position.w,1.5,220.);c=vec4(n,t.y);}`,`in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5);o=vec4(c.rgb,c.a*smoothstep(.5,c.a<.25?.0:.25,d));}`);
function drawFx(VP,k){const PP=PT.filter(q=>q.g>=0),n=PP.length;if(!n&&!GLOW.length)return;GLOW.slice(0,max(0,480-n)).forEach(([p,z,a,y],i)=>ptA.set([...p,y==3?.12:1,y==3?.42:y==2?.84:y?.6:.12,y==3?1:y==2?.52:.06,z,a],(n+i)*8));const tot=min(480,n+GLOW.length);PP.forEach((q,i)=>{const u=q.l/q.L;ptA.set([...q.p,...q.c,q.sz*(q.g<0?2-u:1),q.al*min(1,u*2)],i*8)});gl.useProgram(pPt.p);gl.uniformMatrix4fv(pPt.u.VP,false,VP);gl.uniform1f(pPt.u.k,k);gl.bindVertexArray(ptV);gl.bindBuffer(gl.ARRAY_BUFFER,ptB);gl.bufferSubData(gl.ARRAY_BUFFER,0,ptA.subarray(0,tot*8));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,tot);gl.depthMask(true);gl.disable(gl.BLEND)}

// ---------- acidentes: rodar e capotar ----------
// rd = rodando (derrapa solto, sem volante), tb = capotando, im = segundos sem colisão depois de rodar
const CAPS=3,podeCapotar=c=>c==me?!!(ON||S.lvl):!ON&&!!S.lvl;
const vetor=c=>{const a=cos(c.h),b=-sin(c.h);return[a*c.v+b*(c.vl||0),b*c.v-a*(c.vl||0)]};
const muro=c=>{const ls=((c.s%LEN)+LEN)%LEN;return c.n>0&&ls<400?(ls<PIT.a?lerp(15.25,10.1,ls/PIT.a):ls<PIT.b?10.1:lerp(10.1,15.25,(ls-PIT.b)/70)):WALL-1.25};
function rodar(c,w,v){if(c.rd||c.tb||c.out||c.done||c.pit||c.im>0||S.mode!='race')return false;v=v||vetor(c);c.i=ix(floor(c.s/STEP));c.rd={w:clamp(w,-6.5,6.5),x:v[0],z:v[1],t:0,p:0};c.vl=0;c.boost=false;if(c==me){c.hit=.4;noise(.5,.35,1500);say('Rodou!',1.8)}return true}
// bate na mureta: devolve a força do choque de frente para ela e tira o carro de dentro
function naMureta(c,V,volta){const lim=muro(c);if(abs(c.n)<=lim)return 0;const s=Math.sign(c.n),i=c.i,e=abs(c.n)-lim,ox=-TZ[i]*s,oz=TX[i]*s;c.x-=ox*e;c.z-=oz*e;c.n=s*lim;const f=V.x*ox+V.z*oz;if(f<=0)return 0;V.x-=ox*f*(1+volta);V.z-=oz*f*(1+volta);const k=Math.exp(-f*.018);V.x*=k;V.z*=k;return f}
function rodaStep(c,dt){const q=c.rd;q.t+=dt;const off=abs(c.n)>HW+1.3,facil=c==me&&(!S.hnd||!S.lvl&&!ON);let sp=hypot(q.x,q.z);const d=wrap(c.h-atan2(-q.z,q.x)),k=max(0,sp-(off?9:11.5)*(.5+.5*abs(sin(d)))*(1-.3*WX.w)*dt)/max(sp,.01);q.x*=k;q.z*=k;sp*=k;
 if(c==me&&!S.auto&&!c.out){const st=clamp(inp.pad+inp.r-inp.l,-1,1);if(sp>5)q.w=clamp(q.w-st*3.4*dt,-6.5,6.5);if(inp.b){const f=max(0,1-7*dt/max(sp,.01));q.x*=f;q.z*=f}}q.w*=Math.exp(-dt*(.55+(sp<16?2:0)+(facil?.9:0)));c.h+=q.w*dt;c.x+=q.x*dt;c.z+=q.z*dt;locate(c);const f=naMureta(c,q,.28);
 if(f>24&&sp>46&&podeCapotar(c))return tombar(c,q.x,q.z,f);if(f>2){c.cd=0;damage(c,f,c.n>0?0:1,abs(d)<1);sparks(c,.6,min(4,f));q.w=clamp(-q.w*.5+Math.sign(Math.random()-.5)*f*.07,-6,6);if(c==me)c.hit=.3}
 if(sp>7&&(q.p-=dt)<0){q.p=.045;for(const z of[-.8,.8])puff(wpos(c,-1.6,.15,z),off?[.45,.40,.28]:[.84,.85,.87],.85,1.7,[q.x*.22+(Math.random()-.5)*2,1.3,q.z*.22+(Math.random()-.5)*2],-.3,off?.30:.34)}
 c.v=q.x*TX[c.i]+q.z*TZ[c.i];c.steer=lerp(c.steer,clamp(q.w*.4,-1,1),min(1,dt*6));pose(c,dt,0,0,.4);
 if(sp<2.5||q.t>.5&&abs(d)<.3&&abs(q.w)<1.3){c.rd=null;c.im=c==me&&!S.auto?8:2;c.v=sp<2.5?0:sp*cos(d);c.nv=0;c.vl=0;c.rec=2.5}}
const W_TB=8.5;
function tombar(c,x,z,f){c.rd=null;c.boost=false;const lado=Math.sign(c.n)||1;c.tb={x:x*.85,z:z*.85,r:0,y:.38,vy:2.2+min(f,40)*.09,w:lado*(2.6+min(f,40)*.11+Math.random()**1.5*W_TB),fogo:Math.random()<.55?1:0,g:(Math.random()-.5)*2.4,t:0,q:0};c.vl=0;c.steer=0;c.sem=0;quebraRodas(c,f,x*.85,z*.85);c.dm.susp=.8*lado;c.dm.eng=max(c.dm.eng,.6);breakWing(c,0);breakWing(c,1);sparks(c,.6,4);
 for(let k=0;k<30;k++)puff(wpos(c,(Math.random()-.5)*3,.4,(Math.random()-.5)*1.6),k%3?[.10,.10,.11]:c.tintOn?c.tint:[.85,.87,.9],.010+Math.random()*.026,1.6,[x*.5+(Math.random()-.5)*12,3+Math.random()*6,z*.5+(Math.random()-.5)*12],9);if(c==me){noise(.9,.8,160);say('Acidente!',3);camP=null}}
// altura do centro do carro quando ele encosta no chão com a inclinação r
const CASCO=[[-.38,.95],[-.38,-.95],[.12,.95],[.12,-.95],[.62,.1],[.62,-.1]],alturaTb=r=>{let m=0;for(const[y,z]of CASCO)m=max(m,z*sin(r)-y*cos(r));return m};
function tombaStep(c,dt){const q=c.tb;if(q.rede)return;if(q.fogo&&Math.cos(q.r)<-.6&&(q.fim||q.t>2&&hypot(q.x,q.z)<5))fumega(c);if(q.fim){if(q.esp>0&&(q.esp-=dt)<=0)acidente(c);return}q.t+=dt;q.vy-=15*dt;q.y+=q.vy*dt;q.r+=q.w*dt;c.h+=q.g*dt;c.x+=q.x*dt;c.z+=q.z*dt;locate(c);const f=naMureta(c,q,.35);if(f>4){sparks(c,.6,3);q.w*=-.4;if(c==me&&f>8)noise(.3,.4,260)}
 const h=alturaTb(q.r),sp=hypot(q.x,q.z);let chao=false;if(q.y<=h){chao=true;if(q.vy<-2){if(c==me)noise(.35,min(.6,-q.vy*.09),190);sparks(c,.4,3);puff(wpos(c,0,.2,0),[.6,.58,.52],.7,.9,[0,1.5,0],-.5,.2)}if(q.vy<-5.2&&sp>14&&Math.random()<.3)soltaRoda(c,floor(Math.random()*4),q.x,q.z,24);q.y=h;q.vy=q.vy<-2?-q.vy*.32:0;q.w-=(alturaTb(q.r+.02)-alturaTb(q.r-.02))/.04*15*dt;q.w*=Math.exp(-dt*2.2);q.g*=Math.exp(-dt*2.5);const k=max(0,sp-8.5*dt)/max(sp,.01);q.x*=k;q.z*=k;arrasta(c,dt,q.x,q.z);if(sp>5&&(q.q-=dt)<0){q.q=.05;puff(wpos(c,0,.2,0),[.5,.5,.5],.5,.8,[0,1,0],-.4,.22)}}
 c.v=q.x*TX[c.i]+q.z*TZ[c.i];if(c==me)c.hit=chao&&sp>6?.1:c.hit;if(q.t>6.5||q.t>2.4&&chao&&sp<.8&&abs(q.w)<.35){q.fim=1;c.v=0;if(c==me)q.esp=2.3;else acidente(c)}}
function acidente(c){if(c!=me){c.out=1;c.why='acidente';c.outT=0;c.want=null;return callSC(c.name+' capotou',c)}if(ON)return;c.caps=(c.caps||0)+1;if(c.caps>CAPS)return espiar();voltaBox(c.prog)}
// volta pelo box, atrás de todo mundo: escolhe a última passagem pela vaga e espera os outros irem na frente
const correndo=o=>o!=me&&!o.out&&!o.done&&!o.gone&&!o.tb&&!(o.pit&&o.pit.cap);
function voltaBox(prog,certo){const c=me,b=boxS(c.id)-START;if(!certo){let k=max(0,floor((prog-b)/LEN));const u=min(...cars.filter(correndo).map(o=>o.prog));while(k>0&&u<k*LEN+b-2200)k--;prog=k*LEN+b}c.prog=prog;c.s=START+prog;c.n=PIT.box;const p=at(c.s,c.n);c.x=p[0];c.z=p[1];c.i=ix(floor(c.s/STEP));c.h=atan2(-p[3],p[2]);c.v=c.vl=c.y=c.steer=0;c.tb=c.rd=null;c.sem=0;c.want=null;c.bat=.8;const bl=c.dm.bill;c.dm={wing:[0,0],off:[0,0],susp:0,eng:0,bill:bl,smk:0};c.tw=[0,0,0,0];c.flat=[0,0,0,0];c.flats=0;c.wear=0;const ty=wetNow()?'R':c.ty=='R'?'M':c.ty;c.ty=ty;c.fw=0;c.pit={ph:1,t:0,T:6,job:[],f0:c.fuel,fu:max(c.fuel,min(1,(S.laps-max(1,c.lap)+1.4)/tankL())),n0:c.n,ty,cap:1};camP=null;boxUI();const r=CAPS-c.caps;say('Volta pelo box, em último. '+(r?r==1?'Resta 1 chance':'Restam '+r+' chances':'Sem mais chances'),4)}
const aguarda=(c,P,dt)=>{P.w=(P.w||0)+dt;if(P.w>70||!cars.some(o=>correndo(o)&&o.prog<c.prog+25))return false;P.t=P.T;if(sayT<=.2)say('Esperando todos passarem',.8);return true};
// ---------- espectador ----------
S.esp=-1;const alvo=()=>cars[S.esp],troca=d=>{const l=order().filter(c=>c!=me&&!c.gone&&!c.out);if(!l.length)return;const i=l.indexOf(alvo());S.esp=cars.indexOf(l[mod(i<0?0:i+d,l.length)]);camP=null};
function espiar(){me.out=1;me.why='acidente';me.outT=0;me.want=null;solta();S.esp=-1;troca(0);if(S.esp<0)return ON?netChegou():finish();$('hud').classList.add('esp');$('esp').hidden=false;boxUI();say('Quarto acidente: agora você assiste',4)}
const fimEspia=()=>{S.esp=-1;$('hud').classList.remove('esp','ejz');$('jz').hidden=true;$('esp').hidden=true};
function espiaStep(){const a=alvo();if(TV)tvStep(1/60);if(ON&&ON.jz){if(!a||a.gone)troca(0);if(S.esp<0)S.esp=0;return}if(!a||a.gone||a.out)troca(0);if(!ON&&cars.every(c=>c==me||c.out||c.done))finish()}
// toque entre carros: quem é atingido fora do centro roda; roda com roda muito rápido faz quem bateu voar
// encostar só balança o carro, e quem corrige é o piloto; rodar é para pancada de verdade. A mesma régua vale para mim e para os outros
const RODA={lado:[20,15.5,13.5],atras:[30,25,21]};
function balanca(c,l,k){if(c.tq>S.t)return;c.tq=S.t+.45;c.vl+=l*min(3.2,.7+k*.3);c.h+=(Math.random()<.5?-1:1)*min(.045,.008+k*.004);if(c==me){c.hit=max(c.hit||0,.18);noise(.1,.22,700)}}
function toque(o,f,l,pontas){if(S.mode!='race')return;const ld=Math.sign(l)||1,lv=ON?1:S.lvl,rumo=c=>{const i=ix(floor(c.s/STEP));return c.h-atan2(-TZ[i],TX[i])},dh=wrap(o.h-me.h),de=wrap(rumo(o)-rumo(me)),rel=me.v-o.v*cos(dh),vn=(-(me.vl||0)+o.v*sin(de))*ld; // de: desconta a curva da pista entre os dois carros
 if(pontas){const frente=f>0,r=frente?rel:-rel,K=RODA.atras[lv];if(ON&&frente&&cos(dh)<-.5&&r>18){const i=me.i,c=wrap(me.h-atan2(-TZ[i],TX[i]));if(rodar(me,ld*2.5)&&abs(c)<1.2)ON.bat=o.nid;return}
  if(r<K||abs(l)<.5){if(r>5&&!frente)balanca(me,-ld,r*.25);return}
  if(frente){if(!ON){if(lv&&abs(l)>.75&&r>[99,36,32][lv]&&me.v>50){const v=vetor(me);rodar(o,-ld*(1+r*.08));return tombar(me,v[0],v[1],r)}rodar(o,-ld*(.9+r*.07))}else damage(me,r*.8,l>0?0:1,1)}
  else if(rodar(me,ld*(.9+r*.07))&&ON)ON.bat=o.nid}
 else if(vn>RODA.lado[lv]){const w=min(3.6,.9+vn*.13);if(f>1.4){if(!ON)rodar(o,ld*w)}else if(f<-1.4&&rodar(me,-ld*w)&&ON)ON.bat=o.nid}
 else if(vn>2)balanca(me,-ld,vn*.5)}

// ---------- física ----------
function locate(c){let b=c.i,m=1e9;for(let k=-8;k<=12;k++){const i=ix(c.i+k),d=(PX[i]-c.x)**2+(PZ[i]-c.z)**2;if(d<m){m=d;b=i}}c.i=b;const dx=c.x-PX[b],dz=c.z-PZ[b];c.n=-TZ[b]*dx+TX[b]*dz;const s=b*STEP+TX[b]*dx+TZ[b]*dz;let d=s-((c.s%LEN)+LEN)%LEN;if(d>LEN/2)d-=LEN;if(d<-LEN/2)d+=LEN;c.s+=d;c.prog+=d}
function lineSteer(c){const la=8+c.v*.42,s=c.s+la,p=at(s,RG.length||OB.length?desvia(s,sample(LN,s)):sample(LN,s)),a=wrap(atan2(-(p[1]-c.z),p[0]-c.x)-c.h);const w=2*c.v*sin(-a)/la,lim=min(grip(c,c.v)/max(c.v,1),c.v*.11);return clamp(w/max(lim,.01),-1,1)}
function drive(c,dt,auto){if(c.out)auto=true;let st=clamp(inp.pad+inp.r-inp.l,-1,1),gas=max(inp.g,inp.e),br=inp.b;const help=S.help||auto;
 if(auto){st=lineSteer(c);gas=1;br=0}
 const pull=c.flats?((c.flat[0]+c.flat[2]*.5)-(c.flat[1]+c.flat[3]*.5))*.05*min(1,c.v/15):0;
 if(c.out){gas=0;br=c.v<25?.12:0;st*=.6}else if(gas&&c.v>c.sp.lim-1.2)hurtEngine(c,dt*.012*wearK()*c.sp.eh);
 // volante: mais pesado quanto mais rápido, e volta ao centro sozinho mais depressa do que vira
 const back=abs(st)<abs(c.steer)||st*c.steer<0,vr=auto?9:lerp(5.6,2.9,clamp(c.v/85,0,1))*(back?1.55:1);c.steer+=clamp(st-c.steer,-dt*vr,dt*vr);
 if(help){const over=c.v-sample(c.VL,c.s+c.v*.06)*sqrt(c.mu)*(auto?.99:1.01);if(over>0){gas=min(gas,clamp(1-over*.8,0,1));br=max(br,clamp((over-.6)*.45,0,1))}}
 const cap=min(scCap(c),bandCap(c),auto&&(RG.length||OB.length)?zonaCap(c.s):999),ovc=c.v-cap;if(ovc>-2){gas=min(gas,clamp(-ovc*.5,0,1));if(ovc>.5)br=max(br,clamp(ovc*.12,0,.8))}
 energy(c,dt,gas,br,!SC.on&&!(ON&&ON.b)&&(auto?aiBoost(c):inp.e));
 const off=abs(c.n)>HW+1.3,g=grip(c,c.v)*(off?!auto&&!S.hnd?.85:.5:1);
 if(c.out){gas=0;br=max(br,c.v<30?.15:0)}
 let a=gas*accelA(c,c.v)*(off?.55:1)-br*brakeA(c.v)*c.mu*(off?.5:1)-(gas?0:1.5+.0012*c.v*c.v)-(off&&c.v>18?(c.v-18)*.55:0)-(c.flats?max(0,c.v-45)*.8:0);
 // o freio só freia; a ré tem botão próprio e só engata com o carro parado
 if(!auto&&inp.v&&!gas&&c.v<=.3)c.v=max(c.v-6*dt,-7);else if(c.v<0)c.v=gas?c.v+max(a,7)*dt:min(0,c.v+(br?14:3.5)*dt);else{if(gas&&c.v<.1)a=max(a,3);c.v=clamp(c.v+a*dt,0,116)}
 // pneu: divide a aderência entre curva e freada/aceleração; virar além do limite faz a frente escorregar
 let tq=1,sl=0;if(!auto&&c.v>6&&S.hnd){const soft=S.hnd==1,x=abs(c.steer)*(soft?1.06:1.24),lg=max(br,gas*(c.boost?.75:.55)*clamp(1.25-c.v/60,0,1));tq=sqrt(1-(lg*(soft?.42:.66))**2);sl=max(0,x-1);const f=x<.8?x:min(1,.8+(x-.8)*.95)-sl*.75;tq*=abs(c.steer)>.001?f/abs(c.steer):1;
  if(sl>.02){c.v-=min(c.v,sl*c.v*.32*dt);if((c.sq=(c.sq||0)-dt)<0){c.sq=.09;noise(.1,min(.16,.05+sl*.5),1500);if(c.v>20)puff(wpos(c,1.7,.15,c.steer>0?-.8:.8),[.82,.83,.85],.35,.5,[(Math.random()-.5)*2,1,(Math.random()-.5)*2],-.4,.18)}}}
 if(c.rec>0){c.rec-=dt;if(auto){const d=wrap(c.h-atan2(-TZ[c.i],TX[c.i]));c.h-=clamp(d,-2.2*dt,2.2*dt)}}
 const w=c.steer*tq*(c.v<0?-1:1)*min(g/max(abs(c.v),1),abs(c.v)*.11)+pull+c.dm.susp*.03*min(1,c.v/15);
 c.h-=w*dt;c.vl+=w*c.v*dt*.35;c.vl-=clamp(c.vl*9,-g,g)*dt;c.vl*=1-dt*2;
 const f=[cos(c.h),-sin(c.h)];c.x+=(f[0]*c.v+f[1]*c.vl)*dt;c.z+=(f[1]*c.v-f[0]*c.vl)*dt;
 locate(c);const lim=muro(c);if(abs(c.n)>lim){const s=Math.sign(c.n),i=c.i,e=abs(c.n)-lim;c.x+=TZ[i]*s*e;c.z-=TX[i]*s*e;const th=atan2(-TZ[i],TX[i]),d=wrap(c.h-th),imp=abs(sin(d))*c.v;if(c==me&&!c.out&&!c.done&&S.mode=='race'&&c.v>0){const v=vetor(c),fr=max(0,(-TZ[i]*v[0]+TX[i]*v[1])*s);if(fr>24&&c.v>50&&podeCapotar(c)){c.n=s*lim;return tombar(c,v[0]+TZ[i]*s*fr*1.3,v[1]-TX[i]*s*fr*1.3,fr)}if(fr>(ON||S.lvl?17:23)&&!(c.im>0)){damage(c,fr,s>0?0:1,1);sparks(c,s*.95,min(4,fr));const V={x:v[0],z:v[1]};c.n=s*(lim+.001);naMureta(c,V,.28);if(rodar(c,-s*Math.sign(cos(d))*(.8+fr*.08),[V.x,V.z]))return pose(c,dt,0,0,.4)}}{const q=abs(d)>PI/2?d-Math.sign(d)*PI:d;if(auto)c.h-=d*min(1,dt*7);else if(c.v>5&&abs(q)<.75)c.h-=q*min(1,dt*6*clamp((c.v-5)/22,0,1))}const para=c.v*sin(d)*-s>0||auto;if(para){damage(c,imp,s>0?0:1,1);sparks(c,s*.95,min(4,imp))}if(c.v<0){if(para)c.v=0}else if(para)c.v-=min(c.v,imp*dt*5+c.v*dt*.55);c.vl=0;c.n=s*lim;c.hit=.3}
 pose(c,dt,a,w,.40)}
const wr=c=>(c.ty=='R'?.16+.6*(1-WX.w):TYRE[c.ty].wear)*c.sp.tl.wear*wearK();
function pose(c,dt,a,w,mxs){c.a=a;if(!c.pit){const b=abs(c.v)*dt/LEN*wr(c),off=abs(c.n)>HW+1.3?1.5:0;let q=0;
  for(let i=0;i<4;i++){const out=(i&1)==(c.steer>0?1:0);c.tw[i]=min(1.82,c.tw[i]+b*(.8+.45*abs(c.steer)*(out?1.6:.4)+off)*(i<2?1.03:.97));q+=c.tw[i]**2;const life=1-c.tw[i]*.55;
   if(life<.15&&S.lvl&&!c.flat[i]&&S.mode=='race'&&c.v>25&&Math.random()<dt*((.15-life)*.9+.01)*(.4+abs(c.steer))*(c==me?1:.12))burst(c,i)}
  c.wear=sqrt(q/4);c.pw=abs(c.n)<8?pud(c.s,c.n):0}else c.pw=0;c.mu=muOf(c);const k=1-Math.exp(-dt*12);c.st=lerp(c.st,clamp(c.steer,-1,1)*mxs*(1-.35*min(1,c.v/90)),k);
 c.spin+=clamp(c.v/.39,-9,24)*dt;const e=1-Math.exp(-dt*7);c.as=lerp(c.as||0,a,e);c.ls=lerp(c.ls||0,w*c.v,e);
 const fora=c.v>5&&abs(c.n)>HW+1.3?min(1,c.v/40)*.0045:0,mola=(x,v,alvo)=>{const W=15,f=(alvo-x)*W*W-2*W*v;v+=f*dt;return[x+v*dt,v]};
 [c.pitch,c.pv]=mola(c.pitch,c.pv||0,clamp(c.as*.00018,-.0065,.003)+fora*sin(c.s*1.3));[c.roll,c.rlv]=mola(c.roll,c.rlv||0,clamp(c.ls*.00018,-.0065,.0065)+fora*sin(c.s*.9+1))}
const WN=['dianteiro direito','dianteiro esquerdo','traseiro direito','traseiro esquerdo'];
function burst(c,i){if(c.flat[i]||c.pit)return;c.flat[i]=1;c.flats++;c.tw[i]=1.82;const m=M[c.kind].wheels.find(w=>w.ax*2+w.sd==i),p=wpos(c,m.x,m.y,m.z);
 for(let k=0;k<26;k++)puff(p,[.06,.06,.07],.05+Math.random()*.09,1.2,[c.v*cos(c.h)*.6+(Math.random()-.5)*9,2+Math.random()*5,-c.v*sin(c.h)*.6+(Math.random()-.5)*9],9);for(let k=0;k<14;k++)puff(p,[.75,.77,.8],.5,.9,[(Math.random()-.5)*4,1+Math.random()*2,(Math.random()-.5)*4],-.5,.5);
 if(c==me){c.hit=.4;noise(.35,.5,500);say('Estourou o pneu '+WN[i]+'!',3);boxUI()}}
// pancada: tira vida do pneu do lado atingido e, se for forte, pode furar
const say2=(c,t,d)=>{if(c==me)say(t,d)};
function breakWing(c,sd){const d=c.dm;if(d.off[sd])return;d.off[sd]=1;d.bill+=140;const v=[c.v*cos(c.h)*.55,3+Math.random()*3,-c.v*sin(c.h)*.55],z=sd?-1:1;v[0]+=sin(c.h)*z*4;v[2]+=cos(c.h)*z*4;
 DB.push({pl:c.pl,fl:c.hy||0,k:c.kind,m:sd?'fl':'fr',tint:c.tint,tintOn:c.tintOn,p:wpos(c,2.25,.25,z*.62),o:[-2.25,-.25,-z*.62],h:c.h,r:[0,0,0],w:[(Math.random()-.5)*12,(Math.random()-.5)*10,(Math.random()-.5)*14],v,l:9});if(DB.length>8)DB.shift();
 for(let k=0;k<16;k++)puff(wpos(c,2.3,.3,z*.6),c.tintOn?c.tint:[.85,.87,.9],.012+Math.random()*.03,1.3,[v[0]+(Math.random()-.5)*10,2+Math.random()*4,v[2]+(Math.random()-.5)*10]);
 if(c==me){noise(.3,.5,1400);say(c.lap<S.laps?'Asa quebrada: chame o box':'Asa quebrada!',3)}}
// quebra da asa, da suspensão e do motor; no Fácil nada quebra
function wreck(c,imp,sd,front){const d=c.dm;if(!S.lvl||c.out)return;if(front){d.wing[sd]+=max(0,imp-5)/12;if(d.wing[sd]>=1)breakWing(c,sd);if(imp>24)breakWing(c,1-sd)}
 if(imp>13){const a=min(1,abs(d.susp)+(imp-11)/26);if(abs(d.susp)<.05){d.bill+=120;if(!d.off[sd])say2(c,'Suspensão torta',2.5)}d.susp=a*(sd?-1:1)}
 hurtEngine(c,max(0,imp-9)*.014*c.sp.eh);if(imp>18)callSC('Acidente na pista')}
function hurtEngine(c,x){if(!x||!S.lvl||c.out||S.mode!='race')return;const d=c.dm,o=d.eng;d.eng+=x;if(S.lvl==1)d.eng=min(d.eng,.85);if(o<.5&&d.eng>=.5){d.bill+=160;say2(c,'Motor falhando',2.5)}if(o<.8&&d.eng>=.8&&S.lvl==2)say2(c,'Motor quase quebrando: alivie',3);if(d.eng>=1)retire(c)}
// combustível: gasta por metro, mais no turbo e menos atrás do safety car
const fuelLaps=c=>c.fuel*tankL(),lapsLeft=c=>S.laps-c.prog/LEN;
function burn(c,dt){if(c.pit||c.out||c.done||S.mode!='race')return;c.fuel=max(0,c.fuel-c.v*dt/LEN/tankL()*(SC.on?.65:c.boost?1.2:1));
 if(c==me){const f=fuelLaps(c);if(f<1.3&&f<lapsLeft(c)&&c.fw!=1&&c.fuel>0){c.fw=1;say('Combustível no fim: chame o box',3)}if(!c.fuel&&c.fw!=2){c.fw=2;say('Acabou o combustível!',3)}}
 if(!c.fuel&&c.v<3)retire(c,'fuel')}
function retire(c,why){if(c.out||c.done)return;c.out=1;c.want=null;c.why=why;if(why=='fuel'){c.outT=0;if(c==me){boxUI();finish()}else callSC(c.name+' parou na pista');return}c.dm.eng=1;c.dm.bill+=200;for(let k=0;k<24;k++)puff(wpos(c,-1.5,.8,0),[.16,.16,.17],.7,1.6,[(Math.random()-.5)*4,2+Math.random()*3,(Math.random()-.5)*4],-1,.7);c.outT=0;if(c==me){noise(.6,.6,220);say('O motor quebrou',3);boxUI();finish()}else callSC(c.name+' abandonou')}
function damage(c,imp,sd,front){if(c.cd>0||imp<3||c.pit||S.mode!='race')return;c.cd=.7;wreck(c,imp,sd,front);const t=c.sp.tl.hit,d=(imp-3)*.018*t;c.tw[sd]=min(1.82,c.tw[sd]+d);c.tw[sd+2]=min(1.82,c.tw[sd+2]+d*.6);if(c==me)noise(.12,min(.5,imp*.03),900);
 if(S.lvl&&imp>11&&Math.random()<(imp-11)/28*t*(c==me?1:.4))burst(c,Math.random()<.7?sd:sd+2)}
// ---------- box ----------
const sLoc=c=>{const s=((c.s%LEN)+LEN)%LEN;return s>LEN/2?s-LEN:s};
const wetNow=()=>WX.w>.42&&(WX.r>.08||WX.w>.66);
const best4=left=>{const q=min(left,tankL())*wearK();return wetNow()?'R':q<=3?'S':q<=5.6?'M':'H'};
// ---------- clima ----------
// seco, alarme (fecha e não chove), molhada, vira (começa a chover), seca (para de chover)
const WX={ty:'seco',r:0,w:0,cl:.08,on:0,off:0,t:0,said:0,force:null};
function rollWx(){const f=S.play=='solo'&&{seco:['seco'],chuva:['molhada'],vira:['vira']}[S.wx];let t;if(f)t=f[0];else{const p=TK.rain,u=Math.random();t=u>p?(Math.random()<.3?'alarme':'seco'):['molhada','vira','vira','seca'][floor(Math.random()*4)]}WX.ty=t;resetWx()}
function resetWx(){const T=(S.laps>12&&!(S.play=='solo'&&S.wx!='auto')?12:S.laps)*62,w={seco:[0,0,.05+.2*Math.random()],alarme:[0,0,.55],vira:[0,0,.5],molhada:[.7,.86,1],seca:[.6,.85,1]}[WX.ty];[WX.r,WX.w,WX.cl]=w;WX.c0=w[2];WX.t=0;WX.said=0;WX.nx=420+Math.random()*480;WX.on=T*(.2+.28*Math.random());WX.off=T*(.12+.2*Math.random())}
const forecast=()=>({seco:'Sol, pista seca',alarme:'Céu fechado: pode chover',vira:'Céu fechado: pode chover',molhada:'Chuva, pista molhada',seca:'Chuva, mas pode parar'})[WX.ty];
function wxStep(dt){WX.t+=dt;if(S.laps>=20&&S.mode=='race'&&!(S.play=='solo'&&S.wx!='auto')&&WX.t>WX.nx){const wet=WX.r>.1;WX.ty=wet?'seca':Math.random()<TK.rain+.1?'vira':'alarme';WX.t=0;WX.c0=wet?1:max(.5,WX.cl);WX.said=0;WX.off=20+Math.random()*60;WX.on=60+Math.random()*60;WX.nx=420+Math.random()*480}
 const t=WX.t,y=WX.ty;let R=0,C=WX.c0;if(y=='molhada'){R=.68+.22*sin(t*.045);C=1}else if(y=='vira'){R=sm(WX.on,WX.on+38,t)*(.75+.2*sin(t*.05));C=lerp(WX.c0,1,sm(WX.on-45,WX.on+6,t));if(!WX.said&&t>WX.on-28){WX.said=1;say('Chuva chegando em 30 segundos',3)}if(WX.said==1&&t>WX.on+3){WX.said=2;say('Começou a chover',2.5)}}
 else if(y=='seca'){R=.6*(1-sm(WX.off,WX.off+16,t));C=lerp(1,.3,sm(WX.off,WX.off+55,t));if(!WX.said&&t>WX.off+14){WX.said=1;say('A chuva parou',2.5)}}else if(y=='alarme')C=.55+.3*sm(10,60,t)-.35*sm(110,190,t);
 WX.r+=(R-WX.r)*min(1,dt*1.5);WX.cl+=(C-WX.cl)*min(1,dt*.8);const to=min(1,WX.r*1.3);if(to>WX.w)WX.w+=(to-WX.w)*dt/30;else WX.w=max(0,WX.w-dt*(WX.r>.05?.002:.0085));
 if(S.mode=='race'&&!me.pit&&me.lap<S.laps&&!me.want){if(me.ty!='R'&&wetNow()&&WX.tip!='R'){WX.tip='R';say('Pista molhada: vá de pneu de chuva',3)}else if(me.ty=='R'&&WX.w<.24&&WX.r<.08&&WX.tip!='S'){WX.tip='S';say('Pista secando: volte ao pneu liso',3)}}}
function spray(c,dt){
 if(!leve()){const w=WX.w,k=sm(5,45,c.v)*w,V=[c.v*cos(c.h),-c.v*sin(c.h)],R=()=>Math.random()-.5,cor=TK.night?[.42,.42,.48]:[.86,.89,.92];if(k<.05||PT.length>300)return;const pw=1+(c.pw||0)*.8,eu=c==me;
  for(const z of[-.76,.76]){ // jato baixo colado no pneu, névoa que sobe atrás e gotas soltas
   if(Math.random()<dt*(eu?62:30)*k)puff(wpos(c,-1.72-Math.random()*.35,.08,z+R()*.34),cor,.13+k*.13,.32,[V[0]*.80+R()*2,.9+Math.random()*2.4*k,V[1]*.80+R()*2],-.3,(.20+.16*k)*pw);
   if(Math.random()<dt*24*k)puff(wpos(c,-2.2,.28,z*.85+R()*.5),cor,.42+k*.55,.85,[V[0]*.58+R()*3,1.3+Math.random()*2.6,V[1]*.58+R()*3],-.6,(.085+.10*k)*pw);
   if((eu||PT.length<160)&&Math.random()<dt*60*k)puff(wpos(c,-1.8,.12,z+R()*.42),cor,.022+Math.random()*.022,.42,[V[0]*.82+R()*4,1.6+Math.random()*3.4*k,V[1]*.62+R()*4],9,.5)}return}
 const q=(c.v-20)/60*WX.w*(1+(c.pw||0)*1.5);if(q<=.05||Math.random()>dt*30*q||PT.length>330)return;for(const z of[-.75,.75])puff(wpos(c,-1.9,.25,z+(Math.random()-.5)*.4),TK.night?[.42,.42,.48]:[.80,.83,.86],.5+q*.5,.75,[c.v*cos(c.h)*.45+(Math.random()-.5)*3,1.6+Math.random()*2.4,-c.v*sin(c.h)*.45+(Math.random()-.5)*3],-.6,.10+.09*q)}

// ---------- campeonato ----------
const PTS=[25,18,15,12,10,8,6,4,2,1,0,0,0,0,0];
const champNew=()=>({rd:0,pts:Object.fromEntries(['Você',...NAMES].map(n=>[n,0])),done:0});
const standings=()=>Object.entries(S.champ.pts).sort((a,b)=>b[1]-a[1]);

// ---------- safety car ----------
// park: estacionado no box; wait: chamado, pista em ritmo lento; out: saindo; lead: à frente da fila; in: voltando
const SC={ph:'park',on:false,x:0,z:0,h:0,s:0,n:0,v:0,spin:0,st:0,led:0,uses:0,t:0},SCP={s:START+104,n:25.6};
const mod=(a,b)=>((a%b)+b)%b,scTrack=()=>SC.ph=='lead'||(SC.ph=='out'&&SC.n<14)||(SC.ph=='in'&&SC.n<9);
function scPark(){Object.assign(SC,{ph:'park',on:false,s:SCP.s,n:SCP.n,v:0,led:0,st:0});scPos(0)}
function scPos(dt){const p=at(SC.s,SC.n);SC.x=p[0];SC.z=p[1];if(!dt)SC.h=atan2(-p[3],p[2])}
function callSC(why,c){if(S.laps==3&&!(c&&abs(c.n)<HW+1.5))return;if(ON||!S.lvl||SC.ph!='park'||S.mode!='race'||SC.uses>=2+floor(S.laps/15)||S.t<8)return;const l=order()[0];if(l.done||S.laps*LEN-l.prog<LEN*1.4)return;SC.ph='wait';SC.on=true;SC.uses++;SC.t=0;SC.led=0;say('Safety car! '+why,3.5);noise(.25,.25,1800)}
// limite de velocidade de cada carro: ritmo reduzido e fila atrás de quem está fisicamente à frente
function scCap(c){if(!SC.on)return 999;let v=min(zonaCap(c.s),sample(c.VL,c.s)*sqrt(c.mu)*(SC.ph=='wait'?.72:.86)),best=1e9,o=null;const s=mod(c.s,LEN);
 for(const q of cars){if(q==c||q.pit||q.out)continue;const d=mod(q.s-s,LEN);if(d<best){best=d;o=q}}let g=11;if(scTrack()){const d=mod(SC.s-s,LEN);if(d<best){best=d;o=SC;g=18}}
 if(o&&best<110)v=min(v,max(0,o.v+(best-g)*.5));return max(v,best<8?0:6)}
function scStep(dt){if(SC.ph=='park')return;SC.t+=dt;const l=order().find(c=>!c.out);
 if(SC.ph=='wait'){const d=mod(PIT.b+40-l.s,LEN);if(SC.t>2.5&&d>170&&d<520&&!l.pit||SC.t>75){SC.ph='out'}return}
 let s=mod(SC.s,LEN);if(s>LEN-60&&SC.ph=='in')s-=LEN;let tv,n;
 if(SC.ph=='out'){n=s<SCP.s+20?lerp(SCP.n,PIT.lane,sm(SCP.s+2,SCP.s+18,s)):lerp(PIT.lane,sample(LN,s),sm(PIT.b-5,400,s));tv=s>PIT.b?48:PIT.v;if(s>=400)SC.ph='lead'}
 else if(SC.ph=='lead'){n=sample(LN,s);tv=min(62,sample(speeds(.0046),s)*.8);const gap=mod(SC.s-l.s,LEN);if(gap>32&&gap<LEN*.6)tv=min(tv*.72,40);SC.led+=SC.v*dt;
  if(!SC.told&&(SC.led>LEN*.5&&semResgate()||SC.led>LEN*1.9)&&LEN-s<750){SC.told=1;say('Safety car entra nesta volta',3)}if(SC.told&&s>LEN-55){SC.ph='in';SC.n0=n}}
 else{n=s<SCP.s-25?lerp(SC.n0,PIT.lane,sm(-5,45,s)):lerp(PIT.lane,SCP.n,sm(SCP.s-20,SCP.s-4,s));tv=s<5?sqrt(PIT.v**2+50*max(0,5-s)):PIT.v;tv=min(tv,sqrt(14*max(0,SCP.s-s))+.2);if(SC.on&&s>8&&s<100){SC.on=false;say('Bandeira verde!',2.2);noise(.2,.25,2400)}if(s>SCP.s-1){SC.told=0;scPark();return}}
 if(SC.ph!='lead')for(const c of cars)if(c.pit&&c.pit.ph!=1){const d=mod(c.s-SC.s,LEN);if(d<14&&abs(c.n-SC.n)<2.5)tv=min(tv,max(2,c.v-1))}
 if(SC.ph=='lead'){n=desvia(s,n);tv=min(tv,zonaCap(s)*.95)}SC.v+=clamp(tv-SC.v,-16*dt,9*dt);const on=SC.n,ds=SC.v*dt;SC.s+=ds;SC.n=n;scPos(dt);const p=at(SC.s,SC.n),nh=atan2(-p[3],p[2])-(ds>.001?clamp((SC.n-on)/ds,-.4,.4):0),w=wrap(nh-SC.h);SC.h+=w*min(1,dt*10);SC.st=lerp(SC.st,clamp(-w*9,-.45,.45),min(1,dt*8));SC.spin+=min(24,SC.v/.42)*dt}
// ---------- resgate: fiscais com bandeira e guincho de plataforma ----------
// tudo sai de um relógio só (g.t), então todos os celulares veem quase a mesma cena
const ESPERA=50;let OB=[]; // segundos com o carro parado antes de o resgate sair; o guincho leva mais 12 para chegar
const RG=[],TG={chega:12,re:12.8,para:16.2,abre:16.6,puxa:21.1,sobe:28.6,fecha:33.1,vai:33.9,some:49},CAMA={hx:-3.4,hy:1.2,sl:3.6,th:.268,xc:-1.55},pisoG=x=>1.24+(1.4-x)*.053;
const camaM=k=>{const a=sm(0,.45,k)*.35+sm(.25,1,k)*.65,b=sm(.22,1,k);return mul(mul(T(CAMA.hx,CAMA.hy,0),RZ(CAMA.th*b)),T(-CAMA.sl*a-CAMA.hx,-CAMA.hy,0))};
const CM1=camaM(1),LAB=apply(CM1,[-4.2,pisoG(-4.2),0]),TOPO=apply(CM1,[1.4,pisoG(1.4),0]),PE=LAB[0]-1.35,XFIM=apply(CM1,[CAMA.xc,pisoG(CAMA.xc),0])[0];
const alturaR=x=>x<PE?0:x<LAB[0]?lerp(0,LAB[1],(x-PE)/(LAB[0]-PE)):LAB[1]+(x-LAB[0])*(TOPO[1]-LAB[1])/(TOPO[0]-LAB[0]);
const perto=(a,b)=>{const d=mod(a-b,LEN);return d>LEN/2?d-LEN:d}; // quanto a está à frente de b na pista
function chamaResgate(){if(!M.guincho||S.mode!='race'&&S.mode!='end')return;for(const c of cars){if(!c.out||c.gone||c.rg||c.done||c.pit||abs(c.v)>.5||c.tb&&!c.tb.fim&&!c.tb.rede){c.pq=0;continue}c.pq=(c.pq||0)+1/60;if(c.pq<ESPERA||RG.length>1)continue;
  const sg=Math.sign(c.n)||1,g={c,t:0,s0:c.s,sF:c.s+28,sB:c.s-PE+4.9,nc:c.n,sg,nl:c.n-sg*4.6,dm:abs(c.n)>WALL-5?-sg:sg,x:0,z:0,h:0,hp:0,hb:0,st:0,spin:0,v:0,P:[c.x,c.z,c.h],r0:c.tb?c.tb.r:0,y0:c.tb?c.tb.y:.38,vira:c.tb&&abs(wrap(c.tb.r))>.05};
  g.r1=Math.round(g.r0/(2*PI))*2*PI;Object.assign(g,guinOnde(g,0));c.rg=g;RG.push(g)}}
// lugar do guincho em cada momento: passa pelo carro, para na frente e volta de ré
function guinSN(g,t){if(t<TG.chega){const V=23,t1=TG.chega-9.4,D=V*t1+V*4.7,s=g.sF-D+(t<t1?V*t:V*t1+V*(t-t1)-V*(t-t1)**2/18.8);return[s,lerp(g.nl,g.nc,sm(g.s0+8,g.s0+25,s))]}
 if(t<TG.para)return[lerp(g.sF,g.sB,sm(TG.re,TG.para,t)),g.nc];const u=max(0,t-TG.vai),d=u<8?1.25*u*u:80+20*(u-8),s=g.sB+d;return[s,lerp(g.nc,g.sg*(g.sg>0&&mod(s,LEN)<PIT.b+90?5:min(10,WALL-5)),sm(4,55,d))]}
function guinOnde(g,t){const[s,n]=guinSN(g,t),[s1,n1]=guinSN(g,t+.05),p=at(s,n),re=t>TG.re&&t<TG.para,ds=s1-s,k=abs(ds)>.02&&!re?clamp((n1-n)/ds,-.4,.4):0;return{s,n,x:p[0],z:p[1],h:atan2(-p[3],p[2])-k,v:ds/.05,i:ix(floor(s/STEP))}}
const abertura=t=>t<TG.sobe?sm(TG.abre,TG.puxa,t):1-sm(TG.sobe,TG.fecha,t);
function rgStep(dt){chamaResgate();OB=cars.filter(c=>c.out&&!c.gone&&!c.rg&&!c.done&&abs(c.v)<4&&abs(c.n)<HW+4);for(let i=RG.length-1;i>=0;i--){const g=RG[i],c=g.c,t0=g.t;g.t+=dt;const t=g.t;if(t>TG.some){RG.splice(i,1);c.gone=1;c.rgM=null;continue}
  const h0=g.h;Object.assign(g,guinOnde(g,t));setGround(g);g.spin+=g.v*dt/.55;g.st=lerp(g.st,clamp(wrap(g.h-h0)/max(dt,.001)*.35,-.5,.5),min(1,dt*5));if(t>5)c.noPilot=true;
  const d=hypot(g.x-me.x,g.z-me.z);if(d<80){const v=.12*(1-d/80);if(t>TG.re&&t<TG.para&&floor(t/.8)!=floor(t0/.8))noise(.22,v*1.6,1250);if((t>TG.abre&&t<TG.puxa||t>TG.puxa&&t<TG.sobe||t>TG.sobe&&t<TG.fecha)&&floor(t/.16)!=floor(t0/.16))noise(.2,v*.55,t>TG.puxa&&t<TG.sobe?420:240)}
  if(t<5.6&&c.tb&&c.tb.fogo&&Math.cos(c.tb.r)<-.6)fumega(c);
  if(c.tb||c.dm.eng>=1){if(t>5.2&&t<8.4&&(g.ex=(g.ex||0)-dt)<0){g.ex=.05;const a=fiscais(g)[1];if(a)puff([a[0]+cos(a[2])*.7,a[3]+1,a[1]-sin(a[2])*.7],[.93,.95,.97],.55,1.1,[cos(a[2])*4.5+Math.random()-.5,.2+Math.random()*.6,-sin(a[2])*4.5+Math.random()-.5],-.3,.42)}}
  // desvira o carro no braço
  if(c.tb){const u=sm(8.2,11,t);c.tb.r=lerp(g.r0,g.r1,u);c.tb.y=lerp(g.vira?alturaTb(c.tb.r):g.y0,.38,sm(.9,1,u));if(u>=1){c.tb=null;c.roll=0;c.y=0;puff([c.x,(c.hy||0)+.2,c.z],[.6,.58,.52],.8,.9,[0,1,0],-.4,.25);if(d<70)noise(.3,.25*(1-d/70),180)}}
  if(t>TG.para){const W=base(g);let L;if(t<TG.sobe){if(!g.o){const x=g.P[0]-g.x,z=g.P[1]-g.z,a=cos(g.h),b=sin(g.h),l=wrap(g.P[2]-g.h);g.o=[x*a-z*b,x*b+z*a,l,abs(l)<PI/2?0:Math.sign(l)*PI]}
     const u=clamp((t-TG.puxa)/(TG.sobe-TG.puxa),0,1),v=u*u*(1.6-.6*u),x=lerp(g.o[0],XFIM,v),k=sm(g.o[0],g.o[0]+3.6,x),z=lerp(g.o[1],0,k),l=lerp(g.o[2],g.o[3],k),f=alturaR(x+1.7),r=alturaR(x-1.7),q=1-sm(PE-1.5,PE+1.5,x+1.7),w=apply(W,[x,0,z]),n=lerp(g.nc,g.n,k),chao=gy(g.s+x,n);
     L=mul(mul(T(x,(f+r)/2+(chao-w[1])*q,z),RZ(atan2(f-r,3.4))),RY(l));c.vw=v>0&&u<1?1:0}
   else L=mul(mul(camaM(abertura(t)),mul(T(CAMA.xc,pisoG(CAMA.xc),0),RZ(-.053))),RY(g.o?g.o[3]:0));
   c.rgM=mul(W,L);c.x=c.rgM[12];c.z=c.rgM[14];c.s=g.s+(t<TG.sobe?-9:-1.5);c.n=g.n;c.i=ix(floor(c.s/STEP));c.h=g.h+(g.o?g.o[3]:0);c.v=0}
  else{c.v=0}}}
const semResgate=()=>!RG.some(g=>g.t<TG.vai+3)&&!cars.some(c=>c.out&&!c.gone&&!c.rg&&!c.done&&abs(c.n)<HW+1.5);
// limite de velocidade e desvio na frente do acidente
function zonaCap(s){let v=999;for(const g of RG){if(g.t>TG.vai+3||abs(g.nc)>HW+4&&abs(g.nl)>HW+1)continue;const d=perto(g.s0,s);if(d>-32&&d<300)v=min(v,sqrt(24*24+16*max(0,d-55)))}for(const c of OB){const d=perto(c.s,s);if(d>-20&&d<300)v=min(v,sqrt(24*24+16*max(0,d-45)))}return v}
function desvia(s,n){for(const c of OB){const d=perto(c.s,s),g=Math.sign(c.n)||1;if(d<95&&d>-16)n=lerp(n,g*min(n*g,c.n*g-3.6),d>0?clamp((95-d)/50,0,1):clamp((d+16)/12,0,1))}for(const g of RG){const d=perto(g.s0,s),E=(g.t<TG.para?min(g.nl*g.sg-2.6,g.nc*g.sg-3.2):g.nc*g.sg-3.1);if(g.t<TG.vai+3&&d<95&&d>-48){const w=d>0?clamp((95-d)/50,0,1):clamp((d+48)/20,0,1);n=lerp(n,g.sg*min(n*g.sg,max(E,-7.6)),w)}
  const e=perto(g.s,s);if((g.t<TG.chega||g.t>TG.vai)&&e>-7&&e<45&&abs(g.n-n)<3)n=clamp(g.n>0?g.n-3.7:g.n+3.7,-6.4,6.4)}return n}
// o guincho é sólido para o seu carro
function bateGuincho(){if(me.pit||me.tb||me.rd||me.gone||me.rg)return;for(const g of RG){const x=me.x-g.x,z=me.z-g.z,a=cos(g.h),b=sin(g.h),f=x*a-z*b,l=x*b+z*a,tras=g.t>TG.abre&&g.t<TG.fecha?-9:-4.3;if(f<tras-2.6||f>6.9||abs(l)>2.25)continue;
  const pl=2.25-abs(l),pf=min(f-tras+2.6,6.9-f),fr=pf<pl,s=fr?(f-tras+2.6<6.9-f?-1:1):Math.sign(l)||1,p=fr?pf*s:0,q=fr?0:pl*s;me.x+=p*a+q*b;me.z+=-p*b+q*a;const im=abs(me.v)*(fr?1:.16);if(fr)me.v*=.12;else me.v*=.985;me.hit=.12;if(im>5)damage(me,min(im,26),l>0?0:1,fr);locate(me)}}
const zonas=()=>{const o=RG.filter(g=>g.t<TG.vai+3).map(g=>g.s0);for(const c of cars)if(!c.gone&&!c.rg&&!c.done&&(c.tb||c.out&&abs(c.v)<2))o.push(c.s);return o};
// fiscais do acidente: [x,z,direção,altura do chão,passo]
function fiscais(g){const t=g.t,mu=g.sg>0&&mod(g.s0,LEN)<400?9.6:WALL-1.6,o=[],vai=(A,B,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return[lerp(A[0],B[0],u),lerp(A[1],B[1],u),u>0&&u<1?atan2(-(B[1]-A[1]),B[0]-A[0]):null]},c=g.dm,nm=g.sg*mu;
 for(let k=0;k<3;k++){const W0=[g.s0+[1.4,-1.5,-9][k],nm],P1=k<2?[g.s0+[1.2,-1.3][k],g.nc+c*2.3]:[g.s0-9,g.nc+c*2.6],P2=k==0?[g.sB-1.2,g.nc+c*2.5]:k==1?[g.s0-1,g.nc+c*3.6]:P1,P3=[P2[0],nm];
  let q=t<TG.para+.4?vai(W0,P1,1+k*.5,5+k*.5):t<TG.vai-1?vai(P1,P2,TG.para+.4,TG.para+4):vai(P2,P3,TG.vai-1+k*.3,TG.vai+2.6+k*.3);const p=at(q[0],q[1]),b=atan2(-p[3],p[2]);
  const olha=k==2?PI:t<TG.para?(c>0?PI/2:-PI/2):k==0?PI*.75*c:c>0?PI/2:-PI/2;o.push([p[0],p[1],q[2]==null?b+olha:b+q[2],gy(q[0],q[1]),q[2]==null?0:1,k])}return o}
const PANO=[];function panos(){for(let k=0;k<8;k++){const g=new Geo(),P=(u,v)=>[sin(u*5.2-k/8*2*PI)*.085*u+(1-v)*.02,v*.52-.05*u*u-.02*sin(u*4-k/8*2*PI)*u,u*.8],C=[1,.80,.03,0];for(let i=0;i<7;i++)for(let j=0;j<3;j++)g.quad(P(i/7,j/3),P((i+1)/7,j/3),P((i+1)/7,(j+1)/3),P(i/7,(j+1)/3),C);PANO.push(g.done())}}
// um fiscal: onda = fase da bandeira (null = parado), corre = pernas em movimento
function fiscal(o,x,y,z,h,onda,corre,d,W=ID){const g=M.fiscal.g,t=M.fiscal.tex,l=d>16,R=mul(W,mul(T(x,y,z),mul(RY(h),T(.04,0,.105)))),A=sin(onda)*.5-.05,p=corre?sin(S.t*11+x)*.62:0;o.push({m:l?g.corpoL:g.corpo,M:R,t,gl:.05});
 for(const s of[0,1])o.push({m:g['pe'+s],M:mul(R,mul(T(-.046,.851,s?-.195:-.015),RZ(s?p:-p))),t,gl:.05});if(onda==null){o.push({m:l?g.bracoBL:g.bracoB,M:R,t,gl:.05});return}const B=mul(R,mul(T(-.056,1.422,.146),RX(A)));o.push({m:l?g.bracoL:g.braco,M:B,t,gl:.05});
 {if(!PANO.length)panos();const k=-cos(onda-.35),w=Math.sign(k||1)*(.45+.55*abs(k));o.push({m:PANO[floor(S.t*11+x)&7],M:mul(B,mul(T(.19,.18,.246),new Float32Array([1,0,0,0,0,1,0,0,0,0,w,0,0,0,0,1]))),flat:[1,.80,.03],glow:.35,gl:0})}}
const barra=(o,W,a,b,r,col)=>{const d=sub(b,a),l=hypot(...d),x=d.map(v=>v/l),y=norm(cross(abs(x[1])>.9?[1,0,0]:[0,1,0],x)),z=cross(x,y);o.push({m:gCube,M:mul(W,mul(new Float32Array([d[0],d[1],d[2],0,z[0]*r,z[1]*r,z[2]*r,0,y[0]*r,y[1]*r,y[2]*r,0,(a[0]+b[0])/2-z[0]*r/2,(a[1]+b[1])/2-z[1]*r/2,(a[2]+b[2])/2-z[2]*r/2,1]),ID)),flat:col,gl:.3})};
function guinParts(g,d){const m=M.guincho,t=m.tex,B=base(g),k=abertura(g.t),K=camaM(k),C=mul(B,K),l=d>45,o=[{m:l?m.g.bodyL:m.g.body,M:B,t,gl:.45},{m:l?m.g.camaL:m.g.cama,M:C,t,gl:.35}];
 for(const w of m.wheels)o.push({m:m.g['w'+w.ax+w.sd],M:mul(mul(B,T(w.x,w.y,w.z)),mul(RY(w.ax?0:g.st),RZ(-g.spin))),t,gl:.15});
 flatBox(o,B,-.9,.86,0,6,.3,.95,[.05,.05,.055]);flatBox(o,C,-1.3,1.12,0,5.7,.09,1.9,[.07,.07,.075]);
 if(k>.02){for(const z of[-.42,.42]){barra(o,B,[.6,.98,z],apply(K,[1.2,1.14,z]),.13,[.10,.10,.11]);barra(o,B,[.62,1.0,z],apply(K,[1.2,1.14,z]),.075,[.72,.74,.77])}
  const j=sm(.72,1,k);if(j>0){const a=apply(K,[-4.2,pisoG(-4.2),0]);for(const z of[-.72,.72]){const b=[a[0]-1.35,lerp(a[1]+1.1,.03,j)];o.push({m:gCube,M:mul(B,mul(T((a[0]+b[0])/2,(a[1]+b[1])/2-.03,z),mul(RZ(atan2(a[1]-b[1],a[0]-b[0])),new Float32Array([1.42,0,0,0,0,.06,0,0,0,0,.5,0,0,0,0,1])))),flat:[.55,.57,.6],gl:.4})}}}
 if(g.t>TG.puxa-1.6&&g.t<TG.vai+99&&g.c.rgM){const c=g.c,a=apply(C,[1.35,1.62,0]),b=apply(c.rgM,[abs(wrap(c.h-g.h))<1.6?2.2:-2.1,.28,0]);barra(o,ID,a,b,.035,[.16,.16,.17])}flatBox(o,C,1.42,1.45,0,.3,.3,.62,[.13,.13,.14]);
 const f=S.t*3%1;for(const z of[-.72,-.24,.24,.72]){const on=(f<.5)==(z>0)||f%.25<.05;if(on){flatBox(o,B,3.15,3.1,z,.28,.2,.42,[1,.62,.1]);Object.assign(o[o.length-1],{glow:1,gl:0,tube:1});GLOW.push([apply(B,[3.15,3.3,z]),.8,.5,1])}}
 if(g.t>TG.re-.4&&g.t<TG.para+.2)for(const z of[-.95,.95])GLOW.push([apply(B,[-4.1,.85,z]),.4,.6,1]);return o}
// bandeira e painel de luz: postos fixos e, perto do acidente, mais fiscais atrás da mureta
function bandeiras(L,e,f){if(!M.fiscal)return;const Z=zonas(),geral=S.mode=='race'&&(SC.on||!!ON&&(ON.b==1||ON.b==3)),põe=(x,y,z,h,on,k,alto)=>{const d=hypot(x-e[0],z-e[2]);if(d>(on?210:130)||(x-e[0])*f[0]+(z-e[2])*f[2]<-4)return;const o=[];if(alto){const W=mul(T(x,y-.8,z),RY(h));flatBox(o,W,0,0,.6,1.3,.8,3,[.42,.43,.45]);flatBox(o,W,.62,.62,.6,.07,.18,3.02,[.85,.42,.08])}if(d<130)fiscal(o,x,y,z,h,on?S.t*5.4+k:null,0,d);
  if(on){const W=mul(T(x,y,z),RY(h));flatBox(o,W,.55,1.05,1.5,.12,.75,1.05,[.05,.05,.06]);flatBox(o,W,.55,0,1.5,.1,1.05,.1,[.3,.3,.32]);if((S.t*2.6+k*.37)%1<.55){for(const j of[-.27,.27]){flatBox(o,W,.62,1.13,1.5+j,.03,.58,.44,[1,.76,.05]);Object.assign(o[o.length-1],{glow:1,gl:0,tube:1})}GLOW.push([apply(W,[.7,1.45,1.5]),1.3,.42,1])}}
  L.push([{tint:[1,1,1],tintOn:0,pl:[0,0,y]},o,d])};
 POSTS.forEach((q,k)=>põe(q[0],q[1],q[2],q[3],geral||Z.some(z=>{const d=perto(z,q[4]);return d>-10&&d<420}),k));
 for(const z of Z)for(const[a,s]of[[-38,1],[-46,-1],[-115,1],[-125,-1]]){const q=z+a,l=mod(q,LEN);if(s>0&&(l<420||l>LEN-20))continue;const n=s*(WALL+1.6),p=at(q,n),h=atan2(-p[3],p[2]);põe(p[0],gy(q,s*17)+.4,p[1],h+(s>0?PI/2:-PI/2),true,a,1)}
 for(const g of RG){const d=hypot(g.x-e[0],g.z-e[2]);if(d<420&&(g.x-e[0])*f[0]+(g.z-e[2])*f[2]>-12)L.push([{tint:[1,1,1],tintOn:0,pl:g.pl},guinParts(g,d),d]);if(g.t<TG.vai+6)for(const q of fiscais(g)){const d=hypot(q[0]-e[0],q[1]-e[2]);if(d>170||(q[0]-e[0])*f[0]+(q[1]-e[2])*f[2]<-3)continue;const o=[];fiscal(o,q[0],q[3],q[1],q[2],q[5]==2&&!q[4]?S.t*5.4:null,q[4],d);L.push([{tint:[1,1,1],tintOn:0,pl:[0,0,q[3]]},o,d])}}}

function scParts(e){const m=M.safety,B=base(SC),o=[{m:m.g.body,M:B,t:m.tex,gl:1}];for(const w of m.wheels)o.push({m:m.g['w'+w.ax+w.sd],M:mul(mul(B,T(w.x,w.y,w.z)),mul(RY(w.ax?0:-SC.st),RZ(-SC.spin))),t:m.tex,gl:.3});
 if(SC.on&&SC.ph!='in'){const k=S.t*5%1;for(const z of[-1,1]){const on=(k<.5)==(z>0)||k%.25<.06;if(on){o.push({m:gCube,M:mul(B,mul(T(-.50,1.50,z*.40),new Float32Array([.17,0,0,0,0,.1,0,0,0,0,.42,0,0,0,0,1]))),flat:[1,.72,.2],glow:1,gl:0,tube:1});GLOW.push([apply(B,[-.62,1.56,z*.4]),.85,.5,1],[apply(B,[-.3,1.58,z*.4]),.6,.35,1])}}}
 return o}
// asa e suspensão somam tempo à parada; equipe melhor soma menos
function pitJob(c,t,left){const d=c.dm,w=[],f0=c.fuel,fu=max(f0,min(1,(left+.45)/tankL()));let T=t;if(fu-f0>.03){T+=(fu-f0)*(1.8+t*.5);w.push('combustível')}if(max(...d.wing)>.25||d.off[0]+d.off[1]){T+=1+t*.45;w.push('asa')}if(abs(d.susp)>.05){T+=.8+t*.3;w.push('suspensão')}if(d.eng>.25){T+=1.5;w.push('motor')}return{T,job:w,f0,fu}}
function pitCheck(c){if(c.pit||c.done||c.out||c.prog<0)return;const s=sLoc(c);if(s<-45||s>-12||c.lap>=S.laps||c.lap<1)return;const left=S.laps-c.lap;
 if(c!=me){if(c.asked==c.lap)return;c.asked=c.lap;const mw=max(...c.tw);const wrong=c.ty=='R'?WX.w<.26&&WX.r<.08:wetNow();if(c.flats||(wrong&&left>=1&&(c.id%3||WX.w>.7||c.ty=='R'))||(SC.on&&left>=2&&mw>.45&&c.id%3!=0)||c.dm.off[0]+c.dm.off[1]||(mw>.95&&mw+left*wr(c)>1.6)||(left>=1&&mw+wr(c)*1.1>1.42)||(left>=1&&fuelLaps(c)<left+.2&&fuelLaps(c)<(SC.on?tankL()*.55:1.3)))c.want=best4(left)}
 if(c.want&&abs(c.n)<8.5){c.pit={ph:0,t:0,...pitJob(c,c==me?ON?3.6:CREW[S.crew].t:3+Math.random()*1.6,left),n0:c.n,ty:c.want};c.em=1;if(c==me)say('Box, box!',1.5)}}
function pitDrive(c,dt){const P=c.pit,s=sLoc(c),bs=boxS(c.id);let tv,n;
 if(P.ph==1){P.t+=dt;const u=P.t/P.T;c.v=0;c.fuel=lerp(P.f0,P.fu,sm(.14,.86,u));if(c==me)c.fw=0;c.y=.13*min(1,P.t/.2)*(1-sm(.88,1,u));c.steer=0;if(u>.5&&!P.ok){P.ok=1;c.ty=P.ty;c.tw=[0,0,0,0];c.flat=[0,0,0,0];c.flats=0;c.wear=0;if(P.job.includes('asa')){c.dm.wing=[0,0];c.dm.off=[0,0]}if(P.job.includes('motor'))c.dm.eng=max(0,c.dm.eng-.35);if(P.job.includes('suspensão'))c.dm.susp=abs(c.dm.susp)>.5?c.dm.susp*.35:0;if(c==me)warned=0}
  if(c==me&&(P.g=(P.g||0)-dt)<0&&u>.12&&u<.85){P.g=.22;noise(.09,.16,2600)}
  if(u>=1&&!(P.cap&&aguarda(c,P,dt))){P.ph=2;c.y=0;if(c==me&&P.cap){c.im=2;say('Pista livre: você está em último',2.5)}else if(c==me){c.want=null;boxUI();c.em=1;say('Parada em '+P.T.toFixed(1).replace('.',',')+' s'+(P.job.length?': pneus, '+P.job.join(', '):''),2.5)}else c.want=null}pose(c,dt,0,0,.4);return}
 n=s<bs-14&&s<80?lerp(P.n0,PIT.lane,sm(-5,45,s)):P.ph==0?lerp(PIT.lane,PIT.box,sm(bs-14,bs-3,s)):s<bs+20?lerp(PIT.box,PIT.lane,sm(bs+1.5,bs+13,s)):lerp(PIT.lane,5,sm(PIT.b-5,395,s));
 tv=s<5?sqrt(PIT.v**2+76*max(0,5-s)):s>PIT.b?sample(c.VL,c.s)*c.mu:PIT.v;if(P.ph==0)tv=min(tv,sqrt(18*max(0,bs-s))+.3);
 if(P.ph==2&&s<bs+.6)for(const o of cars)if(o!=c&&o.pit&&o.pit.ph!=1&&abs(o.n-PIT.lane)<2){const d=sLoc(o)-s;if(d>-15&&d<3)tv=0}
 for(const o of cars)if(o!=c&&o.pit&&o.pit.ph!=1){const d=mod(o.s-c.s,LEN);if(d>0&&d<10&&abs(o.n-c.n)<2.3)tv=min(tv,max(2,o.v-1))}
 const a=c.v<tv?min(accelA(c,c.v)*.9,(tv-c.v)*4):-min(50,(c.v-tv)*9);c.v=max(0,c.v+a*dt);const on=c.n,ds=c.v*dt;c.s+=ds;c.prog+=ds;c.n=n;const p=at(c.s,c.n);c.x=p[0];c.z=p[1];c.i=ix(floor(c.s/STEP));
 const nh=atan2(-p[3],p[2])-(ds>.001?clamp((c.n-on)/ds,-.5,.5):0),w=-wrap(nh-c.h)/max(dt,.001);c.h+=wrap(nh-c.h)*min(1,dt*12);c.steer=lerp(c.steer,clamp(w*2.2,-1,1),min(1,dt*7));c.vl=0;pose(c,dt,a,w,.4);
 if(P.ph==0&&bs-s<.35){P.ph=1;P.t=0;c.v=0;c.h=atan2(-p[3],p[2])}else if(P.ph==2&&sLoc(c)>=395)c.pit=null}
function ai(c,dt){let tn=sample(LN,c.s+c.v*.25),tv=sample(c.VL,c.s+c.v*.06)*sqrt(c.mu)*c.sk*(1+.03*c.dr),ex=0;
 if(S.t<3.5)tn=c.n;if(SC.on)tv=min(tv/c.sk,scCap(c));
 if(!SC.on)for(const o of cars){if(o==c||o.pit||(o.out&&abs(o.n)>8))continue;let d=o.prog-c.prog;if(d>0&&d<7+c.v*.32&&abs(o.n-c.n)<2.5){if(c.v>o.v-1||d<9){const r=o.n>0?o.n-3.1:o.n+3.1;tn=clamp(r,-5.6,5.6)}if(d<7.5&&abs(o.n-c.n)<2)tv=min(tv,o.v-1)}else if(abs(d)<6&&abs(o.n-tn)<2.4)tn=o.n+(c.n>o.n?2.6:-2.6)}
 // aproxima levemente do jogador para manter a disputa
 const gap=S.esp>=0?0:c.prog-me.prog;if(!SC.on)tv*=1-clamp(gap/2600,-.03,.07);if((RG.length||OB.length)&&!c.out){tn=desvia(c.s,tn);tv=min(tv,zonaCap(c.s))}if(c.done)tv=min(tv,40);if(c.flats)tv=min(tv,45);if(c.out){tv=0;tn=-14}
 energy(c,dt,c.v<tv?1:0,c.v>tv+1.5?1:0,!SC.on&&c.v<tv-2&&aiBoost(c));if(c.boost)tv*=1.02;
 const a=c.out?-7:c.v<tv?min(accelA(c,c.v),(tv-c.v)*4):-min(brakeA(c.v),(c.v-tv)*6);c.v=max(0,c.v+a*dt);
 c.nv=lerp(c.nv||0,clamp((tn-c.n)*1.4,-3.4,3.4)*min(1,c.v/12),min(1,dt*4));const on=c.n;c.n=clamp(c.n+c.nv*dt,c.out?-13.5:min(-5.9,on),max(5.9,on));if(c.rec>0){c.rec-=dt;c.v=min(c.v,14)}const i=ix(floor(c.s/STEP));
 const ds=c.v*dt/max(.7,1-K[i]*c.n);c.s+=ds;c.prog+=ds;const p=at(c.s,c.n);c.x=p[0];c.z=p[1];
 const nh=atan2(-p[3],p[2])-(ds>.001?clamp((c.n-on)/ds,-.3,.3)*.8:0),w=-wrap(nh-c.h)/max(dt,.001);c.h+=c.rec>0?clamp(wrap(nh-c.h),-2.4*dt,2.4*dt):wrap(nh-c.h)*min(1,dt*9);
 c.steer=lerp(c.steer,clamp(w*c.v/grip(c,c.v)*1.2,-1,1),min(1,dt*7));pose(c,dt,a,w,.40)}
// ---------- bateria: gasta no turbo, recarrega freando ----------
// fase da luz: 0 normal, 1 elétrico abaixo do máximo, 2 elétrico parado, 3 recarregando de pé embaixo
const GT=[0,33.4,43.1,52.8,62.5,71.4,79.7,88.3,98],esc=c=>1+.05*(c.sp.gear||0);
// troca de marcha e giro do motor, iguais para o painel, para o som e para todos os carros
function cambio(c,dt){const e=esc(c),k=c.v/e,parado=c.pit&&c.pit.ph==1,push=!parado&&((c.a||0)>.5||c.boost);c.gr=c.gr||1;c.tg=c.tg??-9;c.blip=max(0,(c.blip||0)-dt);
 if(c.v<.5)c.larg=1;else if(c.gr>2)c.larg=0; // largada parada: estica as primeiras até o limite
 const cedo=c.gr<3&&!c.larg?.93:.995,m=(q,ev)=>{c.gr=q;c.tg=S.t;c.evn=(c.evn||0)+1;c.evd=ev;if(ev<0)c.blip=.12};
 if(c.gr<8&&k>GT[c.gr]*cedo&&(push||k>GT[c.gr])&&(c.evd>0||S.t-c.tg>.45||k>GT[c.gr]*1.03))m(c.gr+1,1);else if(c.gr>1&&k<GT[c.gr-1]*(push?.84:.87)&&S.t-c.tg>(k<GT[c.gr-1]*.6?.1:c.evd>0?.55:.19))m(c.gr-1,-1);
 let to=clamp(k/GT[c.gr],.36,1);if(c.gr==1&&push)to=max(to,.58);if(c.rv==null)c.rv=.36;c.rv+=(to-c.rv)*min(1,dt*(to<c.rv-.02?38:24))}
function energy(c,dt,gas,br,want){let b=c.bat;c.boost=!!want&&b>.02&&gas>.4&&c.v>8&&!c.out&&!c.pit;c.phase=0;c.em=1;
 if(c.boost){b-=dt*.12;c.em=c==me?1.75:1.3}
 else if(br>.1||(gas<.2&&c.v>12))b+=dt*(br>.1?.075:.03);
 else if(gas>.8){if(c.clip?b<.32:b<.18)c.clip=c.v>c.sp.lim*.74;else c.clip=false;
  if(c.clip){b+=dt*.055;c.em=.93;c.phase=3}else{b-=dt*.006;if(b<.18){c.phase=2;c.em=.93}else if(b<.36){c.phase=1;c.em=.97}}}
 if(br>.1||gas<.2)c.clip=false;c.bat=clamp(b,0,1);if(S.mode=='race'&&c.fuel<=0&&!c.done){c.em=1e-4;c.boost=false}if(c.boost&&c.bat<=.02)c.lock=1.2;if(c.lock>0){c.lock-=dt;c.boost=false}}
// rivais usam o turbo para atacar quem está perto na frente ou se defender
function aiBoost(c){if(c.v<45||S.t<6)return false;if(c.boost)return c.bat>.12;if(c.bat<.5)return false;for(const o of cars){if(o==c||o.pit||o.out)continue;const d=o.prog-c.prog;if((d>5&&d<38)||(d<-4&&d>-16&&o.boost))return true}return false}
// vácuo: atrás de outro carro o ar oferece menos resistência
function draft(dt){for(const c of cars){let b=0;if(c.v>28)for(const o of cars){if(o==c||o.pit)continue;const d=o.prog-c.prog;if(d<5||d>45)continue;b=max(b,(1-(d-5)/40)*clamp(1.6-abs(o.n-c.n)/1.7,0,1))}c.dr+=(min(1,b*1.25)-c.dr)*min(1,dt*3.5)}}
function bump(){if(me.pit||me.rd||me.tb||me.im>0)return;for(const o of cars){if(o==me||o.pit||o.gone||o.rg&&o.rg.t>TG.puxa||o.rd||o.im>0||(o.tb&&!o.out))continue;const dx=o.x-me.x,dz=o.z-me.z,f=dx*cos(me.h)-dz*sin(me.h),l=dx*sin(me.h)+dz*cos(me.h);if(abs(f)<5.1&&abs(l)<1.95){const pl=1.95-abs(l),pf=5.1-abs(f);if(!o.out)toque(o,f,l,pf<pl*1.6);if(me.tb||me.rd)return;if(ON){if(o.out)continue;if(pf<pl*1.6){const s=Math.sign(f)||1;if((me.v-o.v)*s>0)me.v=lerp(me.v,o.v,.6);me.x-=cos(me.h)*s*pf*.4;me.z+=sin(me.h)*s*pf*.4}else{const s=Math.sign(l)||1;me.x-=sin(me.h)*s*pl*.5;me.z-=cos(me.h)*s*pl*.5;me.v*=.998}me.hit=.12;continue}
  if(pf<pl*1.6){const s=Math.sign(f)||1,m=(me.v+o.v)/2;if((me.v-o.v)*s>0){const rel=abs(me.v-o.v)*.7,sd=l>0?0:1;damage(me,rel*1.25,sd,s>0);damage(o,rel*1.25,1-sd,s<0);sparks(me,l*.4,3);me.v=m-s*1.5;o.v=m+s*2}me.x-=cos(me.h)*s*pf*.6;me.z+=sin(me.h)*s*pf*.6}
  else{const s=Math.sign(l)||1;me.x-=sin(me.h)*s*pl*.5;me.z-=cos(me.h)*s*pl*.5;o.n=clamp(o.n+s*pl*.5,-6,6);me.v*=.995;damage(me,3.8,s>0?0:1);damage(o,3.8,s>0?1:0)}me.hit=.2}}}
function laps(c){if(c.out)return;if(c!=me&&!ON&&c.erra&&c.prog>c.erra&&S.mode=='race'&&!c.pit){const k=abs(sample(K,c.s));if(k>.006&&c.v>28&&!SC.on){c.erra=0;rodar(c,(Math.random()<.5?-1:1)*(1.6+Math.random()*2.2))}}if(c!=me&&S.lvl&&c.fail){if(c.prog>c.fail)retire(c);else if(c.prog>c.fail-500)c.dm.eng=max(c.dm.eng,lerp(.5,.95,1-(c.fail-c.prog)/500))}const l=floor(c.prog/LEN)+1;if(c.prog>=0&&l>c.lap){if(c.lap>0){const t=S.t-c.t0;c.last=t;if(!c.best||t<c.best)c.best=t;if(c==me)say((c.best==t&&c.lap>1?'Melhor volta ':'Volta ')+fmt(t))}c.t0=S.t;c.lap=l;if(l>S.laps&&!c.done){c.done=S.t;if(c==me)finish()}else if(c==me&&l==S.laps)say('Última volta',3)}}
const order=()=>[...cars].sort((a,b)=>a.out!=b.out?a.out-b.out:(a.done&&b.done)?a.done-b.done:a.done?-1:b.done?1:b.prog-a.prog);
const row=(cells,me_)=>{const r=document.createElement('tr');if(me_)r.className='me';for(const t of cells){const d=document.createElement('td');d.textContent=t;r.append(d)}return r},nf=n=>n.toLocaleString('pt-BR');
// contrato: 5 derrotas seguidas ou 4 segundos lugares seguidos encerram; vitória zera tudo
function contract(p,out){if(ONL())return '';const w=S.wins,t=[];if(p==1&&!out)S.wins++;const q=S.adm&&ADM()?null:S.ct;if(q){const c=carOf(q.k),win=p==1&&!out;let pay=c.pay*(win?2:1);q.left--;if(win)q.lose=q.sec=0;else if(p==2&&!out){q.sec++;q.lose=0}else{q.lose++;q.sec=0}S.bal+=pay;t.push(c.name+': +'+nf(pay)+' moedas'+(win?' com bônus de vitória':'')+'.');
  if(q.lose>=LOSE||q.sec>=SECS){t.push('Contrato encerrado: '+(q.lose>=LOSE?LOSE+' derrotas seguidas.':SECS+' segundos lugares seguidos.'));S.ban[q.k]=S.wins+3;S.ct=null}
  else if(q.left<=0){S.bal+=c.pay*5;t.push('Contrato cumprido! Bônus de '+nf(c.pay*5)+' moedas.');S.ct=null}
  else t.push(q.left+(q.left==1?' corrida restante':' corridas restantes')+(q.lose?', '+q.lose+' de '+LOSE+' derrotas seguidas':q.sec?', '+q.sec+' de '+SECS+' segundos lugares seguidos':'')+'.')}
 if(S.wins>w)for(const c of CARS)if(c.team&&S.wins==need(c)&&!S.ct)t.push('A equipe '+c.name+' quer te contratar: veja em Carro.');return t.join(' ')}
const need=c=>max(c.wins,S.ban[c.k]||0);
function finish(){fimEspia();solta();if(ON)return netChegou();S.mode='end';const o=order(),p=o.indexOf(me)+1,ch=S.play=='champ'&&S.champ;let last=false;
 if(ch){o.forEach((c,i)=>{if(!c.out)ch.pts[c.name]+=PTS[i]});ch.rd++;last=ch.rd>=TRACKS.length}
 $('endT').textContent=me.out?me.why=='fuel'?'Abandono: sem combustível':me.why=='acidente'?'Fora por acidente':'Abandono: motor quebrado':p==1?'Vitória!':'Você chegou em '+p+'º';
 $('tab').replaceChildren(...o.map((c,i)=>row([i+1+'º',DN(c.name),c.out?'abandonou':c.best?fmt(c.best):'–',...(ch?[c.out?'0':'+'+PTS[i]]:[])],c==me)));
 const fast=me.best>0&&!me.out&&cars.every(c=>c==me||!c.best||me.best<=c.best),pr=Math.round(([1000,800,650,520,420,340,280,240,200,170,150,130,110,100,90][p-1]*S.laps/3+(fast?150:0))*[1,1.25,1.5][S.lvl]/10)*10,D=me.dm,fix=Math.round(min(pr*.6,D.bill+max(...D.wing)*30+D.eng*60)/10)*10;S.bal+=pr-fix;
 $('fix').hidden=!S.lvl;$('fix').textContent=fix?'Conserto: −'+nf(fix)+' moedas · sobra '+nf(pr-fix):'Carro inteiro: sem conserto';$('prize').textContent='Prêmio: '+nf(pr)+' moedas'+(fast?', com bônus de melhor volta':'');$('kit').textContent=ENGINE[S.eng].name+' · pneu '+LINE[S.tl].name+' '+TYRE[me.ty].name.toLowerCase();
 const ctx=contract(p,!!me.out);$('ctl').hidden=!ctx;$('ctl').textContent=ctx;
 $('cht').hidden=$('chs').hidden=!ch;$('again').textContent=ch?last?'Ver o resultado final':'Próxima: '+TRACKS[ch.rd].name:'Correr de novo';
 if(ch){$('cht').textContent='Campeonato, etapa '+ch.rd+' de '+TRACKS.length;$('chs').replaceChildren(...standings().map(([n,q],i)=>row([i+1+'º',DN(n),q+' pts'],n=='Você')))}
 save();setTimeout(()=>{if(S.mode=='end'){$('hud').hidden=true;$('end').hidden=false;$('end').firstElementChild.scrollTop=0}},1800)}
// depois da última etapa: classificação final e prêmio do campeonato
function champEnd(){const st=standings(),p=st.findIndex(q=>q[0]=='Você')+1,pr=Math.round([8000,5000,3500,2400,1600,1100,800,600,500,400,350,300,250,200,150][p-1]*[1,1.25,1.5][S.lvl]/10)*10;S.bal+=pr;$('endT').textContent=p==1?'Campeão!':p+'º no campeonato';$('prize').textContent='Prêmio do campeonato: '+nf(pr)+' moedas';$('fix').hidden=$('chs').hidden=$('cht').hidden=$('ctl').hidden=true;$('kit').textContent='';$('tab').replaceChildren(...st.map(([n,q],i)=>row([i+1+'º',DN(n),q+' pts'],n=='Você')));S.champ=null;S.fin=1;$('again').textContent='Novo campeonato';save();$('end').firstElementChild.scrollTop=0}
function nextRace(){audio();if(ON)return netSai(false,!(RD.grupo.c&&RD.grupo.cp));if(S.play!='champ'){rollWx();return race()}if(S.fin){S.fin=0;return garage()}if(S.champ&&S.champ.rd>=TRACKS.length)return champEnd();S.tab='inicio';garage()}
function step(dt){if(S.mode=='menu'){me.spin+=dt*3.2;const t=+$('wheel').value/100;me.steer=t;me.st=lerp(me.st,t*.42,1-Math.exp(-dt*12));return}
 if(S.mode=='pause')return;
 if(ON){ON.off+=clamp((ON.alvo??ON.off)-ON.off,-dt*.02,dt*.02);netManda()}if(S.mode=='count'){const c0=cd;cd=ON?max(-INTRO,6.5+netRt()):cd+dt;if(c0<0&&cd>=0){cd=0;$('intro').hidden=true;$('hud').classList.remove('off');camP=null;say(forecast(),2.6)}const n=floor(cd-.6);[...$('lights').children].forEach((e,i)=>e.className=n>i?'on':'');me.steer=lerp(me.steer,clamp(inp.pad+inp.r-inp.l,-1,1),min(1,dt*8));for(const c of cars)pose(c,dt,0,0,.4);if(cd>6.5){S.mode='race';$('lights').hidden=true;say('Valendo!',1.2)}return}
 S.t+=dt;if(ON){const ec=netRt()-(ON.cl??-9);ON.cl=ON.cl==null||abs(ec)>.6?netRt():ON.cl+dt+ec*min(1,dt*1.5);const e=netRt()-S.t;S.t=abs(e)>1?max(.01,S.t+e):S.t+clamp(e,-.004,.004);if(S.mode=='end'&&!ON.fim&&(ON.tb=(ON.tb||0)+dt)>.7){ON.tb=0;netTabela()}}if(me.hit>0)me.hit-=dt;wxStep(dt);draft(dt);for(const c of cars){if(c.cd>0)c.cd-=dt;cambio(c,dt);if(c.rg)continue;if(WX.w>.25&&c.v>25&&!c.gone&&(c==me||hypot(c.x-me.x,c.z-me.z)<130))spray(c,dt);if(ON&&c!=me){netCar(c,dt);if(WX.w>.25)continue;continue}if(c.im>0){c.im-=dt;if(c==me&&c.v>16)c.im=min(c.im,1)}if(c.tb){tombaStep(c,dt);continue}if(c.rd){rodaStep(c,dt);continue}pitCheck(c);if(c.pit)pitDrive(c,dt);else if(c==me)drive(c,dt,S.mode=='end'||S.auto);else ai(c,dt);if(c.flats&&c.v>9&&(c==me||hypot(c.x-me.x,c.z-me.z)<120))flatFx(c,dt);if(c==me||hypot(c.x-me.x,c.z-me.z)<160)dmgFx(c,dt)}
 fx(dt);if(S.mode=='race'&&warned<1&&!me.flats&&max(...me.tw)*.55>.8){warned=1;say(me.lap<S.laps?'Pneu no fim: chame o box':'Pneu no fim: cuidado',3)}scStep(dt);rgStep(dt);if(S.esp>=0)espiaStep();else{bump();bateGuincho()}for(const c of cars)setGround(c);setGround(SC);for(const c of cars){if(!ON||c==me){burn(c,dt);laps(c)}if(c.out&&c!=me&&!c.gone&&!c.rg&&c.v<1&&(c.outT+=dt)>(M.guincho?170:SC.on?12:25)&&hypot(c.x-me.x,c.z-me.z)>45)c.gone=1}if(sayT>0&&(sayT-=dt)<=0)say('')}

// ---------- câmera e desenho ----------
const pvC=k=>S.prev&&S.ask==S.prev[0]+S.prev[1]&&S.prev[0]==k?S.prev[1]:S[{c_eng:'engC',c_line:'lineC',c_crew:'crewC'}[k]];
const shopView=()=>S.mode=='menu'&&S.tab=='loja';
let RES=1,slow_=0,fast_=0;// baixa a resolução se o aparelho não acompanhar e sobe de novo se sobrar
function tune(ms){if(document.hidden||ms>250)return;slow_=ms>25?slow_+1:max(0,slow_-1.5);fast_=ms<17.6?fast_+1:0;if(slow_>40&&RES>.55){RES=max(.55,RES-.12);slow_=0;fast_=0}else if(fast_>1500&&RES<1){RES=min(1,RES+.08);fast_=0}}
let W=0,H=0;function size(){const d=min((devicePixelRatio||1)*APP.s,1.75)*RES;W=cv.clientWidth;H=cv.clientHeight;const w=max(1,floor(W*d)),h=max(1,floor(H*d));if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}}
let shift=0,kick=0;const INTRO=5;
// abertura: quatro planos que se alternam, com corte
function titleCam(){const T=performance.now()/1000-(S.t0||0),n=floor(T/6.5)%4,u=(T/6.5)%1,F=[cos(me.h),-sin(me.h)],R=[sin(me.h),cos(me.h)],P=(a,b,c)=>[me.x+F[0]*a+R[0]*c,b,me.z+F[1]*a+R[1]*c];
 if(n==0)return{e:P(6.4-u*1.4,.55+u*.25,3.4-u*1.6),l:P(.6,.62,-.5),fov:.7};
 if(n==1)return{e:P(-6.2,.75,-2.6+u*1.6),l:P(3,1.1,1.2),fov:.72};
 if(n==2){const q=LEN*.3+u*150,a=at(q,-3),b=at(q+42,2);return{e:[a[0],gy(q,0)+7.5,a[1]],l:[b[0],gy(q+42,0)+3,b[1]],fov:.85,w:1}}
 return{e:P(2.6+u*1.2,.95,2.9),l:P(1.2+u*.5,.42,.4),fov:.55}}
function camera(dt){const f=[cos(me.h),0,-sin(me.h)],r=[sin(me.h),0,cos(me.h)],Y=me.hy||0,G=me.sl||0,P=(a,b,c)=>[me.x+f[0]*a+r[0]*c,Y+b+a*G,me.z+f[2]*a+r[2]*c];const port=false;let e,l,fov;
 if(shopView()&&S.shop=='led'){S.wt=(S.wt||0)+dt;if(drag==null&&!S.hold)orb=sin(S.wt*.6)*.5;const d=3.5,a=atan2(-f[2],-f[0])+(orb);l=P(-1.9,.72,0);e=[l[0]+cos(a)*d,Y+1.35,l[2]+sin(a)*d];const s=norm(cross(sub(l,e),[0,1,0]));l=l.map((v,i)=>v+s[i]*d*.3);e=e.map((v,i)=>v+s[i]*d*.3);return{e,l,fov:.62}}
 if(shopView()){const cr=S.shop=='crew',ty=S.shop!='eng';S.wt=(S.wt||0)+dt;if(drag==null&&!S.hold)orb=ty?PI/2+sin(S.wt*.7)*.75:orb+dt*.45;const d=(cr?4.9:ty?2.5:3.1)*(port?1.15:1),y=cr?.95:ty?.5:.82;fov=port?.95:.72;e=[me.x+cos(orb)*d,y+(ty?.35:.7),me.z+sin(orb)*d];l=[me.x,y-(port?d*.2:0),me.z];if(port)e[1]-=d*.03;else{const s=norm(cross(sub(l,e),[0,1,0])),o=d*.28;l=l.map((v,i)=>v+s[i]*o);e=e.map((v,i)=>v+s[i]*o)}return{e,l,fov}}
 // desloca a cena para o carro ficar no meio do espaço que o painel deixa livre
 if(S.mode=='menu'){if(S.tab=='title'){const q=titleCam();if(!q.w){const sd=norm(cross(sub(q.l,q.e),[0,1,0]));for(let i=0;i<3;i++){q.e[i]-=sd[i]*1.25;q.l[i]-=sd[i]*1.25}q.l[1]-=.5}return q}if(drag==null&&!S.hold)orb+=dt*.10;fov=.62;const home=S.tab=='inicio',d=home?8.6:9.8;shift=lerp(shift,(home?270:372)/2,min(1,dt*6));e=[me.x+cos(orb)*d,home?1.75:2.2,me.z+sin(orb)*d];l=[me.x,home?.62:.42,me.z];const sd=norm(cross(sub(l,e),[0,1,0])),o=shift/max(W,1)*2*Math.tan(fov/2)*W/max(H,1)*d;l=l.map((v,i)=>v+sd[i]*o);e=e.map((v,i)=>v+sd[i]*o);return{e,l,fov}}
 if(S.mode=='count'&&cd<0){const u=1+cd/INTRO,k=u*u*(3-2*u),s0=lerp(START+3,me.s+7.5,k),a=at(s0,lerp(0,me.n*.55,k)),b=at(s0-9,lerp(-.4,me.n,k));return{e:[a[0],gy(s0,0)+lerp(3.1,1.15,k),a[1]],l:[b[0],gy(s0-9,0)+.7,b[1]],fov:.8}}
 if(me.tb){camP=null;const i=me.i??ix(floor(me.s/STEP)),s=Math.sign(me.n)||1,a=min(1,(me.tb.t||0)*.5);return{e:[me.x+TZ[i]*s*8.5-TX[i]*(5-a*3),Y+2.9,me.z-TX[i]*s*8.5-TZ[i]*(5-a*3)],l:[me.x,Y+min(2,me.tb.y)*.7,me.z],fov:.86}}
 if(me.pit&&me.pit.ph==1){camP=null;return port?{e:P(5.2,4.6,-8.6),l:P(-.1,-.7,.2),fov:1.06}:{e:P(4.6,2.6,-5.6),l:P(0,.5,.4),fov:.82}}
 const q=me.v/90;if(S.cam==1){e=apply(mul(base(me),mul(RZ(me.pitch),RX(me.roll))),CAMX[me.kind]);l=P(9,port?-1.6:-.6,me.steer*.7);fov=port?1.62:1.12}
 else if(S.cam==2){e=P(-1.15,.95,2.15);l=P(3.4,.28,.35);fov=port?1.1:.9}
 else{const k=1-Math.exp(-dt*11);if(!camP){camP=[me.h];}camP[0]+=wrap(me.h-camP[0])*k;const cf=[cos(camP[0]),-sin(camP[0])],D=(port?7:6.2)+q*1.1;camP[1]=lerp(camP[1]??G,G,k*.5);e=[me.x-cf[0]*D,Y+(port?2.5:2.1)-D*camP[1],me.z-cf[1]*D];l=[me.x+cf[0]*5,Y+(port?.2:.7)+5*camP[1],me.z+cf[1]*5];fov=(port?1.08:.88)+q*.16}
 if(me.hit>0){e=[...e];e[1]+=sin(S.t*70)*.03}kick=lerp(kick,me.boost?.15:0,min(1,dt*5));return{e,l,fov:fov+kick}}
// ---------- reflexo dos carros no molhado: espelha cada carro no plano do chão embaixo dele ----------
let RF=null;const LUZ=new Float32Array(24);
const plano=q=>{const k=1/hypot(q[0],1,q[1]),n=[-q[0]*k,k,-q[1]*k],D=q[2]*k,m=new Float32Array(16);for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[c*4+r]=(c==r?1:0)-2*n[r]*n[c];for(let r=0;r<3;r++)m[12+r]=2*D*n[r];m[15]=1;return m};
function pinta(L,X){for(const[c,p,d]of L){if(X&&!X.has(c))continue;const R=X&&X.get(c);gl.uniform3fv(pCar.u.tint,c.tint);for(const o of p){if(o.pilot&&(d>220||(c==me&&S.cam==1&&S.mode!='menu')))continue;if(o.tube&&!o.glow&&d>90)continue;gl.uniformMatrix4fv(pCar.u.M,false,R?mul(R,o.M):o.M);gl.uniform1f(pCar.u.q,o.m.q);gl.uniform1f(pCar.u.tintOn,o.tint?c.tintOn:0);gl.uniform1f(pCar.u.gloss,o.gl);gl.uniform1f(pCar.u.lineOn,o.line?1:0);gl.uniform1f(pCar.u.lo_,o.lo||0);gl.uniform1f(pCar.u.glow_,o.glow||0);gl.uniform1f(pCar.u.wet_,o.chu&&d<45&&!leve()?1:0);if(o.chu)gl.uniform1f(pCar.u.gir_,o.gir);if(o.line)gl.uniform3fv(pCar.u.line,o.line);if(o.col)gl.uniform3fv(pCar.u.tint,o.col);if(o.t){gl.uniform1f(pCar.u.useTex,1);gl.bindTexture(gl.TEXTURE_2D,o.t)}else{gl.uniform1f(pCar.u.useTex,0);gl.uniform3fv(pCar.u.flat_,o.flat)}draw(o.m)}}}
function espelho(L,VP,e,f){LUZ.fill(0);const on=WX.w>.3&&S.mode!='menu';let k=0;if(spN){gl.bindBuffer(gl.ARRAY_BUFFER,spB);gl.bufferSubData(gl.ARRAY_BUFFER,0,spA.subarray(0,spN*6))}for(const q of FG)if(k<4&&hypot(q.p[0]-e[0],q.p[2]-e[2])<90)LUZ.set([q.p[0],q.p[1]+.22,q.p[2],3+min(.9,Math.random()*.35+.45)],4*k++);
 if(on){const Z=cars.filter(c=>!c.gone&&!c.out&&(lampOn(c)||c.nov&&!pisca(c))).map(c=>[c,hypot(c.x-e[0],c.z-e[2])]).filter(([c,d])=>d<70&&(c.x-e[0])*f[0]+(c.z-e[2])*f[2]>0).sort((a,b)=>a[1]-b[1]).slice(0,6-k);for(const[c]of Z)LUZ.set([...wpos(c,TAIL[c.kind].c[0]-.1,TAIL[c.kind].c[1],0),c.nov?2:1],4*k++)}
 const P=on?L.filter(([c,p,d])=>c.kind&&c.pl&&d<65&&!(c==me&&S.cam==1)).sort((a,b)=>a[2]-b[2]).slice(0,leve()?2:RES<.75?3:6):[],q=P.length>0;
 if(q){const w=max(1,cv.width>>1),h=max(1,cv.height>>1);if(!RF){RF={t:gl.createTexture(),d:gl.createRenderbuffer(),f:gl.createFramebuffer(),w:0,h:0}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,RF.f);if(RF.w!=w||RF.h!=h){RF.w=w;RF.h=h;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,RF.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,RF.t,0);gl.bindRenderbuffer(gl.RENDERBUFFER,RF.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,RF.d);gl.activeTexture(gl.TEXTURE0)}
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);env(pCar,VP,e);gl.uniform1i(pCar.u.tx,0);fgLuz();pinta(P,new Map(P.map(([c])=>[c,plano(c.pl)])));if(spN&&FG.length&&FG[0].c.pl)drawSp(mul(VP,plano(FG[0].c.pl)),spN,.8);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height)}
 gl.useProgram(pG.p);gl.uniform1i(pG.u.RF,3);gl.uniform1f(pG.u.uRF,q?1:0);gl.uniform2f(pG.u.uRs,cv.width,cv.height);gl.uniform4fv(pG.u['uLp[0]']||pG.u.uLp,LUZ);if(q){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,RF.t);gl.activeTexture(gl.TEXTURE0)}}
function render(dt){const a=S.esp>=0&&(S.mode=='race'||S.mode=='count'&&cd>=0)&&alvo();if(!a)return desenha(dt);const eu=me;me=a;try{desenha(dt)}finally{me=eu}}
function desenha(dt){size();sceneLight();const{e,l,fov}=window.__cam||jzCam(dt)||camera(dt);ult.e=e;ult.l=l;const f=norm(sub(l,e)),r=norm(cross(f,[0,1,0])),u=cross(r,f),a=W/max(H,1);
 const V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1]),VP=mul(persp(fov,a,S.cam==1&&S.mode!='menu'?.12:.35,4200),V),th=Math.tan(fov/2);
 gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.useProgram(pSky.p);lit(pSky);gl.uniform3fv(pSky.u.fx,f);gl.uniform3fv(pSky.u.rx,r.map(v=>v*th*a));gl.uniform3fv(pSky.u.ux,u.map(v=>v*th));gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
 GLOW=[];const L=[];if(TK.night)for(const q of LAMPS){const d=hypot(q[0]-e[0],q[2]-e[2]);if(d<230&&GLOW.length<34&&(q[0]-e[0])*f[0]+(q[2]-e[2])*f[2]>0)GLOW.push([q,3.4+3.4*WX.r,.34,2])}if(S.mode!='menu'){const d=hypot(SC.x-e[0],SC.z-e[2]);if(d<450&&(SC.x-e[0])*f[0]+(SC.z-e[2])*f[2]>-7)L.push([{tint:[1,1,1],tintOn:0,pl:SC.pl},scParts(e),d]);bandeiras(L,e,f)}
 for(const c of cars){if(c.gone)continue;const d=hypot(c.x-e[0],c.z-e[2]),front=(c.x-e[0])*f[0]+(c.z-e[2])*f[2];if(d>500||front<-7)continue;if(c==me&&shopView()&&S.shop!='led')continue;c.far=d>22;c.vfar=d>48;const p=parts(c);L.push([c,p,d])}
 for(const q of RO){const d=hypot(q.x-e[0],q.z-e[2]);if(d<260&&(q.x-e[0])*f[0]+(q.z-e[2])*f[2]>-3)L.push([{tint:[1,1,1],tintOn:0,pl:q.pl||[0,0,0]},roParts(q,d),d])}
 for(const q of DB){const m=M[q.k];L.push([q,[{m:m.g[q.m],M:mul(mul(T(...q.p),mul(mul(RY(q.h+q.r[1]),RZ(q.r[2])),RX(q.r[0]))),T(...q.o)),t:m.tex,tint:1,gl:1}],hypot(q.p[0]-e[0],q.p[2]-e[2])])}
 if(S.mode!='menu')for(const c of cars)if((c.pit&&c.pit.ph<3)||(c==me&&c.want)){if(c.gone)continue;const p=at(boxS(c.id),PIT.box),d=hypot(p[0]-e[0],p[1]-e[2]);if(d<150)L.push([c.crew||c,crewParts(c,S.t),d])}
 if(shopView()&&S.shop!='led'){const T0=T(me.x,0,me.z);
  if(S.shop=='eng')L.push([{tint:rgb(COL[pvC('c_eng')]),tintOn:pvC('c_eng')?1:0},[{m:M.engine.g.m,M:mul(mul(T0,T(0,.42,0)),SCL(.62)),t:M.engine.tex,tint:1,lo:.3,gl:.9},{m:gBase,M:T0,flat:[.17,.19,.21],gl:.3}],0]);
  else if(S.shop=='crew'){const o=[],P=[[0,1.05,0],[1.05,.2,PI/2],[-1.05,.2,-PI/2]];man(o,T0,'work',-.95,-.06,.55,.55);flatBox(o,T0,-1.1,0,.62,.42,.36,.42,[.75,.1,.08]);for(let i=0;i<4;i++)man(o,T0,'stand',[1,.35,-.35,-1.1][i],0,[.5,-.75,-.8,-.55][i],-PI/2+[.35,.1,-.1,-.3][i]);
   const q=mul(T0,mul(T(0,.39,.75),RY(.25)));L.push([myCrew(),o,0],[me,[{m:M.tyre.g.hi,M:mul(q,new Float32Array([.39,0,0,0,0,.39,0,0,0,0,.19,0,0,0,0,1])),t:M.tyre.tex,line:me.line||rgb(TYRE[S.ty].c),gl:.35}],0])}
  else{const q=mul(T0,T(0,.5,0));L.push([me,[{m:M.tyre.g.hi,M:mul(q,new Float32Array([.5,0,0,0,0,.5,0,0,0,0,.2,0,0,0,0,1])),t:M.tyre.tex,line:me.line||rgb(TYRE[S.ty].c),gl:.35,chu:S.ty=='R',gir:0}],0])}}
 else if(S.mode=='menu'){const c=me,p=at(START-30-.4,2.35);L.push([{tint:me.tint,tintOn:me.tintOn},[{m:M.pilot.g.stand,M:mul(T(p[0],0,p[1]),RY(-orb*0-.55)),t:M.pilot.tex,tint:1,gl:.5},{m:gStand,M:mul(T(c.x,0,c.z),RY(c.h)),flat:[.25,.27,.29],gl:0}],0])}
 spN=SP.length||FG.length?spMonta(e,dt):(camAnt=null,0);espelho(L,VP,e,f);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);drawWorld(VP,e,S.help&&S.mode!='menu'?1:0);
 // sombras projetadas no chão
 gl.useProgram(pSh.p);gl.uniformMatrix4fv(pSh.u.VP,false,VP);gl.uniform1f(pSh.u.al,.52*LIT.sh);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-8);
 for(const[c,p,d]of L)if(d<160){gl.uniform3fv(pSh.u.pl,c.pl||[0,0,0]);for(const o of p){if(o.tube||(o.pilot&&d>22))continue;gl.uniformMatrix4fv(pSh.u.M,false,o.M);gl.uniform1f(pSh.u.q,o.m.q);draw(o.m)}}
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 env(pCar,VP,e);gl.uniform1i(pCar.u.tx,0);fgLuz();
 pinta(L);drawTuf(VP,e,cv.height/th*.5);
 drawFence(VP,e);drawFu(VP,e,r,u);drawRain(VP,e);drawFx(VP,cv.height/th*.5);drawSp(VP,spN,1);drawLente(dt||0)}

// ---------- painel ----------
const mp=$('map').getContext('2d');let mb;function mkMap(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<N;i++){a=min(a,PX[i]);c=max(c,PX[i]);b=min(b,PZ[i]);d=max(d,PZ[i])}const s=min(212/(c-a),164/(d-b));mb=(x,z)=>[10+(x-a)*s,10+(z-b)*s]}
let hudT=0;
function hud(){if(S.mode=='menu')return;if(S.esp>=0&&alvo())$('espN').textContent=order().indexOf(alvo())+1+'º '+DN(alvo().name)+' · volta '+clamp(alvo().lap,1,S.laps)+'/'+S.laps;$('gear').textContent=me.v<-.3?'R':me.v<.3?'N':me.gr||1;$('kmh').textContent=Math.round(abs(me.v)*3.6);
 $('pos').textContent=order().indexOf(me)+1+'º';$('lap').textContent='Volta '+clamp(me.lap,1,S.laps)+'/'+S.laps;$('tm').textContent=fmt(max(.001,S.t-me.t0));
$('ty').textContent=me.ty=='R'?'Pneu de chuva':'Pneu '+TYRE[me.ty].name.toLowerCase();$('ty').style.color=TYRE[me.ty].c;[1,0,3,2].forEach((i,k)=>{const e=$('tw').children[k],l=clamp(1-me.tw[i]*.55,0,1);e.textContent=me.flat[i]?'furo':Math.round(l*100)+'%';e.className=me.flat[i]?'x':l<.2?'r':l<.5?'y':''});{const f=fuelLaps(me),k=f<lapsLeft(me)&&f<1.3;$('fu').firstElementChild.style.width=me.fuel*100+'%';$('fu').className=k?'r':'';$('fut').textContent='Tanque '+f.toFixed(1).replace('.',',')+' v'}
 {const D=me.dm,a=[];const w=max(...D.wing),b=D.off[0]+D.off[1];if(b||w>.25)a.push([b?'Asa quebrada':'Asa solta',b]);if(abs(D.susp)>.05)a.push(['Suspensão',abs(D.susp)>.5]);if(D.eng>.12)a.push(['Motor '+Math.round((1-D.eng)*100)+'%',D.eng>.5]);const t=a.map(x=>x[0]+(x[1]?'!':'')).join();if($('dm').dataset.t!=t){$('dm').dataset.t=t;$('dm').replaceChildren(...a.map(([x,y])=>{const e=document.createElement('div');e.className='chip'+(y?' bad':'');e.textContent=x;return e}))}}
 const zp=S.mode=='race'&&!me.out&&!me.tb&&zonas().some(z=>{const d=perto(z,me.s);return d>-25&&d<380});if(zp&&!zAv&&!SC.on&&!(ON&&ON.b)){say('Bandeira amarela: acidente à frente',2.6);noise(.18,.2,1500)}zAv=zp;$('scb').hidden=!SC.on&&!(ON&&ON.b)&&!zp;$('scb').textContent=ON&&ON.b==1||zp&&!SC.on&&!(ON&&ON.b)?'Bandeira amarela':ON&&ON.b==2?'Bandeira vermelha':'Safety car';$('scb').classList.toggle('verm',!!ON&&ON.b==2);{const w=Math.round(WX.w*100);$('wx').hidden=w<4&&WX.r<.04;$('wx').textContent=WX.r>.05?'Chuva · pista '+w+'%':'Pista molhada '+w+'%';$('wx').classList.toggle('pd',(me.pw||0)*WX.w>.2)}
 $('dr').hidden=SC.on||me.dr<.25||S.mode!='race'||!!me.pit;const pz=me.pit&&me.pit.ph==1;$('pitT').hidden=!pz;if(pz)$('pitT').textContent=max(0,me.pit.T-me.pit.t).toFixed(1).replace('.',',');$('bst').style.setProperty('--b',Math.round(me.bat*100)+'%');$('bst').classList.toggle('low',me.bat<.22);$('bst').classList.toggle('fire',me.boost);$('spd').classList.toggle('fire',me.boost);$('bst').disabled=SC.on;$('box').hidden=S.mode!='race'||me.lap>=S.laps||!!me.pit||!!me.out;$('pc').hidden=!me.want||$('box').hidden;
 mp.clearRect(0,0,232,184);mp.lineJoin='round';for(const[w,c]of[[11,'#14171a'],[5,'#fff']]){mp.lineWidth=w;mp.strokeStyle=c;mp.beginPath();for(let i=0;i<N;i+=5)mp.lineTo(...mb(PX[i],PZ[i]));mp.closePath();mp.stroke()}
 for(const z of zonas()){mp.lineWidth=6;mp.strokeStyle=S.t*2%1<.6?'#ffc400':'#fff';mp.beginPath();for(let d=-210;d<=40;d+=15)mp.lineTo(...mb(...at(z+d,0)));mp.stroke()}for(const g of RG){const[a,b]=mb(g.x,g.z);mp.fillStyle='#ffc400';mp.fillRect(a-6,b-6,12,12);mp.lineWidth=2.5;mp.strokeStyle='#14171a';mp.strokeRect(a-6,b-6,12,12)}
 if(SC.ph!='park'){const[a,b]=mb(SC.x,SC.z);mp.fillStyle=S.t*2%1<.5?'#f7b718':'#0b5c4a';mp.fillRect(a-8,b-8,16,16);mp.lineWidth=2.5;mp.strokeStyle='#14171a';mp.strokeRect(a-8,b-8,16,16)}
 for(const c of cars){if(c.gone)continue;mp.beginPath();mp.arc(...mb(c.x,c.z),c==me?9:6,0,7);mp.fillStyle=c==me?'#f7b718':`rgb(${c.tint.map(v=>v*255|0)})`;mp.fill();mp.lineWidth=2.5;mp.strokeStyle='#14171a';mp.stroke()}
 $('knob').style.transform=`translateX(${inp.pad*(($('pad').clientWidth-80)/2)}px)`;$('vol').style.transform=`rotate(${(va+=((held?wa:me.steer*LOCK)-va)*.45)*86}deg)`;
 $('rev').hidden=!(S.mode=='race'&&!me.pit&&!me.out&&!S.auto&&me.v<.25&&(me.v<-.01||S.t>3&&(me.st0=(me.st0||0)+1)>6));if(me.v>=.25)me.st0=0}

function boxUI(){$('box').setAttribute('aria-pressed',!!me.want);document.querySelectorAll('[data-pc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pc==me.want))}
const askBox=t=>{if(S.mode!='race'||me.pit||me.lap>=S.laps)return;me.want=t||(me.want?null:best4(S.laps-max(1,me.lap)));say(me.want?'Box chamado: pneu '+(me.want=='R'?'de chuva':TYRE[me.want].name.toLowerCase()):'Box cancelado',1.6);boxUI()};

// ---------- som do motor ----------
function noise(d,v,f){if(!ac||!S.sound)return;const n=floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=.6;g.gain.value=v;s.connect(q).connect(g).connect(out);s.start()}
// O motor tem três camadas tiradas do mesmo áudio, com o mesmo tom e a mesma fase: grave, agudo e pedal solto.
// Como andam sempre na mesma velocidade de leitura, a mistura muda sem emenda e sem batimento.
let ac=null,out,master,bufs=null,vox=[],wind=null,rainG=null;const VOICES=5,LAY=['low','high','off']; // a sua e as dos 4 rivais mais próximos
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext);out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=7;out.knee.value=14;out.attack.value=.003;out.release.value=.14;master=ac.createGain();master.gain.value=.6;out.connect(master).connect(ac.destination);
 const dec=t=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return ac.decodeAudioData(a.buffer)},ks=Object.keys(SOUND);
 Promise.all(ks.map(k=>dec(SOUND[k]))).then(b=>{bufs={};ks.forEach((k,i)=>bufs[k]=b[i]);const t0=ac.currentTime+.05,G=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g};
  for(let i=0;i<VOICES;i++){const v={me:!i,c:null,out:G(),cut:G(1),f:ac.createBiquadFilter(),p:ac.createStereoPanner?ac.createStereoPanner():null,g:[],s:[]},ph=i*.53;v.f.type='lowpass';v.f.Q.value=.4;v.f.frequency.value=5000;
   for(const k of LAY){const q=ac.createBufferSource(),g=G();q.buffer=bufs[k];q.loop=true;q.playbackRate.value=.6;q.connect(g).connect(v.f);q.start(t0,ph);v.s.push(q);v.g.push(g)}
   const bs=ac.createBiquadFilter();bs.type='lowshelf';bs.frequency.value=300;bs.gain.value=TIM.k[4];v.bs=bs;v.tm=TIM.k;v.mu=0;v.ph=ph;v.f.connect(bs).connect(v.cut).connect(v.out);if(v.p)v.out.connect(v.p).connect(out);else v.out.connect(out);vox.push(v)}
  const q=ac.createBufferSource();wind={s:q,g:G(),f:ac.createBiquadFilter()};wind.f.type='lowpass';wind.f.Q.value=.3;wind.f.frequency.value=900;{const n=ac.sampleRate*2|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<n;i++){const x=Math.random()*2-1;y+=.35*(x-y);d[i]=(x-y)*.5+(Math.random()<.0012?(Math.random()-.5)*1.6:0)}const z=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=5200;z.buffer=b;z.loop=true;rainG=G();z.connect(f).connect(rainG).connect(out);z.start()}q.buffer=bufs.wind;q.loop=true;q.connect(wind.f).connect(wind.g).connect(out);q.start()}).catch(()=>{})}catch{ac=null}}
function shot(k,g,rate=1,pan=0){if(!bufs||!bufs[k]||g<.02)return;const q=ac.createBufferSource(),v=ac.createGain();q.buffer=bufs[k];q.playbackRate.value=rate;v.gain.value=g;q.connect(v);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;v.connect(p).connect(out)}else v.connect(out);q.start()}
const any3=()=>1+floor(Math.random()*3);
// cada motor da loja tem o seu som; o arquivo só é baixado quando o motor está no carro
const MOTS=['','k2','k3','k4'],MVOL=[1,1.08,1.2,1.24],TIM={k:[755,750,.55,.86,1.5,2000],m:[490,500,.6,1.12,4.5,1300],f:[755,750,.55,.86,3.5,2200]},motB={};const motP={};
// cada carro toca o som do motor dele; enquanto o arquivo não chega, toca o V10
function motor(v,i){if(v.mu==i)return;const k=MOTS[i],b=k?motB[k]:bufs;if(!b)return baixaMot(k);const t=ac.currentTime+.03;v.mu=i;v.tm=TIM['kmfm'[i]];v.bs.gain.value=v.tm[4];
 v.s.forEach((q,n)=>{try{q.stop(t)}catch{}const s=ac.createBufferSource();s.buffer=b[LAY[n]];s.loop=true;s.playbackRate.value=q.playbackRate.value;s.connect(v.g[n]);s.start(t,v.ph);v.s[n]=s})}
function baixaMot(k){if(motP[k])return;motP[k]=1;const falhou=()=>setTimeout(()=>motP[k]=0,8000),e=document.createElement('script');e.src=HOST?HOST.arquivo('som-'+k):'som-'+k+'.js';e.onload=()=>Promise.all(LAY.map(n=>dec64(MOTOR[k][n]))).then(b=>{const o={};LAY.forEach((n,j)=>o[n]=b[j]);motB[k]=o;delete MOTOR[k]},falhou);e.onerror=falhou;document.head.append(e)}
const dec64=t=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return ac.decodeAudioData(a.buffer)};
// giro de 0 a 1 pela velocidade e marcha, com histerese para a marcha não ficar pulando
function revs(c,dt,push){if(c.rv==null)c.rv=.36;if(S.mode=='count'){const g=c==me?push*.52:.3*max(0,sin(cd*2.6+c.id*2.1))**3,to=.36+g;c.rv+=(to-c.rv)*min(1,dt*(to>c.rv?7:3.6));return c.rv+(c.rv<.4?.007*sin(cd*23+c.id)+.005*sin(cd*37):0)}const q=S.t-(c.tg??-9);return c.rv*(c.evd>0&&q>=0&&q<.12?1+.022*sin(q*195)*Math.exp(-q*22):1)}
// troca de marcha: o som cede um pouco e volta macio
function cutGain(v,up){const g=v.cut.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(1,t);if(up){g.linearRampToValueAtTime(.72,t+.012);g.linearRampToValueAtTime(.78,t+.055);g.linearRampToValueAtTime(1,t+.10)}else{g.linearRampToValueAtTime(.8,t+.03);g.linearRampToValueAtTime(1,t+.12)}}
function sound(dt=.05){if(!ac||!bufs)return;if(S.eng&&(!ON||me.eng)&&!motB[MOTS[S.eng]])baixaMot(MOTS[S.eng]);const t=ac.currentTime,on=S.sound&&['race','count','end'].includes(S.mode)&&!document.hidden;
 const L=on?cars.map(c=>({c,d:c==me?0:hypot(c.x-me.x,c.z-me.z)})).filter(q=>q.d<190&&!(q.c.out&&q.c.v<3)).sort((a,b)=>a.d-b.d).slice(0,VOICES):[];
 for(const v of vox)if(v.c&&!L.some(q=>q.c==v.c)){v.c=null;v.out.gain.setTargetAtTime(0,t,.05)}
 if(rainG)rainG.gain.setTargetAtTime(on||S.mode=='menu'&&S.sound&&!document.hidden?WX.r*.17+WX.w*.10*min(1,me.v/60)*(S.mode=='menu'?0:1):0,t,.3);
 // vento: quase nada até 100 km/h, cheio a partir de 300, e some devagar quando o carro perde velocidade. Carro passando perto também mexe o ar
 if(wind){const q=clamp(abs(me.v)/90,0,1.1),k=clamp((abs(me.v)-25)/58,0,1);let near=0;for(const{c,d}of L)if(c!=me)near+=clamp(1-(d-3)/15,0,1)*min(1,c.v/70);near=min(1.2,near)*min(1,q*1.6);
  wind.g.gain.setTargetAtTime(on?.575*(.55*k*k*(3-2*k)+.45*k)**1.25+.34*near:0,t,on?.2:.08);wind.s.playbackRate.setTargetAtTime(.72+.42*q,t,.15);wind.f.frequency.setTargetAtTime(900+6000*min(1,q)**2+2500*near,t,.15)}
 for(const{c,d}of L){let v=vox.find(q=>q.c==c);const nw=!v,mine=c==me;if(!v){v=vox.find(q=>!q.c&&q.me==mine);if(!v)continue;v.c=c}motor(v,mine&&!ON?S.eng||0:c.eng||0);
  const stop=c.pit&&c.pit.ph==1,push=S.mode=='count'?(mine?inp.g:.4):stop?0:(c.a||0)>.5||(c.boost?1:0),k=nw?.004:.012,dead=c.out?.15:1;c.ev=c.evn!=c.evs&&c.evs!=null?c.evd:0;c.evs=c.evn||0;let r=revs(c,dt,push);if(stop){r=c.rv=lerp(c.rv,.38,min(1,dt*8))}
  // carga do motor: sobe rápido ao pisar, cai macio ao soltar
  const ld=c.blip>0?1:push;c.tp=c.tp??0;if(ld)c.held=(c.held||0)+dt;else{if(c.held>1.6&&r>.8&&S.mode=='race'&&d<30&&Math.random()<.3)shot('pop'+any3(),(mine?.2:.14/(1+d/12))*dead,.9+Math.random()*.25);c.held=0}c.tp+=(ld-c.tp)*min(1,dt*(ld>c.tp?20:7.5));
  if(c.ev&&d<60)cutGain(v,c.ev>0);if(c.ev&&d<45)shot('tr'+any3(),(c.ev>0?1:.42)*(mine?.36:.3/(1+d/12))*dead,.94+Math.random()*.12);if(c.ev<0&&c.v>9&&d<45&&Math.random()<.3)shot('pop'+any3(),(mine?.2:.14/(1+d/12))*dead,.85+Math.random()*.3);
  let dop=1,pan=0,g=1;if(!mine){const dx=c.x-me.x,dz=c.z-me.z,q=max(d,1),vr=((c.v*cos(c.h)-me.v*cos(me.h))*dx+(-c.v*sin(c.h)+me.v*sin(me.h))*dz)/q;dop=clamp(343/(343+vr),.75,1.35);pan=clamp((dx*sin(me.h)+dz*cos(me.h))/max(d,6),-1,1)*.85;g=1.75/(1+(d/15)**1.8)}
  const F=v.tm[0]*r*dop*(c.boost?1.035:1)*(mine?1:(1-.012*(CARS.findIndex(q=>q.k==c.kind)%4))*(1+(c.id%8-3.5)*.007)),hi=sm(v.tm[2],v.tm[3],r),tp=c.tp,lim=c.gr==8&&c.v>c.sp.lim+2.4&&push?.86+.14*Math.sign(sin(t*95)):1,bad=c.dm.eng>.5?.78+.22*sin(t*31):1;
  for(const q of v.s)q.playbackRate.setTargetAtTime(F/v.tm[1],t,k);
  [tp*sqrt(1-hi),tp*sqrt(hi)*.95,(1-tp)*(.75+.35*(1-r))].forEach((x,i)=>v.g[i].gain.setTargetAtTime(x,t,k));
  v.f.frequency.setTargetAtTime(mine?v.tm[5]+tp*(2600+6500*r*r):(1000+tp*6000*r)/(1+d/80),t,.03);
  v.out.gain.setTargetAtTime((mine?1.15:.95*g)*MVOL[v.mu]*(.5+.2*r+.3*tp)*lim*bad*dead,t,nw?.05:.02);if(v.p)v.p.pan.setTargetAtTime(pan,t,.05)}}

// ---------- controles ----------
const press=(b,k)=>{const e=$(b),on=v=>ev=>{ev.preventDefault();inp[k]=v;e.classList.toggle('on',!!v);if(v)try{e.setPointerCapture(ev.pointerId)}catch{}};e.addEventListener('pointerdown',on(1));for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,on(0))};press('gas','g');press('brk','b');press('bst','e');press('rev','v');{const g=$('gas'),inB=e=>{const r=$('bst').getBoundingClientRect(),m=6;return e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m};let sl=0;g.addEventListener('pointermove',e=>{if(!g.classList.contains('on'))return;const v=inB(e)?1:0;if(v!=sl){sl=v;inp.e=v;$('bst').classList.toggle('on',!!v)}});for(const n of['pointerup','pointercancel'])g.addEventListener(n,()=>{if(sl){sl=0;inp.e=0;$('bst').classList.remove('on')}})}
// direção: volante que gira com o dedo, setas ou barra
const LOCK=1.15;let wa=0,va=0,held=false,SOLTA=()=>{};const solta=()=>{SOLTA();for(const k of Object.keys(inp))inp[k]=0;for(const k of['gas','brk','bst','rev'])$(k).classList.remove('on')}; // 66 graus de giro do dedo já são a curva toda
{let id=null,la=0,lx=0;const p=$('pad'),mv=(e,first)=>{if(!p.clientWidth)return;const k=S.dir;
  if(k=='volante'){const r=p.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,a=atan2(dy,dx),x=along(e);const R=$('vol').clientWidth*APP.s*ctl('pad').k,z=clamp((hypot(dx,dy)/R-.16)/.14,0,1);if(first)wa=0;else wa=clamp(wa+lerp((x-lx)/(R*.42),wrap(a-la),z),-LOCK,LOCK);la=a;lx=x;const v=clamp(wa/LOCK*S.sens,-1,1);inp.pad=Math.sign(v)*abs(v)**1.35}
  else{const[a,b]=span(p),v=clamp((along(e)-a-b/2)/(b*.36)*S.sens,-1,1);if(k=='setas'){const d=along(e)<a+b/2?-1:1;inp.pad=d*min(1,.72+.28*S.sens);$('al').classList.toggle('on',d<0);$('ar').classList.toggle('on',d>0)}else inp.pad=Math.sign(v)*abs(v)**1.3}},
 up=SOLTA=()=>{id=null;held=false;inp.pad=0;wa=0;if(!Number.isFinite(va))va=0;$('al').classList.remove('on');$('ar').classList.remove('on')};
 p.onpointerdown=e=>{if(id!=null&&id!==e.pointerId&&held)up();id=e.pointerId;held=true;try{p.setPointerCapture(id)}catch{}mv(e,true)};p.onpointermove=e=>{if(e.pointerId===id)mv(e)};p.onpointerup=p.onpointercancel=p.onlostpointercapture=e=>{if(e.pointerId===id)up()}}
// cada pessoa escolhe o tamanho e o lugar de cada botão
const aplica=()=>{for(const k of CTL){const v=ctl(k);$(k).style.transform=v.k==1&&!v.x&&!v.y?'':`translate(${v.x}px,${v.y}px) scale(${v.k})`}$('hud').style.setProperty('--op',S.op/100)};
let edK='pad',edDe=null;const edPinta=()=>{for(const k of CTL)$(k).classList.toggle('sel',k==edK);$('edN').textContent=CTN[edK];$('edP').textContent=Math.round(ctl(edK).k*100)+'%'},
 edMuda=(d,x,y)=>{const v=ctl(edK),e=$(edK),n={k:clamp(Math.round((v.k+d)*100)/100,.6,1.8),x:v.x+(x||0),y:v.y+(y||0)};S.ui[edK]=n;aplica();
  // não deixa o botão sair da tela
  const a=$('app').getBoundingClientRect(),b=e.getBoundingClientRect(),[l,t,rr,bb]=APP.rot?[b.top-a.top,a.right-b.right,a.bottom-b.bottom,b.left-a.left]:[b.left-a.left,b.top-a.top,a.right-b.right,a.bottom-b.bottom],s=APP.s,f=edK=='pad'?-22:0;if(l/s<f)n.x+=f-l/s;if(rr/s<0)n.x+=rr/s;if(t/s<f)n.y+=f-t/s;if(bb/s<f)n.y+=bb/s-f;aplica();edPinta()};
function editar(on){const m=S.mode=='menu';document.body.classList.toggle('edita',on);$('cfg').hidden=true;$('edit').hidden=!on;if(m){$('hud').hidden=!on;$('menu').hidden=on}else $('pz').hidden=on;if(on){document.body.classList.remove('keys');$('hud').classList.remove('off');edPinta()}else save()}
$('edA').onclick=()=>edMuda(.1);$('edB').onclick=()=>edMuda(-.1);$('edZ').onclick=()=>{S.ui={};aplica();edPinta()};$('edX').onclick=()=>editar(false);$('cfgt').onclick=()=>editar(true);$('op').oninput=e=>{S.op=+e.target.value;aplica();save()};
for(const t of['pointerdown','pointermove','pointerup','pointercancel','click'])$('hud').addEventListener(t,e=>{if($('edit').hidden)return;e.stopPropagation();e.preventDefault();const q=APP.rot?[e.clientY,-e.clientX]:[e.clientX,e.clientY];if(t=='pointerdown'){const k=CTL.find(k=>$(k).contains(e.target));if(!k)return;edK=k;edDe=q;edPinta();try{$('hud').setPointerCapture(e.pointerId)}catch{}}else if(t=='pointermove'&&edDe){edMuda(0,(q[0]-edDe[0])/APP.s,(q[1]-edDe[1])/APP.s);edDe=q}else if(t!='pointermove')edDe=null},true);
const setDir=()=>{$('pad').dataset.dir=S.dir;document.querySelectorAll('[data-dir-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dirK==S.dir));$('sens').value=S.sens;$('op').value=S.op;aplica();document.querySelectorAll('[data-hnd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hnd==S.hnd));$('hndt').textContent=['O carro não escorrega e perde menos na grama','A frente escorrega se você exagerar na curva','Escorrega fácil: freie antes de virar'][S.hnd]};document.querySelectorAll('[data-hnd]').forEach(b=>b.onclick=()=>{S.hnd=+b.dataset.hnd;save();setDir()});
document.querySelectorAll('[data-dir-k]').forEach(b=>b.onclick=()=>{S.dir=b.dataset.dirK;inp.pad=0;save();setDir()});$('sens').oninput=e=>{S.sens=+e.target.value;save()};
const cfg=()=>{setDir();$('cfg').hidden=false};$('cfgb').onclick=$('cfgp').onclick=cfg;$('cfgx').onclick=()=>$('cfg').hidden=true;
const KEY={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'g',w:'g',ArrowDown:'b',s:'b',' ':'b',Shift:'e',e:'e',r:'v'};
const kf=v=>e=>{const n=e.key.length==1?e.key.toLowerCase():e.key,k=KEY[n];if(S.mode=='menu'||!$('edit').hidden||!$('cfg').hidden||!$('pz').hidden||!$('end').hidden)return;if(k){inp[k]=v;e.preventDefault();document.body.classList.add('keys')}else if(v&&!e.repeat){if(n=='c')cam();if(n=='b')askBox();if('1234'.includes(n))askBox('SMHR'[n-1]);if(n=='p'||n=='Escape')pause()}};addEventListener('keydown',kf(1));addEventListener('keyup',kf(0));
addEventListener('touchstart',()=>document.body.classList.remove('keys'),{passive:true});if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.body.classList.add('keys');
addEventListener('blur',()=>Object.keys(inp).forEach(k=>inp[k]=0));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.mode=='race')pause();sound()}});
const jzXY=e=>APP.rot?[e.clientY/APP.s,-e.clientX/APP.s]:[e.clientX/APP.s,e.clientY/APP.s],jzDedo=t=>{const el=t=='m'?$('jzD'):cv;let id=null,p0=null;const fim=e=>{if(e.pointerId!==id)return;id=null;if(t=='m')JZ.mv=null};el.addEventListener('pointerdown',e=>{if(!ON||!ON.jz||JZ.cam!='livre')return;id=e.pointerId;p0=jzXY(e);try{el.setPointerCapture(id)}catch{}});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const q=jzXY(e),d=[q[0]-p0[0],q[1]-p0[1]];if(t=='m')JZ.mv=[clamp(d[0],-60,60),clamp(d[1],-60,60)];else{JZ.yaw-=d[0]*.005;JZ.pit=clamp(JZ.pit-d[1]*.004,-1.45,.6);p0=q}});el.addEventListener('pointerup',fim);el.addEventListener('pointercancel',fim)};jzDedo('m');jzDedo('o');
cv.onpointerdown=e=>{if(S.mode=='menu'){drag=along(e);cv.setPointerCapture(e.pointerId)}};cv.onpointermove=e=>{if(drag!=null&&S.mode=='menu'){orb+=(along(e)-drag)*.008;drag=along(e);S.hold=1}};cv.onpointerup=cv.onpointercancel=()=>drag=null;
const CAMS=['Câmera: atrás','Câmera: cockpit','Câmera: roda'];const cam=()=>{S.cam=(S.cam+1)%3;say(CAMS[S.cam],1.2)};
let was='race';const pause=()=>{if(ON&&S.mode=='race'){$('pzT').textContent='A corrida continua';$('pz').hidden=false;return}$('pzT').textContent='Pausado';if(S.mode=='race'||S.mode=='count'){was=S.mode;S.mode='pause';$('pz').hidden=false;$('res').focus()}};
// números do conjunto: final, curva, 0 a 200, volta estimada e duração do pneu
function stats(e,t,kd=carNow()){const c={sp:spec(kd,S.wing,S.gear,e,t),ty:S.ty,wear:0,dr:0,pw:0};c.mu=muOf(c);let v=0,k=0,t200=0;while(k<60){v+=accelA(c,v)*.02;k+=.02;if(!t200&&v>200/3.6)t200=k}
 const V=speeds(c.sp.df),m=sqrt(c.mu);let u=60,lap=0;for(let r=0;r<2;r++){lap=0;for(let i=0;i<N;i++){u=min(V[i]*m,sqrt(max(100,u*u+2*STEP*accelA(c,u))));lap+=STEP/u}}
 return{top:Math.round(v*3.6),cur:Math.round(sqrt(25*c.mu/max(1/90-c.mu*c.sp.df,1e-3))*3.6),t200,lap,dur:1.55/(TYRE[S.ty].wear*c.sp.tl.wear*wearK())}}
const has=(k,i)=>S.free||own[k].includes(i);
// compra em dois toques: o primeiro pede confirmação
function buy(k,i,price,then){if(has(k,i)){S.ask='';then()}else if(S.bal<price){S.ask='';then(true)}else if(S.ask!=k+i){S.ask=k+i;then(true)}else{S.bal-=price;own[k].push(i);S.ask='';then()}save();ui()}
function swatches(box,C,key,cur,set,prev){box.replaceChildren(...C.map((c,i)=>{const b=document.createElement('button'),ow=has(key,i),q=S.ask==key+i,au=!c||(key=='c_crew'&&!i);if(!au)b.style.background=c;else b.className='auto';if(au||!ow){const t=document.createElement('span');t.textContent=q?'OK?':ow?'Auto':PAINT[key];if(!ow)t.className='pr';b.append(t)}b.setAttribute('aria-label',(au?'Automática':'Cor '+(i+1))+(ow?'':', '+PAINT[key]+' moedas'));b.setAttribute('aria-pressed',cur==i);b.disabled=!ow&&S.bal<PAINT[key];b.onclick=()=>buy(key,i,PAINT[key],ask=>ask?prev&&(S.prev=[key,i]):(S.prev=null,set(i)));return b}))}
function ledUI(){const v=S.pvL>=0?S.pvL:S.led;$('free').checked=S.free;$('lv').replaceChildren(...LED.map((x,i)=>{const b=document.createElement('button'),m=document.createElement('small'),t=ledTem(i),p=ledPreco(i),q=S.pvL==i&&!t;b.className='opt';b.textContent=x.name;b.setAttribute('aria-pressed',v==i);m.textContent=q?S.bal<p?'falta '+nf(p-S.bal):'comprar?':S.led==i?'em uso':t?i?'comprado':'grátis':nf(p);b.append(m);if(q&&S.bal>=p)b.classList.add('ask');
  b.onclick=()=>{if(t){S.led=i;S.pvL=-1}else if(!q)S.pvL=i;else if(S.bal>=p){S.bal-=p;own.led.push(...(i==3?[1,2,3].filter(n=>!own.led.includes(n)):[i]));S.led=i;S.pvL=-1}save();ui()};return b}));
 const e=document.createElement('div'),y=document.createElement('small');y.textContent=['A lanterna que já vem no carro.','Lanterna redonda com dois anéis de LED.','Linha dupla de LED contornando a asa.','Lanterna redonda e contorno da asa juntos.'][v]+' Só visual, não muda o desempenho.';e.append(y);$('cmp').replaceChildren(e)}
const LOSS=11.7; // tempo perdido por andar na faixa de box
function shopUI(q){const E=S.shop=='eng',Q=S.shop=='crew',A=E?ENGINE:Q?CREW:LINE,k=E?'eng':Q?'crew':'tl';$('coins').textContent=(S.free?'∞':nf(S.bal))+' moedas';
 document.querySelectorAll('[data-shop]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shop==S.shop));$('sw').hidden=$('sw').parentNode.hidden=S.shop=='led';if(S.shop=='led')return ledUI();
 $('lv').replaceChildren(...A.map((x,i)=>{const b=document.createElement('button'),m=document.createElement('small');b.className='opt';b.textContent=x.name.replace('Kitsune ','').replace('Profissional','Pro');b.setAttribute('aria-pressed',S[k]==i);const ow=has(k,i),q=S.ask==k+i;m.textContent=S[k]==i?'em uso':q?'confirmar?':ow?(S.free&&x.price?nf(x.price):'comprado'):nf(x.price);b.append(m);if(q)b.classList.add('ask');
  b.disabled=!ow&&S.bal<x.price;b.onclick=()=>buy(k,i,x.price,ask=>{if(!ask)S[k]=i});return b}));
 const C=E||Q?COL:LC,ck=E?'engC':Q?'crewC':'lineC';$('lc').textContent=E?'Cor do motor':Q?'Uniforme':'Cor da linha';swatches($('sw'),C,E?'c_eng':Q?'c_crew':'c_line',S[ck],i=>S[ck]=i,true);$('free').checked=S.free;
 const z=E?stats(0,S.tl):stats(S.eng,0),d=(v,f)=>abs(v)<.05?'':(v>0?'+':'−')+f(abs(v)),n1=v=>v.toFixed(1).replace('.',','),ct=CREW[S.crew].t,R=E?[['Final',q.top+' km/h',d(q.top-z.top,Math.round)],['0 a 200',n1(q.t200)+' s',d(q.t200-z.t200,n1)],['Volta',fmt(q.lap).replace('.',','),d(q.lap-z.lap,n1)]]:Q?[['Troca de pneus',n1(ct)+' s',d(ct-6,n1)],['Perda total por parada',n1(ct+LOSS)+' s',d(ct-6,n1)]]:[['Na curva',q.cur+' km/h',d(q.cur-z.cur,Math.round)],['Dura',n1(q.dur)+' voltas',d(q.dur-z.dur,n1)],['Volta',fmt(q.lap).replace('.',','),d(q.lap-z.lap,n1)]];
 $('cmp').replaceChildren(...R.map(([a,b,c])=>{const e=document.createElement('div');for(const[t,x]of[['small',a],['b',b],['em',c||'igual ao inicial']]){const y=document.createElement(t);y.textContent=x;if(t=='em'&&!c)y.className='eq';e.append(y)}return e}))}
document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{S.shop=b.dataset.shop;S.hold=0;S.wt=0;S.pvL=-1;S.ask='';orb=S.shop=='led'?0:.9;ui()});
const netChama=p=>{S.ask='';p.then(o=>{if(o&&!o.erro)netConta(o);garage()},()=>{$('cact').textContent='Não foi. Tente de novo'})};
function carUI(){const k=viewK(),c=carOf(k),cur=k==carNow(),q=S.ct,b=$('cact'),act=(t,f,ask)=>{b.textContent=t;b.disabled=!f;b.onclick=f||null;b.classList.toggle('ask',!!ask);b.classList.toggle('buy',!!f&&!ask)};
 $('cnm').textContent=c.name;$('cinf').textContent=M[k]?c.info:'carregando…';me.kind=kindOr(k);const pv=S.prev&&S.ask==S.prev[0]+S.prev[1]?S.prev:null,col=pv&&pv[0]=='c_car'&&!c.team?COL[pv[1]]:tintOf(k);me.tint=rgb(col);me.tintOn=col=='#ffffff'?0:1;
 const z=stats(S.eng,S.tl,k);$('cs1').textContent=z.top;$('cs2').textContent=z.cur;$('cs3').textContent=fmt(z.lap).replace('.',',');
 if(cur&&S.adm&&ADM())act('Em uso, liberado. Toque para devolver',()=>{S.adm='';save();garage()});
 else if(c.team&&ADM()&&!(q&&q.k==k))act('Usar sem contrato (administrador)',()=>{S.adm=k;save();garage()});
 else if(cur&&q){const fine=carOf(q.k).pay*2;S.ask=='romper'?act('Romper e pagar '+nf(fine)+'?',()=>{if(ONL())return netChama(HOST.romper());S.bal=max(0,S.bal-fine);S.ban[q.k]=S.wins+3;S.ct=null;S.ask='';save();garage()},1):act(q.left+' corridas · derrotas '+q.lose+'/'+LOSE+' · 2º lugar '+q.sec+'/'+SECS,()=>{S.ask='romper';ui()})}
 else if(cur)act('Em uso');
 else if(q)act('Você tem contrato com '+carOf(q.k).name);
 else if(c.team){const n=need(c),ok=(S.free&&!ONL())||S.wins>=n;act(ok?S.ask=='sign'+k?'Confirmar contrato?':'Assinar: '+c.races+' corridas, '+nf(c.pay)+' por corrida':'Precisa de '+n+' vitórias'+(ONL()?' online':'')+' (tem '+S.wins+')',ok&&(()=>{if(S.ask!='sign'+k){S.ask='sign'+k;return ui()}if(ONL())return netChama(HOST.assinar(k));S.ct={k,left:c.races,lose:0,sec:0,free:S.free&&S.wins<n};S.ask='';save();garage()}),S.ask=='sign'+k)}
 else if(has('car',k))act('Usar este carro',()=>{S.adm='';S.car=k;save();garage()});
 else act(S.bal<c.price?'Custa '+nf(c.price)+': faltam '+nf(c.price-S.bal):S.ask=='car'+k?'Confirmar compra?':'Comprar por '+nf(c.price),S.bal>=c.price&&(()=>buy('car',k,c.price,ask=>{if(!ask){S.adm='';S.car=k}})),S.ask=='car'+k);
 swatches($('colors'),COL,'c_car',S.col,i=>S.col=i,true);$('colors').classList.toggle('off',!!c.team)}
for(const[i,d]of[['cp',-1],['cn',1]])$(i).onclick=()=>{const n=CARS.findIndex(c=>c.k==viewK());S.view=CARS[(n+d+CARS.length)%CARS.length].k;S.ask='';loadCar(S.view).then(()=>S.mode=='menu'&&ui());ui()};
$('free').onchange=e=>{S.free=e.target.checked;if(!S.free)clampOwned();save();garage()};
// tela inicial: próxima corrida, desenho da pista e meta de contrato
function home(){const ti=S.tab=='title';$('title').hidden=!ti;$('menu').classList.toggle('cine',ti);$('menu').dataset.scr=S.tab;const ch=S.play=='champ'&&S.champ;const lin=S.play=='online';$('hE').textContent=ch?'Campeonato, etapa '+(min(S.champ.rd,3)+1)+' de '+TRACKS.length:lin?'Corrida online':'Corrida única';$('hT').textContent=lin?'Pista sorteada':TK.name;$('hm').style.opacity=lin?.25:1;$('hL').textContent=lin?'3, 5 ou 10':S.laps;$('hD').textContent=lin?'até 14':['Fácil','Médio','Difícil'][S.lvl];$('hP').textContent=TYRE[S.ty].name;
 const li=S.adm&&ADM(),q=li?null:S.ct,k=carNow(),nx=CARS.find(c=>c.team&&S.wins<need(c));$('hN').textContent=carOf(k).name;$('hC').textContent=li?'Carro de equipe liberado para o administrador':q?'Contrato: '+q.left+(q.left==1?' corrida':' corridas')+', '+nf(carOf(q.k).pay)+' por corrida':nx?(need(nx)-S.wins==1?'Falta 1 vitória':'Faltam '+(need(nx)-S.wins)+' vitórias')+(ONL()?' online':'')+' para o contrato da '+nx.name:'Todas as equipes querem você';
 if(!ti&&$('hm').dataset.k!=built){$('hm').dataset.k=built;const x=$('hm').getContext('2d'),w=520,h=220;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<N;i++){a=min(a,PX[i]);c=max(c,PX[i]);b=min(b,PZ[i]);d=max(d,PZ[i])}const z=min((w-40)/(c-a),(h-40)/(d-b)),X=p=>w/2+(p-(a+c)/2)*z,Y=p=>h/2+(p-(b+d)/2)*z;x.clearRect(0,0,w,h);x.lineJoin='round';for(const[lw,co]of[[15,'#000000'],[9,'#ffffff']]){x.lineWidth=lw;x.strokeStyle=co;x.beginPath();for(let i=0;i<N;i+=3)x.lineTo(X(PX[i]),Y(PZ[i]));x.closePath();x.stroke()}const g=at(START,-9),v=at(START,9);x.lineWidth=8;x.strokeStyle='#f7b718';x.beginPath();const gx=X((g[0]+v[0])/2),gy_=Y((g[1]+v[1])/2);x.moveTo(gx,gy_-15);x.lineTo(gx,gy_+15);x.stroke()}}
function ui(){if(S.tab!='loja'||S.shop!='led')S.pvL=-1;carUI();me.led=S.pvL>=0?S.pvL:S.led;document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==S.lvl));$('help').checked=S.help;document.querySelectorAll('[data-ty]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ty==S.ty));document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n==S.laps));document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab==S.tab;b.setAttribute('aria-selected',on);$('t-'+b.dataset.tab).hidden=!on});home();$('vit').textContent=S.wins+(S.wins==1?' vitória':' vitórias')+(ONL()?' online':'');
 document.querySelectorAll('[data-play]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.play==S.play));document.querySelectorAll('[data-wx]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wx==S.wx));const so=S.play=='solo',lin=S.play=='online';$('solo').hidden=$('wxr').hidden=!so;$('chr').hidden=so||lin;$('lvr').hidden=$('nr').hidden=lin;$('tname').textContent=TK.name;$('tinfo').textContent=TK.info;
 if(S.play=='champ'&&S.champ){const st=standings(),p=st.findIndex(q=>q[0]=='Você')+1;$('chi').textContent='Etapa '+(min(S.champ.rd,3)+1)+' de '+TRACKS.length+': '+TK.name;$('chp').textContent=S.champ.rd?p+'º lugar, '+S.champ.pts['Você']+' pontos':TK.info;$('rst').hidden=!S.champ.rd}
 $('fc').textContent=S.play=='online'?'Carros iguais, motor dá até 3% de força':forecast();const lisa=S.ty!='R'&&(WX.ty=='molhada'||WX.ty=='seca'),mol=S.ty=='R'&&WX.w<.1;$('fct').hidden=!lisa&&!mol;$('fct').textContent=lisa?'Troque para pneu de chuva em Acerto':'Pneu de chuva gasta rápido no seco';$('wing').value=S.wing;$('gearS').value=S.gear;$('go').textContent='Correr '+S.laps+' voltas';{const e=document.createElement('small'),n=stops();e.textContent=n?(n==1?'1 parada':n+' paradas')+' para abastecer, uns '+Math.round(S.laps*(stats(S.eng,S.tl).lap*1.12+4)/60)+' min':'sem parada obrigatória';$('go').append(e)}
 netUI();$('fuR').value=S.fl;if(lin)$('fct').hidden=true;$('fuR').disabled=S.laps==3;$('fuL').textContent=(S.laps==3?tankL():tankL()*S.fl/100).toFixed(1).replace('.',',')+' v';
 const c=me;c.sp=mySpec(viewK());c.ty=S.ty;c.VL=speeds(c.sp.df);c.mu=muOf(c);c.line=myLine();c.pw=0;const q=stats(S.eng,S.tl);$('n1').textContent=q.top;$('n2').textContent=q.cur;$('n3').textContent=q.t200.toFixed(1).replace('.',',');shopUI(q);}
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S.lvl=+b.dataset.l;save();ui()});
for(const[a,k,f]of[['ty','ty',v=>v],['n','laps',Number],['tab','tab',v=>{S.ask='';if(S.view)S.view=null;S.hold=0;orb=.72;return v}]])document.querySelectorAll('[data-'+a+']').forEach(b=>b.onclick=()=>{S[k]=f(b.dataset[a]);save();ui()});
for(const[i,k]of[['wing','wing'],['gearS','gear']])$(i).oninput=e=>{S[k]=+e.target.value;save();ui()};
$('fuR').oninput=e=>{S.fl=+e.target.value;save();ui()};$('help').onchange=e=>{S.help=e.target.checked;save()};$('wheel').oninput=()=>S.hold=1;
$('go').onclick=()=>{audio();if(S.play=='online'){save();if(S.tab!='corrida')S.tab='corrida';RD.passo=='pronto'&&RD.grupo.c&&RD.grupo.cp&&!RD.grupo.cp.fim?RD.grupo.cp.on||RD.pronto(!RD.grupo.cp.eu):RD.passo=='fila'?RD.parar():RD.passo=='pronto'?RD.buscar():RD.ligar();return ui()}if(S.play=='champ'&&!S.champ)S.champ=champNew();save();race()};$('again').onclick=nextRace;
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{S.play=b.dataset.play;save();garage();if(RD)S.play=='online'?RD.ligar():RD.desligar()});
document.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{S.wx=b.dataset.wx;save();rollWx();ui()});
for(const[i,d]of[['tp',-1],['tn',1]])$(i).onclick=()=>{S.trk=(S.trk+d+TRACKS.length)%TRACKS.length;save();garage()};
$('rst').onclick=()=>{S.champ=champNew();save();garage()};{const H=$('hud'),bt=e=>e.target.closest&&e.target.closest('button:not(.ped)');
 // com o volante e o acelerador apertados, o celular não manda o clique dos outros dedos: aqui o botão responde assim que é tocado
 H.addEventListener('pointerdown',e=>{const b=bt(e);if(!b||b.disabled||e.pointerType=='mouse'||!$('edit').hidden)return;b.tq=performance.now();b.click()});
 H.addEventListener('click',e=>{const b=bt(e);if(b&&e.isTrusted&&performance.now()-(b.tq||-1e4)<1200){e.stopImmediatePropagation();e.preventDefault()}},true)}
$('cam').onclick=cam;$('box').onclick=()=>askBox();document.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>askBox(b.dataset.pc));document.querySelectorAll('[data-jc]').forEach(b=>b.onclick=()=>jzModo(b.dataset.jc));document.querySelectorAll('[data-jb]').forEach(b=>b.onclick=()=>jzManda({o:'b',v:+b.dataset.jb}));document.querySelectorAll('[data-jp]').forEach(b=>b.onclick=()=>{const k=b.dataset.jp,id=jzId();if(!id)return;if(['des','exp','ped'].includes(k)){if(JZ.ask!=k){JZ.ask=k;return jzPinta()}jzManda({o:k,id});JZ.ask=''}else jzManda({o:'pen',id,s:+k});jzPinta()});$('tvA').onclick=()=>{D.man=0;D.dur=0;tvPinta()};$('jzX').onclick=()=>{JZ.sel=false;jzPinta()};$('pause').onclick=pause;$('espA').onclick=()=>troca(-1);$('espP').onclick=()=>troca(1);$('espX').onclick=()=>ON?netChegou():finish();$('res').onclick=()=>{$('pz').hidden=true;if(!ON)S.mode=was};$('quit').onclick=()=>{if(ON)return netSai(true);S.tab='inicio';garage()};$('gar').onclick=()=>{if(ON)return netSai(false);S.tab='inicio';garage()};$('intro').onclick=()=>{if(!ON&&cd<0)cd=-.001};
// abertura: o primeiro toque liga o som e, fora do aplicativo do Claude, tenta a tela cheia deitada
const enter=()=>{if(S.tab!='title')return;audio();S.tab='inicio';orb=.72;if(!S.tut&&!TV&&!window.__test)TUTO.abre();try{const r=document.documentElement;if(window.self===window.top&&matchMedia('(pointer:coarse)').matches&&r.requestFullscreen)r.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch{}ui()};
// ---------- como jogar: cartões com foto do próprio jogo. Abre sozinho só na primeira vez
const TUT=[['Os controles',['Gire o volante com o dedo da esquerda. Com a direita, segure Acelera ou Freio.','Parou de frente para o muro? O botão Ré aparece.','Em Ajustes dá para trocar o volante por setas ou barra e mudar os botões de lugar.']],
['Boost',['Segure o Boost junto com o Acelera: o carro ganha muita força e gasta a bateria.','Atalho: arraste o dedo do Acelera até o Boost, sem soltar.','A bateria recarrega quando você freia ou tira o pé. Guarde para as retas.']],
['Largada e corrida',['Quando as cinco luzes vermelhas se apagam, acelere!','A linha no chão ajuda: verde é acelerar, amarelo é atenção e vermelho é frear.','Ande colado atrás de outro carro para pegar o vácuo e ficar mais rápido.']],
['Pneus, tanque e box',['Macio é o mais rápido e gasta logo. Duro dura mais. Tanque vazio tira você da corrida.','Toque em Box e escolha o pneu: na próxima passagem, o carro para, troca e abastece sozinho.','A parada também conserta o carro.']],
['Chuva',['Na pista molhada, pneu liso escorrega. Coloque o de chuva em Acerto ou no Box.','Freie mais cedo e desvie das poças grandes: ali o carro segura menos.','Secou? O pneu de chuva gasta rápido no seco.']],
['Bandeiras e batidas',['Amarela: devagar. Safety car: siga atrás, sem ultrapassar. Vermelha: pare.','Batida forte quebra asa, motor e suspensão.','Se capotar, você volta do box em último. Na quarta vez, só assiste.']],
['Garagem e Loja',['Correr dá moedas para comprar carros, motores, pneus, cores e LEDs.','Carro de equipe não se compra: vença online e assine um contrato, que paga por corrida.','Ganhou um cartão? Toque em Resgatar código, na Loja.']],
['Online',['Em Corrida, toque em Online. Procure uma corrida ou chame amigos com um código.','Só amigos: campeonato de 4 pistas, juiz e transmissão.','Luz azul é de novato. Com 4 corridas limpas em 5, vem a Superlicença e a luz vermelha.']]];
{let i=0;const m=$('tut'),im=$('tuI'),foto=k=>HOST?HOST.arquivo('tut'+k).replace('.js','.webp'):'tut'+k+'.webp',vai=k=>{i=clamp(k,0,TUT.length-1);const[t,l]=TUT[i];im.src=foto(i+1);$('tuT').textContent=t;$('tuN').textContent=i+1+' de '+TUT.length;$('tuL').replaceChildren(...l.map(x=>{const e=document.createElement('li');e.textContent=x;return e}));$('tuV').hidden=!i;$('tuP').textContent=i==TUT.length-1?'Jogar':'Próximo';if(i+2<=TUT.length)new Image().src=foto(i+2)},sai=()=>{m.hidden=true;if(!S.tut){S.tut=1;save()}};
 TUTO.abre=()=>{vai(0);m.hidden=false};$('tuX').onclick=sai;$('tuV').onclick=()=>vai(i-1);$('tuP').onclick=()=>i==TUT.length-1?sai():vai(i+1);$('tutb').onclick=$('tutp').onclick=()=>TUTO.abre();
 addEventListener('keydown',e=>{if(m.hidden)return;if(e.key=='ArrowRight')vai(i+1);else if(e.key=='ArrowLeft')vai(i-1);else if(e.key=='Escape')sai();else return;e.stopImmediatePropagation();e.preventDefault()},true)}
$('title').onclick=enter;addEventListener('keydown',e=>{if(S.tab=='title'&&S.mode=='menu'&&$('load').hidden)enter()});
if($('gfx')){const v=()=>{$('gfx').textContent=S.leve?'Leves, para celular mais fraco':'Completos'};$('gfx').onclick=()=>{S.leve=!S.leve;v();save()};v()}
$('snd').onclick=$('snd2').onclick=()=>{S.sound=!S.sound;$('snd').textContent=S.sound?'Som':'Mudo';$('snd2').setAttribute('aria-pressed',S.sound);$('snd2').textContent=S.sound?'Ligado':'Desligado'};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('O 3D foi interrompido. Recarregue a página.')});

let last=0;// o próximo quadro é agendado antes de tudo: um erro isolado não pode parar o jogo
let errs=0;function frame(t){requestAnimationFrame(frame);if(!me||built<0){last=t;return}try{tick(t);errs=0}catch(e){if(!errs)console.error(e);if(++errs==90)fail('O jogo encontrou um erro: '+String(e&&e.message||e).slice(0,120)+'. Recarregue a página.')}}
function tick(t){const raw=t-last,dt=min(.05,raw/1000||.016);last=t;tune(raw);if(!S.test&&!window.__test){for(let k=0,n=Math.ceil(dt/.017);k<n;k++)step(dt/n);render(dt)}{const a=S.esp>=0&&S.mode=='race'&&alvo(),eu=me;if(a)me=a;try{sound(dt)}finally{me=eu}}if((hudT+=dt)>.033){hud();hudT=0}}
if(!HOST||window.__dev)window.__g={get wind(){return wind},acc:accelA,cambio,GT,sound,audio,get mot(){return[vox.map(v=>[v.c&&v.c.name,v.mu]),Object.keys(motB)]},RG,TG,pula(){for(const c of cars)if(c.pq)c.pq=ESPERA},zonas,perto,muro,RO,FO,FU,SP,FG,centelha,JZ,D,jzModo,tombar,rodar,get BBS(){return BBS},fit,APP,skip(){cd=-.001},enter,ui,fuelLaps,tankL,wxStep,lampOn_:0,own,CARS,contract,loadCar,M_:()=>M,carNow,save,WX,TRACKS,PUD_:()=>PUD,pud,useTrack,garage_:garage,nextRace,forecast,rollWx,resetWx,get TK(){return TK},get HY(){return HY},get LEN(){return LEN},get N(){return N},get PX(){return PX},get PZ(){return PZ},get K(){return K},get VL(){return VL},get LN(){return LN},gy,terr,get res(){return RES},S,SC,callSC,scCap,order,inp,lampOn,revs,get vox(){return vox},get ac(){return ac},get mix(){return master},step,render,race,garage,hud,at,SEAT,PIT,boxS,burst,wreck,retire,DB,PT,askBox,speeds,spec,TYRE,get me(){return me},get cars(){return cars},set orb(v){orb=v;S.hold=1}};
if(HOST&&HOST.online)netConta(HOST.online);if(RD){$('bOn').hidden=false;$('onVx').onclick=()=>RD.tv(false);$('onV').onclick=async()=>{const c=RD.grupo.tv;if(!c||c.length<12)return RD.tv(true);const u=location.origin+location.pathname+'?assistir='+c;try{if(navigator.share)await navigator.share({title:'Corrida ao vivo',url:u});else{await navigator.clipboard.writeText(u);$('onV').textContent='Link copiado'}}catch{prompt('Copie o link:',u)}};$('onZ').onclick=()=>{const l=RD.grupo.l,i=l.findIndex(q=>q.juiz);RD.juiz(i+1<l.length?l[i+1].nick:'')};$('onJ').onclick=()=>{const c=RD.grupo.cp;if(c&&confirm('Vão ficar fora desta etapa: '+c.nao.join(', ')+'. Começar assim mesmo?'))RD.buscar()};if($('pmM')){const N=[1,2,3].map(i=>$('pm'+i)),abre=()=>{if(!HOST.online||HOST.online.pr!==1){alert('Para mudar o prêmio, rode antes o corrida-online.sql novo no Supabase e abra a Corrida de novo.');return}(RD.grupo.pm||[4000,2500,1500]).forEach((v,i)=>N[i].value=v);$('pmE').textContent='';$('pmM').hidden=false},fecha=()=>{$('pmM').hidden=true;N.forEach(n=>n.blur())};$('onPm').onclick=abre;$('pmX').onclick=fecha;$('pmP').onclick=()=>{RD.premio(null);fecha()};
 $('pmF').onsubmit=e=>{e.preventDefault();const v=N.map(n=>n.value.trim()===''?NaN:Number(n.value));if(!v.every(n=>Number.isInteger(n)&&n>=0&&n<=1e5)){$('pmE').textContent='Use números inteiros, de 0 a 100.000.';return}if(v[0]<v[1]||v[1]<v[2]){$('pmE').textContent='O 1º lugar não pode ganhar menos que o 2º, nem o 2º menos que o 3º.';return}RD.premio(v);fecha()}}
 $('onE').onclick=()=>{if(confirm('Encerrar o campeonato para todos?'))RD.encerrar()};RD.aoCamp=netCamp;{const op=()=>RD.grupo.op||{s:0,p:-1,v:0};$('onK').onclick=()=>RD.opcoes({...op(),c:op().c?0:1});const V=[0,3,5,10];$('onF').onclick=()=>RD.opcoes({...op(),s:op().s?0:1});$('onT').onclick=()=>RD.opcoes({...op(),p:op().p+1>=TRACKS.length?-1:op().p+1});$('onN').onclick=()=>RD.opcoes({...op(),v:V[(V.indexOf(op().v)+1)%V.length]})}$('onCria').onclick=()=>RD.criar();$('onSai').onclick=()=>RD.sairGrupo();$('onVolta').onclick=()=>RD.voltar();$('onJa').onclick=()=>RD.ja();$('onEnt').onclick=()=>{const c=prompt('Código do grupo:');if(c)RD.entrar(c)};$('onC').onclick=async()=>{const t='Bora correr no Crazy Factor? Abra a Corrida e entre com o código '+RD.grupo.c;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(RD.grupo.c);$('onC').textContent='Copiado'}}catch{}};if(HOST.volta)S.play='online'}
if(HOST){$('free').closest('label').hidden=!HOST.admin;HOST.pausar=()=>{if(S.mode=='race'||S.mode=='count')pause()};HOST.avisar=t=>{if(S.mode=='race')say(t,4)};HOST.erro=fail;HOST.creditar=o=>{netConta(o);if(S.mode=='menu')ui()}}
setDir();loadModels().then(()=>{window.MODELS_OK=1;rollWx();if(!M[carNow()])loadCar(carNow()).then(()=>S.mode=='menu'&&garage());S.t0=performance.now()/1000;garage();loadRest();if(TV){document.body.classList.add('tv');S.tab='inicio';garage();RD.aoPacote=netPacote;RD.aoEspera=tvEspera;RD.aoEntrarTv=()=>{ON=ON||{off:null,rz:-1}};RD.aoAcabar=()=>{const o=ON&&ON.old;ON=null;$('tv').hidden=$('tvF').hidden=true;if(o)Object.assign(S,o);S.play='solo';garage();tvEspera()};tvEspera();setInterval(tvEspera,1000);RD.ligar();audio();const sm=()=>{$('tvS').hidden=!!ac&&ac.state=='running'};setInterval(sm,1500);sm();addEventListener('pointerdown',()=>{audio();setTimeout(sm,300)})}else if(RD&&S.play=='online')RD.ligar();requestAnimationFrame(frame)}).catch(e=>{console.error(e);fail('Não consegui abrir os modelos. Recarregue a página.')});
}
