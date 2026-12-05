// A visible feather follows the mouse without depending on SVG cursor support.
const feather = document.querySelector('#feather-cursor');
function hideFeather() { document.documentElement.classList.remove('feather-active'); }
function followFeather(event) {
  if (event.pointerType !== 'mouse' || !feather) { hideFeather(); return; }
  const target = event.target instanceof Element ? event.target : null;
  if (!target || target.closest('input,textarea,select,[contenteditable="true"],iframe')) { hideFeather(); return; }
  // Place the decoration in the modal's top layer while an artwork is open.
  const host = target.closest('dialog[open]') || document.body;
  if (feather.parentNode !== host) host.append(feather);
  feather.style.transform = `translate3d(${event.clientX - 8}px,${event.clientY - 42.8}px,0)`;
  document.documentElement.classList.add('feather-active');
}
document.addEventListener('pointermove', followFeather, {passive:true});
document.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') hideFeather(); }, {passive:true});
document.documentElement.addEventListener('pointerleave', hideFeather);
window.addEventListener('blur', hideFeather);
document.addEventListener('visibilitychange', () => { if (document.hidden) hideFeather(); });
dialog.addEventListener('close', hideFeather);

