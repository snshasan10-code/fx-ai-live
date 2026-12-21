const ALLOWED = new Set(['EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CAD','USD/CHF','NZD/USD','EUR/JPY','GBP/JPY','XAU/USD']);
const INTERVALS = new Set(['1min','5min','15min','30min','1h','4h','1day']);
export async function onRequestPost({ request, env }) {
  if (!env.TWELVE_DATA_API_KEY || !env.GEMINI_API_KEY) return Response.json({error:'Server setup incomplete: add TWELVE_DATA_API_KEY and GEMINI_API_KEY secrets.'}, {status:503});
  let body; try { body=await request.json(); } catch { return Response.json({error:'Invalid request body'}, {status:400}); }
  const symbol=body.symbol || 'EUR/USD', interval=body.interval || '15min';
  if (!ALLOWED.has(symbol) || !INTERVALS.has(interval)) return Response.json({error:'Unsupported symbol or timeframe'}, {status:400});
  try {
    const u=new URL('https://api.twelvedata.com/time_series');u.search=new URLSearchParams({symbol,interval,outputsize:'100',apikey:env.TWELVE_DATA_API_KEY});
    const mr=await fetch(u);const market=await mr.json();if(!mr.ok||!market.values)throw Error(market.message||'Market data unavailable');
    const values=market.values.slice().reverse();
    const lines=values.map(v=>`${v.datetime}, O:${v.open}, H:${v.high}, L:${v.low}, C:${v.close}`).join('\n');
    const prompt=`You are a cautious market-analysis assistant. Analyze only the supplied OHLC candles; do not claim certainty or invent indicators not calculated from the data. Instrument: ${symbol}. Timeframe: ${interval}. Candles are oldest first:\n${lines}\nReturn valid JSON only: {"signal":"BUY|SELL|WAIT","reason":"Bengali explanation in 2-4 short sentences","trend":"up|down|sideways|unclear","risk_note":"Bengali short caution"}. Use WAIT when evidence is mixed, data is insufficient, or market conditions are unclear. This is educational analysis, not financial advice.`;
    const ai=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key='+encodeURIComponent(env.GEMINI_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.2}})});
    const aj=await ai.json();if(!ai.ok)throw Error(aj.error?.message||'AI provider error');const raw=aj.candidates?.[0]?.content?.parts?.[0]?.text;if(!raw)throw Error('AI returned an empty response');const result=JSON.parse(raw);const signal=['BUY','SELL','WAIT'].includes(result.signal)?result.signal:'WAIT';
    return Response.json({symbol,interval,signal,reason:[result.reason,result.risk_note].filter(Boolean).join(' '),trend:result.trend||'unclear',analyzedAt:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
  } catch(e) { return Response.json({error:String(e.message||'Analysis failed').slice(0,240)}, {status:502}); }
}
