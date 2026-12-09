/** Landing pages for assessments in the current schedule, not archived sheet rows. */
module.exports = async function() {
  const [assignments, schedule] = await Promise.all([
    require('./assignments')(),
    require('./schedule')()
  ]);
  const byName = new Map(assignments.map(a => [a.name.toLowerCase(), a]));
  const pages = new Map();
  for (const section of schedule) {
    for (const day of section.days || []) {
      for (const name of [day.topics, ...(day.assignments || [])]) {
        const match = (name || '').match(/^(Practice Packet|Exam|Workbook)\s+(\d+)(?:\s+Solutions)?$/i);
        if (!match) continue;
        const kind = match[1].toLowerCase();
        const isWorkbook = kind === 'workbook';
        const isPractice = kind === 'practice packet';
        const number = match[2].padStart(2, '0');
        const title = `${isWorkbook ? 'Workbook' : isPractice ? 'Practice Packet' : 'Exam'} ${number}`;
        const slug = `${isWorkbook ? 'workbook' : isPractice ? 'practice_packet' : 'exam'}_${number}`;
        if (pages.has(slug)) continue;
        const link = byName.get(title.toLowerCase())?.link || '';
        const document = link.match(/^https:\/\/docs\.google\.com\/document\/d\/([A-Za-z0-9_-]+)/);
        const driveFile = link.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
        const slides = link.match(/^https:\/\/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/);
        pages.set(slug, {
          title, slug, number, isPractice, isWorkbook,
          date: day.date,
          link,
          copyLink: isPractice && document
            ? `https://docs.google.com/document/d/${document[1]}/copy`
            : isWorkbook && slides ? `https://docs.google.com/presentation/d/${slides[1]}/copy` : '',
          pdfLink: slides ? `https://docs.google.com/presentation/d/${slides[1]}/export/pdf` : '',
          previewLink: document
            ? `https://docs.google.com/document/d/${document[1]}/preview`
            : driveFile ? `https://drive.google.com/file/d/${driveFile[1]}/preview`
            : slides ? `https://docs.google.com/presentation/d/${slides[1]}/embed?start=false&loop=false` : '',
          solutionsLink: byName.get(`${title.toLowerCase()} solutions`)?.link || '',
          // a workbook's black-and-white printing copy: the assignment row named "Workbook NN (Black & White)"
          monoLink: isWorkbook ? byName.get(`${title.toLowerCase()} (black & white)`)?.link || '' : '',
          // its answer key: the row named "Workbook NN (Answer Key)"
          keyLink: isWorkbook ? byName.get(`${title.toLowerCase()} (answer key)`)?.link || '' : '',
          relatedSlug: `${isPractice || isWorkbook ? 'exam' : 'practice_packet'}_${number}`,
          submissionLink: isPractice
            ? ({ '01': 'https://canvas.nd.edu/courses/143676/assignments/478064',
                 '02': 'https://canvas.nd.edu/courses/143676/assignments/478065' })[number] || '' : ''
        });
      }
    }
  }
  for (const page of pages.values()) {
    page.hasWorkbook = page.isPractice && pages.has(`workbook_${page.number}`);
    // a unit may have only a workbook (no practice packet); never link to a page that isn't built
    page.hasPractice = pages.has(`practice_packet_${page.number}`);
    page.hasExam = pages.has(`exam_${page.number}`);
    if ((page.isPractice || page.isWorkbook) && !page.hasExam) page.relatedSlug = '';
    if (!page.isPractice && !page.isWorkbook && !page.hasPractice) {
      page.relatedSlug = pages.has(`workbook_${page.number}`) ? `workbook_${page.number}` : '';
    }
  }
  return [...pages.values()];
};
