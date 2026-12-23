// before (tools/reference/qd1, build qd1) against after (Q42 in), career by career
const B=require('path').join(__dirname,'reference/qd1/'), A=B+'q42/';
const strip=c=>{ const x=JSON.parse(JSON.stringify(c)); for (const k of ['secs','refused','failures','more','failureKinds','findings']) delete x[k]; return JSON.stringify(x); };
let hs=0, had=0, now=0, same=0, diffClean=[], single=0, singleSame=0, refused=0;
for (const s of ['main','long','stress','extreme']){ const b=require(B+s+'.json'), a=require(A+s+'.json'); a.forEach((c,i)=>{ const o=b[i], n=k=>(k.failures.length+(k.more||0)); refused+=c.refused||0; const eq=strip(c)===strip(o);
  if (c.managers>1){ hs++; const was=(o.failureKinds||{})['two managers at one club']>0||n(o)>0; if(was) had++; if(n(c)) now++; if(eq) same++; else if(!was) diffClean.push(c.id); } else { single++; if(eq) singleSame++; } }); }
console.log({hotSeat:hs, hadClashBefore:had, failingNow:now, identicalToBefore:same, differsThoughNoClashBefore:diffClean, single, singleSame, refused});
