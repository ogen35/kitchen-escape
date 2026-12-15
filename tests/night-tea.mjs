// [physics tick, KeyboardEvent.code, down]. Send input(code,down) before
// stepping from tick n to n+1 at 120 Hz. Both routes start at tick zero.
export const lowRoute=[
  [0,'KeyD',true],[36,'Space',true],
  [146,'Space',false],[148,'Space',true],[348,'Space',false],[350,'Space',true],
  [452,'Space',false],[454,'Space',true],[594,'Space',false],[596,'Space',true],
  [714,'Space',false],[716,'Space',true],[944,'Space',false],[946,'Space',true],
  [1028,'Space',false],[1030,'Space',true],[1200,'Space',false],[1202,'Space',true],
  [1248,'Space',false],[1294,'Space',true],[1428,'Space',false],[1430,'Space',true],
  [1674,'Space',false],[1676,'Space',true],[1828,'Space',false],[1830,'Space',true],
  [1936,'Space',false],[1938,'Space',true],[2006,'Space',false],[2080,'Space',true],
  [2206,'Space',false],[2208,'Space',true],[2708,'Space',false],[2710,'Space',true],
  [2832,'Space',false],[2832,'KeyD',false]
]
export const highRoute=[
  [0,'KeyD',true],[36,'Space',true],[248,'KeyF',true],[250,'KeyF',false],
  [574,'Space',false],[576,'Space',true],[800,'KeyF',true],[802,'KeyF',false],
  [886,'Space',false],[888,'Space',true],[1196,'Space',false],[1252,'Space',true],
  [1472,'KeyF',true],[1474,'KeyF',false],[1568,'Space',false],[1570,'Space',true],
  [1910,'Space',false],[1984,'Space',true],[2110,'Space',false],[2112,'Space',true],
  [2660,'Space',false],[2662,'Space',true],[2790,'Space',false],[2790,'KeyD',false]
]
