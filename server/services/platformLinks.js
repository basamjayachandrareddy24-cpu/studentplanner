/**
 * Verified platform search URL builders.
 * Ensures zero hallucinated course or job URLs by linking to official platform search pages.
 */

export function buildCourseUrl(platform = '', query = '') {
  const q = encodeURIComponent((query || '').trim() || 'software engineering');
  const p = (platform || '').toLowerCase();

  if (p.includes('coursera')) {
    return `https://www.coursera.org/search?query=${q}`;
  }
  if (p.includes('udemy')) {
    return `https://www.udemy.com/courses/search/?q=${q}`;
  }
  if (p.includes('nptel') || p.includes('swayam')) {
    return `https://onlinecourses.nptel.ac.in/explorer?searchText=${q}`;
  }
  if (p.includes('freecodecamp')) {
    return `https://www.freecodecamp.org/news/search/?query=${q}`;
  }
  if (p.includes('edx')) {
    return `https://www.edx.org/search?q=${q}`;
  }
  if (p.includes('khan')) {
    return `https://www.khanacademy.org/search?page_search_query=${q}`;
  }
  if (p.includes('mit') || p.includes('ocw')) {
    return `https://ocw.mit.edu/search/?q=${q}`;
  }
  if (p.includes('youtube')) {
    return `https://www.youtube.com/results?search_query=${q}`;
  }
  return `https://www.coursera.org/search?query=${q}`;
}

export function buildInternshipUrl(platform = '', roleQuery = '', workMode = '') {
  const cleanRole = (roleQuery || 'software intern').trim();
  const q = encodeURIComponent(cleanRole);
  const slug = cleanRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const p = (platform || '').toLowerCase();

  if (p.includes('internshala')) {
    return workMode.toLowerCase() === 'remote'
      ? `https://internshala.com/internships/work-from-home-${slug}-internships/`
      : `https://internshala.com/internships/${slug}-internship/`;
  }
  if (p.includes('linkedin')) {
    const remoteParam = workMode.toLowerCase() === 'remote' ? '&f_WT=2' : '';
    return `https://www.linkedin.com/jobs/search/?keywords=${q}&f_E=1${remoteParam}`;
  }
  if (p.includes('unstop')) {
    return `https://unstop.com/internships?search=${q}`;
  }
  if (p.includes('wellfound') || p.includes('angel')) {
    return `https://wellfound.com/jobs?q=${q}`;
  }
  if (p.includes('aicte') || p.includes('gov') || p.includes('ncs')) {
    return `https://internship.aicte-india.org/`;
  }
  if (p.includes('github') || p.includes('open source')) {
    return `https://summerofcode.withgoogle.com/`;
  }
  return `https://www.linkedin.com/jobs/search/?keywords=${q}`;
}
