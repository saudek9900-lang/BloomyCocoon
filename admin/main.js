// The editor. Sveltia CMS saves straight to GitHub, so there is no database and no new server.
// Everything it is allowed to edit is listed in config.js.
import CMS from '@sveltia/cms';
import config from './config.js';

CMS.init({ config });
