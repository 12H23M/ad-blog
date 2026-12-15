// LEO GAMES web analytics v1. Copy this ES module unchanged into a game's
// public assets. No accounts, SDK payloads, arbitrary strings or URLs in events.
export const measurementId = 'G-163ZBPWB2N';
const choiceName = 'leo_analytics_v1';
const disabled = 'ga-disable-' + measurementId;
const events = new Set([
  'game_click', 'install_guide', 'install_click', 'game_open', 'pi_open',
  'login_start', 'login', 'login_failed', 'level_start', 'level_end',
  'coop_create', 'coop_join', 'shop_open', 'payment_start', 'payment_success',
  'payment_cancel', 'payment_failed', 'payment_recovered', 'payment_pending'
]);
const enums = {
  game_mode: ['solo', 'night', 'daily', 'duo'],
  party_role: ['host', 'guest'],
  run_result: ['won', 'lost', 'quit', 'disconnected', 'exit'],
  payment_env: ['mainnet', 'testnet'],
  action_target: ['game', 'guide', 'android', 'ios', 'store', 'pinet', 'copy', 'pi_browser'],
  method: ['Pi']
};
const slug = value => typeof value === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(value);
export function eventFields(name, fields = {}) {
  if (!events.has(name)) return;
  const result = {};
  for (const [key, options] of Object.entries(enums)) {
    if (options.includes(fields[key])) result[key] = fields[key];
  }
  for (const key of ['game_id', 'product_code']) {
    if (slug(fields[key])) result[key] = fields[key];
  }
  for (const key of ['stage_number', 'play_seconds', 'wave_number', 'score']) {
    const n = fields[key];
    if (Number.isSafeInteger(n) && n >= 0 && n <= 1e9) result[key] = n;
  }
  if (name === 'level_end') result.success = result.run_result === 'won';
  if (name.startsWith('level_') && result.stage_number) result.level_name = 'stage_' + result.stage_number;
  return result;
}

function readChoice() {
  try {
    const value = document.cookie.split('; ').find(s => s.startsWith(choiceName+'='))?.split('=')[1];
    if (value==='yes'||value==='no') return value;
  } catch {}
}
const noAds = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
const idle = {track:()=>{}, mount:()=>{}, allowed:()=>false, active:false};
export function startAnalytics({surface, gameId, host, path=surface==='game'?'/':location.pathname}){
  // Fail closed for previews, offline files, foreign hosts and development builds.
  if (location.protocol !== 'https:' || location.hostname !== host ||
      !/^(?:[a-z0-9-]+\.)*baksuls\.com$/.test(host) ||
      !['game','blog','archive'].includes(surface) || (surface==='game' && !slug(gameId))) return idle;
  if(window.__leoAnalytics) return window.__leoAnalytics;

  const base = {leo_surface:surface, send_to:measurementId};
  if(slug(gameId)) base.game_id=gameId;
  // Pi Browser may display the game in a third-party frame. Keep that
  // frame's cookies partitioned by the top site when the browser supports it.
  const frame=window.self!==window.top;
  const flags=frame?'SameSite=None; Secure; Partitioned':'SameSite=Lax; Secure';
  let pref=readChoice(), loaded=false;
  const layer = window.leoDataLayer = window.leoDataLayer || [];
  function tag(){layer.push(arguments)}
  const allowed=()=>pref==='yes' && !window[disabled];
  function track(name,fields){
    try{
      if(!allowed()) return;
      const params=eventFields(name,fields);
      if(params) tag('event',name,{...base,...params});
    }catch{} // Telemetry must never interrupt authentication, payments or play.
  }
  function enable(){
    window[disabled]=false;
    if(loaded){
      tag('consent','update',{...noAds,analytics_storage:'granted'});
      return;
    }
    loaded=true;
    const clean = new URL(location.origin);
    clean.pathname=path;
    // Only keep simple campaign labels. Never pass a raw query or a fragment.
    const params=new URLSearchParams(location.search);
    for(const key of ['utm_source','utm_medium','utm_campaign']){
      const label=params.get(key);
      if(label && /^[a-zA-Z0-9_-]{1,48}$/.test(label)) clean.searchParams.set(key,label);
    }
    let ref='';
    try { const url=new URL(document.referrer); if(/^https?:$/.test(url.protocol))ref=url.origin+'/'; } catch {}
    tag('consent','default',{...noAds,analytics_storage:'granted'});
    tag('js',new Date());
    tag('config',measurementId,{
      ...base,send_page_view:false, cookie_domain:'baksuls.com',cookie_expires:15552000, cookie_flags:flags,
      allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:clean.href,page_referrer:ref,page_title:document.title
    });
    tag('event','page_view',base);
    if(surface==='game')track('game_open');
    const script=document.createElement('script');
    script.async=true;
    script.referrerPolicy='no-referrer';
    script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId+'&l=leoDataLayer';
    document.head.append(script);
  }
  function disable(){
    window[disabled]=true;
    if(loaded)tag('consent','update',{...noAds,analytics_storage:'denied'});
    for(const key of ['_ga','_ga_'+measurementId.slice(2)]){
      try{document.cookie=key+'=; Max-Age=0; Domain=baksuls.com; Path=/; '+flags}catch{}
    }
  }
  function apply(value,save=false){
    pref=value;
    if(save){
      try{document.cookie=choiceName+'='+value+'; Max-Age=15552000; Domain=baksuls.com; Path=/; '+flags}catch{}
    }
    try{if(value==='yes')enable();else disable()}catch{}
    for(const el of document.querySelectorAll('[data-leo-choice]')){
      if(!el.hasAttribute('data-leo-inline-settings')){el.remove();continue}
      for(const button of el.shadowRoot.querySelectorAll('button')){
        button.setAttribute('aria-pressed',String(pref===button.value));
      }
      el.shadowRoot.querySelector('output').textContent=el.lang==='ko'
        ?(pref==='yes'?'이용 통계를 허용했습니다.':'이용 통계를 거부했습니다.')
        :(pref==='yes'?'Analytics allowed.':'Analytics declined.');
    }
  }
  function sync(){
    const fresh=readChoice();
    if(fresh && fresh!==pref) apply(fresh);
  }
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  // Inline slots keep the choice inside the game's current dialog and out of battle.
  function mount(parent,{settings=false,floating=false}={}){
    if(!parent || (pref&&!settings))return;
    parent.querySelector('[data-leo-choice]')?.remove();
    const hostEl=document.createElement('div');
    hostEl.dataset.leoChoice='';
    const shadow=hostEl.attachShadow({mode:'open'});
    const ko=document.documentElement.lang==='ko';
    hostEl.lang=ko?'ko':'en';
    if(settings&&!floating)hostEl.dataset.leoInlineSettings='';
    const text=ko?'게임과 블로그 이용 통계를 위해 Google Analytics 쿠키를 허용할까요?':'Allow Google Analytics cookies for game and blog usage statistics?';
    const privacy=surface==='game'?'/privacy.html'+(ko?'':'#en'):ko?'/privacy/':'/en/privacy/';
    shadow.innerHTML=`<style>
      :host{display:block;max-width:100%;font:14px/1.45 system-ui,sans-serif;color:#eef4ff;letter-spacing:normal}
      aside{box-sizing:border-box;background:#0b2034f7;border:1px solid #6c82975e;border-radius:14px;padding:12px 15px;text-align:left;word-break:keep-all;box-shadow:0 6px 22px #0003}
      output:not(:empty){display:block;padding:6px 0 0;text-align:center}
      a{color:#ffdf99;white-space:nowrap;text-underline-offset:3px}
      div{display:flex;gap:9px;margin-top:9px}
      button{font:600 14px/1.25 system-ui,sans-serif;color:#fff;background:#193550;border:1px solid #70849b;border-radius:9px;min-height:37px;flex:1;cursor:pointer}
      button:hover,button:focus-visible,button[aria-pressed=true]{border-color:#ffd47d;color:#ffdf99}
      ${floating?':host{position:fixed;z-index:2147483600;right:14px;bottom:max(14px,env(safe-area-inset-bottom));width:min(390px,100vw - 28px)}':':host{width:min(100%,420px);font-size:13px} aside{padding:8px 11px} div{margin-top:5px}'}
    </style><aside aria-label="${ko?'통계 쿠키 설정':'Analytics preferences'}">${text}
      <a href="${privacy}" target="_blank" rel="noopener noreferrer">${ko?'자세히':'Details'}</a>
      <div><button type="button" value="no">${ko?'거부':'Decline'}</button><button type="button" value="yes">${ko?'허용':'Allow'}</button></div><output aria-live="polite"></output></aside>`;
    for(const button of shadow.querySelectorAll('button')){
      if(settings)button.setAttribute('aria-pressed',String(pref===button.value));
      button.onclick=e=>{e.stopPropagation();apply(button.value,true)};
    }
    parent.append(hostEl);
  }
  const api={track,mount,allowed,active:true};
  window.__leoAnalytics=api;
  if(pref)apply(pref);
  return api;
}
