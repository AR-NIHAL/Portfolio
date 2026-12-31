// Small, hand-drawn desktop sprites. Draw equal-colored runs as one SVG path.
const palette={x:'#3e254e',p:'#fa82a4',P:'#ffd3da',h:'#dd567a',o:'#ffb658',O:'#ffdc88',t:'#cc6740',w:'#fff6db',l:'#d4b8ff',b:'#90d8fc',a:'#82dcce',s:'#8a6fbe'}
const sprites={
  experience:[
    '........xxxxxx........',
    '.......xOOOOOOx.......',
    '.......xOxxxxOx.......',
    '..xxxxxxxxxxxxxxxxxx..',
    '.xwwwwwwwwwwwwwwwwwwx.',
    'xwaaaaaaaaaaaaaaaaaaax',
    'xwaaaaaaaaaaaaaaaaaaax',
    'xwaaaaaaaxxxxaaaaaaaax',
    'xwaaaaaaaxwwxaaaaaaaax',
    'xxxxxxxxxxwwxxxxxxxxxx',
    'xwaaaaaaaxOOxaaaaaaaax',
    'xwaaaaaaaxxxxaaaaaaaax',
    'xwaaaaaaaaaaaaaaaaaaax',
    'xwaaaaaaaaaaaaaaaaaaax',
    'xwaaaaaaaaaaaaaaaaaaax',
    '.xaaaaaaaaaaaaaaaaaax.',
    '..xxxxxxxxxxxxxxxxxx..',
    '......................'
  ],
  projects:[
    '..xxxxxxx.............',
    '.xwwwwwwwx............',
    '.xwOOOOOOOxxxxxxxxxx..',
    '.xwOOOOOOOOOOOOOOOOOx.',
    '.xwOxxxxxxxxxxxxxxxxx.',
    '.xOoxwwwwwwwwwwwwwwx..',
    '.xOoxwPPPPPPPPPPPPPx..',
    '.xxxxxxxxxxxxxxxxxxxxx',
    'xwwwwwwwwwwwwwwwwwwwwx',
    'xwOOOOOOOOOOOOOOOOOOOx',
    'xwOOOOOOOOOxOOOOOOOOOx',
    'xwOOOOOOOOxwxOOOOOOOOx',
    'xwOOOOOOxxwwwxxOOOOOOx',
    'xwOOOOOOOOxwxOOOOOOOOx',
    'xwOOOOOOOOOxOOOOOOOOOx',
    'xwOOOOOOOOOOOOOOOOoOox',
    'xoooooooooooooooooooox',
    '.xxxxxxxxxxxxxxxxxxxx.'
  ],
  about:[
    '........xxxxxx........',
    '.......xwwwwwwx.......',
    '..xxxxxxwxxxxwxxxxxx..',
    '.xwwwwwxwwwwwwxwwwwwx.',
    '.xwbbbbxxxxxxxxbbbbbx.',
    '.xwbbbbbbbbbbbbbbbbbx.',
    '.xwbbbbbbbbbbbbbbbbbx.',
    '.xwbbbbxxxbbbbbbbbbbx.',
    '.xwbbbxwwwxbbxxxxxbbx.',
    '.xwbbbxwwwxbbbbbbbbbx.',
    '.xwbbbxwwwxbbxxxxbbbx.',
    '.xwbbbbxxxbbbbbbbbbbx.',
    '.xwbbxxwwwxxbxxxxxbbx.',
    '.xwbxwwwwwwwxbbbbbbbx.',
    '.xwbxxxxxxxxxbbbbbbbx.',
    '.xwbbbbbbbbbbbbbbbbbx.',
    '.xllllllllllllllllllx.',
    '..xxxxxxxxxxxxxxxxxx..'
  ],
  contact:[
    '......................',
    '......................',
    '..xxxxxxxxxxxxxxxxxx..',
    '.xwwwwwwwwwwwwwwwwwwx.',
    'xwxwwwwwwwwwwwwwwwwxwx',
    'xwPxwwwwwwwwwwwwwwxPPx',
    'xwPPxxwwwwwwwwwwxxPPPx',
    'xwPPPPxwxxwwxxwxPPPPPx',
    'xwPPPPPxppxxppxPPPPPPx',
    'xwPPPPPxphhhphxPPPPPPx',
    'xwPPPxPxhhhhhhxPxPPPPx',
    'xwPPxPPPPxhhhxPPPxPPPx',
    'xwPxPPPPPPxxPPPPPPxPPx',
    'xwxPPPPPPPPPPPPPPPPxPx',
    'xxppppppppppppppppppxx',
    '.xxxxxxxxxxxxxxxxxxxx.',
    '......................',
    '......................'
  ],
  cat:[
    '...xx................xx...',
    '..xOox..............xoOx..',
    '..xOOox............xoOOx..',
    '..xOpOOxxxxxxxxxxxxOOPOx..',
    '..xOpPOOoottoottoOOOPpOx..',
    '..xOpPOOoottoottoOOOPpOx..',
    '.xOOOOOOOOooooooOOOOOOOOx.',
    '.xOOOOOowwwwwwwwwwoOOOOOx.',
    'xotOOOwwwwwwwwwwwwwwOOOtox',
    'xoooowxxwwwwwwwwwwxxwoooox',
    'xoooowxxwwwwwwwwwwxxwoooox',
    'xwttwwxxwwwwppwwwwxxwwttwx',
    'xwwPPPwwwwwwxxwwwwwwPPPwwx',
    '.xwPPPwwwwwxwwxwwwwwPPPwx.',
    '.xwwwwwwwwwwwwwwwwwwwwwwx.',
    '..xxwwxxxxwwwwwwxxxxwwxx..',
    '....xxwwwwxxxxxxwwwwxx....',
    '.....xwwwwx....xwwwwx.....',
    '......xxxx......xxxx......'
  ]
}
export function sprite(name){
  const lines=sprites[name], colors={}
  for(const [y,line] of lines.entries()){
    for(let i=0;i<line.length;){
      const color=line[i]
      let j=i+1
      while(line[j]===color) j++
      if(palette[color]) colors[color]=(colors[color]||'')+'M'+i+' '+y+'h'+(j-i)+'v1H'+i+'Z'
      i=j
    }
  }
  const shapes=Object.entries(colors).map(([c,d])=>'<path fill="'+palette[c]+'" d="'+d+'"/>').join('')
  return '<svg class="sprite" aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 '+lines[0].length+' '+lines.length+'">'+shapes+'</svg>'
}
