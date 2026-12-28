const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = (key, options) => toDate(key).toLocaleDateString([], options);
const progressOf = list => list.length ? Math.round(list.filter(t => t.done).length / list.length * 100) : 0;

function taskCard(t, days) {
  const late = !t.done && t.deadline && t.deadline < toKey(new Date());
  return `<article class="card ${t.done ? 'done' : ''}" draggable="true" data-id="${t.id}">
    <label class="title"><input type="checkbox" data-toggle ${t.done ? 'checked' : ''}><span>${esc(t.title)}</span></label>
    ${t.description ? `<p>${esc(t.description)}</p>` : ''}
    <div class="meta"><span class="badge ${t.priority}">${t.priority}</span><span>${t.category}</span></div>
    ${t.deadline ? `<small class="${late ? 'late' : ''}">${late ? 'Overdue' : 'Deadline'}: ${fmt(t.deadline, { day: 'numeric', month: 'short' })}</small>` : ''}
    <div class="meta"><select data-day aria-label="Move to day">${days.map(d => `<option value="${d}" ${d === t.date ? 'selected' : ''}>${fmt(d, { weekday: 'short' })}</option>`).join('')}</select>
      <button data-edit>Edit</button><button data-delete>Delete</button></div>
  </article>`;
}

function renderPlanner(start, filters) {
  const days = weekDays(start), all = Tasks.week(start), search = filters.search.trim().toLowerCase();
  const visible = all.filter(t => t.title.toLowerCase().includes(search) &&
    (!filters.priority || t.priority === filters.priority) && (!filters.category || t.category === filters.category) &&
    (!filters.status || t.done === (filters.status === 'done')));
  const filtered = Object.values(filters).some(Boolean);
  document.querySelector('#week').innerHTML = days.map(day => {
    const items = visible.filter(t => t.date === day);
    const percent = progressOf(all.filter(t => t.date === day));
    return `<div class="day ${day === toKey(new Date()) ? 'today' : ''}" data-date="${day}">
      <h2>${fmt(day, { weekday: 'long' })} <b>${toDate(day).getDate()}</b></h2>
      <progress max="100" value="${percent}" aria-label="${percent}% done"></progress>
      ${items.map(t => taskCard(t, days)).join('') || `<p class="empty">${filtered ? 'No matching tasks' : 'Nothing planned'}</p>`}
      <button data-add>Add task</button></div>`;
  }).join('');
}

function initDragDrop(board, onMove) {
  let dragged = null;
  const clear = () => board.querySelectorAll('.over').forEach(el => el.classList.remove('over'));
  board.addEventListener('dragstart', e => {
    dragged = e.target.closest('.card')?.dataset.id;
    if (dragged) e.dataTransfer.setData('text/plain', dragged);
  });
  board.addEventListener('dragover', e => {
    const day = e.target.closest('.day');
    if (!day || !dragged) return;
    e.preventDefault();
    clear();
    day.classList.add('over');
  });
  board.addEventListener('drop', e => {
    const day = e.target.closest('.day');
    if (!day || !dragged) return;
    e.preventDefault();
    const id = dragged;
    dragged = null;
    onMove(id, day.dataset.date);
  });
  board.addEventListener('dragend', () => { dragged = null; clear(); });
}
