// Animali: mesh fotografiche, scheletro, andature procedurali (fisica del passo secondo il numero di Froude).
import {gl,Prog,vbo,attr,texFrom,loadImage,clamp,lerp,smooth} from './gl.js';
const PI=Math.PI,TAU=2*PI,D2R=PI/180,sin=Math.sin,cos=Math.cos;
const frac=x=>x-Math.floor(x);
// ordine zampe: PostA, AntA, PostB, AntB
export const GAITS={
  walk:{off:[0,.25,.5,.75],duty:.64,g:0},pace:{off:[0,.13,.5,.63],duty:.66,g:0},amble:{off:[0,.19,.5,.69],duty:.62,g:0},
  trot:{off:[0,.5,.5,0],duty:.44,g:0},gallop:{off:[0,.52,.13,.64],duty:.29,g:1},rotary:{off:[0,.62,.13,.50],duty:.24,g:1},
  bound:{off:[0,.5,.04,.54],duty:.24,g:1},pronk:{off:[0,.04,0,.04],duty:.26,g:1},birdwalk:{off:[0,0,.5,.5],duty:.62,g:0},birdrun:{off:[0,0,.5,.5],duty:.30,g:0}};
const wrapPI=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI;};
let PACK=null;
export class Species{
  constructor(id,cfg){this.id=id;this.cfg=cfg||{};this.ready=false;}
  async load(base='a/'){
    const f=this.cfg.mesh||this.id;
    if(!PACK)PACK=fetch(base+'all.json').then(r=>{if(!r.ok)throw new Error('modelli non disponibili');return r.json();}).then(j=>{const t=atob(j.b64),n=t.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=t.charCodeAt(i);return[j.idx,u.buffer];}).catch(e=>{PACK=null;throw e;});
    const [[idx,all],img]=await Promise.all([PACK,loadImage(base+(this.cfg.tex||f)+'.webp')]);const md=idx[f];
    this.build(md,all.slice(md.off,md.off+md.size),img);return this;}
  build(md,bin,img){
    this.md=md;const B=md.bones.map(b=>({n:b[0],a:b[1].slice(),b:b[2].slice(),p:b[3]}));const map=B.map((_,i)=>i),nA=B.length;
    for(let i=0;i<nA;i++)if(/^(ear|fl|hl)/.test(B[i].n)){const b=B[i];map[i]=B.length;B.push({n:b.n+'B',a:[b.a[0],b.a[1],-b.a[2]],b:[b.b[0],b.b[1],-b.b[2]],p:b.p});}
    for(let i=nA;i<B.length;i++)B[i].p=map[B[i].p];
    this.B=B;this.N=B.length;this.ix={};B.forEach((b,i)=>{this.ix[b.n]=i;b.ang=Math.atan2(b.b[1]-b.a[1],b.b[0]-b.a[0]);b.len=Math.hypot(b.b[0]-b.a[0],b.b[1]-b.a[1]);});
    this.lods=[];let off=0,belly=9;
    const st=md.st||24;for(const [n,ni] of md.lod){const src=new Uint8Array(bin,off,n*st);const dst=new Uint8Array(n*st*2);dst.set(src);dst.set(src,n*st);const dv=new DataView(dst.buffer);
      for(let i=n;i<2*n;i++){const o=i*st;dv.setInt16(o+4,-dv.getInt16(o+4,true),true);dv.setInt8(o+12,-dv.getInt8(o+12));for(let k=0;k<4;k++)dst[o+14+k]=map[dst[o+14+k]];}
      if(!this.lods.length)for(let i=0;i<n;i++){const o=i*st,y=dv.getInt16(o+2,true)/32767*md.q;const bn=B[dst[o+14]].n;if(bn[0]==='s'&&dst[o+18]>200&&y<belly)belly=y;}
      const ii=new Uint16Array(bin,off+n*st,ni),idx=new Uint16Array(ni*2);idx.set(ii);for(let i=0;i<ni;i+=3){idx[ni+i]=ii[i]+n;idx[ni+i+1]=ii[i+2]+n;idx[ni+i+2]=ii[i+1]+n;}
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);vbo(dst);attr(0,3,gl.SHORT,true,st,0);attr(1,2,gl.UNSIGNED_SHORT,true,st,6);attr(2,3,gl.BYTE,true,st,10);attr(3,1,gl.UNSIGNED_BYTE,true,st,13);attr(4,4,'int',false,st,14);attr(5,4,gl.UNSIGNED_BYTE,true,st,18);if(st>24){attr(6,2,gl.UNSIGNED_SHORT,true,st,24);attr(7,1,gl.UNSIGNED_SHORT,true,st,22);}
      vbo(idx,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);this.lods.push({vao,count:ni*2});off+=n*st+ni*2+(ni%2?2:0);}
    this.belly=md.belly||(belly>5?md.h*.5:belly);
    if(img)this.tex=texFrom(img,{srgb:true});
    this.setup();this.ready=true;}
  setup(){
    const x=this.ix,B=this.B,c=this.cfg,h=this.md.h;this.bird=!!this.md.bird;
    this.sp=B.map((b,i)=>i).filter(i=>/^sp/.test(B[i].n));this.nk=B.map((b,i)=>i).filter(i=>/^nk/.test(B[i].n));this.head=x.head;this.tail=B.map((b,i)=>i).filter(i=>/^tail/.test(B[i].n));this.trunk=B.map((b,i)=>i).filter(i=>/^trunk/.test(B[i].n));
    this.cb=this.sp[this.sp.length-1];
    // zampe
    const mk=(k,s,fore)=>{const id=[0,1,2,3].map(i=>x[k+i+(s<0?'B':'')]);if(id[0]===undefined)return null;const b=id.map(i=>B[i]),l=b.map(q=>q.len),a=b.map(q=>q.ang);const L={id,l,a,fore,s,S:b[0].a,ft:[b[3].b[0]-b[3].a[0],b[3].b[1]-b[3].a[1]],Ty:clamp(b[3].b[1],0,.035*h),za:b[0].a[2],zf:b[3].b[2]};
      if(fore){L.rho=wrapPI(a[2]-a[1]);}else{const d=wrapPI(a[2]-a[0]);L.del=d;const re=l[0]+l[2]*cos(d),im=l[2]*sin(d);L.L=Math.hypot(re,im);L.psi=Math.atan2(im,re);L.sg=Math.sign(wrapPI(a[1]-(a[0]+L.psi)))||-1;}
      return L;};
    this.legs=this.bird?[mk('hl',1,false),null,mk('hl',-1,false),null]:[mk('hl',1,false),mk('fl',1,true),mk('hl',-1,false),mk('fl',-1,true)];
    const f=this.legs[1]||this.legs[0],hl=this.legs[0];this.legF=f.S[1];this.legH=hl.S[1];this.hip=(this.legF+this.legH)/2;
    // posizione neutra del piede
    for(const L of this.legs)if(L){const reach=L.fore?(L.l[0]*.90+L.l[1]+L.l[2]):0;L.x0=L.S[0]+(L.fore?(c.fx||.0):(c.hx||-.03))*this.hip;}
    this.xf=f.S[0];this.xh=hl.S[0];this.mid=B[this.sp[this.sp.length-1]].a;
    this.solveNeck();}
  noseAt(dn,dh){const B=this.B;let p=B[this.nk.length?this.nk[0]:this.head].a.slice();const n=this.nk.length;for(let i=0;i<n;i++){const b=B[this.nk[i]],d=dn*(i===0?.45:1);const dx=b.b[0]-b.a[0],dy=b.b[1]-b.a[1];p=[p[0]+dx*cos(d)-dy*sin(d),p[1]+dx*sin(d)+dy*cos(d)];}
    const b=B[this.head],dx=b.b[0]-b.a[0],dy=b.b[1]-b.a[1];return[p[0]+dx*cos(dh)-dy*sin(dh),p[1]+dx*sin(dh)+dy*cos(dh)];}
  solveNeck(){const B=this.B,c=this.cfg;const nb=B[this.nk[0]].a,hb=B[this.head].a;this.nkA=Math.atan2(hb[1]-nb[1],hb[0]-nb[0]);this.hdA=B[this.head].ang;
    const abs=(n,hd)=>({dn:n*D2R-this.nkA,dh:hd*D2R-this.hdA});const N=c.neck||{};
    this.pn={normal:N.n?abs(...N.n):{dn:0,dh:0},alert:N.a?abs(...N.a):{dn:.25,dh:.1},run:N.r?abs(...N.r):{dn:-.05,dh:.05},low:N.l?abs(...N.l):{dn:-.5,dh:-.1}};
    // testa a terra: abbassa il collo fino a un limite anatomico, poi inclina il tronco
    const solve=(ty,hd)=>{const dh=hd*D2R-this.hdA,mn=(N.m===undefined?-62:N.m)*D2R-this.nkA;let a=mn,b=.8;if(this.noseAt(mn,dh)[1]<ty){for(let i=0;i<30;i++){const m=(a+b)/2;if(this.noseAt(m,dh)[1]>ty)b=m;else a=m;}}else b=a;
      const p=this.noseAt((a+b)/2,dh),def=p[1]-ty,rx=p[0]-this.mid[0];const pit=def>.002?-Math.asin(clamp(def/Math.max(Math.hypot(rx,p[1]-this.mid[1]),.1),0,.30)):0;return{dn:(a+b)/2,dh,p:pit};};
    this.pn.graze=solve(.03*this.md.h,N.g||-62);this.pn.drink=solve(.0,N.d||-52);this.pn.lie=N.lie?abs(...N.lie):{dn:this.pn.normal.dn+.12,dh:this.pn.normal.dh};this.pn.browse=N.b?abs(...N.b):this.pn.alert;}
  // andatura per velocita': numero di Froude v^2/(g*anca)
  gaitFor(v,run){const c=this.cfg,fr=v*v/(9.81*this.hip);const set=c.gaits||['walk','trot','gallop'];if(run&&set[3])return set[3];if(fr<(c.fr1||.5))return set[0];if(fr<(c.fr2||2.3))return set[1];return set[2];}
  stride(v){const fr=v*v/(9.81*this.hip);const rel=Math.max(.75,2.3*Math.pow(Math.max(fr,.004),.3));return rel*this.hip*(this.cfg.strideK||1);}
}
export class Pose{
  constructor(sp){this.s=sp;this.out=new Float32Array(sp.N*12);this.org=new Float64Array(sp.N*3);this.rot=new Float64Array(sp.N*9);
    this.ph=Math.random();this.v=0;this.off=[0,.25,.5,.75];this.duty=.64;this.g=0;this.act=0;this.t=Math.random()*100;this.seed=Math.random()*1000;this.np=0;
    this.dn=sp.pn.normal.dn;this.dh=sp.pn.normal.dh;this.lookY=0;this.lookP=0;this.lie=0;this.tailUp=0;this.bend=0;this.slope=0;this.fy=[0,0,0,0];this.pitch=0;this.kneel=0;this.earF=0;this.crouch=0;this.turn=0;this.gait='walk';this.trunkUp=0;this.flap=0;this.hopY=0;}
  setNeck(name,k,dt,extra){const p=this.s.pn[name]||this.s.pn.normal,a=1-Math.exp(-dt*k);this.dn+=(p.dn+(extra||0)-this.dn)*a;this.dh+=(p.dh-this.dh)*a;this.np+=((p.p||0)-this.np)*a;}
  // avanza il ciclo del passo
  step(dt,v,yawRate,run){const s=this.s;this.t+=dt;this.v=v;this.turn+=((yawRate||0)-this.turn)*Math.min(1,dt*4);const tv=Math.abs(this.turn)*(s.xf-s.xh)*.55;const ve=Math.max(v,tv*.8);
    const gn=s.gaitFor(v,run),G=GAITS[gn];this.gait=gn;const k=1-Math.exp(-dt*5);for(let i=0;i<4;i++){let d=G.off[i]-this.off[i];d-=Math.round(d);this.off[i]+=d*k;}
    let fr=v*v/(9.81*s.hip);let duty=G.duty;if(!G.g)duty=clamp(G.duty+.06-.10*Math.min(1,fr/ .6),s.bird?.28:.4,.74);this.duty+=(duty-this.duty)*k;this.g+=(G.g-this.g)*k;
    const lam=s.stride(Math.max(ve,.05));const f=clamp(ve/lam,0,s.cfg.fmax||4.5);this.lam=lam;this.f=Math.max(f,ve>.03?.28/Math.sqrt(s.hip):0);this.ph=frac(this.ph+dt*this.f);
    const ta=ve>.03?clamp(ve/(.35*Math.sqrt(s.hip)),0,1):0;this.act+=(ta-this.act)*(1-Math.exp(-dt*4));}
  R(i,m,ox,oy,oz){const o=this.out,k=i*12,a=this.s.B[i].a;const r=this.rot,j=i*9;for(let q=0;q<9;q++)r[j+q]=m[q];this.org[i*3]=ox;this.org[i*3+1]=oy;this.org[i*3+2]=oz;
    for(let q=0;q<3;q++){const A=m[q*3],B=m[q*3+1],C=m[q*3+2];o[k+q*4]=A;o[k+q*4+1]=B;o[k+q*4+2]=C;o[k+q*4+3]=(q===0?ox:q===1?oy:oz)-(A*a[0]+B*a[1]+C*a[2]);}}
  xf(i,p){const o=this.out,k=i*12;return[o[k]*p[0]+o[k+1]*p[1]+o[k+2]*p[2]+o[k+3],o[k+4]*p[0]+o[k+5]*p[1]+o[k+6]*p[2]+o[k+7],o[k+8]*p[0]+o[k+9]*p[1]+o[k+10]*p[2]+o[k+11]];}
  compute(){
    const s=this.s,B=s.B,c=s.cfg,H=s.hip,ph=this.ph,act=this.act,g=this.g,t=this.t,L=this.lie,off=this.off,duty=this.duty;
    const ampS=(c.bob||.016)*H*(1+ (this.gait==='trot'?1.2:0)),ampG=(c.gbob||.075)*H;
    const ch=s.bird?0:(off[0]+off[2]+(off[2]<off[0]-.5?1:0))/2+duty/2,cf=(off[1]+off[3])/2+duty/2;
    const yG=(o,cc)=>(1-g)*-ampS*cos(2*TAU*(ph-o))-g*ampG*cos(TAU*(ph-cc));
    let yh=act*yG(off[0],ch),yf=act*yG(s.bird?off[0]:off[1],cf);if(this.gait==='pronk'){const u=-cos(TAU*(ph-.15));yh=yf=act*H*.55*Math.max(0,u);}
    const flex=act*g*(c.flex||.10)*cos(TAU*(ph-.93));
    const lieDrop=L*Math.max(0,s.belly-(c.lieH||.02)*s.md.h);const kn=this.kneel;yf-=kn*s.legF*.30;yh-=0;const cr=this.crouch*H*.22;
    const yaw=this.bend;const pit=Math.atan2(yf-yh,s.xf-s.xh)*(s.bird?.0:1)+this.slope*.85+this.pitch+this.np-L*(c.liePitch||0);const dy=(yf+yh)/2-lieDrop-cr;
    const m=s.mid,cp=cos(pit),sp=sin(pit);
    // tronco
    const br=1+.010*sin(t*(c.breath||1.5));
    const trunkP=(p)=>{const x=p[0]-m[0],y=p[1]-m[1];return[m[0]+x*cp-y*sp,m[1]+x*sp+y*cp+dy,p[2]];};
    const M=[];const cb=s.cb;
    for(let i=0;i<s.sp.length;i++){const id=s.sp[i],b=B[id];const last=id===cb&&s.sp.length>1;const a=pit+(last?flex:-flex)*(s.sp.length>1?1:0),yy=last?yaw*.5:-yaw*.5;const ca=cos(a),sa=sin(a),cy=cos(yy),sy=sin(yy);
      const mt=[cy*ca,-cy*sa,-sy*br, sa,ca,0, sy*ca,-sy*sa,cy*br];const mm=trunkP(m);const dx=b.a[0]-m[0],ddy=b.a[1]-m[1],dz=b.a[2];
      this.R(id,mt,mm[0]+mt[0]*dx+mt[1]*ddy+mt[2]*dz,mm[1]+mt[3]*dx+mt[4]*ddy,mm[2]+mt[6]*dx+mt[7]*ddy+mt[8]*dz);}
    // collo e testa
    const nodS=(c.nod||.045)*act*(1-g)*cos(2*TAU*(ph-off[1]-.06)),nodG=(c.gnod||.13)*act*g*cos(TAU*(ph-cf-.02));const idle=sin(t*.7+this.seed)*.018+sin(t*.31+this.seed*2)*.022;
    const dn=this.dn+(nodS+nodG)*(this.dn<-.8?.3:1)+idle*(1-act*.5)-(pit-this.np)*.5+this.np*.8,dh=this.dh-(nodS+nodG)*.5+idle*.6-(pit-this.np)*.4+this.lookP;let q=cb,pp=this.xf(cb,B[s.nk.length?s.nk[0]:s.head].a);const nn=s.nk.length;
    for(let i=0;i<nn;i++){const id=s.nk[i],b=B[id];const d=dn*(i===0?.45:1),y=yaw*.7+this.lookY*(i+1)/(nn+1)*(c.neckYaw||.75);const cd=cos(d),sd=sin(d),cy=cos(y),sy=sin(y);const mt=[cy*cd,-cy*sd,-sy,sd,cd,0,sy*cd,-sy*sd,cy];this.R(id,mt,pp[0],pp[1],pp[2]);pp=this.xf(id,b.b);}
    {const id=s.head,y=yaw*.7+this.lookY,cd=cos(dh),sd=sin(dh),cy=cos(y),sy=sin(y),r=(this.roll||0),cr=cos(r),sr=sin(r);
      // Ry * Rz * Rx
      const A=[cy*cd,-cy*sd,-sy,sd,cd,0,sy*cd,-sy*sd,cy];const mt=[A[0],A[1]*cr+A[2]*sr,-A[1]*sr+A[2]*cr,A[3],A[4]*cr+A[5]*sr,-A[4]*sr+A[5]*cr,A[6],A[7]*cr+A[8]*sr,-A[7]*sr+A[8]*cr];this.R(id,mt,pp[0],pp[1],pp[2]);}
    // orecchie
    for(const [nm,sg] of [['ear',1],['earB',-1]]){const id=s.ix[nm];if(id===undefined)continue;const o=this.xf(s.head,B[id].a);const fl=Math.max(0,sin(t*1.1*(1+.1*sg)+this.seed*sg))**24;const fan=(c.fan||0)*(.5+.5*sin(t*(c.fanHz||2.1)))*(.35+.65*this.flap)+this.flap*(c.fan?0.5:0);const a=sg*(fl*.5*sin(t*30)+fan)+0,e=this.earF*.35;const ca=cos(a),sa=sin(a),ce=cos(e),se=sin(e);
      const Y=c.fan?[ca,0,-sa,0,1,0,sa,0,ca]:[ce,-se,0,se*ca,ce*ca,-sa,se*sa,ce*sa,ca];const h=s.head*9,r=this.rot,mt=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)mt[i*3+j]=r[h+i*3]*Y[j]+r[h+i*3+1]*Y[3+j]+r[h+i*3+2]*Y[6+j];this.R(id,mt,o[0],o[1],o[2]);}
    // proboscide
    if(s.trunk.length){let o=this.xf(s.head,B[s.trunk[0]].a);const n=s.trunk.length;let acc=dh*.9;for(let i=0;i<n;i++){const id=s.trunk[i];const sw=.05*(i+1)*sin(t*1.1-i*.7+this.seed)+act*.05*(i+1)*sin(TAU*ph-i*.6);const cu=this.trunkUp;acc+=sw*.5+cu*(i+1)*.42*(cu>0?1:.7);const y=this.lookY+.10*(i+1)*sin(t*.8+i*.5+this.seed);const cd=cos(acc),sd=sin(acc),cy=cos(y),sy=sin(y);this.R(id,[cy*cd,-cy*sd,-sy,sd,cd,0,sy*cd,-sy*sd,cy],o[0],o[1],o[2]);o=this.xf(id,B[id].b);}}
    // coda
    if(s.tail.length){let par=s.sp[0],o=this.xf(par,B[s.tail[0]].a);let ay=0,ap=pit;const n=s.tail.length;const sw=(c.swish===undefined?1:c.swish)*(.25+.75*Math.max(0,sin(t*.23+this.seed)));for(let i=0;i<n;i++){const id=s.tail[i];ay+=(.30*sw*sin(t*2.3-i*.9+this.seed)+(act*.08*sin(TAU*ph-i)))*(s.bird?.12:1);ap+=-this.tailUp*(i===0?1:.12)+.04*sin(t*1.3-i+this.seed)*(s.bird?.2:1)+act*g*.12*sin(TAU*ph-i*.8);const cd=cos(ap),sd=sin(ap),cy=cos(ay),sy=sin(ay);this.R(id,[cy*cd,-cy*sd,-sy,sd,cd,0,sy*cd,-sy*sd,cy],o[0],o[1],o[2]);o=this.xf(id,B[id].b);}}
    // zampe con cinematica inversa
    const S=this.v>0.01?this.v*duty/Math.max(this.f,.05):0;const lift=(c.lift||.13)*H*(1+.9*g)*act,toeK=c.toe===undefined?1:c.toe,kap=(c.kap||62)*D2R*(1+.55*g);
    for(let li=0;li<4;li++){const G=s.legs[li];if(!G)continue;const p=frac(ph-off[li]);let x,y=0,tau=0,fx=0;
      if(p<duty){const u=p/duty;x=S*(.5-u);tau=-Math.max(0,(u-.68)/.32)*34*D2R*toeK*act*Math.min(1,S/(H*.5));fx=0;}
      else{const u=(p-duty)/(1-duty),u2=u*u,u3=u2*u;const mm=-S/duty*(1-duty)*.55;x=(2*u3-3*u2+1)*(-S/2)+(u3-2*u2+u)*mm+(-2*u3+3*u2)*(S/2)+(u3-u2)*mm;y=lift*Math.pow(sin(PI*Math.pow(u,.82)),1.25);
        const e=sin(PI*clamp(u/.72,0,1));tau=-(34*(1-smooth(0,.35,u))+52*e)*D2R*toeK*act*Math.min(1,S/(H*.5)+.15)+ (u>.8?6*D2R*(u-.8)*5:0);fx=Math.pow(sin(PI*Math.pow(u,.72)),1.4)*act;}
      const so=this.xf(G.fore?cb:s.sp[0],G.S);const tx=G.x0+x+dyOff(G,this)+(G.fore?kn*H*-.12:0),gy=this.fy[li];const ty=G.Ty+y+gy;
      let l=G.l,a=G.a,a0,a1,a2,a3;
      a3=a[3]+tau;const cT=cos(tau),sT=sin(tau);const Fx=tx-(G.ft[0]*cT-G.ft[1]*sT),Fy=ty-(G.ft[0]*sT+G.ft[1]*cT);let dx=Fx-so[0],dyy=Fy-so[1];let D=Math.hypot(dx,dyy),th=Math.atan2(dyy,dx);
      if(G.fore){const rho=G.rho*.35*(1-fx)-kap*fx;const re=l[1]+l[2]*cos(rho),im=l[2]*sin(rho),d2=Math.hypot(re,im),om=Math.atan2(im,re);D=clamp(D,Math.abs(l[0]-d2)*1.02+.001,(l[0]+d2)*.9995);const A=Math.acos(clamp((l[0]*l[0]+D*D-d2*d2)/(2*l[0]*D),-1,1));a0=th-A;const ex=l[0]*cos(a0),ey=l[0]*sin(a0);const ef=Math.atan2(sin(th)*D-ey,cos(th)*D-ex);a1=ef-om;a2=a1+rho;}
      else{D=clamp(D,Math.abs(G.L-l[1])*1.02+.001,(G.L+l[1])*.9995);const A=Math.acos(clamp((G.L*G.L+D*D-l[1]*l[1])/(2*G.L*D),-1,1));const f1=th-G.sg*A;const vx=G.L*cos(f1),vy=G.L*sin(f1);a1=Math.atan2(sin(th)*D-vy,cos(th)*D-vx);a0=f1-G.psi;a2=a0+G.del;}
      if(c.flip){const w=c.flip*act*sin(TAU*(ph-off[li]));a0=a[0]+pit+w;a1=a[1]+pit+w*1.15;a2=a[2]+pit+w*1.3;a3=a[3]+pit+w*1.4;}
      else if(L>0){const P=G.fore?(c.cat?LIE.cf:LIE.uf):(c.cat?LIE.ch:LIE.uh);const k=smooth(0,1,L);a0+=wrapPI(P[0]*D2R-a0)*k;a1+=wrapPI(P[1]*D2R-a1)*k;a2+=wrapPI(P[2]*D2R-a2)*k;a3+=wrapPI(P[3]*D2R-a3)*k;}
      if(kn>0&&G.fore){const k=smooth(0,1,kn);a0+=wrapPI(-112*D2R-a0)*k;a1+=wrapPI(-72*D2R-a1)*k;a2+=wrapPI(-172*D2R-a2)*k;a3+=wrapPI(-150*D2R-a3)*k;}
      const eta=G.s*(L*(c.cat?.10:.16)+(this.splay||0)*(G.fore?1:0));const ce=cos(eta),se=sin(eta);let o=so;const an=[a0,a1,a2,a3];
      for(let i=0;i<4;i++){const id=G.id[i],d=an[i]-a[i],cd=cos(d),sd=sin(d);this.R(id,[cd,-sd,0,ce*sd,ce*cd,se,-se*sd,-se*cd,ce],o[0],o[1],o[2]);if(i<3)o=this.xf(id,B[id].b);}
    }
    return this.out;}
}
const LIE={uf:[-122,-12,-176,-172],uh:[-22,-158,-6,-10],cf:[-122,-6,0,2],ch:[-18,-160,-4,0]};
function dyOff(G,P){return (P.sx?P.sx[G.fore?0:1]*P.s.hip:0);}
export const ANIMAL_VS=`
layout(location=0) in vec3 a_p;layout(location=1) in vec2 a_uv;layout(location=2) in vec3 a_n;layout(location=3) in float a_ao;layout(location=4) in uvec4 a_b;layout(location=5) in vec4 a_w;layout(location=6) in vec2 a_fuv;layout(location=7) in float a_fw;
uniform vec4 u_bone[132];uniform mat4 u_vp;uniform vec4 u_pos;uniform float u_yaw,u_q;
out vec2 v_uv;out vec3 v_n,v_wp;out float v_ao;out vec3 v_lp,v_f;
void main(){vec4 p=vec4(a_p*u_q,1.);vec3 P=vec3(0.),N=vec3(0.);
 for(int i=0;i<4;i++){float w=a_w[i];if(w>0.){int k=int(a_b[i])*3;vec4 r0=u_bone[k],r1=u_bone[k+1],r2=u_bone[k+2];P+=w*vec3(dot(r0,p),dot(r1,p),dot(r2,p));N+=w*vec3(dot(r0.xyz,a_n),dot(r1.xyz,a_n),dot(r2.xyz,a_n));}}
 float c=cos(u_yaw),s=sin(u_yaw);P*=u_pos.w;vec3 W=vec3(c*P.x-s*P.z,P.y,s*P.x+c*P.z)+u_pos.xyz;v_n=vec3(c*N.x-s*N.z,N.y,s*N.x+c*N.z);v_wp=W;v_uv=a_uv;v_ao=a_ao;v_lp=a_p;v_f=vec3(a_fuv,a_fw);gl_Position=u_vp*vec4(W,1.);}`;
