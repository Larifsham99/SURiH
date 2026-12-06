import '@fontsource-variable/fredoka/wght.css';
import '@fontsource/andika/latin-700.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/screens.css';

import { route, start } from './ui/router.js';
import { splash } from './screens/splash.js';
import { home } from './screens/home.js';
import { activities } from './screens/activities.js';
import { trace } from './screens/trace.js';
import { success } from './screens/success.js';
import { parent } from './screens/parent.js';

route('/', splash);
route('/utama', home);
route('/modul/:id', activities);
route('/surih/:m/:i', trace);
route('/tahniah/:m/:i', success);
route('/ibubapa', parent);

// Halang menu tekan-lama & zum gerak isyarat (iOS)
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());

start();
