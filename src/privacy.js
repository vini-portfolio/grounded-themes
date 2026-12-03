// Privacy page: the "Clear my data and models" control.
import './styles.css';
import { clearSiteData } from './io/clear.js';
import { downloadSizeText } from './explore-model.js';

// Keep the stated size in step with the benchmark's measurement.
const size = document.getElementById('download-size');
if (size) size.textContent = downloadSizeText();
const button = document.getElementById('clear-data');
const status = document.getElementById('clear-status');
button.addEventListener('click', async () => {
  if (!window.confirm(`Clear your data and models? The next run downloads the models again (${downloadSizeText()}).`)) return;
  const { ok } = await clearSiteData();
  status.textContent = ok
    ? 'Cleared. This site stores nothing in your browser now.'
    : 'Some data could not be cleared. Use your browser’s site settings to remove it.';
});
