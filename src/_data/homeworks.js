/**
 * Generate homework data for pagination.
 * Sourced from the Assignments tab (name matching "Homework NN").
 */
module.exports = async function() {
  const assignmentsData = require('./assignments.js');
  const assignments = await assignmentsData();

  // Every homework the schedule names gets a page (as in 10124), so a schedule link is never a 404.
  // One without an Assignments row yet shows "Notebook link not yet available".
  const schedule = await require('./schedule.js')();
  const rows = [...assignments];
  const hwNumber = s => { const m = (s || '').trim().match(/^Homework\s+(\d+)$/i); return m ? parseInt(m[1], 10) : null; };
  const named = new Set(assignments.map(a => hwNumber(a.name)).filter(n => n !== null));
  for (const section of schedule) {
    for (const day of section.days || []) {
      for (const item of [day.topics, ...(day.assignments || [])]) {
        const num = hwNumber(item);
        if (num === null || named.has(num)) continue;
        named.add(num);
        rows.push({ name: `Homework ${String(num).padStart(2, '0')}`, link: '' });
      }
    }
  }

  const homeworks = [];
  for (const a of rows) {
    const match = (a.name || '').match(/^Homework\s+(\d+)$/i);
    if (!match) continue;

    const num = parseInt(match[1], 10);
    const numberStr = String(num).padStart(2, '0');

    let link = [3, 4, 6, 7, 8].includes(num)
      ? `https://colab.research.google.com/github/wtheisen/nd-cse-30124-homeworks/blob/main/homeworks/homework${numberStr}/homework${numberStr}.ipynb`
      : a.link || '';
    const driveNotebook = link.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (driveNotebook) link = `https://colab.research.google.com/drive/${driveNotebook[1]}`;
    const opensCopy = link.startsWith('https://colab.research.google.com/');
    if (opensCopy) {
      const url = new URL(link);
      const fragment = new URLSearchParams(url.hash.slice(1));
      fragment.set('copy', 'true');
      url.hash = fragment.toString();
      link = url.href;
    }

    homeworks.push({
      number: num,
      numberStr,
      assignmentName: `homework${numberStr}`,
      assignmentDisplay: a.name,
      link,
      opensCopy,
      canvasLink: {
        4: 'https://canvas.nd.edu/courses/143676/assignments/478057',
        6: 'https://canvas.nd.edu/courses/143676/assignments/508377',
        7: 'https://canvas.nd.edu/courses/143676/assignments/508897',
        8: 'https://canvas.nd.edu/courses/143676/assignments/510103',
        9: 'https://canvas.nd.edu/courses/143676/assignments/511238',
        10: 'https://canvas.nd.edu/courses/143676/assignments/511239'
      }[num] || '',
      previewBase: {
        1: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework01/homework01',
        2: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework02/homework02',
        3: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework03/homework03',
        4: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework04/homework04',
        6: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework06/homework06',
        7: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework07/homework07',
        8: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework08/homework08',
        9: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework09/homework09',
        10: 'https://wtheisen.github.io/nd-cse-30124-homeworks/homeworks/homework10/homework10'
      }[num] || ''
    });
  }

  homeworks.sort((a, b) => a.number - b.number);

  console.log(`[11ty] Found ${homeworks.length} homeworks: ${homeworks.map(h => h.number).join(', ')}`);
  return homeworks;
};
