/* Cerulyn inner pages: code tabs and scroll-spy. */
document.querySelectorAll('[data-tabs]').forEach(box => {
  const tabs = [...box.querySelectorAll('[role=tab]')], panes = [...box.querySelectorAll('pre')];
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    tabs.forEach((x, j) => x.setAttribute('aria-selected', i === j));
    panes.forEach((p, j) => (p.hidden = i !== j));
  }));
});

window.initSpy = function (sections, links) {
  const secs = [...document.querySelectorAll(sections)];
  const as = [...document.querySelectorAll(links)];
  const update = () => {
    const y = innerHeight * 0.3;
    let cur = secs[0];
    secs.forEach(s => { if (s.getBoundingClientRect().top < y) cur = s; });
    as.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur.id));
  };
  (window.scrollTasks || []).push(update);
  update();
};
