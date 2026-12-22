const interests = {
  university: { symbol: '∑', kicker: 'A FOUNDATION FOR CURIOSITY', title: 'Always learning.', text: 'I earned my M.S. in Applied Statistics at the University of Michigan and a double major in Mathematics and Computational Modeling & Data Analytics at Virginia Tech.', note: 'UNIVERSITY OF MICHIGAN ’25 · VIRGINIA TECH ’23', color: '#e9e7db' },
  career: { symbol: '{ }', kicker: 'FROM COMPLEXITY TO CLARITY', title: 'A head for data.', text: 'At A123 Systems, I work with sensor data, SQL and Python pipelines, time-series analysis, and Tableau dashboards. I like connecting the technical details to the decisions people need to make.', note: 'DATA ANALYST · A123 SYSTEMS · 2025–PRESENT', color: '#efd3d9' },
  climbing: { symbol: '↗', kicker: 'A DIFFERENT KIND OF PROBLEM SOLVING', title: 'One move at a time.', text: 'Climbing is another way I enjoy exploring a problem: looking closely, trying a different approach, and finding a route forward.', note: 'AWAY FROM THE SCREEN · ON THE WALL', color: '#d8dfc4' },
  diving: { symbol: '≈', kicker: 'CURIOSITY BELOW THE SURFACE', title: 'A wider world.', text: 'Scuba diving is a chance to slow down, observe, and explore. There is always something new to notice when I look a little closer.', note: 'OFFLINE · UNDERWATER · EXPLORING', color: '#c9e4e0' }
};
const tabs = [...document.querySelectorAll('[data-interest]')];
const panel = document.getElementById('interest-panel');
function selectInterest(tab, focus = false) {
  const item = interests[tab.dataset.interest];
  tabs.forEach(button => {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  panel.style.backgroundColor = item.color;
  panel.querySelector('.interest-symbol').textContent = item.symbol;
  document.getElementById('interest-kicker').textContent = item.kicker;
  document.getElementById('interest-title').textContent = item.title;
  document.getElementById('interest-text').textContent = item.text;
  document.getElementById('interest-note').textContent = item.note;
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectInterest(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectInterest(tabs[next], true); }
  });
});
document.getElementById('year').textContent = new Date().getFullYear();
