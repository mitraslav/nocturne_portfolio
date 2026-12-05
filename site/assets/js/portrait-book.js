const illustrationPortrait = document.querySelector('#profile-illustration');
if (data.profile?.illustration) illustrationPortrait.src = data.profile.illustration;
let portraitView = data.profile?.illustration ? 'illustration' : 'photo';
let bookTurning = false;
const picturePage = document.querySelector('.book-picture-page');
const reducedBookMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function setPortraitView(view) {
  portraitView = view;
  document.querySelector('#book-photo').hidden = view !== 'photo';
  document.querySelector('#book-illustration').hidden = view !== 'illustration';
  document.querySelector('.book-caption').hidden = view !== 'illustration';
  document.querySelectorAll('[data-portrait]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.portrait === view)));
}
async function animatePortrait(view) {
  if (!data.profile?.illustration || bookTurning || view === portraitView) return;
  if (reducedBookMotion.matches || !picturePage.animate) { setPortraitView(view); return; }
  bookTurning = true;
  picturePage.setAttribute('aria-busy', 'true');
  const switches = [...document.querySelectorAll('[data-portrait]')];
  switches.forEach(button => button.disabled = true);
  const toIllustration = view === 'illustration';
  // Both turns pivot at the spine. The reverse turn starts on the left.
  if (!toIllustration) setPortraitView(view);
  const pageWidth = picturePage.offsetWidth, pageHeight = picturePage.offsetHeight;
  const spread = document.querySelector('.book-spread');
  const leftRatio = document.querySelector('.book-title-page').offsetWidth / pageWidth;
  const outgoing = el('div','curved-leaf'); outgoing.setAttribute('aria-hidden','true');
  Object.assign(outgoing.style, {left:picturePage.offsetLeft+'px', top:picturePage.offsetTop+'px', width:pageWidth+'px', height:pageHeight+'px'});
  const strips = [], shades = [];
  const stripCount = 14, stripWidth = pageWidth / stripCount;
  let parent = outgoing;
  for (let i = 0; i < stripCount; i++) {
    const strip = el('div','paper-strip');
    Object.assign(strip.style,{width:stripWidth+'px',left:i ? stripWidth+'px' : '0px'});
    const front = el('div','paper-front'), back = el('div','paper-back');
    const copy = picturePage.cloneNode(true);
    copy.removeAttribute('id'); copy.removeAttribute('role'); copy.removeAttribute('tabindex'); copy.removeAttribute('aria-busy');
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    copy.classList.add('paper-print');
    Object.assign(copy.style,{width:pageWidth+'px',height:pageHeight+'px',left:(-i*stripWidth)+'px'});
    const shade = el('div','paper-shade'); front.append(copy,shade);
    strip.append(front,back); parent.append(strip); parent=strip; strips.push(strip); shades.push(shade);
  }
  const castShadow = el('div','page-cast-shadow'); picturePage.append(castShadow);
  const veil = el('div', 'book-ink-veil'); veil.setAttribute('aria-hidden','true');
  veil.innerHTML = `<svg viewBox="0 0 200 260" class="book-sketch" aria-hidden="true"><path pathLength="1" d="M56 89 Q46 59 72 49 Q93 24 119 48 Q151 44 148 83 M59 90 Q59 153 101 161 Q142 150 144 90 M69 101 Q78 95 87 101 M115 101 Q124 95 132 101 M102 108 L98 124 L105 126 M89 140 Q101 144 113 140 M77 156 L66 178 L36 195 L27 236 M123 156 L137 180 L164 195 L176 236 M66 178 L99 207 L137 180 M99 207 L100 241"/></svg>`;
  const writingPen = el('div', 'book-writing-pen');
  writingPen.innerHTML = feather.querySelector('svg').outerHTML;
  veil.append(writingPen); picturePage.append(veil); spread.append(outgoing);
  const playing = [];
  const play = (node, frames, options) => {
    const animation = node.animate(frames, options); playing.push(animation); return animation.finished;
  };
  try {
    setPortraitView(view);
    const duration = 1250;
    const options = {duration,easing:'cubic-bezier(.35,0,.25,1)',fill:'forwards'};
    const turns = [play(outgoing, toIllustration ? [
      {transform:'rotateY(0deg) scaleX(1)'},
      {transform:'rotateY(-76deg) scaleX(.94)',offset:.48},
      {transform:`rotateY(-180deg) scaleX(${leftRatio})`}
    ] : [
      {transform:`rotateY(-180deg) scaleX(${leftRatio})`},
      {transform:'rotateY(-86deg) scaleX(.94)',offset:.52},
      {transform:'rotateY(0deg) scaleX(1)'}
    ],options)];
    strips.forEach((strip,i) => {
      // Small connected rotations form a continuous bend rather than a rigid card.
      const bend = (toIllustration ? 1 : -1) * (1.5 + 4.5 * i / stripCount);
      turns.push(play(strip,[{transform:'rotateY(0deg)'},{transform:`rotateY(${bend}deg)`,offset:.35},{transform:`rotateY(${bend*.7}deg)`,offset:.65},{transform:'rotateY(0deg)'}],options));
      turns.push(play(shades[i],[{opacity:0},{opacity:.12+i/stripCount*.22,offset:.5},{opacity:0}],options));
    });
    turns.push(play(castShadow,[{opacity:0},{opacity:.35,offset:.5},{opacity:0}],options));
    await Promise.all(turns);
    outgoing.remove();
    if (view === 'illustration') {
      veil.classList.add('is-sketching');
      await play(writingPen, [
        {left:'28%',top:'34%',opacity:0,transform:'rotate(-12deg)'},
        {left:'35%',top:'19%',opacity:1,offset:.12},
        {left:'72%',top:'32%',offset:.29},
        {left:'50%',top:'60%',offset:.45},
        {left:'35%',top:'39%',offset:.57},
        {left:'64%',top:'54%',offset:.68},
        {left:'17%',top:'88%',offset:.81},
        {left:'86%',top:'90%',opacity:1,offset:.94},
        {left:'87%',top:'90%',opacity:0,transform:'rotate(8deg)'}
      ], {duration:1000,easing:'linear',fill:'forwards'});
    }
    await play(veil,[{opacity:1},{opacity:0}],{duration:450,easing:'ease-out',fill:'forwards'});
  } catch (error) {
    // If an animation is interrupted, leave the requested portrait visible.
    setPortraitView(view);
  } finally {
    playing.forEach(animation => animation.cancel());
    veil.remove(); outgoing.remove(); castShadow.remove(); bookTurning = false;
    picturePage.removeAttribute('aria-busy'); switches.forEach(button => button.disabled = false);
  }
}
picturePage.setAttribute('role','button'); picturePage.tabIndex = 0;
picturePage.setAttribute('data-i18n-aria-label','turnPortrait');
picturePage.setAttribute('aria-label',t('turnPortrait'));
picturePage.addEventListener('click', () => animatePortrait(portraitView === 'photo' ? 'illustration' : 'photo'));
picturePage.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); animatePortrait(portraitView === 'photo' ? 'illustration' : 'photo'); }
});
document.querySelectorAll('[data-portrait]').forEach(button => button.addEventListener('click', () => animatePortrait(button.dataset.portrait)));
setPortraitView(portraitView);
if (!data.profile?.illustration) {
 document.querySelector('.portrait-switch').hidden = true;
 document.querySelector('.book-turn-hint').hidden = true;
 picturePage.removeAttribute('tabindex'); picturePage.removeAttribute('role');
 picturePage.removeAttribute('aria-label'); picturePage.removeAttribute('data-i18n-aria-label');
}
