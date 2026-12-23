// The first five slots retain looks from the original locker.
export const tones={Light:'#f3c09a',Warm:'#d39568',Brown:'#995737',Deep:'#603423',Fair:'#f8ddc6',Olive:'#c39265',Tan:'#b5754e',Dark:'#3d241f'};
export const fabrics={Sky:'#78b9e6',Navy:'#152944',Coral:'#cc5363',Ivory:'#f8f6ee',Pine:'#265344',Black:'#23232c',Sand:'#c9aa7b',Denim:'#4773a1',Heather:'#9da5b1'};
export const hairColors={Black:'#211b1c',Brown:'#583627',Chestnut:'#944b2d',Blond:'#d1ab6b',Silver:'#afa799'};
export const choices=[
  ['Top',['Polo','Tank','Jersey','Hoodie','Tee']],
  ['Bottoms',['Chinos','Tennis skirt','Track shorts','Jeans','Joggers','Chino shorts','Denim shorts']],
  ['Top color',Object.keys(fabrics)],
  ['Hair',['Cap','Ponytail','Curls','Short','Long','Bun','Buzz cut']],
  ['Skin tone',Object.keys(tones)],
  ['Sunglasses',['None','Classic black','Round gold','Sport blue','Clear glasses']],
  ['Bottom color',Object.keys(fabrics)],
  ['Sneakers',['White leather','Blue high-tops','Black runners','Gum sole']],
  ['Hair color',Object.keys(hairColors)]
];
export const bottomColors=[6,3,1,7,8,6,7];
export function outfit(values){
  const v=Array.isArray(values)?values:[];
  const base=[2,2,0,2,2,0,bottomColors[v[1]]??1,1,0];
  return base.map((fallback,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<choices[i][1].length?v[i]:fallback);
}
export const looks={
  'Frat boy':[0,5,0,0,1,6,3],
  'Sorority girl':[1,1,2,1,2,3,0],
  Athlete:[2,2,0,2,3,1,1],
  'Study day':[3,4,1,5,4,8,2],
  Casual:[4,6,3,4,0,7,0]
};
