// Parametri di movimento per specie (angoli in gradi: collo, testa; andature; ampiezze).
const cat={cat:1,gaits:['walk','trot','rotary'],flex:.22,toe:.7,kap:55,lift:.10,gbob:.055,nod:.03,swish:.8,strideK:1.0,hx:-.10,fx:.04};
const ant={flex:.10,lift:.14};
const dog={cat:1,gaits:['walk','trot','rotary'],flex:.20,toe:.6,kap:50,lift:.11,gbob:.055,nod:.04,swish:.5};
const big={toe:.3,kap:42,lift:.085,bob:.012,flex:.03,gbob:.05};
export const RIG={
 flamingo:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[1,-8],str:1,leg:'trail'},neck:{sg:[.10,-150],g:-70,m:-92,a:[74,-30],r:[40,-10]},nod:.05,bob:.015,lift:.22,kap:30,toe:1,swish:.1,hx:.02},
 crane:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[2,-3],str:1,leg:'trail'},neck:{g:-60,m:-62,a:[80,-4],r:[48,0]},nod:.07,bob:.02,lift:.24,kap:34,toe:1,swish:.1,hx:.02},
 stork:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[-4,-16],str:1,leg:'trail'},neck:{g:-70,m:-58,a:[80,-34],r:[46,-20]},nod:.06,bob:.02,lift:.24,kap:34,toe:1,swish:.1,hx:.02},
 marabou:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[34,-20],leg:'trail'},neck:{g:-64,m:-60,a:[84,-30],r:[50,-20]},nod:.06,bob:.02,lift:.22,kap:32,toe:1,swish:.1,hx:.02},
 kori:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[8,-2],str:1,leg:'trail'},neck:{g:-56,m:-56,a:[88,2],r:[70,0]},nod:.07,bob:.02,lift:.22,kap:34,toe:1,swish:.1,hx:.02},
 junglefowl:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[18,-6]},neck:{g:-54,m:-52,a:[72,-6],r:[34,-6]},nod:.12,bob:.02,lift:.2,kap:34,toe:1,swish:.1,hx:.02},
 goose:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[4,0],str:1},neck:{g:-50,m:-54,a:[92,2],r:[50,0]},nod:.07,bob:.03,lift:.2,kap:30,toe:1,swish:.2,hx:.0},
 gull:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[16,-4]},neck:{g:-50,m:-44,a:[84,0],r:[50,0]},nod:.05,bob:.03,lift:.2,kap:30,toe:1,swish:.2,hx:.0},
 tern:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[14,-22]},neck:{g:-40,m:-30},nod:.03,bob:.03,lift:.2,kap:24,toe:1,swish:.1,hx:.0},
 puffin:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[16,0]},neck:{g:-40,m:10,a:[92,0]},nod:.03,bob:.05,lift:.2,kap:26,toe:1,swish:.1,hx:.0},
 ptarmigan:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[24,0]},neck:{g:-46,m:-40,a:[84,-2],r:[40,0]},nod:.10,bob:.02,lift:.2,kap:30,toe:1,swish:.1,hx:.0},
 vulture:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[10,-14]},neck:{n:[46,-16],a:[66,-8],l:[-20,-30],g:-50,m:-50,r:[40,-10]},nod:.05,bob:.05,lift:.2,kap:30,toe:1,swish:.1,hx:.0},
 fisheagle:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[20,-6]},neck:{g:-40,m:10,a:[92,-4]},nod:.03,bob:.04,lift:.18,kap:26,toe:1,swish:.1,hx:.0},
 roller:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[20,-4]},neck:{g:-40,m:10,a:[92,0]},nod:.03,bob:.03,lift:.18,kap:24,toe:1,swish:.1,hx:.0},
 hornbill:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[8,-10],str:1},neck:{g:-40,m:0,a:[70,-10]},nod:.03,bob:.03,lift:.18,kap:24,toe:1,swish:.1,hx:.0},
 meerkat:{gaits:['birdwalk','birdwalk','birdwalk'],neck:{a:[92,4],l:[80,-16]},nod:.02,bob:.02,lift:.1,kap:20,toe:.5,swish:.2,hx:.0},
 brownhyena:{...dog,gaits:['walk','amble','gallop'],flex:.10,neck:{n:[12,-28],a:[34,-14],l:[-6,-24],r:[8,-18],m:-44,d:-46,lie:[24,-16]}},
 muntjac:{...ant,flex:.12,neck:{n:[30,-34],a:[56,-18],r:[22,-14],g:-60,m:-54}},
 sable:{neck:{n:[34,-36],a:[50,-24],r:[26,-24],g:-66,m:-56},flex:.07},
 waterbuck:{neck:{n:[36,-30],a:[58,-14],r:[28,-14],g:-62,m:-54},flex:.07},
 baboon:{cat:1,gaits:['walk','trot','gallop'],flex:.20,toe:.6,kap:46,lift:.11,gbob:.06,nod:.05,swish:.3,strideK:1.0,hx:-.05,neck:{n:[8,-54],a:[36,-24],l:[-4,-44],r:[4,-36],g:-66,m:-42,d:-60,lie:[24,-40]}},
 tortoise:{gaits:['walk','walk','walk'],fr1:9,neck:{n:[2,-4],a:[16,8],g:-20,m:-20,d:-20},toe:.1,kap:14,lift:.16,bob:.004,nod:.01,swish:.1,strideK:.7,lieH:0,flex:0,breath:.5,cat:1,hx:0,fx:0},
 vervet:{cat:1,gaits:['walk','trot','gallop'],flex:.24,toe:.7,kap:52,lift:.12,gbob:.06,nod:.05,swish:.6,strideK:1.05,hx:-.05,neck:{n:[18,-42],a:[44,-16],l:[0,-40],r:[12,-30],g:-66,m:-44,d:-60,lie:[30,-34]}},
 bateared:{...dog,flex:.24,neck:{n:[20,-38],a:[44,-26],l:[-2,-44],r:[8,-34],g:-62,m:-48,d:-50,lie:[32,-34]}},
 groundhornbill:{gaits:['birdwalk','birdrun','birdrun'],neck:{g:-62,m:-50,r:[80,-24]},nod:.08,bob:.02,lift:.20,kap:34,toe:1,swish:.1,hx:.02},
 secretary:{gaits:['birdwalk','birdrun','birdrun'],neck:{n:[92,-14],a:[96,-6],g:-58,m:-66,r:[78,-10]},nod:.06,bob:.02,lift:.24,kap:34,toe:1,swish:.1,hx:.02},
 guineafowl:{gaits:['birdwalk','birdrun','birdrun'],fly:{n:[22,0]},neck:{g:-52,m:-46,r:[58,-6]},nod:.13,bob:.02,lift:.2,kap:34,toe:1,swish:.1,hx:.02},
 mtzebra:{neck:{n:[30,-46],a:[54,-22],r:[28,-26],g:-66,m:-50},hx:-.05},
 seal:{cat:1,gaits:['walk','walk','walk'],fr1:9,fr2:99,neck:{n:[22,-4],a:[52,2],r:[34,0],g:-30,m:-16,d:-30,lie:[14,-6]},flip:.20,flex:.05,bob:.10,nod:.10,swish:0,strideK:.8,lieH:0,breath:.7,hx:0,fx:0},
 walrus:{cat:1,gaits:['walk','walk','walk'],fr1:9,fr2:99,neck:{n:[14,-4],a:[30,22],r:[20,8],g:-40,m:-20,d:-40,lie:[6,-14]},flip:.16,flex:.03,toe:.2,kap:14,lift:.10,bob:.05,nod:.06,swish:0,strideK:.6,lieH:.0,breath:.5,hx:0,fx:0},
 croc:{cat:1,flip:.42,gaits:['walk','walk','trot'],fr1:9,neck:{n:[2,-2],a:[6,6],r:[2,0],g:-8,m:-14,d:-8,lie:[0,-1]},flex:.02,toe:.25,kap:26,lift:.20,bob:.01,gbob:.02,nod:.01,swish:.35,strideK:.8,lieH:.0,breath:.6,hx:0,fx:0},
 hyena:{...dog,gaits:['walk','amble','gallop'],flex:.10,neck:{n:[8,-26],a:[26,-14],l:[-4,-20],r:[8,-16],m:-42,d:-46,lie:[24,-14]}},
 wilddog:{...dog,neck:{n:[14,-24],a:[34,-18],l:[-6,-16],r:[4,-14],m:-46,d:-48,lie:[30,-16]}},
 dhole:{...dog,neck:{a:[34,-18],l:[-6,-16],r:[4,-14],m:-46,d:-48,lie:[30,-16]}},
 slothbear:{cat:1,gaits:['walk','amble','gallop'],toe:.6,kap:46,lift:.10,flex:.12,nod:.07,swish:0,neck:{n:[-2,-26],a:[20,-8],r:[6,-12],m:-40,d:-46}},
 sambar:{...ant,flex:.08,neck:{n:[34,-32],a:[56,-18],r:[28,-12],g:-60,m:-56}},
 jackal:{...dog,neck:{a:[38,-20],l:[-6,-18],r:[6,-18],m:-46,d:-48,lie:[34,-18]}},
 arcticfox:{...dog,flex:.26,neck:{a:[40,-30],l:[0,-34],r:[8,-30],m:-46,d:-48,lie:[24,-34]}},
 kudu:{...ant,neck:{n:[46,-28],a:[66,-16],r:[40,-6],g:-60,m:-54},flex:.07,lift:.13},
 blackrhino:{...big,neck:{a:[12,-18],r:[2,-28],g:-52,m:-34,b:[4,-12]}},
 zebra:{neck:{n:[38,-34],a:[56,-20],r:[30,-22],g:-66,m:-58},hx:-.05},
 elephant:{...big,neck:{a:[24,-32],gz:[-4,-58],dz:[-10,-62]},gaits:['walk','amble','amble'],fr1:.3,fr2:99,toe:.22,kap:36,lift:.075,bob:.010,nod:.02,fan:.16,fanHz:1.7,swish:.5,breath:.8,lieH:.1},
 asianele:{...big,neck:{a:[14,-38],gz:[-6,-62],dz:[-12,-66]},gaits:['walk','amble','amble'],fr1:.3,fr2:99,toe:.22,kap:36,lift:.075,bob:.010,nod:.02,fan:.30,fanHz:2.4,swish:.6,breath:.8},
 giraffe:{neck:{n:[56,-30],a:[64,-14],r:[46,-26],b:[60,2],g:-60,m:-64,d:-55},gaits:['pace','gallop','gallop'],fr1:.8,nod:.06,gnod:.17,flex:.03,gbob:.07,swish:.7,lift:.10},
 lion:{...cat,liePitch:-0.13,lieH:-0.01,neck:{n:[8,-26],a:[20,-14],l:[-10,-20],r:[4,-18],m:-40,d:-45,lie:[24,-16]}},
 lioness:{...cat,liePitch:-0.13,lieH:-0.05,neck:{n:[8,-26],a:[20,-14],l:[-10,-20],r:[4,-18],m:-40,d:-45,lie:[24,-16]}},
 leopard:{...cat,liePitch:-0.1,lieH:-0.02,neck:{n:[2,-28],a:[20,-14],l:[-14,-20],r:[2,-16],m:-42,d:-45,lie:[22,-18]}},
 tiger:{...cat,liePitch:-0.08,lieH:-0.01,neck:{n:[2,-30],a:[18,-16],l:[-12,-22],r:[2,-18],m:-40,d:-45,lie:[20,-18]}},
 cheetah:{...cat,liePitch:-0.15,lieH:-0.07,flex:.36,strideK:1.12,neck:{n:[18,-16],a:[44,-9],l:[-6,-10],r:[2,-10],m:-48,d:-45,lie:[40,-10]}},
 rhino:{...big,neck:{n:[2,-56],a:[16,-38],r:[2,-46],g:-66,m:-34}},
 buffalo:{neck:{n:[4,-54],a:[24,-34],r:[8,-40],g:-60,m:-44},toe:.8,flex:.06,lift:.10},
 gnu:{neck:{n:[4,-68],a:[28,-50],r:[2,-58],g:-78,m:-40},flex:.07},
 impala:{...ant,neck:{n:[36,-36],a:[60,-22],r:[32,-20],g:-64,m:-56}},
 springbok:{...ant,neck:{a:[60,-24],r:[32,-22],g:-64,m:-56},gaits:['walk','trot','gallop','pronk']},
 oryx:{neck:{n:[26,-48],a:[46,-34],r:[24,-34],g:-66,m:-54},flex:.07},
 chital:{...ant,neck:{n:[38,-30],a:[60,-16],r:[32,-14],g:-60,m:-56}},
 gaur:{shn:.3,neck:{n:[10,-40],a:[28,-22],r:[8,-30],g:-60,m:-42},toe:.8,flex:.05,lift:.09},
 reindeer:{neck:{a:[34,-22],r:[10,-14],g:-60,m:-48},flex:.07,swish:.2},
 hippo:{...big,neck:{n:[-4,-54],a:[8,-34],g:-62,m:-22},gaits:['walk','trot','trot'],swish:.4},
 warthog:{neck:{n:[2,-44],a:[12,-28],r:[8,-22],g:-56,m:-24},flex:.07,swish:.5,strideK:.95},
 polarbear:{lieH:-.055,lieL:{h:[-148,-160,-174,-178]},ff:1.7,neck:{n:[-4,-30],a:[16,-14],r:[6,-14],m:-36,d:-45},gaits:['walk','amble','gallop'],cat:1,toe:.6,kap:48,lift:.10,flex:.12,nod:.05,swish:0},
 ostrich:{gaits:['birdwalk','birdrun','birdrun'],fr1:.7,neck:{g:-40,m:-70,r:[78,-12]},nod:.05,bob:.02,lift:.22,kap:30,toe:1,swish:.1,hx:.10},
 peacock:{gaits:['birdwalk','birdrun','birdrun'],neck:{g:-50,m:-50},nod:.10,bob:.015,lift:.2,swish:.1,hx:.05},
};

// correzione del colore: le foto originali hanno luci diverse (sole, fango, bilanciamento)
export const COR={polarbear:[1.10,1.085,1.06,.62],tiger:[.86,.76,.68,1.0],gaur:[.47,.41,.38,1.05],sambar:[.70,.69,.66,.66],chital:[.60,.53,.455,1.02],sable:[.44,.39,.36,.85],waterbuck:[.66,.59,.52,.72],vervet:[.92,.89,.85,.74],groundhornbill:[.86,.86,.86,.85],vulture:[1.0,.95,.88,.72],marabou:[.92,.90,.88,.75],secretary:[.95,.94,.93,.85],mtzebra:[.98,.98,.95,.30],kori:[.82,.80,.77,.95],muntjac:[.66,.575,.49,.92],leopard:[.90,.80,.64,1.12],bateared:[.74,.73,.71,.42],brownhyena:[.60,.50,.40,.70],meerkat:[1.0,.93,.80,.90],gull:[.90,.91,.93,.85],elephant:[.95,.87,.78,.34],rhino:[.60,.545,.47,.34],cheetah:[.95,.88,.78,1.05],hippo:[.66,.57,.55,.60],blackrhino:[.78,.73,.67,.42],buffalo:[.98,.93,.90,.60],gnu:[.82,.78,.73,.85],arcticfox:[1,.985,.955,.30],springbok:[.98,.92,.86,.90],walrus:[.98,.94,.92,.72],hyena:[.95,.91,.85,.95]};

// pelle: [rilievo dalla foto, grana (cicli/m), forza della grana, lucentezza]
export const SKIN={elephant:[3.6,4.2,.42,.05],asianele:[3.2,4.2,.40,.05],rhino:[3.4,4,.40,.05],blackrhino:[3.4,4,.40,.05],hippo:[2.6,4,.30,.32],walrus:[2.8,4,.34,.10],croc:[3.0,5,.22,.24],tortoise:[2.6,9,.22,.14],warthog:[2.2,6,.26,.03],buffalo:[1.7,6,.16,.05],gaur:[1.2,6,.12,.09],seal:[1.0,8,.10,.42],peacock:[1.6,10,.05,.12],guineafowl:[1.2,10,.05,.05],tiger:[.7,6,.08,0],vulturefly:[1.4,8,.08,.02]};
for(const k in SKIN)if(RIG[k])RIG[k].skin=SKIN[k];

// palpebra superiore a riposo (0 occhio tondo, 1 quasi chiuso)
const LID={lion:.52,lioness:.46,tiger:.42,leopard:.34,cheetah:.28,polarbear:.25,elephant:.35,asianele:.35,rhino:.35,blackrhino:.35,hippo:.30,hyena:.25,brownhyena:.25,wilddog:.2,dhole:.25,jackal:.25,walrus:.4,seal:0,vervet:.30,groundhornbill:.1,gull:.25,secretary:.15};
for(const k in RIG)RIG[k].lid=LID[k]===undefined?.15:LID[k];
