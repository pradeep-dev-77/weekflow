function renderDashboard(start) {
  const all = Tasks.week(start), done = all.filter(t => t.done);
  const days = weekDays(start).map(date => {
    const list = all.filter(t => t.date === date);
    return { name: fmt(date, { weekday: 'long' }), total: list.length, done: list.filter(t => t.done).length, percent: progressOf(list) };
  });
  const best = key => { const top = [...days].sort((a, b) => b[key] - a[key])[0]; return top[key] ? top.name : 'None yet'; };
  const previous = Tasks.week(addDays(start, -7));
  const change = progressOf(all) - progressOf(previous);
  const stat = (label, value) => `<div class="panel stat"><b>${value}</b>${label}</div>`;
  const bar = (label, part, total) => `<div>${label}: ${part}/${total}<progress max="${total || 1}" value="${part}"></progress></div>`;
  document.querySelector('#dashboard').innerHTML = `
    <div class="stats">${stat('Planned', all.length)}${stat('Completed', done.length)}${stat('Pending', all.length - done.length)}${stat('Week complete', progressOf(all) + '%')}</div>
    <div class="panel"><h2>Progress by day</h2>${days.map(d => bar(d.name, d.done, d.total)).join('')}</div>
    <div class="panel"><h2>Progress by category</h2>${CATEGORIES.map(c => bar(c, done.filter(t => t.category === c).length, all.filter(t => t.category === c).length)).join('')}</div>
    <div class="panel"><h2>Productivity</h2>
      <p>Busiest day: ${best('total')}</p><p>Most tasks completed: ${best('done')}</p>
      <p>Average completed per day: ${(done.length / 7).toFixed(1)}</p>
      <p>${previous.length ? `Completion rate is ${change === 0 ? 'the same as' : `${Math.abs(change)} points ${change > 0 ? 'above' : 'below'}`} the previous week.` : 'No tasks in the previous week to compare.'}</p></div>`;
}
