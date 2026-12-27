// Parametri di movimento per specie (angoli in gradi: collo, testa; andature; ampiezze).
const cat={cat:1,gaits:['walk','trot','rotary'],flex:.22,toe:.7,kap:55,lift:.10,gbob:.055,nod:.03,swish:.8,strideK:1.0,hx:-.10,fx:.04};
const ant={flex:.10,lift:.14};
const dog={cat:1,gaits:['walk','trot','rotary'],flex:.20,toe:.6,kap:50,lift:.11,gbob:.055,nod:.04,swish:.5};
const big={toe:.3,kap:42,lift:.085,bob:.012,flex:.03,gbob:.05};
export const RIG={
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
 elephant:{...big,neck:{a:[24,-32]},gaits:['walk','amble','amble'],fr1:.3,fr2:99,toe:.22,kap:36,lift:.075,bob:.010,nod:.02,fan:.16,fanHz:1.7,swish:.5,breath:.8,lieH:.1},
 asianele:{...big,neck:{a:[14,-38]},gaits:['walk','amble','amble'],fr1:.3,fr2:99,toe:.22,kap:36,lift:.075,bob:.010,nod:.02,fan:.30,fanHz:2.4,swish:.6,breath:.8},
 giraffe:{neck:{n:[56,-30],a:[64,-14],r:[46,-26],b:[60,2],g:-60,m:-64,d:-55},gaits:['pace','gallop','gallop'],fr1:.8,nod:.06,gnod:.17,flex:.03,gbob:.07,swish:.7,lift:.10},
 lion:{...cat,neck:{n:[8,-26],a:[20,-14],l:[-10,-20],r:[4,-18],m:-40,d:-45,lie:[24,-16]}},
 lioness:{...cat,neck:{n:[8,-26],a:[20,-14],l:[-10,-20],r:[4,-18],m:-40,d:-45,lie:[24,-16]}},
 leopard:{...cat,neck:{n:[2,-28],a:[20,-14],l:[-14,-20],r:[2,-16],m:-42,d:-45,lie:[22,-18]}},
 tiger:{...cat,neck:{n:[2,-30],a:[18,-16],l:[-12,-22],r:[2,-18],m:-40,d:-45,lie:[20,-18]}},
 cheetah:{...cat,flex:.36,strideK:1.12,neck:{n:[18,-16],a:[44,-9],l:[-6,-10],r:[2,-10],m:-48,d:-45,lie:[40,-10]}},
 rhino:{...big,neck:{n:[2,-56],a:[16,-38],r:[2,-46],g:-66,m:-34}},
 buffalo:{neck:{n:[4,-54],a:[24,-34],r:[8,-40],g:-60,m:-44},toe:.8,flex:.06,lift:.10},
 gnu:{neck:{n:[4,-68],a:[28,-50],r:[2,-58],g:-78,m:-40},flex:.07},
 impala:{...ant,neck:{n:[36,-36],a:[60,-22],r:[32,-20],g:-64,m:-56}},
 springbok:{...ant,neck:{a:[60,-24],r:[32,-22],g:-64,m:-56},gaits:['walk','trot','gallop','pronk']},
 oryx:{neck:{n:[26,-48],a:[46,-34],r:[24,-34],g:-66,m:-54},flex:.07},
 chital:{...ant,neck:{n:[38,-30],a:[60,-16],r:[32,-14],g:-60,m:-56}},
 gaur:{neck:{n:[10,-40],a:[28,-22],r:[8,-30],g:-60,m:-42},toe:.8,flex:.05,lift:.09},
 reindeer:{neck:{a:[34,-22],r:[10,-14],g:-60,m:-48},flex:.07,swish:.2},
 hippo:{...big,neck:{n:[-4,-54],a:[8,-34],g:-62,m:-22},gaits:['walk','trot','trot'],swish:.4},
 warthog:{neck:{n:[2,-44],a:[12,-28],r:[8,-22],g:-56,m:-24},flex:.07,swish:.5,strideK:.95},
 polarbear:{neck:{n:[-4,-30],a:[16,-14],r:[6,-14],m:-36,d:-45},gaits:['walk','amble','gallop'],cat:1,toe:.6,kap:48,lift:.10,flex:.12,nod:.05,swish:0},
 ostrich:{gaits:['birdwalk','birdrun','birdrun'],fr1:.7,neck:{g:-40,m:-70,r:[78,-12]},nod:.05,bob:.02,lift:.22,kap:30,toe:1,swish:.1,hx:.10},
 peacock:{gaits:['birdwalk','birdrun','birdrun'],neck:{g:-50,m:-50},nod:.10,bob:.015,lift:.2,swish:.1,hx:.05},
};

// correzione del colore: le foto originali hanno luci diverse (sole, fango, bilanciamento)
export const COR={elephant:[.95,.87,.78,.34],rhino:[.50,.47,.42,.28],cheetah:[.95,.88,.78,1.05],hippo:[.66,.57,.55,.60],blackrhino:[.78,.73,.67,.42],buffalo:[.98,.93,.90,.60],gnu:[.82,.78,.73,.85],arcticfox:[1,.985,.955,.30],springbok:[.98,.92,.86,.90],walrus:[.98,.94,.92,.72],hyena:[.95,.91,.85,.95]};
