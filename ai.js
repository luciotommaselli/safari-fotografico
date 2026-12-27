// Comportamento: branchi, pascolo, riposo, abbeverata, allerta, fuga, minaccia, carica, caccia.
import {clamp,lerp,smooth} from './gl.js';
import {COR} from './species.js';
import {Pose} from './rig.js';
import {HS} from './world.js';
import {WING,takeoff,thinkAir,moveAir} from './fly.js';
const PI=Math.PI,TAU=2*PI,hyp=Math.hypot,R=Math.random;
const rnd=(a,b)=>a+(b-a)*R(),wrap=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI;};
let UID=1;
export class Animal{
  constructor(sim,d,rig,herd,x,z,o={}){this.id=UID++;this.sim=sim;this.d=d;this.sp=rig;this.herd=herd;this.x=x;this.z=z;this.th=o.th===undefined?R()*TAU:o.th;this.sc=(o.sc||1)*rnd(.95,1.05);this.young=!!o.young;this.tint=d.tint?d.tint.slice():null;{const k=rnd(.92,1.06),c=COR[d.rig||d.id]||[1,1,1,1],t=this.tint||[1,1,1,1];this.tint=[c[0]*t[0]*k,c[1]*t[1]*k,c[2]*t[2]*k,c[3]*t[3]];}
    this.pose=new Pose(rig);this.v=0;this.wv=0;this.wth=this.th;this.aw=0;this.st='idle';this.t=rnd(0,3);this.act='idle';this.lie=0;this.wLie=0;this.kneel=0;this.neck='normal';this.nk=2;this.look=0;this.lookW=0;this.run=false;this.y=sim.w.height(x,z);this.gy=this.y;this.dist=99;this.lod=1;this.shd=1;this.fl=0;this.ch=0;this.yr=0;this.sl=0;this.frame=(R()*8)|0;this.L=rig.md.len*this.sc;this.swim=0;this.tailU=0;this.alarm=0;this.cd=0;this.stuck=0;this.air=0;this.fk=0;this.rl=0;this.wp=0;this.vy=0;this.hid=false;this.can=!!WING[rig.id]&&!d.nofly;}
  set(st,t){this.st=st;this.t=t===undefined?rnd(4,10):t;}
}
class Herd{constructor(sim,d,list){this.sim=sim;this.d=d;this.a=list;this.mode='graze';this.t=rnd(20,90);this.goal=null;this.gx=0;this.gz=0;this.center();this.home=[this.cx,this.cz];this.thirst=rnd(0,1);}
  center(){let x=0,z=0,n=0;for(const a of this.a){x+=a.x;z+=a.z;n++;}this.cx=x/n;this.cz=z/n;}}
export class Sim{
  constructor(world,time,hooks={}){this.w=world;this.time=time;this.herds=[];this.animals=[];this.hooks=hooks;this.t=0;this.hunt=null;this.nextHunt=rnd(35,80);this.tk=0;}
  addGroup(d,rig,n,x,z,o={}){const l=[];const H=new Herd(this,d,[{x,z}]);for(let i=0;i<n;i++){let px=x,pz=z;for(let k=0;k<14;k++){const r=Math.sqrt(R())*(d.R||10)*(n>1?1:0),a=R()*TAU;px=x+Math.cos(a)*r;pz=z+Math.sin(a)*r;if(this.ok(px,pz,d))break;}
      const young=d.young&&n>2&&i>=n-Math.max(1,Math.round(n*d.young));const a=new Animal(this,d,rig,H,px,pz,{sc:(d.sc||1)*(young?rnd(.5,.72):1),young,th:o.th});l.push(a);this.animals.push(a);}
    H.a=l;H.center();H.home=[x,z];this.herds.push(H);this.newMode(H,true);for(const a of l){this.pick(a);a.t*=R();if(a.wLie){a.lie=1;}}return H;}
  ok(x,z,d){const w=this.w;if(Math.max(Math.abs(x),Math.abs(z))>HS-16)return false;const dp=w.depth(x,z);if(d.wade)return dp>.02&&dp<d.wade;if(d.coast&&dp<-3.2)return false;if(d.kind==='hippo'||d.kind==='croc'||d.kind==='seal')return dp<1.9;if(dp>-.25)return false;for(const o of w.near(x,z,3))if(!o.soft&&hyp(o.x-x,o.z-z)<o.r+.8)return false;return true;}
  day(d){const t=this.time;return d.act?(d.act[t]===undefined?.5:d.act[t]):.6;}
  newMode(h,first){const d=h.d,ac=this.day(d),r=R();h.t=rnd(30,90);h.goal=null;const w=this.w;
    if(d.kind==='hippo'){h.mode=this.time==='notte'?'graze':'water';h.t=1e9;return;}
    if(d.kind==='croc'||d.kind==='seal'){h.mode='bask';h.t=1e9;return;}
    if(r>ac){h.mode='rest';h.t=rnd(60,180);const tr=this.shadeNear(h.cx,h.cz,45);if(tr&&d.shade&&!first)h.goal=[tr.x+rnd(-3,3),tr.z+rnd(-3,3)];return;}
    h.thirst+=rnd(.05,.3);const wt=w.b.water&&w.b.water[0];
    if(!first&&h.thirst>1&&wt&&!d.nodrink){h.thirst=0;const s=this.shore(h.cx,h.cz);if(s){h.mode='drink';h.goal=s;h.t=160;return;}}
    if(!first&&d.flies&&h.a[0].can&&R()<d.flies&&takeoff(this,h,null,'move'))return;
    if(!first&&R()<.42){h.mode='travel';h.t=rnd(30,70);for(let i=0;i<12;i++){const a=R()*TAU,l=rnd(35,(d.roam||90));const x=clamp(h.home[0]+Math.cos(a)*l,-HS+45,HS-45),z=clamp(h.home[1]+Math.sin(a)*l,-HS+45,HS-45);if(this.ok(x,z,d)&&hyp(x-h.cx,z-h.cz)>18){h.goal=[x,z];break;}}return;}
    h.mode=d.kind==='cat'?'prowl':'graze';}
  shadeNear(x,z,r){let b=null,m=r;for(const o of this.w.near(x,z,r))if(o.tree&&o.h>4){const d=hyp(o.x-x,o.z-z);if(d<m){m=d;b=o;}}return b;}
  shore(x,z){const w=this.w,wt=w.b.water[0];const n=Math.max(8,Math.round(TAU*wt[2]/8));let b=null,m=1e9;for(let i=0;i<n;i++){const a=i/n*TAU;let px=wt[0],pz=wt[1];for(let r=wt[2]*.3;r<wt[2]*1.7;r+=1.2){px=wt[0]+Math.cos(a)*r;pz=wt[1]+Math.sin(a)*r;if(w.depth(px,pz)<.12)break;}if(Math.max(Math.abs(px),Math.abs(pz))>HS-20)continue;const d=hyp(px-x,pz-z)*rnd(.9,1.25);if(d<m&&w.depth(px,pz)>-.3){m=d;b=[px,pz,a];}}return m<330?b:null;}
  // scelta dell'attivita' individuale
  pick(a){const h=a.herd,d=a.d,m=h.mode;a.wLie=0;a.run=false;a.neck='normal';a.nk=2;a.wv=0;const lead=h.a[0],off=hyp(a.x-h.cx,a.z-h.cz);
    if(m==='flee')return;
    if(m==='water'||m==='bask'){a.set(m,rnd(6,24));return;}
    if(h.goal&&(m==='travel'||m==='drink'||m==='rest')){a.set('go',3);return;}
    if(m==='rest'){const l=(d.lie||0);if(R()<l){a.set('lie',rnd(30,120));a.wLie=1;a.neck='lie';}else{a.set('stand',rnd(8,26));}return;}
    if(d.kind==='cat'||d.kind==='bear'){const r=R();if(r<.42){a.set('stroll',rnd(5,14));a.wth=this.dirTo(a,off>(d.R||8)*1.3?[h.cx,h.cz]:null);a.wv=d.walk*rnd(.8,1);a.neck=R()<.3?'low':'normal';}else if(r<.72){a.set('scan',rnd(4,9));a.neck='alert';}else if(r<.9&&d.lie){a.set('lie',rnd(20,60));a.wLie=1;a.neck='lie';}else a.set('stand',rnd(3,8));return;}
    // erbivori
    if(off>(d.R||10)*1.25&&R()<.8){a.set('stroll',rnd(4,9));a.wth=this.dirTo(a,[h.cx,h.cz]);a.wv=d.walk*.85;return;}
    const r=R();if(r<.66){a.set('graze',rnd(9,28));a.neck=d.browse&&R()<d.browse?'browse':'graze';a.nk=1.7;a.gt=rnd(1,4);if(a.neck==='browse'){const t=this.shadeNear(a.x,a.z,16);if(t&&hyp(t.x-a.x,t.z-a.z)>t.h*.42+1){a.set('stroll',7);a.wth=Math.atan2(t.z-a.z,t.x-a.x);a.wv=d.walk*.7;a.neck='normal';}}}
    else if(r<.80){a.set('stand',rnd(3,8));a.neck=R()<.35?'alert':'normal';}
    else if(r<.95){a.set('stroll',rnd(3,8));a.wth=a.th+rnd(-1.3,1.3);a.wv=d.walk*rnd(.6,.95);}
    else if(d.lie&&R()<d.lie){a.set('lie',rnd(25,70));a.wLie=1;a.neck='lie';}else a.set('stand',4);}
  dirTo(a,p){if(!p){const h=a.herd;const e=(d=>d>1?Math.atan2(h.home[1]-a.z,h.home[0]-a.x):a.th)(hyp(h.home[0]-a.x,h.home[1]-a.z)/(a.d.roam||80));return e+rnd(-.8,.8);}return Math.atan2(p[1]-a.z,p[0]-a.x);}
  alarmHerd(h,src,px,pz,why){if(h.mode==='flee'||h.mode==='air')return;const d=h.d;if(d.burrow){this.dive(h,src);return;}if(src.can&&takeoff(this,h,{x:px,z:pz},'player')){if(this.hooks.flee&&why==='player')this.hooks.flee(h);return;}h.mode='flee';h.t=rnd(9,16);h.goal=null;const ax=Math.atan2(h.cz-pz,h.cx-px);h.fa=ax+rnd(-.35,.35);for(const a of h.a){const l=a===src?0:hyp(a.x-src.x,a.z-src.z)/ (d.kind==='mega'?14:38)+rnd(0,.35);a.set('flee',l);a.fl=rnd(9,16);a.wLie=0;a.neck='alert';a.nk=6;}
    if(this.hooks.flee&&why==='player')this.hooks.flee(h);
    // l'allarme si propaga alle specie vicine
    for(const g of this.herds)if(g!==h&&g.mode!=='flee'&&g.d.kind==='prey'&&d.kind==='prey'&&hyp(g.cx-h.cx,g.cz-h.cz)<45)for(const a of g.a)a.aw=Math.min(.75,a.aw+.45);}
  // percezione del visitatore: vista, udito, odore portato dal vento
  sense(a,P,dt){if(a.air||a.hid){a.aw=0;return;}const d=a.d,dx=P.x-a.x,dz=P.z-a.z,D=a.per?hyp(a.dist,(a.y-a.gy)*1.6):a.dist,jeep=P.mode==='jeep',fd=jeep?d.fj:d.fd;if(!fd||D>fd*3.2+12){a.aw=Math.max(0,a.aw-dt*.09);return;}
    const S=fd*2.5;let vis=clamp(1.12-D/S,0,1);vis*=vis;const sp=P.speed;let m;if(jeep)m=sp<.4?.10:sp<2.6?.34:sp<6?.85:1.7;else m=(sp<.15?.13:sp<1.0?.42:sp<2.1?1:2.1)*(P.crouch?.52:1);
    let ang=Math.abs(wrap(Math.atan2(dz,dx)-a.th-a.pose.lookY));let f=ang<2.2?1:ang<2.7?.5:.16;if(d.kind==='cat'||d.kind==='bear')f=ang<1.2?1:ang<1.9?.5:.15;if(a.neck==='graze'||a.neck==='drink')f*=.55;if(a.st==='lie')f*=.6;const night=this.time==='notte'?.7:1;let cov=1;if(!jeep)cov=P.cover;
    const see=vis*m*f*cov*night;const hear=(jeep?(sp>.4?.05+sp*.022:0):(sp>2.2?.5:sp>1.2?.12:sp>.2?.02:0)*(P.crouch?.4:1))*clamp(1.5-D/(fd*1.25),0,1);
    const wd=this.w.wind,wa=wd.a,sc=Math.max(0,(-dx*Math.cos(wa)-dz*Math.sin(wa))/D);const smell=jeep?0:sc>.6?(sc-.6)*.42*clamp(1.35-D/(fd*2.2),0,1):0;
    let r=(see*1.05+hear+smell)*(d.shy||1);if(D<fd*.30&&f>.2)r+=jeep?.12:.55*m+.12;if(r<.035)a.aw=Math.max(0,a.aw-dt*.075);else a.aw=Math.min(1.4,a.aw+r*dt);a.seen=see;}
  danger(a,P,dt){const g=a.d.danger;if(!g)return false;const jeep=P.mode==='jeep',lim=jeep?g.j:g.f;if(!lim||a.young)return false;if(a.cd>0)return false;if(a.dist<lim&&a.aw>.45&&P.safe<=0){a.herd.mode==='flee';a.set('warn',rnd(1.6,2.8));a.ch=0;a.neck=g.low?'low':'alert';a.nk=5;a.wLie=0;if(this.hooks.warn)this.hooks.warn(a);return true;}return false;}
  update(dt,P){this.t+=dt;this.tk++;const w=this.w;P.cover=1;if(P.mode!=='jeep'){for(const o of w.near(P.x,P.z,3.5))if(o.cover>.3&&(o.h>.9||P.crouch)&&hyp(o.x-P.x,o.z-P.z)<o.r+2.4)P.cover=Math.min(P.cover,1-o.cover*.62);const g=w.b.grassTex?w.zoneAt(P.x,P.z,0):0;if(P.crouch)P.cover*=1-.45*clamp(g,0,1);}
    for(const h of this.herds){h.center();h.t-=dt;let D=hyp(h.cx-P.x,h.cz-P.z);h.dist=D;if(h.t<0&&(h.perch||h.sky||h.d.burrow))h.t=rnd(40,90);if(h.t<0){if(h.mode==='flee'){const od=hyp(h.cx-h.home[0],h.cz-h.home[1]);if(od>140)h.home=[lerp(h.cx,h.home[0],.35),lerp(h.cz,h.home[1],.35)];h.mode=h.d.kind==='cat'?'prowl':'graze';h.t=rnd(20,50);for(const a of h.a)if(a.st!=='flee')this.pick(a);}else{this.newMode(h);}}
      if(h.goal&&!h.perch&&(h.mode==='travel'||h.mode==='rest')&&hyp(h.goal[0]-h.cx,h.goal[1]-h.cz)<(h.d.R||8)*.8+4){h.goal=null;if(h.mode==='travel'){h.mode='graze';h.t=rnd(30,80);}for(const a of h.a)this.pick(a);}}
    this.huntUpdate(dt,P);
    for(const a of this.animals){a.dist=hyp(a.x-P.x,a.z-P.z);if((this.tk+a.id)%4===0)this.sense(a,P,dt*4);if(a.cd>0)a.cd-=dt;this.think(a,dt,P);this.move(a,dt,P);}}
  // suricati: in piedi attorno alla tana, spariscono sotto terra e riemergono uno alla volta
  dive(h,src){if(h.dv>0)return;h.dv=1;for(const a of h.a){a.set('dive',a===src?0:hyp(a.x-src.x,a.z-src.z)/6+rnd(0,.5));a.aw=1;}if(this.hooks.flee)this.hooks.flee(h);}
  burrow(a,dt,P){const h=a.herd;a.wv=0;a.lookAt=null;if(a.sink===undefined)a.sink=0;if(a.st==='dive'){a.neck='low';a.nk=8;if(a.t<0){a.sink=Math.min(1,a.sink+dt*2.6);a.hid=a.sink>=1;if(a.hid&&h.a.every(b=>b.hid)){h.dv=0;a.set('under',0);for(const b of h.a)b.set('under',rnd(14,26)+R()*8);}}return;}
    if(a.st==='under'){a.hid=true;a.aw=0;if(a.t<0){if(h.dist<a.d.fd*1.25)a.t=rnd(5,10);else{a.hid=false;a.set('rise',2);}}return;}
    if(a.st==='rise'){a.sink=Math.max(0,a.sink-dt*1.1);a.neck='alert';if(a.sink<=0)a.set('scan',rnd(5,12));return;}
    if(a.aw>=1){this.dive(h,a);return;}if(a.aw>.42){a.lookAt=P;a.neck='alert';a.nk=6;return;}a.lookW=Math.sin(this.t*.6+a.id*1.9)*1.1;a.neck=Math.sin(this.t*.23+a.id)>.75?'low':'alert';a.nk=3;if(a.t<0){a.set('scan',rnd(4,12));a.wth=a.th+rnd(-1.6,1.6);}}
  think(a,dt,P){const d=a.d,h=a.herd;if(d.burrow){a.t-=dt;return this.burrow(a,dt,P);}if(a.air||a.st==='perched'||a.st==='takeoff')return thinkAir(this,a,dt,P);a.t-=dt;const st=a.st;
    if(st==='warn'||st==='charge'||st==='mock'||st==='stalk'||st==='chase'||st==='back'||st==='brake')return this.combat(a,dt,P);
    if(a.aw>.45&&this.danger(a,P,dt))return;
    if(d.kind==='croc'||d.kind==='seal')return this.amph(a,dt,P);
    if(st==='flee'){if(a.t>0){a.wv=0;return;}a.fl-=dt;a.run=true;a.neck='run';a.nk=4;const far=a.dist>Math.max(d.fd*1.9,55)&&a.fl<4;const fast=d.run*(a.young?.92:1);a.wv=fast*(d.pronk&&a.fl>9?.55:1);a.pronk=d.pronk&&a.fl>9;a.wth=h.fa+Math.sin(this.t*.7+a.id)*.22+(hyp(a.x-h.cx,a.z-h.cz)>(d.R||10)*1.6?wrap(Math.atan2(h.cz-a.z,h.cx-a.x)-h.fa)*.35:0);
      const e=Math.max(Math.abs(a.x),Math.abs(a.z));if(e>HS-60)h.fa=Math.atan2(-a.z,-a.x)+rnd(-.5,.5);
      if(a.fl<=0||far){a.pronk=false;a.set('lookback',rnd(4,8));a.wv=0;a.neck='alert';a.aw=.42;a.run=false;}return;}
    if(st==='lookback'){a.wv=0;a.lookAt=P;a.wth=Math.abs(wrap(Math.atan2(P.z-a.z,P.x-a.x)-a.th))>1.9?Math.atan2(P.z-a.z,P.x-a.x)+(a.id%2?1.2:-1.2):a.th;if(a.t<0){a.lookAt=null;this.pick(a);}return;}
    if(a.aw>=1){if(d.kind==='mega'||d.stand){// i giganti si allontanano con calma
        if(a.dist<(P.mode==='jeep'?(d.bj||0):(d.bolt||0))&&!a.cd){this.alarmHerd(h,a,P.x,P.z,'player');return;}}else{this.alarmHerd(h,a,P.x,P.z,'player');return;}}
    if(a.aw>.42&&st!=='alert'&&st!=='go'||a.aw>.62&&st!=='alert'){a.prev=st;a.set('alert',rnd(3,6));a.wv=0;a.neck=st==='lie'&&a.lie>.5?'lie':'alert';a.nk=5;a.lookAt=P;a.wth=a.th;return;}
    if(st==='alert'){a.lookAt=P;a.wv=0;const da=wrap(Math.atan2(P.z-a.z,P.x-a.x)-a.th);if(Math.abs(da)>1.5&&a.lie<.5)a.wth=a.th+Math.sign(da)*(Math.abs(da)-1.2);if(a.aw<.3&&a.t<0){a.lookAt=null;this.pick(a);}else if(a.t<0)a.t=1;return;}
    a.lookAt=null;
    if(st==='go'){const g=h.goal;if(!g){this.pick(a);return;}const i=h.a.indexOf(a);let tx=g[0],tz=g[1];if(h.mode==='drink'&&g[2]!==undefined){const k=((i+1)>>1)*(i%2?1:-1)*(a.L*.55+.5);tx+=-Math.sin(g[2])*k;tz+=Math.cos(g[2])*k;}else if(i>0){const l=h.a[i-1];if(d.file){tx=l.x-Math.cos(l.th)*(l.L*.5+a.L*.75);tz=l.z-Math.sin(l.th)*(l.L*.5+a.L*.75);}else{const q=(i*2.4);const r=(d.R||8)*.55*Math.sqrt(i/h.a.length);tx=h.a[0].x+Math.cos(q)*r+Math.cos(h.a[0].th)*2;tz=h.a[0].z+Math.sin(q)*r;}}
      const D=hyp(tx-a.x,tz-a.z);a.wth=Math.atan2(tz-a.z,tx-a.x);a.neck='normal';const dp=w_depthAhead(this.w,a);
      if(h.mode==='drink'&&(dp>-.02||D<1.2)){a.set('drink',rnd(14,34));a.wv=0;a.neck='drink';a.nk=1.4;if(a.trunkOk===undefined)a.trunkOk=a.sp.trunk.length>0;return;}
      a.wv=d.walk*clamp(D/3,i?.0:.6,1.25);if(i>0&&D<1.4)a.wv=0;if(a.t<0)a.t=3;return;}
    if(st==='drink'){a.wv=0;if(a.t<0){a.set('stroll',rnd(6,12));a.wth=a.th+PI*(R()<.5?.8:-.8);a.wv=d.walk*.8;a.neck='normal';if(h.a.every(q=>q.st!=='drink'&&q.st!=='go'))h.t=0;}return;}
    if(st==='graze'){a.gt-=dt;if(a.gt<0){if(a.wv>0){a.wv=0;a.gt=rnd(2.5,7);}else{a.wv=d.walk*rnd(.20,.34);a.gt=rnd(1.2,3);a.wth=a.th+rnd(-.55,.55);}}}
    if(st==='water'){this.hippo(a,dt);return;}
    if(st==='bask'){a.wv=0;return;}
    if(st==='scan'){a.lookW=Math.sin(this.t*.45+a.id)*.8;}
    if(a.t<0)this.pick(a);}
  hippo(a,dt){a.hp=(a.hp===undefined?R()*20:a.hp)+dt;const w=this.w,wt=w.b.water[0];const dp=w.depth(a.x,a.z);a.neck=Math.sin(a.hp*.25+a.id)>-.3?'alert':'normal';if(a.t<0){a.t=rnd(8,26);a.wth=Math.atan2(wt[1]-a.z,wt[0]-a.x)+rnd(-1.6,1.6);a.wv=R()<.45?.45:0;}if(dp<1.05){a.wth=this.toDeep(a);a.wv=.5;}}
  // rettili e foche: sole sulla riva, scivolano in acqua se disturbati, poi tornano
  amph(a,dt,P){const d=a.d,h=a.herd,w=this.w,seal=d.kind==='seal';if(!a.hm)a.hm=[a.x,a.z,a.th];const dp=w.depth(a.x,a.z),deep=seal?1.5:1.0,st=a.st,dh=hyp(a.x-a.hm[0],a.z-a.hm[1]);
    if(st==='swim'){a.lookAt=null;a.hp=(a.hp===undefined?R()*20:a.hp)+dt;a.nk=1.5;a.neck=seal&&Math.sin(a.hp*.3+a.id)>-.3?'alert':'normal';a.t2=(a.t2||0)-dt;if(dp<deep*.8){a.wth=this.toDeep(a);a.wv=.9;}else if(a.t2<0){a.t2=rnd(5,12);a.wth=dh>30?Math.atan2(a.hm[1]-a.z,a.hm[0]-a.x):a.th+rnd(-1.3,1.3);a.wv=R()<.6?rnd(.3,.9):.12;}
      if(a.t<0){if(a.aw<.15&&a.dist>d.fd*1.4)a.set('haul',90);else a.t=8;}return;}
    if(st==='haul'){a.lookAt=null;a.run=false;a.neck='normal';a.wth=Math.atan2(a.hm[1]-a.z,a.hm[0]-a.x);a.wv=dp>.3?1.1:d.walk;if(dh<1.1||a.t<0&&dp<.05){a.wv=0;a.wth=a.hm[2];a.set('bask',rnd(20,60));}if(a.aw>.8)a.set('slip',0);return;}
    if(st==='slip'){a.lookAt=null;if(a.t>0){a.wv=0;a.neck='alert';a.nk=5;return;}a.run=true;a.wth=this.toDeep(a);a.wv=dp>.35?d.run*1.6:d.run;a.neck=seal?'run':'normal';if(dp>deep){a.run=false;a.set('swim',rnd(35,80));a.t2=0;}return;}
    if(st!=='bask')a.set('bask',rnd(4,16));a.wv=0;a.run=false;a.lookAt=null;
    if(a.aw>=1&&(!d.stand||a.dist<(P.mode==='jeep'?d.fj:d.fd)*.75)){this.slip(h,a);return;}
    if(a.aw>.42){a.neck='alert';a.nk=4;a.lookAt=P;return;}
    if(a.t<0){a.t=rnd(5,18);const r=R();a.nk=1.6;a.neck=seal?(r<.30?'alert':r<.5?'normal':'lie'):(r<.18?'alert':'lie');}}
  slip(h,src){let k=0;for(const a of h.a)if(a.st==='bask'||a.st==='haul'){k++;a.set('slip',a===src?0:hyp(a.x-src.x,a.z-src.z)/8+rnd(0,.8));a.aw=Math.max(a.aw,.6);}if(k&&this.hooks.flee)this.hooks.flee(h);}
  toLine(x,z,dep){const w=this.w,e=1.5;for(let i=0;i<90;i++){const d=w.depth(x,z)-dep;if(Math.abs(d)<.025)break;const gx=w.height(x+e,z)-w.height(x-e,z),gz=w.height(x,z+e)-w.height(x,z-e),l=hyp(gx,gz)||1,s=clamp(d*4,-1.5,1.5);x+=gx/l*s;z+=gz/l*s;}return[x,z];}
  // gruppo steso lungo la riva
  addShore(d,rig,n,x,z){const w=this.w,L=[],q=this.toLine(x,z,-.3);const e=2,gx=w.height(q[0]+e,q[1])-w.height(q[0]-e,q[1]),gz=w.height(q[0],q[1]+e)-w.height(q[0],q[1]-e),l=hyp(gx,gz)||1,tx=-gz/l,tz=gx/l;const gap=rig.md.len*(d.sc||1)*(d.id==='walrus'?.62:d.kind==='croc'?1.35:1.5);const H=new Herd(this,d,[{x:q[0],z:q[1]}]);for(let i=0;i<n;i++){const k=(i-(n-1)/2)*gap*rnd(.85,1.2);const p=this.toLine(q[0]+tx*k,q[1]+tz*k,-rnd(.16,d.id==='walrus'?.55:.42));const wa=Math.atan2(-gz,-gx);const a=new Animal(this,d,rig,H,p[0],p[1],{sc:(d.sc||1)*rnd(.82,1.08),th:wa+(R()<.5?1:-1)*rnd(d.kind==='croc'?.3:.9,d.kind==='croc'?1.5:2.6)});a.hm=[a.x,a.z,a.th];L.push(a);this.animals.push(a);}H.a=L;H.center();H.home=[q[0],q[1]];this.herds.push(H);this.newMode(H,true);for(const a of L){this.pick(a);a.t*=R();a.neck='lie';}return H;}
  toDeep(a){let b=0,m=-9;for(let i=0;i<8;i++){const q=i/8*TAU,d=this.w.depth(a.x+Math.cos(q)*5,a.z+Math.sin(q)*5);if(d>m){m=d;b=q;}}return b;}
  combat(a,dt,P){const d=a.d,g=d.danger||{},st=a.st,jeep=P.mode==='jeep';const to=Math.atan2(P.z-a.z,P.x-a.x);a.lookAt=P;const lim=jeep?g.j:g.f;
    if(st==='warn'){a.wth=to;a.wv=0;a.flap=1;if(a.t<0){if(a.dist<lim*1.05&&P.safe<=0){const mock=R()<(g.mock||0)&&!a.didMock;a.didMock=true;a.set(mock?'mock':'charge',rnd(6,9));if(this.hooks.charge)this.hooks.charge(a,mock);}else{a.set('back',rnd(3,5));}}return;}
    if(st==='mock'){a.wth=to;a.run=true;a.neck='run';a.wv=(g.v||d.run)*.8;if(a.dist<Math.max(9,lim*.33)||a.t<0){a.set('brake',rnd(1.5,2.6));a.wv=0;a.neck='alert';}return;}
    if(st==='brake'){a.wv=0;a.wth=to;if(a.t<0){a.set('back',rnd(4,7));a.cd=6;}return;}
    if(st==='charge'){a.wth=to;a.run=true;a.neck=g.low?'low':'run';a.nk=5;a.wv=g.v||d.run;const hit=jeep?a.L*.5+1.5:a.L*.45+.8;if(a.dist<hit){if(this.hooks.hit)this.hooks.hit(a);a.set('back',8);a.cd=25;return;}if(P.safe>0||a.t<0||jeep&&!g.j||a.dist>lim*3||(d.kind==='croc'||d.kind==='seal')&&a.hm&&hyp(a.x-a.hm[0],a.z-a.hm[1])>11){a.set('brake',2);a.cd=14;}return;}
    if(st==='back'){a.run=false;a.neck='normal';a.flap=0;a.wth=to+PI+(a.id%2?.5:-.5);a.wv=d.walk*1.3;a.lookAt=null;if(a.t<0){a.didMock=false;a.aw=.3;a.cd=Math.max(a.cd,8);this.pick(a);}return;}
    if(st==='stalk'){const q=a.prey;if(!q||q.herd.mode==='flee'){a.set('brake',2);return;}const D=hyp(q.x-a.x,q.z-a.z);a.wth=Math.atan2(q.z-a.z,q.x-a.x);a.lookAt=q;a.neck='low';a.crW=.75;a.wv=d.walk*(D>40?.95:.62);if(D<d.hunt||a.t<0){a.crW=0;a.set('chase',rnd(7,11));this.alarmHerd(q.herd,q,a.x,a.z,'hunt');q.fl=16;if(this.hooks.hunt)this.hooks.hunt(a,q);}return;}
    if(st==='chase'){const q=a.prey;a.lookAt=null;a.run=true;a.neck='run';const D=hyp(q.x-a.x,q.z-a.z);a.wth=Math.atan2(q.z+Math.sin(q.th)*2-a.z,q.x+Math.cos(q.th)*2-a.x);a.wv=d.run*(D<5?.86:1);if(D<6)q.herd.fa=q.th+(R()<.5?1:-1)*.02;if(a.t<0){a.prey=null;a.run=false;a.set('brake',5);a.wv=0;a.neck='low';this.hunt=null;this.nextHunt=rnd(120,260);}}}
  huntUpdate(dt,P){if(this.hunt){if(this.hunt.st!=='stalk'&&this.hunt.st!=='chase')this.hunt=null;return;}this.nextHunt-=dt;if(this.nextHunt>0)return;this.nextHunt=rnd(25,50);const c=this.animals.filter(a=>a.d.hunt&&!a.young&&this.day(a.d)>.35&&a.aw<.4&&a.dist<230&&!['warn','charge'].includes(a.st));if(!c.length)return;const a=c[(R()*c.length)|0];let b=null,m=95;for(const h of this.herds)if(a.d.prey&&a.d.prey.includes(h.d.id)&&h.mode!=='flee')for(const q of h.a){const D=hyp(q.x-a.x,q.z-a.z);if(D<m&&D>20){m=D;b=q;}}if(b){a.prey=b;a.wLie=0;a.set('stalk',45);this.hunt=a;}}
  move(a,dt,P){const w=this.w,d=a.d,ps=a.pose;if(a.air||a.per&&(a.st==='perched'||a.st==='takeoff'))return moveAir(this,a,dt,P);if(a.fk>0||ps.fly>0){a.fk=Math.max(0,a.fk-dt*2.2);a.wa=[1.1*(1-a.fk),-.7*(1-a.fk),0,0];ps.fly=Math.max(0,ps.fly-dt*4);ps.pitch=(a.sp.flyP||0)*smooth(0,1,ps.fly);ps.hopY=0;a.rl=(a.rl||0)*(1-Math.min(1,dt*6));}
    if(a.wLie&&a.v<.05){a.lie=Math.min(1,a.lie+dt/2.6);}else if(!a.wLie)a.lie=Math.max(0,a.lie-dt/(a.st==='flee'||a.st==='charge'?.8:2.2));
    let wv=a.lie>.25?0:a.wv,th=a.wth;
    // ostacoli e distanza tra individui
    if(wv>.05){const la=1.6+a.v*.55,br=a.sp.md.hw*a.sc+.25;let push=0;const cs=Math.cos(a.th),sn=Math.sin(a.th);if((this.tk+a.id)%2===0||a.v>3){a.ps=0;for(const o of w.near(a.x,a.z,la+3)){if(o.r<=0||o.soft&&a.sp.md.h>1.2)continue;const dx=o.x-a.x,dz=o.z-a.z,f=dx*cs+dz*sn,s=-dx*sn+dz*cs,rr=o.r+br;if(f>-.4&&f<la+o.r+a.L*.5&&Math.abs(s)<rr){a.ps+=(s>0?-1:1)*(1.25-.6*f/(la+o.r+a.L*.5));}}
        const ax=a.x+cs*(la+a.L*.5),az=a.z+sn*(la+a.L*.5);if(d.wade){const q0=w.depth(ax,az);if(q0>d.wade||q0<.02){const q=wrap(this.toDeep({x:a.x,z:a.z})+(q0>d.wade?PI:0)-a.th);a.ps+=clamp(q,-1.5,1.5);a.wth=a.th+q;}}else if(d.kind!=='hippo'&&d.kind!=='seal'&&d.kind!=='croc'&&w.depth(ax,az)>.25&&a.st!=='drink'){const q=wrap(this.toDeep({x:a.x,z:a.z})+PI-a.th);a.ps+=clamp(q,-1.5,1.5);if(a.st!=='flee'&&a.st!=='go')a.wth=a.th+q;}
        if(Math.max(Math.abs(ax),Math.abs(az))>HS-14)a.ps+=clamp(wrap(Math.atan2(-a.z,-a.x)-a.th),-1.5,1.5);}
      for(const b of a.herd.a)if(b!==a){const dx=a.x-b.x,dz=a.z-b.z,q=dx*dx+dz*dz,m=(a.L+b.L)*.38+(a.v>4?.8:0);if(q<m*m&&q>1e-4){const l=Math.sqrt(q);const k=(1-l/m);a.x+=dx/l*k*dt*1.4;a.z+=dz/l*k*dt*1.4;const s=-(-dx*sn+dz*cs);push+=(s>0?-1:1)*k*.7;}}
      th+=clamp((a.ps||0)+push,-1.7,1.7);}
    let da=wrap(th-a.th);const big=Math.sqrt(a.sp.hip*a.sc);const wm=Math.min((d.agile||1)*(a.v<.3?.95:1.9)/big,(d.agile||1)*6.5/Math.max(a.v,.6));const needTurn=Math.abs(da)>.06&&a.lie<.1;let yr=needTurn?clamp(da*2.4,-wm,wm):da*1.2;if(wv<.05&&a.v<.1&&Math.abs(da)<.12)yr=0;a.yr+=(yr-a.yr)*Math.min(1,dt*6);a.th=wrap(a.th+a.yr*dt);if(Math.abs(da)>1.1&&wv>0&&a.v<4)wv*=.55;
    const acc=(a.run?(d.acc||5.5):1.6),dec=a.run?6.5:2.6;a.v+=clamp(wv-a.v,-dec*dt,acc*dt);if(a.v<0)a.v=0;if(a.sl>.35&&a.v>1)a.v*=1-.25*dt*a.sl*4;
    const nx=a.x+Math.cos(a.th)*a.v*dt,nz=a.z+Math.sin(a.th)*a.v*dt;let blocked=false;for(const o of w.near(nx,nz,2.5))if(o.r>.15&&!o.soft&&hyp(o.x-nx,o.z-nz)<o.r+.25){const l=hyp(nx-o.x,nz-o.z)||1;a.x=o.x+(nx-o.x)/l*(o.r+.26);a.z=o.z+(nz-o.z)/l*(o.r+.26);blocked=true;break;}if(!blocked){a.x=nx;a.z=nz;}if(Math.abs(a.x)>HS-9||Math.abs(a.z)>HS-9){a.x=clamp(a.x,9-HS,HS-9);a.z=clamp(a.z,9-HS,HS-9);if(a.st!=='flee')a.wth=Math.atan2(-a.z,-a.x)+rnd(-.5,.5);}
    // sguardo
    let lw=a.lookW||0;if(a.lookAt){lw=clamp(wrap(Math.atan2(a.lookAt.z-a.z,a.lookAt.x-a.x)-a.th),-1.35,1.35);}else if(a.st==='stand'||a.st==='scan')lw=Math.sin(this.t*.37+a.id*1.7)*.55;else if(a.st!=='scan')a.lookW=0;if(a.neck==='graze'||a.neck==='drink')lw*=.25;if(a.st==='flee')lw=0;ps.lookY+=(lw-ps.lookY)*(1-Math.exp(-dt*(a.lookAt?4.5:1.6)));
    // aggiornamento della posa (meno frequente per gli animali lontani)
    a.lod=a.dist<(P.zoom>2.2?95:24)?0:a.dist<(P.zoom>2.2?230:75)?1:2;const ev=a.dist<70||P.zoom>2?1:a.dist<160?2:4;a.acD=(a.acD||0)+dt;a.frame++;if(a.frame%ev)return;const T=a.acD;a.acD=0;
    const hl=(a.sp.xf-a.sp.xh)*.5*a.sc,cs=Math.cos(a.th),sn=Math.sin(a.th);let hf=w.height(a.x+cs*hl,a.z+sn*hl),hh=w.height(a.x-cs*hl,a.z-sn*hl);a.gy=w.height(a.x,a.z);let sl=Math.atan2(hf-hh,2*hl),y=(hf+hh)/2;
    if(d.kind==='hippo'||d.kind==='croc'||d.kind==='seal'){const dp=w.wl-y,fl=a.sp.md.h*a.sc*(d.kind==='hippo'?.80:d.kind==='croc'?.70:.66);if(dp>fl*.5){const sub=.10*Math.sin((a.hp||0)*.22+a.id)+(Math.sin((a.hp||0)*.13+a.id*2)>.86?-.32:0);y=Math.max(y,w.wl-fl+sub*a.sc);sl*=.2;}}else if(w.wl-y>.7*a.sp.hip*a.sc){y=w.wl-.7*a.sp.hip*a.sc;sl*=.3;}
    if(a.sink)y-=a.sink*a.sp.md.h*a.sc*3.1;a.sl+=(sl-a.sl)*Math.min(1,T*7);a.y+=(y-a.y)*Math.min(1,T*(8+a.v));if(Math.abs(a.y-y)>1.2)a.y=y;ps.slope=a.sl/ (1);a.gn=w.normal(a.x,a.z,1.8);
    if(a.dist<90||P.zoom>2)for(let i=0;i<4;i++){const L=a.sp.legs[i];if(!L)continue;const lx=L.x0*a.sc,lz=L.zf*a.sc;const hx=w.height(a.x+cs*lx-sn*lz,a.z+sn*lx+cs*lz);ps.fy[i]+=(clamp((hx-a.y)/a.sc,-.35,.35)*(1-a.lie)-ps.fy[i])*Math.min(1,T*9);}
    ps.lie=a.lie;const kk=a.lie>0&&a.lie<1&&d.kind!=='cat'?Math.sin(PI*Math.min(1,a.lie*1.25))*.9:0;ps.kneel=kk;ps.crouch+=((a.crW||0)-ps.crouch)*Math.min(1,T*2);if(a.st!=='stalk')a.crW=0;ps.setNeck(a.lie>.4&&a.neck!=='alert'?'lie':a.neck,a.nk,T);ps.bend+=(clamp(a.yr*.42,-.42,.42)-ps.bend)*Math.min(1,T*4);ps.flap+=((a.flap||0)-ps.flap)*Math.min(1,T*3);if(a.st!=='warn'&&a.st!=='mock'&&a.st!=='brake')a.flap=0;
    const tu=d.tailUp&&(a.st==='flee'||a.st==='charge')?d.tailUp:0;ps.tailUp+=(tu-ps.tailUp)*Math.min(1,T*4);if(a.sp.trunk.length){const wu=a.neck==='browse'?.9:a.st==='warn'?.5:a.neck==='graze'||a.neck==='drink'?(()=>{const c=(this.t/(a.neck==='drink'?9:6.5)+a.id*.37)%1;return c<.45?.10+.12*Math.sin(this.t*3.1+a.id):c<.60?lerp(.1,-1,(c-.45)/.15):c<.82?-1:lerp(-1,.1,(c-.82)/.18);})():0;ps.trunkUp+=(wu-ps.trunkUp)*Math.min(1,T*3.2);}
    ps.splay=(a.neck==='drink'||a.neck==='graze')&&d.splay?(ps.splay||0)+(d.splay-(ps.splay||0))*Math.min(1,T):(ps.splay||0)*(1-Math.min(1,T*2));
    ps.step(T,a.v/a.sc,a.yr,a.pronk);a.shd+=(w.shade(a.x,a.z)-a.shd)*Math.min(1,T*3);{const z=w.zoneAt(a.x,a.z,3);a.zn=a.zn===undefined?z:a.zn+(z-a.zn)*Math.min(1,T*2);}a.dirty=true;}
}
function w_depthAhead(w,a){const l=a.L*.52+.25;return w.depth(a.x+Math.cos(a.th)*l,a.z+Math.sin(a.th)*l);}
export function computeVisible(sim,cam,sphere){for(const a of sim.animals){if(!a.dirty)continue;const s=a.sp;const near=a.dist<60;if(near||sphere(cam.fr,[a.x,a.y+s.md.h*.5*a.sc,a.z],s.md.len*a.sc*1.6)){a.pose.compute();a.dirty=false;}}}
