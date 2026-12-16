import {startAnalytics} from './analytics.js';
const page = location.pathname.replace(/^\/en\//,'/');
const surface=document.body.hasAttribute('data-leo-archive')?'archive':'blog';
const gameId=surface==='archive'?undefined:page.match(/^\/(?:games|blog)\/([a-z0-9-]+)\//)?.[1];
function onPageView(track){
  // Count arrival on the guide. A navigation can discard an outbound click
  // still queued in a GA batch. Only accept hashes matching rendered games.
  if(page==='/install/'){
    const sections=[...document.querySelectorAll('.instructions[data-game]')];
    const selected=sections.find(el=>'#'+el.id===location.hash) || (sections.length===1?sections[0]:null);
    track('install_guide',{game_id:selected?.dataset.game,action_target:'guide'});
  }
}
const stats=startAnalytics({surface,gameId,onPageView,host:'baksuls.com'});
if(stats.active){
  stats.mount(document.body,{floating:true});
  for(const button of document.querySelectorAll('[data-leo-settings]')){
    button.hidden=false;
    button.addEventListener('click',()=>stats.mount(document.body,{settings:true,floating:true}));
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link)return;
    const game_id=link.closest('[data-game]')?.dataset.game||gameId;
    if(link.dataset.leo==='open') stats.track('game_click',{game_id,action_target:'game'});
    else if(link.closest('.instructions .stores, .instructions .address')){
      const action_target=link.closest('.address')?'pinet':link.hostname==='play.google.com'?'android':link.hostname==='apps.apple.com'?'ios':'store';
      stats.track('install_click',{game_id,action_target});
    }
  },true);
  document.addEventListener('leo:copied',event=>{
    stats.track('install_click',{game_id:event.target.closest('[data-game]')?.dataset.game,action_target:'copy'});
  });
}
