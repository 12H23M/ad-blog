// Deployment policy for the GA4 usage metrics only. Do not infer consent from
// language, time zone, a user-supplied country header or a URL parameter.
const optOutCountries = new Set(['KR', 'US', 'JP', 'AU', 'NZ', 'MX']);
const optOutProvinces = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'SK', 'YT']);

export function onRequestGet({request}) {
  const {country, regionCode} = request.cf || {};
  const optOut = optOutCountries.has(country) ||
    (country === 'CA' && optOutProvinces.has(regionCode));
  const mode = request.headers.get('Sec-GPC') === '1' ? 'off' : optOut ? 'auto' : 'ask';
  return Response.json({mode}, {
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
      'CDN-Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
