const ALLOWED = new Set(['EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CAD','USD/CHF','NZD/USD','EUR/JPY','GBP/JPY','XAU/USD']);
const INTERVALS = new Set(['1min','5min','15min','30min','1h','4h','1day']);
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), symbol = u.searchParams.get('symbol') || 'EUR/USD', interval = u.searchParams.get('interval') || '1min';
  if (!ALLOWED.has(symbol) || !INTERVALS.has(interval)) return Response.json({error:'Unsupported symbol or timeframe'}, {status:400});
  if (!env.TWELVE_DATA_API_KEY) return Response.json({error:'Server setup incomplete: Twelve Data API key is missing.'}, {status:503});
  const endpoint = new URL('https://api.twelvedata.com/time_series'); endpoint.search = new URLSearchParams({symbol, interval, outputsize:'100', apikey:env.TWELVE_DATA_API_KEY});
  try { const upstream = await fetch(endpoint); const data = await upstream.json(); if (!upstream.ok || !data.values) return Response.json({error:data.message || 'Market data provider error'}, {status:502});
    const values = data.values.slice().reverse().map(v => ({time:Math.floor(Date.parse(v.datetime.replace(' ','T')+'Z')/1000),open:+v.open,high:+v.high,low:+v.low,close:+v.close}));
    return Response.json({symbol,interval,values}, {headers:{'Cache-Control':'no-store'}});
  } catch { return Response.json({error:'Could not reach market data provider.'}, {status:502}); }
}
