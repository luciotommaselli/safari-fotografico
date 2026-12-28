// Ambienti: forma del terreno, vegetazione, colori, strade, acqua.
import {clamp,lerp,smooth} from './gl.js';
const hyp=Math.hypot;
export const pond=(x,z,c,n)=>{const a=Math.atan2(z-c[1],x-c[0]);return hyp(x-c[0],z-c[1])/(c[2]*(1+.22*n.n(Math.cos(a)*1.3+c[0],Math.sin(a)*1.3+c[1])+.1*n.n(Math.cos(a)*3+7,Math.sin(a)*3)));};
export const rim=(x,z,a,b)=>smooth(a,b,Math.max(Math.abs(x),Math.abs(z),hyp(x,z)*.93));
export const BIOMES={
savana:{id:'savana',alb:.70,name:'Savana',place:'Parco Kruger, Sudafrica',seed:11,wl:0,ground:['withered','sparse','gsand','mud'],tileS:[3.6,4.2,3.4,2.8],colA:[.50,.455,.385],colB:[.60,.62,.46],grassTex:'gold',gh:[.38,.88],g1:[.78,.70,.58],g2:[.56,.66,.42],grassC:[.27,.205,.115],gb:[.15,.112,.066],bump:.05,
  treeTypes:['acacia','marula','bushA','bushB','bushD','dryA','dryB','small'],treeC:{acacia:[.68,.70,.52],marula:[.74,.74,.58],bushA:[1.05,1.02,.72],bushB:[1.05,1.02,.72],bushD:[.95,.86,.68],dryA:[.9,.78,.54],dryB:[.9,.78,.54],small:[.8,.8,.6]},rockC:[.47,.42,.365],
  water:[[62,-72,40]],wc:[.075,.062,.035],wc2:[.20,.145,.08],wave:.075,skyRot:.08,mount:[2.3,1.2,.6,0],mc1:[.09,.11,.10],mc2:[.16,.16,.12],
  P:[62,-72,36],
  height(x,z,n){let h=3.0+4.6*n.f(x/250,z/250,3)+1.1*n.f(x/64+9,z/64,2)+.22*n.n(x/17,z/17);h+=rim(x,z,330,460)*(13+9*n.n(x/120,z/120));const d=pond(x,z,this.P,n);h=Math.max(h,1.0+.5*n.n(x/40,z/40));h=lerp(h,.75+.3*n.n(x/25,z/25),smooth(3.2,1.35,d));h=lerp(h,-1.7,smooth(1.22,.42,d));return h;},
  roads:[{loop:true,p:[[0,150],[120,190],[235,120],[215,-20],[150,-60],[128,-140],[40,-215],[-90,-190],[-60,-90],[-30,-20],[-120,40],[-235,20],[-250,130],[-140,215]]},{loop:false,p:[[-30,-20],[-12,-60],[2,-98],[30,-150],[40,-215]]}],
  start:{x:0,z:150,yaw:.35},
  wood(x,z,n){return n.f(x/115+3,z/115,3)*1.15+.10-.5*smooth(120,40,hyp(x-110,z-60))-.45*smooth(100,45,hyp(x-30,z-40));},
  zone(x,z,w){const n=w.noise,h=w.height(x,z),wd=this.wood(x,z,n);const dr=pond(x,z,this.P,n);const g=clamp(.88+.95*n.f(x/52,z/52+4,3),.12,1)*smooth(1.25,2.2,dr);const gr=clamp(smooth(2.6,1.2,dr)*.75+.32*n.n(x/70,z/70)+.05,0,1);return[g*(1-.35*smooth(.1,.5,wd)),clamp(.30+.8*n.f(x/80+20,z/80,3)+.35*smooth(2.2,1.4,dr),0,1),gr,smooth(.15,.6,wd)*.35];},
  populate(w){const n=w.noise,W=(x,z)=>this.wood(x,z,n);
    // kopje di granito
    for(const[cx,cz,R]of[[-165,110,17],[188,196,14],[-40,-300,20],[285,-120,12]]){for(let i=0;i<34;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*R,s=lerp(4.4,1.0,r/R)*(.55+.8*w.R());w.rock(cx+Math.cos(a)*r,cz+Math.sin(a)*r,s,.62+.35*w.R());}for(let i=0;i<5;i++){const a=w.R()*6.28,r=R*(.7+.5*w.R());const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;w.tree(i<2?'marula':'bushA',x,z,i<2?6+3*w.R():2+w.R()*1.6);}}
    w.scatter(26,(x,z,R)=>{if(!w.free(x,z,2))return;w.rock(x,z,.35+R()*.8,.7);return 1;});
    // termitai
    w.scatter(15,(x,z,R)=>{if(W(x,z)<.0||!w.free(x,z,4))return;w.mounds.push([x,z]);w.rock(x,z,.75+R()*.55,1.9+R()*.8,1);return 1;});
    w.scatter(120,(x,z,R)=>{if(W(x,z)<.02+.25*R()||!w.free(x,z,5,6))return;w.tree('acacia',x,z,5.6+R()*3.6);return 1;});
    w.scatter(26,(x,z,R)=>{if(W(x,z)>.0||!w.free(x,z,9,8))return;w.tree('acacia',x,z,6.8+R()*3);return 1;});
    w.scatter(78,(x,z,R)=>{if(W(x,z)<.1+.2*R()||!w.free(x,z,5,6))return;w.tree('marula',x,z,7+R()*4.5);return 1;});
    w.scatter(16,(x,z,R)=>{if(pond(x,z,this.P,n)>2.1||!w.free(x,z,3,5))return;w.tree(R()<.5?'small':'marula',x,z,7+R()*3);return 1;});
    w.scatter(270,(x,z,R)=>{if(W(x,z)<-.05+.3*R()||!w.free(x,z,1.6,4.5))return;w.tree(R()<.5?'bushA':'bushB',x,z,1.6+R()*2.1);return 1;});
    w.scatter(170,(x,z,R)=>{if(W(x,z)<-.25+.3*R()||!w.free(x,z,1.2,4))return;w.tree('bushD',x,z,1.2+R()*1.6);return 1;});
    w.scatter(330,(x,z,R)=>{if(!w.free(x,z,.5,3.4))return;w.tree(R()<.5?'dryA':'dryB',x,z,.55+R()*.75);return 1;});}
},
giungla:{id:'giungla',alb:.86,name:'Giungla',place:'Nagarhole, India del Sud',seed:23,wl:0,ground:['leaves','leafy','gravel','mud'],tileS:[3.0,3.4,3.2,2.8],colA:[.60,.56,.46],colB:[.20,.33,.13],grassTex:'green',gh:[.34,.80],g1:[.78,.80,.50],g2:[.62,.80,.46],grassC:[.085,.12,.035],gb:[.045,.062,.02],clR:30,clK:.6,bump:.06,fogK:2.1,fogTint:[.93,1.04,.93],
  times:{giorno:{sun:[2.5,2.35,1.95],amb:[.36,.47,.46],gnd:[.17,.20,.11],exp:1.10},alba:{sun:[2.6,1.6,.85],amb:[.44,.52,.55],gnd:[.25,.26,.17],exp:1.42},tramonto:{sun:[2.9,1.6,.72],amb:[.42,.47,.49],gnd:[.27,.25,.16],exp:1.36}},
  treeTypes:['jac','jac2','isl1','isl2','small','bushA','bushB','fernA','fernB','pachA','pachB','anthA','anthB'],treeC:{_:[.60,.72,.50],bushA:[.72,1.05,.52],bushB:[.72,1.05,.52],fernA:[1.0,1.1,.7],fernB:[1.0,1.1,.7],pachB:[1.0,1.08,.7],pachA:[1.0,1.08,.7],anthA:[1.0,1.1,.7],anthB:[1.0,1.1,.7],isl2:[.52,.60,.42],small:[.62,.72,.48]},rockC:[.62,.66,.56],
  water:[[0,330,330]],wc:[.05,.062,.04],wc2:[.14,.12,.07],wave:.07,skyRot:.33,mount:[4.4,1.1,.8,0],mc1:[.03,.055,.03],mc2:[.06,.095,.045],
  shore(x,n){return 205+34*Math.sin(x/95+.6)+24*n.n(x/70,3)+14*Math.sin(x/41);},
  height(x,z,n){const d=this.shore(x,n)-z;let h=d>0?Math.min(d*.035,1.4)+smooth(20,260,d)*3.2:Math.max(d*.045,-3.2);h+=smooth(12,70,d)*(2.6*n.f(x/120,z/120,3)+.7*n.f(x/34,z/34,2));h+=smooth(300,455,Math.max(Math.abs(x),-z))*18*smooth(-10,60,d);if(d>2)h=Math.max(h,.12+.02*d);return h;},
  roads:[{loop:true,p:[[0,120],[95,128],[180,70],[205,-40],[140,-130],[30,-165],[-70,-120],[-60,-20],[-150,10],[-215,-60],[-255,40],[-190,118],[-90,105]]},{loop:false,p:[[-60,-20],[10,10],[70,-20],[140,-130]]}],
  start:{x:0,z:120,yaw:.2},
  open(x,z,n){const d=this.shore(x,n)-z;let o=smooth(105,58,d+18*n.n(x/45,z/45));for(const[a,b,r]of this.glades)o=Math.max(o,smooth(r*1.15,r*.7,hyp(x-a,z-b)+7*n.n(x/18,z/18)));return o;},
  glades:[[70,20,34],[-135,-50,30],[60,-95,28],[-20,-240,32],[250,-150,30],[-265,-150,28]],
  zone(x,z,w){const n=w.noise,o=this.open(x,z,n),d=this.shore(x,n)-z;const g=clamp(o*(1.0+.5*n.f(x/30,z/30,2))+.42*(1-o)*smooth(-.3,.4,n.f(x/26,z/26,2)),0,1)*smooth(1,9,d);return[g,clamp(o*.9+.35*n.f(x/40,z/40,2)+.22,0,1),clamp(.5+.6*n.f(x/60,z/60+8,2),0,1),(1-o)*.8];},
  populate(w){const n=w.noise,O=(x,z)=>this.open(x,z,n),R0=w.R;
    const D=(x,z,R)=>hyp(x,z)<360||R()<.35;w.scatter(4300,(x,z,R)=>{if(O(x,z)>.25||!D(x,z,R)||!w.free(x,z,1.3,3.6))return;const t=R();const k=t<.27?'jac':t<.5?'jac2':t<.72?'isl1':t<.88?'isl2':'small';w.tree(k,x,z,(k==='small'?9:12)+R()*8,{r:.35+R()*.3,sp:2.3,cover:.5});return 1;});
    w.scatter(20,(x,z,R)=>{if(O(x,z)<.5||!w.free(x,z,8,7))return;w.tree(R()<.6?'isl2':'jac',x,z,8+R()*5);return 1;});
    w.scatter(4200,(x,z,R)=>{const o=O(x,z);if(o>.45||!D(x,z,R)||!w.free(x,z,.6,3.2))return;const t=R();if(t<.35)w.tree(R()<.5?'bushA':'bushB',x,z,1.5+R()*2.4,{sp:1});else if(t<.72)w.tree('pachB',x,z,1.7+R()*2.2,{sp:.7});else w.tree('pachA',x,z,1.3+R()*1.6,{sp:.6});return 1;});
    w.scatter(9000,(x,z,R)=>{const o=O(x,z);if(o>.5||!D(x,z,R)||!w.free(x,z,.15,2.4))return;const t=R();w.tree(t<.34?'fernA':t<.62?'fernB':t<.82?'anthA':'anthB',x,z,(t<.62?.55:.5)+R()*.5,{sp:.3,r:0});return 1;});
    w.scatter(60,(x,z,R)=>{if(!w.free(x,z,1.6))return;w.rock(x,z,.3+R()*1.1,.7);return 1;});}
},
deserto:{id:'deserto',alb:.74,name:'Deserto',place:'Namib, Namibia',seed:37,wl:0,ground:['redsand','gravel','gsand','mud'],tileS:[4.2,4.6,3.6,2.8],colA:[.92,.80,.70],colB:[.80,.62,.48],grassTex:'pale',gh:[.22,.52],g1:[.74,.68,.56],g2:[.62,.66,.46],grassC:[.36,.25,.15],gb:[.24,.15,.09],bump:.075,
  times:{giorno:{sky:'noon',u:.6005,el:50,sun:[3.2,2.92,2.5],amb:[.62,.72,.92],gnd:[.52,.36,.24],exp:.76,fd:.0015}},
  treeTypes:['acacia','marula','quiver1','quiver2','bushD','dryA','dryB','bushA'],treeC:{acacia:[.68,.68,.50],marula:[.70,.68,.52],quiver1:[.78,.76,.68],quiver2:[.72,.72,.62],bushD:[1.0,.86,.66],dryA:[.95,.78,.55],dryB:[.95,.78,.55],bushA:[1.0,.94,.68]},rockC:[.62,.40,.27],
  water:[[-30,-28,16]],wc:[.085,.066,.04],wc2:[.24,.165,.10],wave:.05,skyRot:-.12,mount:[4.6,1.7,1,0],mc1:[.17,.095,.065],mc2:[.27,.16,.11],
  P:[-30,-28,13],
  bed(x,z){return Math.abs(z+28-46*Math.sin(x/120)-18*Math.sin(x/47+1));},
  dune(x,z,n){const m=smooth(60,190,-z-20*Math.sin(x/90)+20*n.n(x/90,2));return m;},
  height(x,z,n){let h=2.6+1.8*n.f(x/190,z/190,3)+.25*n.n(x/21,z/21);const m=this.dune(x,z,n);const u=x/150+.35*n.n(x/210,z/210)*2,v=z/190;let r=1-Math.abs(n.n(u*.8+4,v+u*.35));r=Math.pow(clamp(r,0,1),2.2);const r2=Math.pow(clamp(1-Math.abs(n.n(x/62+9,z/80)),0,1),2);h+=m*(r*27+r2*4.5);h+=rim(x,z,340,460)*(1-m)*(10+12*n.n(x/100,z/100+5));const b=this.bed(x,z);h=lerp(h,1.35+.25*n.n(x/18,z/18),smooth(30,10,b)*(1-m));const d=pond(x,z,this.P,n);h=lerp(h,.65,smooth(3.4,1.4,d));h=lerp(h,-1.1,smooth(1.2,.4,d));return d>1.2?Math.max(h,.5):h;},
  roads:[{loop:true,p:[[0,130],[110,150],[215,90],[205,10],[120,-20],[40,20],[-60,40],[-150,-10],[-240,30],[-250,130],[-130,170]]}],
  start:{x:0,z:130,yaw:-.25},
  zone(x,z,w){const n=w.noise,m=this.dune(x,z,n),b=this.bed(x,z);const g=clamp((.24+.8*n.f(x/60,z/60,3))*(1-m*.8)+.30*smooth(26,12,b),0,.8);return[g,clamp((1-m)*(.62+.6*n.f(x/90,z/90,2)),0,1),smooth(24,8,b)*.8,0];},
  populate(w){const n=w.noise;const B=(x,z)=>this.bed(x,z),M=(x,z)=>this.dune(x,z,n);
    for(const[cx,cz,R]of[[120,95,20],[-185,95,18],[260,-60,17],[-60,235,20],[40,300,16]])for(let i=0;i<30;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*R,s=lerp(3.6,.9,r/R)*(.5+.8*w.R());w.rock(cx+Math.cos(a)*r,cz+Math.sin(a)*r,s,.6+.4*w.R());}
    for(const[cx,cz,R]of[[120,95,30],[-185,95,28],[-60,235,32],[260,-60,24],[40,300,26]])for(let i=0;i<9;i++){const a=w.R()*6.28,r=(.5+.6*w.R())*R,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(w.free(x,z,2))w.tree(w.R()<.62?'quiver1':'quiver2',x,z,w.R()<.62?4+w.R()*2.5:2.6+w.R()*1.6,{r:.3});}
    w.scatter(44,(x,z,R)=>{if(B(x,z)>27||B(x,z)<7||M(x,z)>.3||!w.free(x,z,6,6)||hyp(x+30,z+28)<20)return;w.tree(R()<.62?'acacia':'marula',x,z,6+R()*4);return 1;});
    w.scatter(14,(x,z,R)=>{if(M(x,z)>.4||!w.free(x,z,6,8))return;w.tree('acacia',x,z,4.6+R()*2.4);return 1;});
    w.scatter(60,(x,z,R)=>{if(B(x,z)>34||!w.free(x,z,1.4,4))return;w.tree('bushA',x,z,1.3+R()*1.6);return 1;});
    w.scatter(150,(x,z,R)=>{if(M(x,z)>.55+.3*R()||!w.free(x,z,1,4))return;w.tree('bushD',x,z,.8+R()*1.2);return 1;});
    w.scatter(330,(x,z,R)=>{if(M(x,z)>.75||!w.free(x,z,.4,3.4))return;w.tree(R()<.5?'dryA':'dryB',x,z,.4+R()*.6);return 1;});
    w.scatter(90,(x,z,R)=>{if(M(x,z)>.3||!w.free(x,z,1))return;w.rock(x,z,.15+R()*.6,.7);return 1;});}
},
artico:{id:'artico',alb:.94,name:'Artico',place:'Svalbard, Norvegia',seed:53,wl:0,ground:['snow','gravel','gravel','gravel'],tileS:[7,3.4,3.2,3.0],colA:[.98,1.0,1.04],colB:[.62,.60,.60],grassTex:'pale',gh:[.08,.20],g1:[.62,.55,.42],g2:[.75,.62,.42],grassC:[.20,.17,.12],gb:[.18,.15,.11],bump:.03,snow:.9,ice:true,
  times:{giorno:{sky:'overcast',u:.592,el:24,sun:[1.7,1.68,1.66],amb:[.66,.72,.82],gnd:[.52,.55,.62],exp:.72,fd:.0026,fogS:[.03,.03,.03]},alba:{gnd:[.42,.38,.42],exp:.72},tramonto:{gnd:[.44,.38,.40],exp:.72},notte:{gnd:[.07,.09,.15],amb:[.09,.12,.21],exp:1.15}},
  treeTypes:[],rockC:[.50,.48,.48],water:[[0,360,420]],wc:[.012,.040,.052],wc2:[.05,.10,.11],wave:.16,skyRot:.36,mount:[7.0,1.2,1,1],mc1:[.12,.125,.145],mc2:[.80,.84,.90],
  shore(x,n){return 150+38*Math.sin(x/110+2)+30*n.n(x/85,9)+10*Math.sin(x/33);},
  height(x,z,n){const d=this.shore(x,n)-z;let h=d>0?Math.min(d*.05,1.6)+smooth(15,200,d)*4:Math.max(d*.055,-6);h+=smooth(10,60,d)*(2.2*n.f(x/110,z/110,3)+.35*n.n(x/19,z/19));const e=smooth(230,455,Math.max(-z+20*n.n(x/60,1),Math.abs(x)*.98))*smooth(0,120,d);const rg=1-Math.abs(n.f(x/130,z/130+7,4));h+=e*(20+75*Math.pow(clamp(rg,0,1),2)*e);if(d>1)h=Math.max(h,.1+.02*d);return h;},
  roads:[],start:{x:0,z:95,yaw:2.6},
  zone(x,z,w){const n=w.noise,d=this.shore(x,n)-z;const pe=smooth(26,6,d);const pa=smooth(.10,.42,n.f(x/48,z/48,3))*smooth(230,120,-z);return[pa*.75*smooth(3,14,d),clamp(Math.max(pe,pa*.95),0,1),.5+.5*n.n(x/40,z/40),0];},
  populate(w){const n=w.noise;w.scatter(230,(x,z,R)=>{if(!w.free(x,z,.8,0))return;const s=Math.pow(R(),3)*2.6+.2;w.rock(x,z,s,.6+.3*R());return 1;});
    for(const[cx,cz,R]of[[-130,20,16],[150,-40,18],[40,-190,18]])for(let i=0;i<20;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*R;w.rock(cx+Math.cos(a)*r,cz+Math.sin(a)*r,lerp(3.4,.8,r/R)*(.5+.7*w.R()),.55+.4*w.R());}
    // banchi di ghiaccio
    for(let i=0;i<120;i++){const x=(w.R()-.5)*860,d=-(6+Math.pow(w.R(),1.4)*230),z=this.shore(x,n)-d;if(z>440)continue;const s=1+Math.pow(w.R(),2)*7;w.floes.push([x,z,s]);}}
}};
