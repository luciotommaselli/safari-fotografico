// Veicoli: fuoristrada scoperto da safari e motoslitta, costruiti a pezzi con spigoli smussati.
import {gl,vbo,attr} from './gl.js';
class Mesh{constructor(){this.v=[];this.i=[];}
  vert(p,n,c){this.v.push(...p,...n,...c);return this.v.length/10-1;}
  quad(a,b,c,d,col){const u=[0,1,2].map(i=>b[i]-a[i]),w=[0,1,2].map(i=>d[i]-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const s=[a,b,c,d].map(p=>this.vert(p,n,col));this.i.push(s[0],s[1],s[2],s[0],s[2],s[3]);}
  // scatola smussata; t = [x scala in alto davanti..] per forme rastremate
  box(x0,y0,z0,x1,y1,z1,col,b=.02,tp=[0,0,0,0]){const P=(i,j,k,e)=>{const X=i?x1:x0,Y=j?y1:y0,Z=k?z1:z0;const sx=i?-1:1,sy=j?-1:1,sz=k?-1:1;let px=X+(e===0?0:sx*b),py=Y+(e===1?0:sy*b),pz=Z+(e===2?0:sz*b);if(j){px+=i?-tp[1]:tp[0];pz+=k?-tp[3]:tp[2];}return[px,py,pz];};
    const F=(e,s)=>{const q=[];const o=e===0?[[0,0],[1,0],[1,1],[0,1]]:e===1?[[0,0],[1,0],[1,1],[0,1]]:[[0,0],[1,0],[1,1],[0,1]];for(const[a,c]of o)q.push(e===0?P(s,a,c,0):e===1?P(a,s,c,1):P(a,c,s,2));return q;};
    for(let e=0;e<3;e++)for(let s=0;s<2;s++){const q=F(e,s);const flip=(e===1)?s===1:s===0;const o=e===0?(s?q:[q[0],q[3],q[2],q[1]]):e===1?(s?[q[0],q[3],q[2],q[1]]:q):(s?q:[q[0],q[3],q[2],q[1]]);this.quad(...o,col);}
    if(b>0){for(const[e,f]of[[0,1],[0,2],[1,2]])for(let s=0;s<2;s++)for(let t=0;t<2;t++){const k=3-e-f;const g=(ee,kk)=>{const id=[0,0,0];id[e]=s;id[f]=t;id[k]=kk;return P(...id,ee);};const a=g(e,0),bb=g(e,1),c=g(f,1),d=g(f,0);const ce=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];const u=[0,1,2].map(i=>bb[i]-a[i]),w=[0,1,2].map(i=>d[i]-a[i]);const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const o=(a[0]-ce[0])*n[0]+(a[1]-ce[1])*n[1]+(a[2]-ce[2])*n[2];o>0?this.quad(a,bb,c,d,col):this.quad(a,d,c,bb,col);}}return this;}
  tube(pts,r,col,n=8,close=false){const rings=[];const m=pts.length;for(let i=0;i<m;i++){const a=pts[close?(i-1+m)%m:Math.max(i-1,0)],b=pts[close?(i+1)%m:Math.min(i+1,m-1)];let d=[0,1,2].map(k=>b[k]-a[k]);const l=Math.hypot(...d)||1;d=d.map(x=>x/l);let u=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];let s=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const q=Math.hypot(...s);s=s.map(x=>x/q);const t=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];const R=[];for(let j=0;j<n;j++){const a=j/n*6.2832,c=Math.cos(a),z=Math.sin(a);const nn=[0,1,2].map(k=>s[k]*c+t[k]*z);R.push(this.vert([0,1,2].map(k=>pts[i][k]+nn[k]*r),nn,col));}rings.push(R);}
    const e=close?m:m-1;for(let i=0;i<e;i++)for(let j=0;j<n;j++){const a=rings[i][j],b=rings[i][(j+1)%n],c=rings[(i+1)%m][(j+1)%n],d=rings[(i+1)%m][j];this.i.push(a,b,c,a,c,d);}return this;}
  wheel(x,y,z,r,w,ct,ch){const n=22;for(const[r0,r1,x0,x1,c]of[[r,r,-w/2,w/2,ct],[r,r*.62,w/2,w/2*.92,ct],[r,r*.62,-w/2,-w/2*.92,ct],[r*.62,.01,w/2*.6,w/2*.5,ch],[r*.62,.01,-w/2*.6,-w/2*.5,ch]]){const nx=r0===r1?0:Math.sign(x1+x0);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;const k=(i%2&&r0===r1)?.985:1;const p=[[x+x0,y+Math.sin(a)*r0*k,z+Math.cos(a)*r0*k],[x+x1,y+Math.sin(a)*r1*k,z+Math.cos(a)*r1*k],[x+x1,y+Math.sin(b)*r1*k,z+Math.cos(b)*r1*k],[x+x0,y+Math.sin(b)*r0*k,z+Math.cos(b)*r0*k]];const s=p.map((q,j)=>{const an=j<2?a:b;return this.vert(q,nx?[nx,0,0]:[0,Math.sin(an),Math.cos(an)],c);});this.i.push(s[0],s[1],s[2],s[0],s[2],s[3]);}}return this;}
  up(){const vao=gl.createVertexArray();gl.bindVertexArray(vao);vbo(new Float32Array(this.v));attr(0,3,gl.FLOAT,false,40,0);attr(1,3,gl.FLOAT,false,40,12);attr(2,4,gl.FLOAT,false,40,24);vbo(new Uint32Array(this.i),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,n:this.i.length};}}
// sistema: x destra, y alto, z indietro (avanti = -z). Guida a destra.
export function buildJeep(col){const G=[...col,.55],K=[.20,.20,.20,.25],B=[.12,.12,.12,.15],S=[.62,.62,.60,.8],C=[.50,.42,.30,.02],D=[.30,.27,.22,.05],L=[.95,.94,.88,1];
  const b=new Mesh();
  b.box(-.86,.62,-2.05,.86,.70,2.15,D,.01);// pianale
  b.box(-.80,.78,-2.06,.80,1.19,-.62,G,.05,[.05,.05,.03,0]);// cofano
  b.box(-.62,1.18,-1.95,.62,1.225,-.72,G,.03,[.05,.05,.05,.02]);b.box(-.30,1.22,-1.75,.30,1.262,-.95,G,.03);
  b.box(-.93,.80,-2.0,-.70,1.06,-.72,G,.05,[.03,.02,.06,.05]);b.box(.70,.80,-2.0,.93,1.06,-.72,G,.05,[.02,.03,.06,.05]);// parafanghi
  b.box(-.95,.60,-2.22,.95,.80,-2.06,K,.03);b.tube([[-.62,.72,-2.24],[-.62,1.12,-2.26],[.62,1.12,-2.26],[.62,.72,-2.24]],.028,K,8);b.tube([[-.62,.92,-2.26],[.62,.92,-2.26]],.022,K,8);
  b.box(-.55,.80,-2.09,.55,1.10,-2.045,K,.01);for(const s of[-1,1]){b.wheel(s*.70,.95,-2.05,.11,.01,L,L);b.box(s*.70-.12,.83,-2.07,s*.70+.12,1.07,-2.035,[.85,.85,.80,1],.03);}
  b.box(-.90,.70,-.62,-.84,1.02,.98,G,.02);b.box(.84,.70,-.62,.90,1.02,.98,G,.02);// fiancate basse
  b.box(-.90,.70,.98,-.80,1.22,2.12,G,.03);b.box(.80,.70,.98,.90,1.22,2.12,G,.03);b.box(-.90,.70,2.06,.90,1.22,2.14,G,.02);
  for(const s of[-1,1])b.box(s*.90-.09,.86,1.05,s*.90+.09,1.02,1.98,G,.05);// passaruota post
  for(const s of[-1,1]){b.wheel(s*.80,.40,-1.42,.40,.25,B,S);b.wheel(s*.80,.40,1.50,.40,.25,B,S);}
  // cruscotto e plancia
  b.box(-.80,1.02,-.66,.80,1.24,-.40,K,.04,[0,0,0,.05]);b.box(.18,1.22,-.60,.56,1.32,-.44,B,.03,[.02,.02,0,.06]);
  const ins=[.88,.88,.82,.3];b.box(.23,1.245,-.436,.35,1.295,-.432,ins,.0);b.box(.39,1.245,-.436,.51,1.295,-.432,ins,.0);b.box(-.70,1.06,-.395,-.20,1.19,-.385,[.26,.25,.23,.2],.01);
  b.tube([[-.05,.72,-.30],[-.03,1.02,-.20]],.012,K,6);b.box(-.06,1.01,-.23,.0,1.07,-.17,B,.02);
  // parabrezza abbattuto in avanti sul cofano: visuale libera
  b.tube([[-.80,1.24,-.62],[-.78,1.40,-.60],[.78,1.40,-.60],[.80,1.24,-.62]],.013,K,8);
  // sedili
  const seat=(x,y,z,w)=>{b.box(x-w/2,y,z-.24,x+w/2,y+.13,z+.24,C,.04);b.box(x-w/2,y+.10,z+.18,x+w/2,y+.62,z+.30,C,.04,[.02,.02,.10,-.10]);};
  seat(.40,.84,.10,.50);seat(-.40,.84,.10,.50);b.box(-.80,.70,.62,.80,1.02,.70,D,.01);seat(0,1.06,.98,1.50);b.box(-.80,.70,1.45,.80,1.24,1.52,D,.01);seat(0,1.28,1.72,1.50);
  // roll-bar e tettuccio
  for(const s of[-1,1]){b.tube([[s*.84,1.0,.52],[s*.84,2.10,.50]],.026,K,8);b.tube([[s*.84,1.2,2.05],[s*.84,2.10,2.02]],.026,K,8);b.tube([[s*.84,2.10,.50],[s*.84,2.10,2.02]],.026,K,8);b.tube([[s*.84,1.22,1.25],[s*.92,1.50,1.25],[s*.92,1.50,2.0]],.018,K,6);}
  b.tube([[-.84,2.10,.50],[.84,2.10,.50]],.026,K,8);b.tube([[-.84,2.10,2.02],[.84,2.10,2.02]],.026,K,8);b.box(-.92,2.12,.42,.92,2.155,2.10,[.55,.50,.38,.05],.015);
  b.tube([[-.80,1.24,-.62],[-.86,1.34,-.66]],.01,K,6);b.box(-1.05,1.28,-.70,-.90,1.40,-.67,K,.025);b.tube([[.80,1.24,-.62],[.86,1.34,-.66]],.01,K,6);b.box(.90,1.28,-.70,1.05,1.40,-.67,K,.025);
  b.wheel(0,1.0,2.20,.36,.22,B,S);
  const w=new Mesh();const R=.19,ring=[];for(let i=0;i<28;i++){const a=i/28*6.2832;ring.push([Math.cos(a)*R,Math.sin(a)*R,0]);}w.tube(ring,.014,B,8,true);for(const a of[-2.6,-.54,1.57])w.tube([[0,0,-.02],[Math.cos(a)*R,Math.sin(a)*R,0]],.012,K,6);w.wheel(0,0,0,.001,.001,K,K);w.box(-.05,-.05,-.03,.05,.05,.01,B,.015);
  return{body:b.up(),steer:w.up(),sp:[.40,1.27,-.24],tilt:.52,eye:[.40,1.63,.12],name:'jeep',len:4.3,wb:2.9};}
export function buildSled(){const G=[.52,.12,.09,.7],K=[.16,.16,.17,.3],B=[.10,.10,.10,.12],S=[.66,.67,.68,.8],W=[.85,.86,.88,.6];const b=new Mesh();
  b.box(-.30,.42,-1.05,.30,.80,-.25,G,.10,[.05,.05,.22,0]);b.box(-.38,.36,-1.15,.38,.55,-.30,K,.07,[.05,.05,.08,0]);b.box(-.16,.78,-.80,.16,.90,-.30,W,.05,[.03,.03,.25,0]);b.box(-.26,.86,-.62,.26,1.16,-.55,[.10,.13,.16,1],.02,[.05,.05,-.12,.12]);
  b.box(-.19,.50,-.28,.19,.78,1.05,B,.06,[.02,.02,0,.05]);b.box(-.17,.76,.35,.17,.90,1.0,B,.05);b.box(-.44,.28,-.30,-.24,.34,.85,K,.02);b.box(.24,.28,-.30,.44,.34,.85,K,.02);b.box(-.20,.08,-.45,.20,.40,1.20,B,.12);
  for(const s of[-1,1]){b.box(s*.48-.07,.02,-1.55,s*.48+.07,.06,-.35,S,.01);b.tube([[s*.48,.05,-1.55],[s*.48,.12,-1.68],[s*.48,.24,-1.74]],.025,S,8);b.tube([[s*.48,.06,-.95],[s*.25,.45,-.75]],.022,K,8);b.tube([[s*.48,.06,-.80],[s*.22,.40,-.45]],.018,K,8);b.wheel(s*.17,.64,-1.13,.075,.01,[.96,.95,.9,1],[.96,.95,.9,1]);}
  const w=new Mesh();w.tube([[-.36,.03,.10],[-.28,.05,.02],[-.10,.02,-.02],[.10,.02,-.02],[.28,.05,.02],[.36,.03,.10]],.014,K,8);w.tube([[-.38,.03,.12],[-.27,.05,.01]],.020,B,8);w.tube([[.38,.03,.12],[.27,.05,.01]],.020,B,8);w.tube([[0,-.18,-.08],[0,.02,-.02]],.022,K,8);w.box(-.07,.03,-.05,.07,.08,.0,B,.02);
  return{body:b.up(),steer:w.up(),sp:[0,1.0,-.28],tilt:.25,eye:[0,1.42,.32],name:'motoslitta',len:2.9,wb:1.9,sled:true};}
// matrice veicolo: posizione, rotta (yaw come la camera), beccheggio, rollio
export function vehMat(x,y,z,yaw,pit,rol,o=new Float32Array(16)){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol);
  // right r, up u, back b
  const f=[sy*cp,sp,-cy*cp];let r=[cy,0,sy],u=[-sy*sp,cp,cy*sp];const r2=[0,1,2].map(i=>r[i]*cr+u[i]*sr),u2=[0,1,2].map(i=>-r[i]*sr+u[i]*cr);o.set([...r2,0,...u2,0,-f[0],-f[1],-f[2],0,x,y,z,1]);return o;}
export function mulPt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];}
