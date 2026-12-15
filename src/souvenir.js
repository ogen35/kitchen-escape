// Original two-tone screen prints for the hotel photo corners.
// Keep the silhouettes useful even at the size of a postage stamp.
const red='#e54628',ink='#173839',gold='#ffad30',rice='#fff0cc'
const dot=(x,y,r=4,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
const pen=(d,c=ink,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const designs=[
 // A bass caught in the act of blowing an enormous bubble
 path('M38 66Q20 46 8 51L16 66 9 87Q27 85 40 73L68 71 84 31Q111 16 135 35L130 57 100 95 63 104 71 85Z',red)+
 path('M32 68Q95 4 148 51Q161 65 148 76Q85 109 32 73Z',gold)+
 path('M37 68Q103 29 150 60Q156 65 148 76Q83 113 37 70',rice)+
 path('M95 64 72 61Q75 78 88 79Z',red)+dot(130,56,6)+dot(132,54,1.7,rice)+
 pen('M148 71q-4 2-7 1',red)+dot(157,43,6,rice)+dot(166,27,3,rice),
 // A curled prawn. One continuous antenna loop is its dominant line.
 pen('M104 59C147 55 166 28 144 17Q119 7 100 26M115 54Q152 33 169 47',red,3.6)+
 path('M76 88Q90 67 110 84L98 96 110 108Q84 115 73 97',red)+
 path('M79 100Q20 95 27 53Q31 15 83 29L128 55Q117 83 86 67Q40 46 58 81L80 88Z','#ff844b')+
 path('M31 60Q33 20 82 29L108 45Q62 27 31 60',rice)+
 path('M63 47Q83 33 119 46L143 39Q133 73 108 75Q78 75 63 47',red)+
 pen('M51 35l10 15M31 57l17 4M41 80l11-6',rice,5)+
 pen('M74 63l8 12m3-9 6 13m5-10 3 9',red,4)+dot(119,50,6)+dot(121,48,1.5,rice),
 // The round steamed chicken at the skylight
 path('M78 91 76 108 58 110 58 115 84 115 85 92M104 94 114 110 133 109 133 114 110 116 97 95',gold)+
 path('M97 39C91 27 99 19 107 22C108 9 126 13 123 24Q137 21 132 37Z',red)+
 path('M52 79Q23 78 23 46Q38 49 54 62Q70 49 84 47C92 22 134 21 140 47L144 69Q145 101 98 102Q54 104 47 79Z',rice)+
 path('M138 46 158 53 139 61Z',gold)+dot(124,42,4)+
 path('M98 75Q67 35 50 61Q43 69 54 73Q62 94 98 75','#ffbe5b')+
 path('M129 61Q144 72 130 74Q122 70 129 61',red),
 // The market crab, in work gloves
 pen('M66 82 43 87 30 97M72 85 55 96 48 108M82 86 72 109M109 82 139 89 150 98M103 86 124 101 127 109M94 91 99 110',red,6)+
 path('M59 74Q22 73 24 30Q39 35 41 47L51 28Q66 46 48 60L70 65M119 74Q134 59 137 55Q117 36 135 19L144 38L159 21Q168 58 123 80Z',red)+
 path('M53 70Q55 50 89 48Q122 45 128 69Q132 97 89 99Q47 97 53 70Z','#fa6938')+
 path('M66 87Q89 77 115 88Q95 105 66 87Z',gold)+
 dot(77,47,10,rice)+dot(103,45,10,rice)+dot(80,45)+dot(106,43)+pen('M86 65q5 3 10 0',ink,2.5),
 // The dining cart driver's scarf flies backwards
 path('M93 94Q46 57 7 87L30 92 27 109Q55 88 88 108L113 98',red)+
 path('M71 59Q46 46 53 14Q89 16 97 44L110 45Q130 13 151 19Q152 52 131 60','#fa7559')+
 path('M53 75Q51 36 100 32Q143 32 147 74Q149 103 101 103Q55 102 53 75','#ffac87')+
 dot(93,60)+dot(130,56)+
 path('M99 77Q100 65 119 65Q134 65 137 78Q136 89 118 89Q102 90 99 77','#ee765b')+
 dot(111,78,3,'#ac3b2c')+dot(126,76,3,'#ac3b2c')+
 path('M68 97Q103 106 129 96L125 105Q100 115 72 108Z',red)
]
export function cameo(i){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 128" aria-hidden="true">'+designs[i]+'</svg>'
}

