const PRIORITIES = ['High', 'Medium', 'Low'];
const CATEGORIES = ['Study', 'Work', 'Personal', 'Fitness', 'Other'];

// Dates are local YYYY-MM-DD strings; noon avoids daylight saving shifts
const toKey = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const toDate = key => new Date(key + 'T12:00');
function addDays(key, n) { const d = toDate(key); d.setDate(d.getDate() + n); return toKey(d); }
const monday = key => addDays(key, -((toDate(key).getDay() + 6) % 7));
const weekDays = start => Array.from({ length: 7 }, (_, i) => addDays(start, i));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const Tasks = {
  list: [],
  load() { this.list = Store.get('tasks', []); },
  save() { return Store.set('tasks', this.list); },
  find(id) { return this.list.find(t => t.id === id); },
  week(start) { const days = weekDays(start); return this.list.filter(t => days.includes(t.date)); },
  upsert(data, id) {
    if (id) Object.assign(this.find(id), data);
    else this.list.push({ ...data, id: newId(), done: false });
    return this.save();
  },
  update(id, changes) { return this.upsert(changes, id); },
  remove(id) { this.list = this.list.filter(t => t.id !== id); return this.save(); },
  clearWeek(start) {
    const ids = new Set(this.week(start).map(t => t.id));
    this.list = this.list.filter(t => !ids.has(t.id));
    return this.save();
  },
  // Copies to the same weekdays as pending tasks, skipping ones already there
  copyPrevious(start) {
    const key = t => [t.date, t.title, t.category].join('|');
    const existing = new Set(this.week(start).map(key));
    const copies = this.week(addDays(start, -7))
      .map(t => ({ ...t, id: newId(), done: false, date: addDays(t.date, 7), deadline: t.deadline && addDays(t.deadline, 7) }))
      .filter(t => !existing.has(key(t)));
    this.list.push(...copies);
    this.save();
    return copies.length;
  }
};
