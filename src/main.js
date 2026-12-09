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
import { category } from './screens/category.js';
import { trace } from './screens/trace.js';
import { join } from './screens/join.js';
import { match } from './screens/match.js';
import { fill } from './screens/fill.js';
import { success } from './screens/success.js';
import { parent } from './screens/parent.js';
import { stickers } from './screens/stickers.js';
import { missions, mission } from './screens/mission.js';
import { drillMap, drillTrain, drillQuiz } from './screens/drill.js';
import { daily } from './screens/daily.js';
import { loadState } from './ui/state.js';
import { createKV, requestPersist } from './storage/db.js';
import { installReminder } from './ui/reminder.js';
import { registerSW } from './pwa/register.js';
import { installUiSfx } from './audio/ui-sfx.js';

route('/', splash);
route('/utama', home);
route('/kategori/:id', category);
route('/modul/:id', activities);
route('/surih/:m/:i', trace);
route('/cantum/:m/:i', join);
route('/padan/:m/:i', match);
route('/lengkap/:m/:i', fill);
route('/tahniah/:m/:i', success);
route('/uji/:m/:i/tahniah', (root, p) => success(root, { ...p, uji: true })); // Uji Kemahiran (sebelum :lvl)
route('/uji/:m/:i/:lvl', trace);
route('/latih', drillMap);
route('/cabaran', daily);
route('/latih/:set/tubi', drillTrain);
route('/latih/:set/uji', drillQuiz);
route('/ibubapa', parent);
route('/pelekat', stickers);
route('/misi', missions);
route('/misi/:id', mission);
route('/misi/:id/surih/:m/:i', trace);
route('/misi/:id/tahniah/:m/:i', success);

// Halang menu tekan-lama & zum gerak isyarat (iOS)
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());

// Muat kemajuan & tetapan dari peranti dahulu, kemudian mulakan
loadState(createKV()).finally(() => { installReminder(); start(); });
// Kesan bunyi antara muka (tekan, navigasi, suis, tukar halaman)
installUiSfx();
// Minta simpanan kekal (iOS/Android mungkin memadam data laman yang jarang dibuka)
document.addEventListener('pointerdown', () => requestPersist(), { once: true });
// Offline: Service Worker (versi produksi sahaja)
registerSW();
