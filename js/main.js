/**
 * Starts the app. index.html loads this file, and this file loads the rest.
 */
import { listenForClicks, listenForKeys, startRouter } from './navigation/index.js';
import { pauseWhenHidden } from './mocks/index.js';
import { registerPages } from './pages/index.js';
import { clearActiveSession, discardOpenSession, loadState, state } from './state/index.js';
import { restoreCurrentSession } from './sessions/index.js';

loadState();
if (state.openSession && !restoreCurrentSession()) discardOpenSession();
else if (!state.openSession) clearActiveSession();

registerPages();
listenForClicks();
listenForKeys();
pauseWhenHidden();
startRouter();
