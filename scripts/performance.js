import {stat, writeFile} from 'node:fs/promises';
const original=(await stat('public/logo.png')).size;
const optimized=(await stat('public/logo.webp')).size;
const data={measuredAt:new Date().toISOString(),method:'Actual filesystem byte counts of original Part 1 PNG and final WebP, same supplied brand image. No simulated timing or Lighthouse score.',originalLogoBytes:original,optimizedLogoBytes:optimized,savedBytes:original-optimized,reductionPercent:Number(((1-optimized/original)*100).toFixed(2)),otherImprovements:['Home requests at most three reports instead of twelve','Read-only report listings use Mongoose lean() and omit __v','Hashed production assets have a one-year immutable cache locally; Vercel serves them through its asset CDN','MongoDB connections are reused per warm function with a five-connection pool']};
await writeFile('evidence/performance.json',JSON.stringify(data,null,2)+'\n');console.log(JSON.stringify(data,null,2));
