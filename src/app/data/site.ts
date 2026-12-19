export const EMAIL = 'ahmed.w.kollab@gmail.com';
export const GITHUB_USER = 'AhmadKollab';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
export const LINKEDIN_URL = 'https://www.linkedin.com/in/ahmad-kollab';
export const TIME_ZONE = 'Asia/Hebron';

/** Printed on the back of the badge, left to right. */
export const FEATURED_REPOS = ['codevault', 'TaskFlow_AI', 'Angular-Movies'].map((name) => ({
  name,
  url: `${GITHUB_URL}/${name}`,
}));
