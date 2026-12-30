// Start the camera as soon as the page opens. The renderer takes over once ready.
;(()=>{
 const page=document.body,video=document.getElementById('film')
 const home=!!location.hash||new URLSearchParams(location.search).get('view')==='launcher'
 if(home)return
 page.dataset.mode='intro'
 function fallback(){
  if(!page.classList.contains('starting'))return
  video.pause();video.hidden=true
  page.dataset.mode='launcher'
  page.dataset.skip='yes'
 }
 document.addEventListener('click',e=>{if(e.target.id==='quickSkip')fallback()})
 video.addEventListener('ended',fallback,{once:true})
 setTimeout(()=>{if(!video.currentTime)fallback()},8000)
 setTimeout(fallback,45000)
 if(!video.canPlayType('video/mp4'))return
 video.hidden=false
 video.muted=true
 video.playsInline=true
 video.style.opacity='0'
 video.addEventListener('playing',()=>{video.style.opacity='1'},{once:true})
 const compact=matchMedia('(pointer:coarse), (max-width: 800px)').matches
 video.src=compact?'mobile.mp4?v=9':'flight.mp4?v=9'
 video.play().catch(()=>{video.hidden=true})
})()
