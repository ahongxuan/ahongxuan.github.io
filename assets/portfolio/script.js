const interests = {
  university: { symbol: '∑', kicker: 'A FOUNDATION FOR CURIOSITY', title: 'Always learning.', text: 'I earned my M.S. in Applied Statistics from the University of Michigan and my Bachelor of Science from Virginia Tech, where I double-majored in Mathematics and Computational Modeling & Data Analytics.', note: 'M.S. · MICHIGAN ’25 / B.S. · VIRGINIA TECH ’23', color: '#e9e7db' },
  career: { symbol: '{ }', kicker: 'FROM COMPLEXITY TO CLARITY', title: 'A head for data.', text: 'I use data to understand problems, find root causes, and build reliable foundations for better decisions. As a Validation Data Analyst at A123 Systems, I develop SQL-based ETL pipelines, reconcile high-frequency sensor data, and investigate quality issues before downstream analysis. Previously, as a Data Scientist Intern at Penske Truck Leasing, I worked on customer churn prediction and segmentation to support customer retention.', note: 'VALIDATION DATA ANALYST · A123 SYSTEMS / DATA SCIENTIST INTERN · PENSKE', color: '#efd3d9' },
  skills: { symbol: '✳', kicker: 'TOOLS I WORK WITH', title: 'Skills & tools.', text: 'My toolkit for analyzing data, building reliable pipelines, and turning findings into decisions.', note: 'LANGUAGES · ENGINEERING · VISUALIZATION · STATISTICS', color: '#e4e2ce', showSkills: true },
  climbing: { symbol: '↗', kicker: 'A DIFFERENT KIND OF PROBLEM SOLVING', title: 'One move at a time.', text: 'Climbing is another way I enjoy exploring a problem: looking closely, trying a different approach, and finding a route forward.', note: 'AWAY FROM THE SCREEN · ON THE WALL', color: '#d8dfc4' },
  diving: { symbol: '≈', kicker: 'CURIOSITY BELOW THE SURFACE', title: 'A wider world.', text: 'Scuba diving is a chance to slow down, observe, and explore. There is always something new to notice when I look a little closer.', note: 'OFFLINE · UNDERWATER · EXPLORING', color: '#c9e4e0' }
};
const tabs = [...document.querySelectorAll('[data-interest]')];
const panel = document.getElementById('interest-panel');
const skillsList = document.getElementById('interest-skills');
function selectInterest(tab, focus = false) {
  const item = interests[tab.dataset.interest];
  tabs.forEach(button => {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  panel.style.backgroundColor = item.color;
  panel.classList.toggle('is-skills', Boolean(item.showSkills));
  if (skillsList) skillsList.hidden = !item.showSkills;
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

const cat = document.querySelector('[data-cat]');
const catToggle = document.querySelector('[data-cat-toggle]');
if (cat && catToggle) {
  catToggle.addEventListener('click', () => {
    const paused = cat.classList.toggle('is-paused');
    catToggle.setAttribute('aria-label', paused ? 'Play cat animation' : 'Pause cat animation');
  });
}
