const $ = (id) => document.getElementById(id);
const palettes = [
  ['Mango Dusk','FFE5A3 FFAA59 E75D48 953962 30204B'],
  ['Blue Lagoon','E5FADB 93EBDF 34BBBC 1B6F90 12365C'],
  ['Lilac Sky','FFE6DA E8ABF2 A487F4 6153BB 2F255F'],
  ['Cedar Grove','FFF1BA CFD780 6CB581 216C63 103C45'],
  ['Pink Sorbet','FFF0CD FDB3A8 FB7493 A7437B 572353'],
  ['Cobalt Tide','FFF9DA 82D6FE 479BFB 304DC4 1C2267'],
  ['Golden Hour','FFF8A3 FFCA3F FF8327 CB452F 582644'],
  ['Peach Mist','FFF4E4 F8C6B8 DC95B6 9275B5 453359'],
  ['Glacier','E9FCFF ADD8FC 67AED4 3C719F 182F52'],
  ['Lime Leaf','F8FFDB E3F77F A0D950 4E9754 133F3A'],
  ['Red Earth','FFECC6 F6BE82 D77B50 913B38 442132'],
  ['Afterglow','FFDA91 F17EAE B55BC8 5A43CA 201950']
];
const hashIndex = () => palettes.findIndex(([label]) => slug(label) === location.hash.slice(1));
const slug = label => label.toLowerCase().replaceAll(' ', '-');
let current = Math.max(0, hashIndex());
let colors = [];
let pending;
const backStack = [];
const trees = $('trees');
for (const [start,limit] of [[-5,336],[859,1220]]) {
  for(let x=start; x<limit; x+=8+(x%13)) {
    const edge = Math.min(x,1200-x);
    const scale = Math.max(.21, (1-edge/384) * (1+Math.cos(x*73)*.55));
    const base = x < 500 ? 323+edge*.18 : 301+edge*.24;
    const tree = document.createElementNS('http://www.w3.org/2000/svg','use');
    tree.setAttribute('href','#pine');
    tree.setAttribute('transform','translate('+x+' '+base+') scale('+scale+')');
    trees.appendChild(tree);
  }
}
async function copy(value,message) {
  try {
    await navigator.clipboard.writeText(value);
    clearTimeout(pending);
    $('toast').textContent = message;
    $('toast').classList.add('on');
    pending = setTimeout(()=> $('toast').classList.remove('on'),1900);
  } catch {
    const dialog = document.querySelector('dialog');
    const area = dialog.querySelector('textarea');
    area.value = value;
    dialog.showModal();
    area.focus();
    area.select();
  }
}
const chips = Array.from({length:5},(_,i)=>{
  const button = document.createElement('button');
  button.type = 'button';
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.style.backgroundColor = 'var(--c'+i+')';
  const hex = document.createElement('span');
  button.append(chip,hex);
  button.addEventListener('click',()=>copy(colors[i],colors[i]+' copied'));
  $('colors').append(button);
  return {button,hex};
});
function show(index) {
  current = index;
  const [label,list] = palettes[index];
  colors = list.split(' ').map(c=>'#'+c);
  $('counter').textContent='PALETTE '+String(index+1).padStart(2,'0');
  $('name').textContent=label;
  colors.forEach((v,i)=>{
    document.documentElement.style.setProperty('--c'+i,v);
    chips[i].button.setAttribute('aria-label','Copy '+v);
    chips[i].hex.textContent=v;
  });
}
function go(index) {
  show(index);
  history.replaceState(null,'','#'+slug(palettes[current][0]));
}
function shuffle() {
  backStack.push(current);
  if(backStack.length>80)backStack.shift();
  const offered = palettes.map((_,i)=>i).filter(i=>i!==current&&!backStack.slice(-3).includes(i));
  go(offered[Math.floor(Math.random()*offered.length)]);
}
$('shuffle').addEventListener('click',shuffle);
$('previous').addEventListener('click',()=>go(backStack.pop()??(current+palettes.length-1)%palettes.length));
$('share').addEventListener('click',()=>copy(location.origin+'/#'+slug(palettes[current][0]),'Link copied'));
$('css').addEventListener('click',()=>copy(':root {\n'+colors.map((c,i)=>'  --color-'+(i+1)+': '+c+';').join('\n')+'\n}','CSS copied'));
window.addEventListener('hashchange',()=>show(Math.max(0,hashIndex())));
show(current);
