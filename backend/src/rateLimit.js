// In-memory limiter. Per serverless instance only: good against casual guessing, not a distributed limit.
const buckets=new Map();
const WINDOW_MS=15*60*1000;
const IP_LIMIT=1000;      // crowd-safe: ~300 people can share one venue Wi-Fi IP
const KEY_LIMIT=5;        // failed attempts per email+IP
function clientIp(req){return String(req.get('x-vercel-forwarded-for')||req.ip||req.socket?.remoteAddress||'unknown').split(',')[0].trim();}
function hit(key,now){
  let b=buckets.get(key);
  if(!b||b.reset<=now){b={count:0,reset:now+WINDOW_MS};buckets.set(key,b);}
  return b;
}
function sweep(now){if(buckets.size<5000)return;for(const [k,b] of buckets)if(b.reset<=now)buckets.delete(k);}
function retryAfter(b,now){return Math.max(1,Math.ceil((b.reset-now)/1000));}
function blocked(res,seconds){
  res.set('Retry-After',String(seconds));
  return res.status(429).json({message:'Too many attempts. Please try again later.'});
}
// scope: 'login'|'otp-verify'|'otp-generate'. failuresOnly: per-key counter counts only failed attempts (call fail()).
function limiter(scope,{keyLimit=KEY_LIMIT,failuresOnly=false}={}){
  return (req,res,next)=>{
    const now=Date.now();sweep(now);
    const ip=clientIp(req);
    const email=String(req.body?.email||'').trim().toLowerCase().slice(0,254);
    const ipB=hit(`${scope}:ip:${ip}`,now);
    if(++ipB.count>IP_LIMIT)return blocked(res,retryAfter(ipB,now));
    const keyB=hit(`${scope}:key:${ip}:${email}`,now);
    if(keyB.count>=keyLimit)return blocked(res,retryAfter(keyB,now));
    if(!failuresOnly)keyB.count++;
    req.rateKey=keyB;
    next();
  };
}
// Count one failed attempt against the email+IP bucket (login / OTP verify).
function fail(req){if(req.rateKey)req.rateKey.count++;}
// Clear failures after a success.
function succeed(req){if(req.rateKey)req.rateKey.count=0;}
function reset(){buckets.clear();}
module.exports={limiter,fail,succeed,reset,clientIp,IP_LIMIT,KEY_LIMIT};
