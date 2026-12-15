// The lion-lantern floats only block the final order. Every entry gets
// a clear approach, a bell, and room to steer for the next collectible.
export const nightRun=[
 [9,'.o.'],[14,'.o.'],[19,'.o.'],[25,'.o.'],[41,'XLX'],
 [48,'o..'],[55,'oX.'],[63,'___'],[71,'.o.'],[78,'XoX'],[86,'..o'],[93,'_Xo'],
 [116,'XLX'],[123,'..*'],[131,'X.o'],[139,'^^^'],
 [156,'.o.'],[166,'oXX'],[174,'.o.'],[193,'XLX'],[201,'.oX'],[209,'XXo'],
 [217,'..o'],[225,'^__'],[234,'o..'],[242,'oXX'],[251,'.o.'],[273,'XLX'],
 [280,'o.o'],[289,'_oX'],
 [306,'..o'],[314,'X^o'],[322,'___'],[331,'o.o'],[353,'XLX'],
 [360,'.oX'],[368,'*XX'],[376,'o..'],[384,'^XX'],[392,'.o.'],[400,'__o'],
 [423,'XLX'],[431,'Xo.'],[439,'^^^'],[458,'.o.'],[466,'oX^'],[474,'___'],
 [482,'o..'],[503,'XLX'],[511,'oXX'],[520,'.o.'],[528,'X^_'],[536,'..o'],
 [544,'__o'],[552,'XX*'],[561,'_^^'],[583,'XLX'],[592,'ooo'],[599,'ooo'],[606,'ooo']
]
export const parades=nightRun.filter(row=>row[1].includes('L')).map(row=>row[0])
export const lionCue=(objects,s)=>objects.find(o=>o.type==='L'&&!o.used&&o.s-s>=6.6&&o.s-s<=28)?.s??null

// Reserve a pair of wings in the hotel furniture and in the pier railing.
export const hasWings=s=>parades.some(row=>Math.abs(s-row)<9.4)
// Even at top speed, the last legal ring leaves room to whisk both carts
// past the outer lanes. A late caller gets a brisker version of the bow.
export function ringParade(o,x,remaining){
  o.first=x?Math.sign(x):parades.indexOf(o.s)%2?-1:1
  o.tempo=Math.min(1,(remaining-2.23)/(11.19*.83))
}
export function paradeTime(o,clock){
  if(o.hit>=0)return (clock-o.hit)/.218
  return o.served<0?-1:(clock-o.served)/(o.tempo||.218)
}

