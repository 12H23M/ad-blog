import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source = readFileSync('functions/leo/analytics-policy.js', 'utf8');
const {onRequestGet} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const routes = JSON.parse(readFileSync('dist/_routes.json', 'utf8'));
assert.deepEqual(routes.include, ['/leo/analytics-policy']);
const check = async (cf, mode, gpc=false) => {
  const request = new Request('https://baksuls.com/leo/analytics-policy?country=US', {
    headers: {'CF-IPCountry':'US', 'Accept-Language':'ko', ...(gpc?{'Sec-GPC':'1'}:{})}
  });
  request.cf = cf;
  const response = await onRequestGet({request});
  assert.match(response.headers.get('Cache-Control'),/no-store/);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),'*');
  assert.deepEqual(await response.json(), {mode}, JSON.stringify(cf));
};
for(const country of ['KR','US','JP','AU','NZ','MX']){
  await check({country},'auto');
  await check({country},'off',true);
}
for(const country of ['IE','DE','FR','GB','CH','TR','NG','BR','CN','IN','VN','XX','T1','ca','',undefined]){
  await check({country},'ask');
}
await check(undefined,'ask');
await check({country:'CA',regionCode:'ON'},'auto');
await check({country:'CA',regionCode:'BC'},'auto');
for(const regionCode of ['QC','XX','',undefined])await check({country:'CA',regionCode},'ask');
await check({country:'FR'},'off',true);
console.log('Verified regional analytics modes, Canadian provinces, GPC, CORS and uncached fallback.');
