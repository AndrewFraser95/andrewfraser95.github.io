// A burst of confetti for winners.
window.celebrate = function () {
  const colours = ['#ffd23f', '#ff5a4f', '#2bb3f3', '#1fd18b', '#fff8ec'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    p.style.cssText = `left:${Math.random() * 100}vw;background:${colours[i % colours.length]};--dx:${Math.random() * 160 - 80}px;--spin:${Math.random() * 900 - 450}deg;animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .5}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
};
