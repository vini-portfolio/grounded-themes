// Privacy page: the "Clear my data and models" control.
import './styles.css';
import { clearSiteData } from './io/clear.js';

const button = document.getElementById('clear-data');
const status = document.getElementById('clear-status');
button.addEventListener('click', async () => {
  if (!window.confirm('Clear your data and models? The next run downloads the models again (about 320 MB).')) return;
  const { ok } = await clearSiteData();
  status.textContent = ok
    ? 'Cleared. This site stores nothing in your browser now.'
    : 'Some data could not be cleared. Use your browser’s site settings to remove it.';
});
