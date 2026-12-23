// Compact offline intent classifier. The examples train a multinomial naive Bayes
// model at startup. Locations come from the game directory, never a remote service.
const examples={
  hoops:'hoops basketball ball match pickup bball play court dunk shoot basket team hoops rims teammate basket score dribble',
  football:'football field game touchdown kenan stadium quarterback cheer pass game kick tailgate endzone football',
  study:'study revise quiet books homework finals exam revision desk focus davis library sit reading exams papers learn flashcards',
  food:'food lunch eat dinner cafeteria brunch hungry dining hall breakfast snack starving meal swipe plate rate restaurant food',
  kitchen:'shawarma wraps shawarma cobb kitchen pita garlic night cook hungry serve party shawarma crowd late kebab',
  party:'party parties partying invitation greek frat social rush house sorority fraternity club dance funny drinks joke list',
  friends:'friends join group invite room code multiplayer together buddy friend link share players party play meet people invite',
  hunt:'hunt hunter hide runner manhunt scavenger chase location last interval ping track snapshot tag countdown running hide seek',
  cain:'foundation cain morehead-cain morehead scholarship east wing summer program scholar',
  stars:'night sky stars space planetarium astronomy telescope morehead planets dome',
  well:'old well luck drink ritual gpa first fdoc water grades day tradition',
  map:'travel pin map directions lost walking walk navigate route bus distance nearby gps',
  registration:'connect carolina connectcarolina registration register enroll add drop class schedule cart login classes waiting waitlist'
};
const words=text=>text.toLowerCase().match(/[a-z0-9-]+/g)||[];
const vocab=new Set(words(Object.values(examples).join(' ')));
const model=Object.entries(examples).map(([intent,line])=>{
  const samples=words(line),counts=new Map();
  for(const word of samples)counts.set(word,(counts.get(word)||0)+1);
  return {intent,counts,n:samples.length};
});
export function classify(text){
  const tokens=words(text).filter(w=>vocab.has(w));
  if(!tokens.length)return '';
  let best=-Infinity,answer;
  for(const {intent,counts,n} of model){
    const score=tokens.reduce((s,w)=>s+Math.log(((counts.get(w)||0)+.25)/(n+vocab.size*.25)),0);
    if(score>best){best=score;answer=intent}
  }
  return answer;
}
