// The screen, keyboard and floating tiles share one scalable illustration.
function Tile({ x, y, tilt, children, size = 80 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size / 80})`}>
    <rect x="-39" y="-29" width="80" height="80" rx="19" fill="#1351aa" opacity=".24" filter="url(#tile-blur)" />
    <rect x="-40" y="-35" width="80" height="80" rx="18" fill="#b3caf3" />
    <rect x="-40" y="-40" width="80" height="80" rx="18" fill="url(#tile-face)" stroke="white" strokeWidth="2" />
    {children}
  </g>;
}

const keyWidths = [
  [...Array(13).fill(1), 1.8],
  [1.5, ...Array(12).fill(1), 1.3],
  [1.8, ...Array(11).fill(1), 2],
  [2.3, ...Array(10).fill(1), 2.5],
  [1, 1, 1, 1.3, 6.2, 1.3, 1, 1, 1],
];

export default function PracticeIllustration() {
  return <svg viewBox="0 0 620 434" aria-hidden="true" className="academy-art">
    <defs>
      <linearGradient id="tile-face" x2=".35" y2="1">
        <stop stopColor="#fff" /><stop offset="1" stopColor="#eff5ff" />
      </linearGradient>
      <linearGradient id="lid" x1="0" x2="1" y2=".2">
        <stop stopColor="#708ac4" /><stop offset=".035" stopColor="#d8e3fa" />
        <stop offset=".12" stopColor="#6584c4" /><stop offset="1" stopColor="#183567" />
      </linearGradient>
      <linearGradient id="display" x2=".75" y2=".85">
        <stop stopColor="#18376a" /><stop offset="1" stopColor="#071733" />
      </linearGradient>
      <linearGradient id="deck" x1="0" y1=".5" x2=".8" y2="1">
        <stop stopColor="#7999da" /><stop offset=".55" stopColor="#cfdeff" /><stop offset="1" stopColor="#9db8ef" />
      </linearGradient>
      <linearGradient id="edge">
        <stop stopColor="#415f9e" /><stop offset=".26" stopColor="#829cd5" />
        <stop offset=".285" stopColor="#daebff" /><stop offset=".32" stopColor="#879ecf" />
        <stop offset=".98" stopColor="#46649d" /><stop offset="1" stopColor="#233c75" />
      </linearGradient>
      <filter id="tile-blur" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="9" /></filter>
      <filter id="base-blur" x="-30%" y="-65%" width="170%" height="250%"><feGaussianBlur stdDeviation="15" /></filter>
    </defs>
    <g fill="none" stroke="#85aef4" strokeWidth="1.5" strokeDasharray="5 6">
      <path d="M82 168Q-4 43 254 71T531 189Q628 273 488 326" />
      <path d="M104 232Q4 370 269 345T551 143" />
    </g>
    <path d="M119 337L435 277 569 329 242 414Z" fill="#365bbb" opacity=".26" filter="url(#base-blur)" />
    <path d="M133 336L419 281 571 322 253 402Z" fill="#2f5ba9" opacity=".26" filter="url(#tile-blur)" />
    <g transform="matrix(1 -.205 .18 .99 76 108)">
      <rect x="-6" y="-2" width="352" height="235" rx="16" fill="url(#lid)" stroke="#637baa" />
      <rect width="348" height="234" rx="15" fill="#071630" stroke="#3b5483" strokeWidth="2" />
      <circle cx="174" cy="6" r="2.1" fill="#425e8d" />
      <rect x="10" y="12" width="328" height="208" rx="5" fill="url(#display)" />
      <path d="M10 39H338M40 39V219" stroke="#4063a5" strokeOpacity=".6" />
      {['#ff7062','#ffca51','#4ddfb1'].map((color,i)=><circle key={color} cx={25+12*i} cy="26" r="3.7" fill={color} />)}
      <g fill="#8faad6" fontFamily="Consolas, monospace" fontSize="10">
        <text x="145" y="30">index.html</text>
        {Array.from({ length: 8 }, (_, i) => <text key={i} x="24" y={61+18*i}>{i+1}</text>)}
      </g>
      <g fontFamily="Consolas, monospace" fontSize="13.5" fontWeight="bold" fill="#64daff">
        <text x="53" y="62">&lt;html&gt;</text>
        <text x="71" y="80">&lt;body&gt;</text>
        <text x="89" y="98">&lt;h1&gt;<tspan fill="#ffcf71">Hello, World!</tspan>&lt;/h1&gt;</text>
        <text x="89" y="116" fill="#cd9dff">&lt;script&gt;</text>
        <text x="107" y="134"><tspan fill="#ff9cc4">let </tspan><tspan fill="white">skills = </tspan><tspan fill="#6cf0bb">["HTML", "JS"]</tspan></text>
        <text x="89" y="152" fill="#cd9dff">&lt;/script&gt;</text>
        <text x="71" y="170">&lt;/body&gt;</text>
        <text x="53" y="188">&lt;/html&gt;</text>
        <path d="M118 177V190" stroke="white" strokeWidth="1.6"/>
      </g>
      <path d="M10 207H338V216Q338 220 333 220H15Q10 220 10 215Z" fill="#2260c2" />
      <path d="M18 213h22m5 0h8m234 0h14m6 0h21" stroke="#c0dbff" strokeWidth="2" strokeLinecap="round" />
    </g>
    <path d="M116 333V344Q116 351 124 355L234 405Q243 409 256 406L579 336Q590 334 590 324V316Z" fill="url(#edge)" />
    <path d="M118 332L463 261 586 313Q595 318 582 322L254 395Q244 397 235 393L121 340Q113 336 118 332Z" fill="url(#deck)" stroke="#dae8ff" strokeWidth="1.4" />
    <g transform="matrix(1 -.21 1.15 .51 145 333)">
      <rect x="0" y="0" width="304" height="68" rx="5" fill="#5873ad" />
      {keyWidths.map((row,i) => row.map((width,j) =>
        <rect key={i+'-'+j} x={3+20.2*row.slice(0,j).reduce((a,b)=>a+b,0)} y={2.5+i*13}
          rx="2" width={width*20.2-2} height="10.5" fill="#182d52" stroke="#0a1b38" strokeWidth=".8" />))}
      <rect x="100" y="73" width="108" height="33" fill="#aec6ee" stroke="#829bcb" rx="4" />
    </g>
    <path d="M134 351l12 6m9 4 10 5m7 3 9 4" stroke="#1e396c" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M373 369l82-18-4 6-67 15Z" fill="#5378b8" />
    <Tile x={86} y={219} tilt={-12} size={84}>
      <rect x="-11" y="-24" width="39" height="48" rx="4" fill="#214eca" />
      <path d="M-11-12h39v12h-39z" fill="#3883f7"/><path d="M-11-21q0-3 3-3h33q3 0 3 3v9h-39" fill="#62aeff" />
      <rect x="-28" y="-17" width="37" height="36" rx="4" fill="#103fae" />
      <text x="-9.5" y="9" textAnchor="middle" fill="white" fontSize="23" fontWeight="bold">W</text>
    </Tile>
    <Tile x={451} y={86} tilt={11} size={94}>
      <path d="M-16-12l-13 12 13 12M16-12L29 0 16 12M6-20L-6 20" fill="none" stroke="#225fee" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6.5" />
    </Tile>
    <Tile x={542} y={232} tilt={-8} size={72}>
      <rect x="-12" y="-24" width="39" height="48" rx="4" fill="#107b51" />
      <path d="M-12-20q0-4 4-4h31q4 0 4 4v12h-39" fill="#59c18d" />
      <path d="M-12-8h39V8h-39" fill="#23a169"/><path d="M8-24h15q4 0 4 4v40q0 4-4 4H8Z" fill="#01462d" opacity=".3" />
      <rect x="-28" y="-17" width="37" height="36" rx="4" fill="#046c45" />
      <text x="-9.5" y="9" textAnchor="middle" fill="white" fontSize="23" fontWeight="bold">X</text>
    </Tile>
    <g transform="translate(182 69) rotate(-9)">
      <rect x="-28" y="-24" width="56" height="56" rx="12" fill="#db9702"/>
      <rect x="-28" y="-28" width="56" height="56" rx="12" fill="#ffdb40"/>
      <text x="21" y="19" textAnchor="end" fill="#192742" fontSize="27" fontWeight="bold">JS</text>
    </g>
    <path d="M522 125q2 15 15 17-13 2-15 17-3-15-16-17 13-2 16-17M66 301q2 11 12 13-10 2-12 13-2-11-12-13 10-2 12-13" fill="#ffba18"/>
    <path d="M307 21q2 11 12 13-10 2-12 13-2-11-12-13 10-2 12-13M455 372q1 9 10 11-9 1-10 11-2-10-11-11 9-2 11-11" fill="#3e8bff"/>
    <circle cx="36" cy="152" r="4" fill="#5e93fb"/><circle cx="578" cy="170" r="4" fill="#33bfa1"/>
  </svg>;
}
