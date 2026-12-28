// Nuovi ambienti: bosco dei Carpazi (Romania), tundra (Alaska), Yellowstone.
import {clamp,lerp,smooth} from './gl.js';
import {BIOMES,pond,rim} from './biomes.js';
const hyp=Math.hypot;
// distanza da un fiume che scorre da ovest a est: z = b.riv(x)
const rd=(b,x,z)=>{const s=(b.riv(x+1.5)-b.riv(x-1.5))/3;return Math.abs(z-b.riv(x))/Math.sqrt(1+s*s);};
Object.assign(BIOMES,{
bosco:{id:'bosco',alb:.80,dark:1,name:'Bosco europeo',place:'Carpazi, Romania',seed:71,wl:0,ground:['leaves','rockygrass','gravel','mud'],tileS:[3.0,3.8,3.2,2.8],colA:[.60,.59,.52],colB:[.50,.70,.62],grassTex:'green',gh:[.20,.50],g1:[.90,.82,.27],g2:[.68,.70,.20],grassC:[.10,.125,.042],gb:[.05,.062,.022],clR:30,clK:.5,bump:.06,fogK:1.55,fogTint:[.95,1.0,1.02],
  times:{giorno:{sun:[2.7,2.5,2.1],amb:[.36,.44,.50],gnd:[.17,.19,.11],exp:1.04},alba:{sun:[2.8,1.75,.95],amb:[.62,.68,.72],gnd:[.36,.36,.26],exp:1.42},tramonto:{sun:[3.1,1.75,.80],amb:[.60,.62,.64],gnd:[.38,.35,.25],exp:1.38}},
  treeTypes:['fir1','fir2','fir3','firA','firB','pinA','isl1#f','isl1#o','small#f','small#o','jac2#f','fernA','fernB','bushA','bushB'],
  treeC:{_:[.92,1.0,.86],fir1:[.40,.52,.36],fir2:[.40,.52,.36],fir3:[.44,.54,.36],firA:[.46,.58,.36],firB:[.46,.58,.36],pinA:[.46,.54,.34],'isl1#f':[.52,.66,.36],'isl1#o':[1.0,.66,.26],'small#f':[.50,.66,.34],'small#o':[1.0,.62,.22],'jac2#f':[.62,.78,.42],fernA:[.66,.66,.36],fernB:[.72,.64,.34],bushA:[.60,.76,.40],bushB:[.62,.74,.38]},rockC:[.50,.52,.47],
  water:[[-128,-62,22],[0,0,455]],wc:[.040,.052,.042],wc2:[.11,.12,.085],wave:.06,skyRot:.21,mount:[6.4,1.15,1,.42],mc1:[.040,.066,.046],mc2:[.12,.135,.13],
  P:[-128,-62,19],
  riv(x){return 62+46*Math.sin(x/104+.9)+15*Math.sin(x/41+2);},
  height(x,z,n){let h=4.4+8.6*n.f(x/230+3,z/230,3)+2.1*n.f(x/71,z/71+5,2)+.25*n.n(x/15,z/15);h+=smooth(170,440,Math.max(Math.abs(z-40)*1.04,Math.abs(x)*.92))*(22+17*n.n(x/130,z/130));const r=rd(this,x,z);h=lerp(h,1.05+.35*n.n(x/30,z/30),smooth(74,20,r));h=lerp(h,-.40-.26*Math.max(0,n.n(x/26,z/26+4)),smooth(7.6,3.4,r));const d=pond(x,z,this.P,n);h=lerp(h,.9+.2*n.n(x/20,z/20),smooth(3.0,1.5,d));h=lerp(h,-1.3,smooth(1.2,.45,d));return r>9&&d>1.25?Math.max(h,.55):h;},
  roads:[{loop:true,p:[[0,46],[78,34],[150,-26],[188,-112],[120,-186],[24,-214],[-84,-176],[-196,-156],[-238,-84],[-182,-24],[-84,6]]},{loop:false,p:[[-84,6],[-52,-70],[-84,-176]]}],
  start:{x:0,z:46,yaw:1.36},
  glades:[[14,-6,40],[108,-92,40],[-70,-112,34],[-128,-62,40],[196,-196,36],[-216,-216,34],[-40,-262,30],[236,40,36],[60,176,38],[-150,150,40],[190,190,34]],
  open(x,z,n){const r=rd(this,x,z);let o=smooth(44,16,r+16*n.n(x/40,z/40))*smooth(-.35,.25,n.n(x/95+4,z/95));for(const[a,b,q]of this.glades)o=Math.max(o,smooth(q*1.16,q*.72,hyp(x-a,z-b)+7*n.n(x/18,z/18)));return o;},
  zone(x,z,w){const n=w.noise,o=this.open(x,z,n),r=rd(this,x,z);const g=clamp(o*(1.0+.5*n.f(x/30,z/30,2))+.30*(1-o)*smooth(-.15,.45,n.f(x/26,z/26,2)),0,1)*smooth(4,11,r);return[g,clamp(o*.95+.55*n.f(x/34,z/34,2)+.18,0,1),clamp(.55+.6*n.f(x/60,z/60+8,2),0,1),(1-o)*.72];},
  populate(w){const n=w.noise,O=(x,z)=>this.open(x,z,n),C=(x,z)=>clamp(.40+.035*(w.height(x,z)-6)+.9*n.f(x/95+7,z/95,2),.05,.97),D=(x,z,R)=>hyp(x,z)<350||R()<.4;
    // affioramenti di calcare
    for(const[cx,cz,R]of[[62,-52,12],[-196,-96,16],[150,-170,15],[-20,-150,12],[-110,96,14]])for(let i=0;i<26;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*R,s=lerp(3.8,.9,r/R)*(.5+.8*w.R()),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(w.roadDist(x,z)>4+s)w.rock(x,z,s,.65+.45*w.R());}
    // bosco: abeti in alto, faggi in basso, qualche chioma gia' gialla
    w.scatter(4600,(x,z,R)=>{if(O(x,z)>.26||!D(x,z,R)||!w.free(x,z,1.2,4.0))return;const t=R();if(R()<C(x,z)){const k=t<.40?'fir1':t<.70?'fir2':t<.86?'fir3':'firA';w.tree(k,x,z,k==='fir1'?17+R()*10:k==='firA'?7+R()*5:13+R()*8,{r:.30+R()*.26,sp:1.5,cover:.5});}else{const k=t<.16?'isl1#f':t<.56?'small#f':t<.84?'jac2#f':t<.90?'isl1#o':'small#o';w.tree(k,x,z,(k[0]==='i'?10:12)+R()*9,{r:.30+R()*.28,sp:2.0,cover:.5});}return 1;});
    w.scatter(22,(x,z,R)=>{if(O(x,z)<.5||rd(this,x,z)<9||!w.free(x,z,8,7))return;w.tree(R()<.45?'isl1#f':R()<.5?'isl1#o':'fir2',x,z,10+R()*7);return 1;});
    // rinnovazione: abeti giovani ai margini
    w.scatter(950,(x,z,R)=>{const o=O(x,z);if(o>.7||!D(x,z,R)||!w.free(x,z,.7,3.6)||R()>C(x,z)+.25)return;w.tree(R()<.55?'firA':'firB',x,z,1.1+R()*R()*5,{sp:1});return 1;});
    w.scatter(900,(x,z,R)=>{const o=O(x,z);if(o>.6||!D(x,z,R)||!w.free(x,z,.6,3.4))return;w.tree(R()<.5?'bushA':'bushB',x,z,.9+R()*1.7,{sp:.9});return 1;});
    w.scatter(5200,(x,z,R)=>{const o=O(x,z);if(o>.45||!D(x,z,R)||n.f(x/22,z/22,2)<-.12||!w.free(x,z,.15,2.6))return;w.tree(R()<.55?'fernA':'fernB',x,z,.42+R()*.42,{sp:.3,r:0});return 1;});
    w.scatter(170,(x,z,R)=>{if(!w.free(x,z,1.2))return;w.rock(x,z,.25+R()*R()*1.5,.7);return 1;});
    // sassi del torrente
    for(let i=0;i<420;i++){const x=(w.R()-.5)*820,z=this.riv(x)+(w.R()-.5)*16;w.rock(x,z,.12+Math.pow(w.R(),2.4)*.9,.6+.3*w.R(),undefined,{ghost:1});}}
},
tundra:{id:'tundra',alb:.90,name:'Tundra',place:'Rifugio artico, Alaska',seed:83,wl:0,ground:['leaves','rockygrass','gravel','mud'],tileS:[2.6,3.6,3.2,2.8],colA:[.86,.40,.27],colA2:[.98,.66,.30],colB:[.66,.62,.34],colC:[.66,.68,.74],colR:[.33,.345,.42],alt:[13,27,46,74],mud:.55,grassTex:'heath',gh:[.13,.34],g1:[1.0,.92,.86],g2:[.92,1.0,.80],grassC:[.135,.080,.030],gb:[.080,.048,.020],clR:24,clK:.55,bump:.07,fogK:.80,
  times:{giorno:{sun:[2.9,2.65,2.3],amb:[.40,.48,.58],gnd:[.24,.19,.12],exp:.98},alba:{amb:[.46,.50,.60],gnd:[.34,.28,.22],exp:1.12},tramonto:{amb:[.46,.48,.56],gnd:[.34,.27,.20],exp:1.10}},
  treeTypes:['dwA','dwB','dwC','dwD','cotA','firB','firA'],
  treeC:{_:[1,1,1],dwA:[.54,.50,.52],dwB:[.62,.58,.56],dwC:[.80,.74,.72],dwD:[.62,.56,.58],cotA:[1,1,1],firB:[.42,.52,.34],firA:[.42,.52,.34]},rockC:[.56,.55,.54],
  water:[[96,-64,33],[0,0,455]],wc:[.022,.036,.050],wc2:[.05,.08,.09],wave:.09,skyRot:.62,mount:[8.2,1.35,1,.92],mc1:[.085,.080,.078],mc2:[.62,.65,.72],
  ponds:[[96,-64,30],[-46,-108,15],[-152,56,24],[52,122,17],[178,74,19],[-10,-250,20],[232,-152,26],[-236,-60,18],[118,198,24],[-118,188,17],[-256,96,22],[276,18,16],[22,-124,9],[-34,78,9],[20,-20,7],[-90,-20,8],[190,-20,8]],
  pd(x,z,n){let m=9;for(const p of this.ponds){const r=p[2]*3.4;if(Math.abs(x-p[0])<r&&Math.abs(z-p[1])<r)m=Math.min(m,pond(x,z,p,n));}return m;},
  crag(x,z){return Math.max(smooth(92,30,hyp((x+196)*.86,z+232)),smooth(70,24,hyp(x-262,(z-190)*.9))*.8);},
  height(x,z,n){let h=4.3+5.4*n.f(x/250+2,z/250,3)+1.2*n.f(x/62,z/62+3,2)+.13*n.n(x/6,z/6)+.10*n.n(x/2.6,z/2.6);
    const e=smooth(215,440,Math.max(-z+26*n.n(x/70,2),Math.abs(x)*.95,z*.86)),rg=1-Math.abs(n.f(x/125,z/125+7,4));h+=e*(12+58*rg*rg*e);
    const q=this.crag(x,z);h+=q*(24+9*n.n(x/21,z/21)+5*Math.abs(n.n(x/8,z/8)));
    const d=this.pd(x,z,n);h=lerp(h,1.0+.16*n.n(x/11,z/11),smooth(2.9,1.35,d));h=lerp(h,-1.15,smooth(1.14,.45,d));return d>1.22?Math.max(h,.5):h;},
  roads:[{loop:true,p:[[0,40],[72,28],[150,16],[204,-66],[166,-160],[62,-198],[-62,-184],[-134,-96],[-126,-6],[-62,42]]},{loop:false,p:[[-62,42],[-86,118],[-30,176],[34,190]]}],
  start:{x:0,z:40,yaw:1.30},
  open(x,z,n){return 1-smooth(-.10,.20,n.f(x/44,z/44+9,3))*smooth(1.5,2.2,this.pd(x,z,n));},
  bare(x,z,n){return clamp(this.crag(x,z)*1.5-.35+.5*n.f(x/9,z/9,2),0,1)*.9;},
  zone(x,z,w){const n=w.noise,d=this.pd(x,z,n),wet=smooth(2.5,1.2,d),c=this.crag(x,z);return[clamp(.86+.45*n.f(x/26,z/26,2)+.3*wet,0,1)*smooth(1.0,1.15,d)*(1-.8*c),clamp(.40+.95*n.f(x/50,z/50+5,3)+wet*.55+c*.3,0,1),clamp(.35+.8*n.f(x/40,z/40,2)+wet*.5,0,1),0];},
  populate(w){const n=w.noise,O=(x,z)=>this.open(x,z,n);
    // roccioni delle pecore di Dall
    for(const[cx,cz,R,N]of[[-196,-232,62,150],[262,190,46,80]])for(let i=0;i<N;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*R,s=(.5+3.6*Math.pow(w.R(),2))*(1-.35*r/R),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(w.roadDist(x,z)>5+s)w.rock(x,z,s,.6+.5*w.R());}
    // massi erratici
    w.scatter(150,(x,z,R)=>{if(!w.free(x,z,1.2))return;w.rock(x,z,.16+Math.pow(R(),4)*1.35,.6+.3*R());return 1;});
    for(const p of this.ponds)for(let i=0;i<16;i++){const a=w.R()*6.28,r=p[2]*(.92+.5*w.R());w.rock(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,.10+Math.pow(w.R(),3)*.6,.6,undefined,{ghost:1});}
    // betulle nane e salici nani: rosso, arancio e giallo d'inizio autunno
    w.scatter(8200,(x,z,R)=>{const o=O(x,z);if(R()<o*.94||!w.free(x,z,.3,2.8)||this.crag(x,z)>.5||w.height(x,z)>30)return;const v=n.f(x/34+4,z/34,2)+.55*(R()-.5),k=v<.10?'dwA':v<.30?'dwB':'dwD';w.tree(k,x,z,.36+R()*.50+(k!=='dwA'?.26*R():0),{sp:.42,r:0});return 1;});
    // tappeto di mirtilli e uva ursina
    w.scatter(6800,(x,z,R)=>{if(!w.free(x,z,.12,2.6)||this.crag(x,z)>.6||w.height(x,z)>34)return;const v=n.f(x/21,z/21+7,2)+.5*(R()-.5);w.tree('dwC',x,z,.13+R()*.17,{sp:.18,r:0});return 1;});
    // erioforo attorno agli stagni
    w.scatter(900,(x,z,R)=>{const d=this.pd(x,z,n);if(d>2.3||d<1.2||!w.free(x,z,.1,2.6))return;w.tree('cotA',x,z,.26+R()*.16,{sp:.15,r:0});return 1;});
    // pochi abeti stentati al limite del bosco
    w.scatter(120,(x,z,R)=>{if(z<40||n.f(x/70,z/70+2,2)<.06||!w.free(x,z,.8,5)||this.crag(x,z)>.3)return;w.tree(R()<.8?'firB':'firA',x,z,1.2+R()*R()*3.6,{sp:.8,r:.12});return 1;});}
},
yellowstone:{id:'yellowstone',alb:.92,name:'Yellowstone',place:'Wyoming, Stati Uniti',seed:97,wl:0,ground:['withered','rockygrass','gravel','mud'],tileS:[3.4,3.8,3.0,2.8],colA:[.76,.75,.54],colA2:[.86,.74,.46],colB:[.74,.72,.46],colC:[1.02,1.0,.98],colR:[.42,.40,.38],alt:[34,56,84,112],mud:.75,grassTex:'gold',gh:[.18,.46],g1:[.98,.92,.62],g2:[.66,.86,.44],grassC:[.155,.135,.055],gb:[.085,.075,.032],clR:28,clK:.5,bump:.06,fogK:.95,
  times:{giorno:{sun:[2.9,2.68,2.3],amb:[.44,.54,.66],gnd:[.27,.24,.16],exp:.92},alba:{amb:[.50,.55,.66],gnd:[.34,.29,.21],exp:1.10},tramonto:{amb:[.50,.52,.60],gnd:[.36,.29,.20],exp:1.08}},
  treeTypes:['fir1','fir2','fir3','firA','firB','pinA','bushD','dwD','dwB','small#o'],
  treeC:{_:[.92,1.0,.86],fir1:[.42,.52,.34],fir2:[.42,.52,.34],fir3:[.46,.54,.34],firA:[.48,.58,.34],firB:[.48,.58,.34],pinA:[.50,.56,.34],bushD:[.78,.86,.74],dwD:[.52,.54,.52],dwB:[.60,.58,.56],'small#o':[1.05,.72,.20]},rockC:[.58,.55,.50],
  water:[[-150,-40,20],[0,0,455]],wc:[.030,.050,.052],wc2:[.08,.11,.09],wave:.08,skyRot:.36,mount:[7.0,1.25,1,.80],mc1:[.060,.078,.072],mc2:[.40,.43,.48],
  P:[-150,-40,17],
  // bacino dei geyser: centro, raggio
  B:[92,-128,74],
  geyser:[92,-140],
  pools:[[58,-104,13,0,1,0],[46,-92,17,1,2.1,.7],[122,-92,8,0,1,0],[132,-82,10,1,1.9,.55],[128,-150,6.5,0,1,0],[60,-158,5,0,1,0],[146,-124,4.2,0,1,0],[84,-84,3.4,0,1,0],[70,-182,7,0,1,0],[106,-176,4,0,1,0]],
  vents:[[112,-116,1.1],[74,-128,.8],[40,-134,1.0],[150,-98,.7],[98,-196,1.2],[34,-164,.7],[136,-176,.9],[104,-72,.6]],
  riv(x){return 58+40*Math.sin(x/96+2.1)+17*Math.sin(x/37+.6);},
  basin(x,z,n){const b=this.B;return smooth(b[2]*1.12,b[2]*.74,hyp((x-b[0])*.92,z-b[1])+15*n.n(x/26,z/26)+6*n.n(x/9,z/9));},
  height(x,z,n){let h=4.6+7.4*n.f(x/240+5,z/240,3)+1.5*n.f(x/66,z/66+5,2)+.16*n.n(x/9,z/9);
    const e=smooth(190,440,Math.max(Math.abs(z-30)*1.0,Math.abs(x)*.94)+22*n.n(x/70,z/70)),rg=1-Math.abs(n.f(x/140+3,z/140+7,4));h+=e*(20+66*rg*rg*e);
    const c=smooth(64,20,hyp((x-236)*.9,z-96));h+=c*(24+8*n.n(x/19,z/19)+4*Math.abs(n.n(x/8,z/8)));
    const r=rd(this,x,z);h=lerp(h,1.25+.3*n.n(x/26,z/26),smooth(66,17,r));h=lerp(h,-.55-.3*Math.max(0,n.n(x/24,z/24+4)),smooth(9.5,4.5,r));
    const b=this.basin(x,z,n);h=lerp(h,3.1+.16*n.n(x/14,z/14),b);for(const p of this.pools)h=lerp(h,3.0,smooth(p[2]*p[4]*1.2+9,p[2]*p[4]*1.0+3,hyp(x-p[0],z-p[1])));const g=this.geyser;h+=1.5*smooth(9,1.5,hyp(x-g[0],z-g[1]));
    const d=pond(x,z,this.P,n);h=lerp(h,1.0+.2*n.n(x/20,z/20),smooth(3.0,1.5,d));h=lerp(h,-1.2,smooth(1.2,.45,d));return r>11&&d>1.25?Math.max(h,.6):h;},
  roads:[{loop:true,p:[[6,16],[64,-20],[128,-40],[186,-70],[190,-150],[150,-214],[62,-236],[-26,-208],[-92,-150],[-196,-112],[-236,-34],[-170,24],[-78,16]]},{loop:false,p:[[64,-20],[70,-62],[36,-70]]},{loop:false,p:[[-26,-208],[10,-160],[24,-126]]}],
  start:{x:6,z:16,yaw:1.02},
  glades:[[0,-40,60],[-90,-60,64],[-150,-40,46],[92,-128,96],[-200,-150,42],[210,-20,46],[-60,170,44],[130,170,46],[-210,130,48],[236,96,60],[20,-270,40]],
  open(x,z,n){const r=rd(this,x,z);let o=smooth(78,34,r+18*n.n(x/42,z/42));for(const[a,b,q]of this.glades)o=Math.max(o,smooth(q*1.14,q*.76,hyp(x-a,z-b)+9*n.n(x/20,z/20)));return o;},
  bare(x,z,n){return clamp(Math.max(this.basin(x,z,n)*1.25-.12+.45*n.f(x/11,z/11,2),(smooth(64,20,hyp((x-236)*.9,z-96))*1.4-.3+.5*n.f(x/9,z/9,2))),0,1);},
  zone(x,z,w){const n=w.noise,o=this.open(x,z,n),r=rd(this,x,z),b=this.basin(x,z,n),wet=smooth(40,12,r);return[clamp(o*(.95+.4*n.f(x/30,z/30,2))+.25*(1-o),0,1)*smooth(5,12,r)*(1-smooth(.15,.55,b)),clamp((1-o)*.75+wet*.55+.6*n.f(x/40,z/40,2)+.05,0,1),clamp(.30+wet*.5+.7*n.f(x/60,z/60+8,2),0,1),(1-o)*.62];},
  populate(w){const n=w.noise,O=(x,z)=>this.open(x,z,n),D=(x,z,R)=>hyp(x,z)<350||R()<.4,BS=(x,z)=>this.basin(x,z,n);
    for(const p of this.pools)if(!p[3]){const q=p[2]*.95;for(let a=-q;a<=q;a+=4.4)for(let b=-q;b<=q;b+=4.4)if(hyp(a,b)<q-1.6)w.add(p[0]+a,p[1]+b,Math.min(3.3,q),.3,0,{});if(q<4)w.add(p[0],p[1],q,.3,0,{});}w.add(this.geyser[0],this.geyser[1],3.4,1.2,.1,{});
    // pareti dei bighorn
    for(let i=0;i<90;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*46,s=(.6+3.4*Math.pow(w.R(),2)),x=236+Math.cos(a)*r,z=96+Math.sin(a)*r;if(w.roadDist(x,z)>5+s)w.rock(x,z,s,.65+.5*w.R());}
    // sinter e ghiaia attorno alle pozze
    for(let i=0;i<170;i++){const a=w.R()*6.28,r=Math.sqrt(w.R())*70,x=92+Math.cos(a)*r,z=-128+Math.sin(a)*r;if(w.free(x,z,.6,3))w.rock(x,z,.08+Math.pow(w.R(),3)*.5,.5,undefined,{ghost:1});}
    // boschi di pino contorto e abete sui versanti; attorno al bacino qualche tronco morto resta in piedi
    w.scatter(4300,(x,z,R)=>{if(O(x,z)>.24||!D(x,z,R)||w.height(x,z)>72+20*R()||!w.free(x,z,1.2,4.5))return;const t=R(),k=t<.34?'fir1':t<.60?'fir2':t<.76?'fir3':t<.92?'pinA':'firA';w.tree(k,x,z,k==='fir1'?16+R()*9:k==='firA'?6+R()*5:12+R()*8,{r:.28+R()*.24,sp:1.5,cover:.5});return 1;});
    w.scatter(30,(x,z,R)=>{if(O(x,z)<.5||rd(this,x,z)<12||BS(x,z)>.02||!w.free(x,z,8,7))return;w.tree(R()<.5?'fir2':'pinA',x,z,9+R()*8);return 1;});
    w.scatter(620,(x,z,R)=>{const o=O(x,z);if(o>.8||!D(x,z,R)||BS(x,z)>.05||!w.free(x,z,.7,4))return;w.tree(R()<.55?'firA':'firB',x,z,1.1+R()*R()*5,{sp:1});return 1;});
    // pioppi tremuli gialli in piccoli gruppi
    for(const[cx,cz]of[[-120,-120],[-30,-110],[176,40],[-60,130],[-236,40]])for(let i=0;i<14;i++){const x=cx+(w.R()-.5)*46,z=cz+(w.R()-.5)*46;if(w.free(x,z,1.4,5)&&rd(this,x,z)>12&&BS(x,z)<.02)w.tree('small#o',x,z,7+w.R()*5,{r:.16,sp:1.6,cover:.4});}
    // artemisia grigia nella valle, salici lungo il fiume
    w.scatter(3600,(x,z,R)=>{const o=O(x,z);if(o<.45||!D(x,z,R)||BS(x,z)>.04||n.f(x/38,z/38+3,2)<-.12+.2*R()||!w.free(x,z,.4,3.2))return;w.tree('bushD',x,z,.42+R()*.62,{sp:.5});return 1;});
    w.scatter(620,(x,z,R)=>{const r=rd(this,x,z);if(r<10||r>30||!w.free(x,z,.5,3.4)||n.n(x/24,z/24)<-.1)return;w.tree(R()<.62?'dwD':'dwB',x,z,.8+R()*1.3,{sp:.8});return 1;});
    w.scatter(150,(x,z,R)=>{if(!w.free(x,z,1.2)||BS(x,z)>.1)return;w.rock(x,z,.2+R()*R()*1.35,.7);return 1;});
    for(let i=0;i<460;i++){const x=(w.R()-.5)*820,z=this.riv(x)+(w.R()-.5)*21;w.rock(x,z,.12+Math.pow(w.R(),2.6)*.8,.6+.3*w.R(),undefined,{ghost:1});}}
}
});
