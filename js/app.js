const $ = s => document.querySelector(s);
const form = $('#form');
const field = key => form.elements.namedItem(key);
let weekStart = monday(toKey(new Date())), editingId = null, toastTimer;

function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2500);
}
function render() {
  const short = { day: 'numeric', month: 'short' };
  $('#range').textContent = `${fmt(weekStart, short)} to ${fmt(addDays(weekStart, 6), { ...short, year: 'numeric' })}`;
  renderPlanner(weekStart, { search: $('#search').value, priority: $('#fPriority').value, category: $('#fCategory').value, status: $('#fStatus').value });
  renderDashboard(weekStart);
}
function done(ok, message) {
  render();
  toast(ok ? message : 'Could not save. Browser storage is full or blocked.');
}
function openModal(task, date) {
  form.reset();
  editingId = task?.id ?? null;
  const today = toKey(new Date());
  const values = task ?? { title: '', description: '', date: date ?? (monday(today) === weekStart ? today : weekStart), deadline: '', priority: 'Medium', category: 'Study' };
  ['title', 'description', 'date', 'deadline', 'priority', 'category'].forEach(k => field(k).value = values[k]);
  $('#formTitle').textContent = task ? 'Edit task' : 'Add task';
  $('#modal').showModal();
}

const options = list => list.map(v => `<option>${v}</option>`).join('');
[[field('priority'), PRIORITIES], [$('#fPriority'), PRIORITIES], [field('category'), CATEGORIES], [$('#fCategory'), CATEGORIES]]
  .forEach(([el, list]) => el.insertAdjacentHTML('beforeend', options(list)));

form.addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.title = data.title.trim();
  if (!data.title || !data.date) return toast('Enter a title and a day.');
  const ok = Tasks.upsert(data, editingId);
  weekStart = monday(data.date); // show the week the task landed in
  $('#modal').close();
  done(ok, editingId ? 'Task updated' : 'Task added');
});
$('#add').onclick = () => openModal();
$('#cancel').onclick = () => $('#modal').close();

$('#week').addEventListener('click', e => {
  if (e.target.matches('[data-add]')) return openModal(null, e.target.closest('.day').dataset.date);
  const task = Tasks.find(e.target.closest('.card')?.dataset.id);
  if (!task) return;
  if (e.target.matches('[data-edit]')) openModal(task);
  if (e.target.matches('[data-delete]') && confirm(`Delete "${task.title}"?`)) done(Tasks.remove(task.id), 'Task deleted');
});
$('#week').addEventListener('change', e => {
  const id = e.target.closest('.card')?.dataset.id;
  if (e.target.matches('[data-toggle]')) done(Tasks.update(id, { done: e.target.checked }), e.target.checked ? 'Task completed' : 'Task marked pending');
  if (e.target.matches('[data-day]')) done(Tasks.update(id, { date: e.target.value }), 'Task moved');
});
initDragDrop($('#week'), (id, date) => done(Tasks.update(id, { date }), 'Task moved'));

const goTo = start => { weekStart = start; render(); };
$('#prev').onclick = () => goTo(addDays(weekStart, -7));
$('#next').onclick = () => goTo(addDays(weekStart, 7));
$('#now').onclick = () => goTo(monday(toKey(new Date())));
$('#copy').onclick = () => {
  const count = Tasks.copyPrevious(weekStart);
  render();
  toast(count ? `Copied ${count} task(s)` : 'Nothing new to copy from the previous week');
};
$('#clear').onclick = () => {
  const count = Tasks.week(weekStart).length;
  if (!count) return toast('This week is already empty');
  if (confirm(`Delete all ${count} task(s) in this week?`)) done(Tasks.clearWeek(weekStart), 'Week cleared');
};
$('#search').oninput = render;
['#fPriority', '#fCategory', '#fStatus'].forEach(s => $(s).onchange = render);

document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => {
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b === button));
  document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== button.dataset.view);
});
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('#theme').textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
  Store.set('theme', theme);
}
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
window.addEventListener('storage', () => { Tasks.load(); render(); });
setTheme(Store.get('theme', 'light'));
Tasks.load();
render();
