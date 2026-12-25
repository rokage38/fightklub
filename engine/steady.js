/* The page stays the size it is. Two thumbs on the glass, or a quick double tap, are blows, and a phone takes them for zooming in.
   iPhones don't listen to the viewport line about that. The double tap is turned off by touch-action in index.html, two fingers are stopped here, and if a zoom gets through anyway the page is put back as soon as the fingers are off it. */
const stop = e => { if (e.cancelable) e.preventDefault(); }, now = { passive: false, capture: true }, view = document.querySelector('meta[name=viewport]'), line = view.content, V = globalThis.visualViewport;
for (const e of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(e, stop, now);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) stop(e); }, now);
addEventListener('wheel', e => { if (e.ctrlKey) stop(e); }, now);      // two fingers on a laptop's pad
/* writing the line again makes the phone go back to its own size */
let fingers = 0, T; const back = () => { clearTimeout(T); T = setTimeout(() => { if (!fingers && V && V.scale > 1.01) { view.content = line + ',minimum-scale=1'; setTimeout(() => { view.content = line; scrollTo(0, 0); }, 60); } }, 120); };
for (const e of ['touchstart', 'touchend', 'touchcancel']) document.addEventListener(e, q => { fingers = q.touches.length; if (!fingers) back(); }, { passive: true, capture: true }); V?.addEventListener('resize', back);
