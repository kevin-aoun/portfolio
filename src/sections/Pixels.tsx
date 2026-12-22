// The icons of the offer and the calculator: 12 × 12 pixels each, drawn in the palette's ink like the rest of the page.
const ICONS: Record<string, string[]> = {
  person: ['....XXXX....', '....XXXX....', '....XXXX....', '....XXXX....', '............', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '....X..X....', '....X..X....', '....X..X....'],
  bill: ['..XXXXXXXX..', '..X......X..', '..X.XXXX.X..', '..X......X..', '..X.XX...X..', '..X......X..', '..X.XXXX.X..', '..X......X..', '..X...XX.X..', '..X......X..', '..X.XX.X.X..', '..XX.XX.XX..'],
  route: ['......XXXXX.', '......XXXXX.', '......XXXXX.', '......X.....', '......X.....', '...XXXX.....', '...X........', '...X........', '...XXXXX....', '.......X....', '..XXXXXX....', '..X.........'],
  hammer: ['.XXXXXXX....', 'XXXXXXXXX...', 'XXXXXXXXXX..', 'XXXXXXXXX...', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......'],
};
export const Pixels = ({ name }: { name: string }) => (
  <svg className="px" viewBox="0 0 12 12" aria-hidden="true">
    {ICONS[name].flatMap((row, y) => [...row].map((c, x) => (c === 'X' ? <rect key={`${x} ${y}`} x={x} y={y} width="1" height="1" /> : null)))}
  </svg>
);
