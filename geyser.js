// Yellowstone: pozze calde colorate, fumarole e il geyser grande che erutta a intervalli regolari.
import {gl,Prog,vbo,attr,clamp,smooth} from './gl.js';
import {COMMON,S,N} from './world.js';
const hyp=Math.hypot,CR=`vec2 corner(int k){return vec2((k==1||k==2||k==4)?1.:0.,(k==2||k==4||k==5)?1.:0.);}`;
export const GP=95,GD=30; // ogni quanti secondi erutta, e per quanto
// forza dell'eruzione (0..1) al tempo t: qualche schizzo di avviso, poi la colonna sale, pulsa e cala
export function erupt(t){const q=((t%GP)+GP)%GP;if(q<GD)return smooth(0,4,q)*smooth(GD,GD-12,q)*(.88+.12*Math.sin(q*2.3)*Math.sin(q*.83));return smooth(GP-11,GP-2,q)*.11*(.45+.55*Math.sin(q*2.7)**2);}
export const nextErupt=t=>{const q=((t%GP)+GP)%GP;return q<GD?0:GP-q;};
let PP=null,PS=null;
function progs(){if(PP)return;
  PP=new Prog(CR+`layout(location=0) in vec4 a_p;layout(location=1) in vec4 a_s;uniform mat4 u_vp;out vec2 v_q;out vec3 v_wp;flat out vec4 v_s;out float v_r;
  void main(){vec2 c=corner(gl_VertexID%6)*2.-1.;v_q=c*1.45;v_s=a_s;v_r=a_p.w;float e=a_s.y;vec2 d=vec2(cos(a_s.z),sin(a_s.z));vec2 p=c*1.45*a_p.w;p.x*=e;p=d*p.x+vec2(-d.y,d.x)*p.y;v_wp=vec3(a_p.x+p.x,a_p.y,a_p.z+p.y);gl_Position=u_vp*vec4(v_wp,1.);}`,
  COMMON+`in vec2 v_q;in vec3 v_wp;flat in vec4 v_s;in float v_r;out vec4 o;uniform sampler2D u_noise;
  void main(){float n=texture(u_noise,v_wp.xz/31.+v_s.x).r,m=texture(u_noise,v_wp.xz/7.3).g;float r=length(v_q)*(1.+(n-.5)*.62+(m-.5)*.16);if(r>1.32)discard;
   vec3 deep=vec3(.006,.105,.215),tur=vec3(.045,.36,.40),gre=vec3(.14,.34,.13),yel=vec3(.60,.42,.06),ora=vec3(.50,.17,.028),bro=vec3(.20,.085,.035),sin_=vec3(.62,.58,.50);float b=v_s.w;
   vec3 c=mix(deep,tur,smoothstep(.12,.52,r));c=mix(c,gre,smoothstep(.55,.68,r));c=mix(c,yel,smoothstep(.66,.76,r));c=mix(c,ora,smoothstep(.77,.88,r));c=mix(c,bro,smoothstep(.92,1.04,r));c=mix(c,sin_,smoothstep(1.06,1.2,r));
   if(b>.5){float s1=texture(u_noise,vec2(v_q.x*.21+v_s.x,v_q.y*1.25)).r,s2=texture(u_noise,vec2(v_q.x*.55-v_s.x,v_q.y*3.1)).g,t=s1*.62+s2*.38;c=mix(vec3(.30,.115,.035),vec3(.43,.27,.075),smoothstep(.36,.60,t));c=mix(c,vec3(.17,.10,.055),smoothstep(.60,.74,t)*.7);c=mix(c,sin_,smoothstep(.30,1.0,r+.55*(t-.5)));}
   float w=(1.-smoothstep(.74,.80,r))*(1.-step(.5,b));c*=mix(.72+.55*m,1.,w);float a=(1.-smoothstep(mix(.98,.70,b),1.30,r))*mix(1.,.90,b);
   vec3 V=normalize(v_wp-u_eye);vec2 rp=(texture(u_noise,v_wp.xz/3.1+u_time*.03).rg-.5)*.10;vec3 Nn=normalize(vec3(rp.x*w,1.,rp.y*w));vec3 Rf=reflect(V,Nn);float fr=.03+.97*pow(1.-max(dot(-V,Nn),0.),5.);
   vec3 L=mix(u_ambG,u_ambS,.8)+u_sunC*max(u_sun.y,0.)*.9+spot(v_wp)*.8;vec3 col=c*L;vec3 sk=textureLod(u_sky,vec2(atan(Rf.z,Rf.x)/6.2831853+u_rot,clamp(1.-asin(clamp(Rf.y,0.,1.))/1.5708,0.,.97)),2.).rgb;col=mix(col,sk,fr*w*.85);col+=u_sunC*pow(max(dot(Rf,u_sun),0.),260.)*w*1.5;
   o=vec4(fog(tone(col),v_wp),a);}`);
  PS=new Prog(CR+`layout(location=0) in vec4 a_p;layout(location=1) in vec4 a_s;uniform mat4 u_vp;uniform vec3 u_eye;uniform float u_t,u_e,u_es;uniform vec2 u_wd;uniform vec3 u_cr,u_cu;out vec2 v_q,v_n;out float v_a,v_k;out vec3 v_wp;
  void main(){int k=int(a_p.w+.5);vec2 c=corner(gl_VertexID%6)*2.-1.;vec3 p=a_p.xyz;float sz=1.,al=0.,u=0.;vec2 el=vec2(1.);
   if(k==0){float T=8.+a_s.y*5.;u=fract(u_t/T+a_s.x);float H=(4.5+5.*a_s.z)*a_s.w;p.y+=.1+u*H;p.xz+=u_wd*u*u*H*.8+vec2(sin(a_s.x*40.+u*5.),cos(a_s.z*37.+u*4.))*.55*a_s.w*u+(vec2(a_s.y,a_s.z)-.5)*a_s.w*1.6;sz=mix(.95,3.7,sqrt(u))*sqrt(a_s.w);al=.25*smoothstep(0.,.28,u)*pow(1.-u,1.3);}
   else if(k==1){float T=15.+a_s.y*4.;u=fract(u_t/T+a_s.x);float H=(12.+34.*sqrt(u_es))*(.45+.55*a_s.z);p.y+=1.5+pow(u,.62)*H;p.xz+=u_wd*(u*30.+u*u*16.)+vec2(sin(a_s.x*50.+u*4.),cos(a_s.y*41.+u*3.))*2.4*u;sz=mix(1.8,11.5,pow(u,.7))*(.7+.6*a_s.y);al=.60*u_es*smoothstep(0.,.05,u)*pow(1.-u,1.25);}
   else if(k==2){u=fract(u_t*(.85+a_s.z*.5)+a_s.x);float h=u_e*36.*(.35+.65*a_s.y);p.y+=h*(1.-(1.-u)*(1.-u));p.xz+=(vec2(a_s.z,fract(a_s.z*7.31))-.5)*(.5+u*3.4)+u_wd*u*u*2.2;sz=mix(.55,1.9,u)*(.8+.5*a_s.z);el=vec2(1.,2.6-1.2*u);al=.85*smoothstep(0.,.05,u)*(1.-u*u*u)*smoothstep(.015,.06,u_e);}
   else{float T=2.4+a_s.y*2.2;u=fract(u_t/T+a_s.x);float t=u*T,v=u_e*25.*(.45+.55*a_s.z),y=v*t-4.9*t*t;p.y+=max(y,-.2);float an=a_s.y*50.;p.xz+=vec2(cos(an),sin(an))*t*(.5+2.1*fract(a_s.z*5.7))+u_wd*t*1.1;sz=.30+.34*u;el=vec2(.62,1.9);al=.62*step(0.,y)*smoothstep(.02,.08,u_e);}
   float D=distance(p,u_eye);al*=smoothstep(1.2,k==1?14.:6.,D);vec3 w=p+u_cr*c.x*sz*el.x+u_cu*c.y*sz*el.y;v_wp=w;v_q=c;v_n=vec2(a_s.x*7.,a_s.z*5.)+vec2(0.,-u*.35);v_a=al;v_k=float(k);gl_Position=al<.004?vec4(2.,2.,2.,1.):u_vp*vec4(w,1.);}`,
  COMMON+`in vec2 v_q,v_n;in float v_a,v_k;in vec3 v_wp;out vec4 o;uniform sampler2D u_noise;
  void main(){float n=texture(u_noise,v_q*.16+v_n).r*.62+texture(u_noise,v_q*.43+v_n*1.7).g*.38;float d=length(v_q)+(n-.5)*(v_k>2.5?.4:1.25);float a=smoothstep(.98,.22,d)*v_a*smoothstep(1.,.86,max(abs(v_q.x),abs(v_q.y)));if(a<.004)discard;
   vec3 V=normalize(v_wp-u_eye);float fs=pow(max(dot(V,u_sun),0.),5.);vec3 L=mix(u_ambG,u_ambS,.62+.3*v_q.y)*1.15+u_sunC*(.40+.16*v_q.y+.12*(n-.5)+.55*fs)+spot(v_wp)*.8;vec3 c=v_k>1.5?vec3(.80,.88,.93):vec3(.90,.91,.93);o=vec4(fog(tone(c*L),v_wp),a);}`);}
export function setupGeysers(w){const b=w.b;if(!b.pools)return;progs();const R=w.R||Math.random,P=[],Q=[];let nz=0;
  for(const[x,z,r,k=0,e=1,a=0]of b.pools){P.push(x,w.height(x,z)+.05+(k?0:.02),z,r,R(),e,a,k);if(!k){const m=Math.round(clamp(r*1.9,8,24));for(let i=0;i<m;i++){const an=R()*6.283,q=Math.sqrt(R())*r*.7;Q.push(x+Math.cos(an)*q,w.height(x,z),z+Math.sin(an)*q,0,R(),R(),R(),clamp(r*.16,.7,1.9));}}}
  for(const[x,z,s]of b.vents||[])for(let i=0;i<17;i++)Q.push(x,w.height(x,z),z,0,R(),R(),R(),s);
  const[gx,gz]=b.geyser,gy=w.height(gx,gz);for(let i=0;i<60;i++)Q.push(gx,gy,gz,1,R(),R(),R(),1);for(let i=0;i<120;i++)Q.push(gx,gy-.2,gz,2,R(),R(),R(),1);for(let i=0;i<190;i++)Q.push(gx,gy,gz,3,R(),R(),R(),1);for(let i=0;i<10;i++)Q.push(gx,gy,gz,0,R(),R(),R(),1.1);
  const vao=(d,n)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);vbo(new Float32Array(d));attr(0,4,gl.FLOAT,false,32,0);attr(1,4,gl.FLOAT,false,32,16);gl.vertexAttribDivisor(0,1);gl.vertexAttribDivisor(1,1);gl.bindVertexArray(null);return{v,n:d.length/8};};
  w.gey={P:vao(P),Q:vao(Q),x:gx,z:gz,y:gy,t:GP-26,e:0,es:0};if(b.geyT!==undefined){w.gey.t=b.geyT-20;for(let i=0;i<100;i++)stepGeysers(w,.2);}}
export function stepGeysers(w,dt){const g=w.gey;if(!g)return;g.t+=dt;g.e=erupt(g.t);g.es+=(Math.max(g.e,.04)-g.es)*(1-Math.exp(-dt*(g.e>g.es?.55:.09)));}
export function drawPools(w,cam){const g=w.gey;if(!g)return;const p=w.com(PP,cam,{});p.tex('u_noise',1,w.tx.noise);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-3,-12);gl.bindVertexArray(g.P.v);gl.drawArraysInstanced(gl.TRIANGLES,0,6,g.P.n);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);}
export function drawSteam(w,cam){const g=w.gey;if(!g)return;const vw=cam.view,wa=w.wind?w.wind.a:.6,ws=.25+.75*(w.wind?w.wind.s:.6);const p=w.com(PS,cam,{u_t:g.t,u_e:g.e,u_es:g.es,u_wd:[Math.cos(wa)*ws,Math.sin(wa)*ws],u_cr:[vw[0],vw[4],vw[8]],u_cu:[vw[1],vw[5],vw[9]]});p.tex('u_noise',1,w.tx.noise);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(g.Q.v);gl.drawArraysInstanced(gl.TRIANGLES,0,6,g.Q.n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);}
