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
}
});
