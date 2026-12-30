/* Daily Ride Bazaar split app loader */
(async function(){
  try {
    const base = new URL('.', document.currentScript.src);
    const r1 = await fetch(new URL('app-part1.js', base));
    if (!r1.ok) throw new Error('Could not load app-part1.js');
    const r2 = await fetch(new URL('app-part2.js', base));
    if (!r2.ok) throw new Error('Could not load app-part2.js');
    const combined = (await r1.text()) + '\n' + (await r2.text());
    const blobUrl = URL.createObjectURL(new Blob([combined], {type:'text/javascript'}));
    const script = document.createElement('script');
    script.src = blobUrl;
    script.onload = () => URL.revokeObjectURL(blobUrl);
    script.onerror = () => console.error('Daily Ride Bazaar app failed to initialize');
    document.head.appendChild(script);
  } catch (err) { console.error('Daily Ride Bazaar split files loading error:', err); }
})();
