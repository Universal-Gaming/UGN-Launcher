(function(){
const badge=document.getElementById('visitors'),fallback=document.getElementById('visitors-fallback');
const official=location.protocol==='https:'&&location.hostname==='launcher.universalgaming.us';
const legacy=location.protocol==='https:'&&location.hostname==='universal-gaming.github.io'&&location.pathname.startsWith('/UGN-Launcher/');
const unavailable=()=>{badge.hidden=true;fallback.hidden=false;fallback.textContent='Visitors: unavailable';};
if(!official&&!legacy){unavailable();return;}
const timeout=setTimeout(unavailable,10000);
badge.onload=()=>{clearTimeout(timeout);badge.hidden=false;fallback.hidden=true;};
badge.onerror=()=>{clearTimeout(timeout);unavailable();};
// Keep the original service key to preserve the existing visit total after the custom-domain migration.
badge.src='https://hits.sh/universal-gaming.github.io/UGN-Launcher.svg?view=total&style=flat-square&label=Visitors&color=4b367f&labelColor=141c32';
})();

