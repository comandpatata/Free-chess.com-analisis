/*
 * Analizador de ajedrez · cuenta, historial privado y estadísticas.
 * El análisis Stockfish sigue ejecutándose íntegramente en el navegador.
 * El cliente Supabase usa únicamente una publishable/anon key y RLS.
 */
(() => {
  'use strict';

  const $c = (id) => document.getElementById(id);
  const LOCAL_KEY = 'xuanChessCloudLocalHistory_v1';
  const PROFILE_KEY = 'xuanChessCloudProfile_v1';
  const MAX_LOCAL_GAMES = 35;
  const MAX_CLOUD_GAMES = 500;
  const CLASS_LABELS = {
    brilliant: 'Brillante', great: 'Genial', best: 'Mejor', excellent: 'Excelente',
    good: 'Buena', book: 'Teoría', inaccuracy: 'Imprecisión', mistake: 'Error',
    blunder: 'Error grave', miss: 'Omisión', forced: 'Forzada'
  };
  const CLASS_KEYS = Object.keys(CLASS_LABELS);
  const state = {
    client: null, configured: false, session: null, user: null,
    mode: 'login', games: [], currentContext: { source: 'pgn' }, pendingContext: null,
    loading: false, lastError: '',
  };

  const config = window.CHESS_APP_CONFIG || {};
  function normalizeSupabaseUrl(value) {
    try {
      const parsed = new URL(String(value || '').trim());
      const localDevelopment = ['localhost','127.0.0.1'].includes(parsed.hostname);
      if (parsed.protocol !== 'https:' && !(localDevelopment && parsed.protocol === 'http:')) return '';
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return '';
      return parsed.origin.replace(/\/+$/, '');
    } catch { return ''; }
  }
  const supabaseUrl = normalizeSupabaseUrl(config.supabaseUrl);
  const supabaseKey = typeof config.supabaseAnonKey === 'string' ? config.supabaseAnonKey.trim() : '';
  const hasProjectConfig = !!supabaseUrl && supabaseKey.length > 20;
  state.configured = hasProjectConfig && !!window.supabase?.createClient;
  if (state.configured) {
    state.client = window.supabase.createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
  }

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  }
  function readLocal() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter(g => g && typeof g.pgn === 'string') : [];
    } catch { return []; }
  }
  function writeLocal(games) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(games.slice(0, MAX_LOCAL_GAMES))); return true; }
    catch (err) { console.warn('Historial local lleno o no disponible', err); return false; }
  }
  function normalizeName(value) { return String(value || '').trim().toLowerCase().replace(/^@/, ''); }
  function fingerprint(text) {
    // Dos hashes independientes, tamaño y normalización de espacios: clave estable para evitar duplicados.
    const s = String(text || '').replace(/\r/g, '').trim();
    let a = 0x811c9dc5, b = 5381;
    for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = (Math.imul(b, 33) ^ s.charCodeAt(i)) >>> 0; }
    return `${(a >>> 0).toString(16).padStart(8,'0')}${b.toString(16).padStart(8,'0')}-${s.length.toString(36)}`;
  }
  function parseDateFromHeaders(headers, context) {
    if (context?.playedAt) {
      const d = new Date(context.playedAt); if (!Number.isNaN(d.getTime())) return d.toISOString();
    }
    const raw = String(headers?.Date || '');
    const m = raw.match(/^(\d{4})[./-](\d{2})[./-](\d{2})$/);
    if (m) { const d = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`); if (!Number.isNaN(d.getTime())) return d.toISOString(); }
    return null;
  }
  function inferTimeClass(headers, context) {
    const direct = String(context?.timeClass || headers?.TimeClass || headers?.time_class || '').toLowerCase();
    if (['bullet','blitz','rapid','daily'].includes(direct)) return direct;
    const tc = String(headers?.TimeControl || context?.timeControl || '');
    const base = Number(tc.split('+')[0]);
    if (Number.isFinite(base) && base > 0) {
      if (base <= 180) return 'bullet';
      if (base <= 600) return 'blitz';
      if (base <= 1800) return 'rapid';
      return 'daily';
    }
    return 'other';
  }
  function getCurrentColor(headers, context) {
    if (['white','black'].includes(context?.myColor)) return context.myColor;
    const metaName = state.user?.user_metadata?.chesscom_username || localStorage.getItem(PROFILE_KEY) || '';
    const username = normalizeName(context?.chesscomUsername || metaName);
    if (!username) return 'unknown';
    if (normalizeName(headers?.White) === username) return 'white';
    if (normalizeName(headers?.Black) === username) return 'black';
    return 'unknown';
  }
  function resultForUser(result, color) {
    if (color === 'unknown') return 'unknown';
    if (result === '1/2-1/2') return 'draw';
    if (result === '1-0') return color === 'white' ? 'win' : 'loss';
    if (result === '0-1') return color === 'black' ? 'win' : 'loss';
    return 'unknown';
  }
  function phaseForFen(fen, ply) {
    try {
      const game = new Chess(fen);
      const board = game.board().flat().filter(Boolean);
      const queens = board.filter(p => p.type === 'q').length;
      const nonPawns = board.filter(p => !['p','k'].includes(p.type)).length;
      if (ply < 20 && queens === 2 && nonPawns >= 10) return 'opening';
      if (queens === 0 || nonPawns <= 6 || board.length <= 12) return 'endgame';
      return 'middlegame';
    } catch { return ply < 20 ? 'opening' : 'middlegame'; }
  }
  function evaluationForFen(fen) {
    const entry = E?.[fen]?.lines?.[0];
    if (!entry) return { cp: null, mate: null };
    return { cp: Number.isFinite(entry.cp) ? Math.round(entry.cp) : null, mate: Number.isFinite(entry.mate) ? entry.mate : null };
  }
  function buildSnapshot(context = state.currentContext) {
    if (!Array.isArray(moves) || !moves.length || typeof currentGamePgn !== 'function') return null;
    const pgn = currentGamePgn(false);
    if (!pgn) return null;
    const headers = { ...(H || {}) };
    const color = getCurrentColor(headers, context);
    const result = headers.Result || '*';
    const phaseSummary = {
      white: { opening:0, middlegame:0, endgame:0, errors:{ opening:0, middlegame:0, endgame:0 } },
      black: { opening:0, middlegame:0, endgame:0, errors:{ opening:0, middlegame:0, endgame:0 } }
    };
    const classSummary = {
      white: Object.fromEntries(CLASS_KEYS.map(key => [key, 0])),
      black: Object.fromEntries(CLASS_KEYS.map(key => [key, 0]))
    };
    moves.forEach((move, index) => {
      let category = null;
      try {
        const detail = moveDetails(index);
        category = CLASS_LABELS[detail?.type] ? detail.type : null;
      } catch (error) { console.debug('No se pudo clasificar una jugada para el historial', error); }
      const side = move.color === 'w' ? 'white' : 'black';
      if (category) classSummary[side][category]++;
      const phase = phaseForFen(fens[index] || new Chess().fen(), index);
      phaseSummary[side][phase]++;
      if (['inaccuracy','mistake','blunder','miss'].includes(category)) phaseSummary[side].errors[phase]++;
    });
    const evalSeries = fens.map((fen, index) => ({ ply: index, ...evaluationForFen(fen) }));
    const myCounts = ['white','black'].includes(color) ? classSummary[color] : Object.fromEntries(CLASS_KEYS.map(key => [key, 0]));
    const hDate = parseDateFromHeaders(headers, context);
    const nameForColor = color === 'white' ? headers.White : color === 'black' ? headers.Black : null;
    const timeClass = inferTimeClass(headers, context);
    const source = ['chesscom','pgn','history'].includes(context?.source) ? context.source : 'pgn';
    return {
      fingerprint: fingerprint(pgn), source, chesscom_username: context?.chesscomUsername || state.user?.user_metadata?.chesscom_username || null,
      my_color: color, white_player: headers.White || 'Blancas', black_player: headers.Black || 'Negras',
      white_elo: integerOrNull(headers.WhiteElo), black_elo: integerOrNull(headers.BlackElo),
      result, my_result: resultForUser(result, color), time_control: headers.TimeControl || null, time_class: timeClass,
      opening: headers.Opening || headers.ECO || null, played_at: hDate,
      total_plies: moves.length,
      brilliant_count: myCounts.brilliant, great_count: myCounts.great, best_count: myCounts.best,
      excellent_count: myCounts.excellent, good_count: myCounts.good, book_count: myCounts.book,
      inaccuracy_count: myCounts.inaccuracy, mistake_count: myCounts.mistake, blunder_count: myCounts.blunder,
      miss_count: myCounts.miss, forced_count: myCounts.forced,
      eval_series: evalSeries, phase_summary: phaseSummary, class_summary: classSummary, pgn
    };
  }
  function integerOrNull(value) { const n = Number.parseInt(value,10); return Number.isFinite(n) ? n : null; }
  function upsertLocal(record) {
    if (!record) return false;
    const list = readLocal();
    const existing = list.findIndex(g => g.fingerprint === record.fingerprint);
    const saved = { ...record, local_saved_at: new Date().toISOString() };
    if (existing >= 0) list[existing] = { ...list[existing], ...saved };
    else list.unshift(saved);
    return writeLocal(list);
  }
  async function saveSnapshotToCloud(record) {
    if (!state.client || !state.user || !record) return { ok:false, reason:'local' };
    const payload = { ...record, user_id: state.user.id };
    delete payload.local_saved_at;
    const { error } = await state.client.from('chess_games').upsert(payload, { onConflict: 'user_id,fingerprint' });
    if (error) return { ok:false, reason:error.message, code:error.code };
    return { ok:true };
  }
  async function saveCurrentGame() {
    const record = buildSnapshot();
    if (!record) return;
    const localOk = upsertLocal(record);
    if (state.user && state.client) {
      const result = await saveSnapshotToCloud(record);
      if (result.ok) setCloudStatus('online', 'Guardado en tu cuenta');
      else {
        setCloudStatus('pending', 'Guardado en este dispositivo · sincronización pendiente');
        console.warn('No se pudo sincronizar la partida con Supabase:', result.reason, result.code);
      }
    } else if (localOk) {
      setCloudStatus('pending', 'Partida guardada en este dispositivo');
    }
    if (!$c('cloud-dashboard').hidden) await refreshGames();
  }

  // Functions in the original app are global lexical bindings. Wrapping them here keeps
  // the existing loading and Stockfish pipeline intact, while adding automatic persistence.
  const nativeLoad = load;
  load = function(pgn) {
    const context = state.pendingContext || { source: 'pgn' };
    state.pendingContext = null;
    state.currentContext = context;
    const ok = nativeLoad(pgn);
    if (ok) {
      saveCurrentGame().catch(err => console.warn('No se pudo guardar una copia local de la partida', err));
    }
    return ok;
  };
  const nativeBeginAnalysis = beginFullAnalysis;
  beginFullAnalysis = async function(...args) {
    const result = await nativeBeginAnalysis(...args);
    if (analysisComplete && moves?.length) await saveCurrentGame();
    return result;
  };
  window.chessSetGameContext = context => { state.pendingContext = context && typeof context === 'object' ? context : { source:'pgn' }; };

  function setCloudStatus(stateName, subtitle) {
    const dot = $c('cloud-state-dot'); if (dot) dot.className = `cloud-state-dot ${stateName || ''}`;
    const sub = $c('cloud-account-subtitle'); if (sub) sub.textContent = subtitle;
  }
  function setAuthMode(mode) {
    state.mode = ['signup','recovery'].includes(mode) ? mode : 'login';
    $c('cloud-auth-tab-login').classList.toggle('active', state.mode === 'login');
    $c('cloud-auth-tab-signup').classList.toggle('active', state.mode === 'signup');
    $c('cloud-auth-title').textContent = state.mode === 'recovery' ? 'Cambia tu contraseña' : state.mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta';
    $c('cloud-auth-description').textContent = state.mode === 'recovery' ? 'Elige una contraseña nueva para proteger tu cuenta.' : state.mode === 'login'
      ? 'Inicia sesión para sincronizar tus partidas, tu historial y tus estadísticas.'
      : 'Crea una cuenta gratuita para conservar tu progreso y consultarlo desde otros dispositivos.';
    $c('cloud-auth-submit').textContent = state.mode === 'recovery' ? 'Guardar contraseña' : state.mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta';
    $c('cloud-auth-password').autocomplete = state.mode === 'login' ? 'current-password' : 'new-password';
    $c('cloud-auth-tab-login').parentElement.hidden = state.mode === 'recovery';
    $c('cloud-auth-email').closest('label').hidden = state.mode === 'recovery';
    $c('cloud-auth-email').required = state.mode !== 'recovery';
    $c('cloud-auth-reset').hidden = state.mode === 'recovery';
    $c('cloud-auth-error').textContent = '';
  }
  function openAuth(mode = 'login') {
    setAuthMode(mode);
    $c('cloud-auth-overlay').hidden = false;
    $c('cloud-auth-overlay').setAttribute('aria-hidden','false');
    $c('cloud-config-note').hidden = state.configured;
    if (!state.configured) {
      const hasUrl = !!String(window.CHESS_APP_CONFIG?.supabaseUrl || '').trim();
      const hasKey = !!String(window.CHESS_APP_CONFIG?.supabaseAnonKey || '').trim();
      let reason = 'La cuenta en la nube aún no está conectada. El archivo <code>supabase-config.js</code> contiene valores vacíos, por eso el registro y el inicio de sesión están desactivados.';
      if ((hasUrl || hasKey) && !window.supabase?.createClient) reason = 'La configuración está presente, pero no se ha podido cargar la biblioteca oficial de Supabase. Comprueba la conexión o prueba de nuevo más tarde.';
      else if (hasUrl && !hasKey) reason = 'Falta la clave pública de Supabase en <code>supabase-config.js</code>.';
      else if (!hasUrl && hasKey) reason = 'Falta la URL del proyecto Supabase en <code>supabase-config.js</code>.';
      $c('cloud-config-note').innerHTML = reason + ' El modo local sigue funcionando. Para activar cuentas: crea un proyecto Supabase, ejecuta <code>migrations/20270101_create_chess_games.sql</code>, pega la Project URL y la publishable key en <code>supabase-config.js</code> y configura las URL permitidas de Authentication. Guía paso a paso: <code>docs/12-configurar-cuentas-y-nube.md</code>.';
      $c('cloud-auth-submit').disabled = true;
      $c('cloud-auth-reset').disabled = true;
    } else {
      $c('cloud-auth-submit').disabled = false;
      $c('cloud-auth-reset').disabled = false;
    }
    setTimeout(() => $c('cloud-auth-email').focus(), 30);
  }
  function closeAuth() { $c('cloud-auth-overlay').hidden = true; $c('cloud-auth-overlay').setAttribute('aria-hidden','true'); }
  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (!state.client) { openAuth(state.mode); return; }
    const email = $c('cloud-auth-email').value.trim();
    const password = $c('cloud-auth-password').value;
    const button = $c('cloud-auth-submit'), error = $c('cloud-auth-error');
    error.textContent = ''; button.disabled = true; button.textContent = 'Conectando…';
    try {
      if (state.mode === 'recovery') {
        const { data, error: authError } = await state.client.auth.updateUser({ password });
        if (authError) throw authError;
        state.user = data.user || state.user; closeAuth(); await onSignedIn();
      } else if (state.mode === 'signup') {
        const { data, error: authError } = await state.client.auth.signUp({
          email, password,
          options: { emailRedirectTo: location.origin + location.pathname }
        });
        if (authError) throw authError;
        if (data.session) {
          state.session = data.session; state.user = data.user; closeAuth(); renderAccount();
        } else {
          setAuthMode('login');
          error.textContent = 'Cuenta creada. Revisa tu correo y confirma la dirección antes de iniciar sesión. Si no llega, revisa spam y la configuración de correo del proyecto.';
        }
      } else {
        const { data, error: authError } = await state.client.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        state.session = data.session; state.user = data.user; closeAuth(); renderAccount();
      }
    } catch (err) { error.textContent = friendlyAuthError(err); }
    finally { button.disabled = !state.client; button.textContent = state.mode === 'recovery' ? 'Guardar contraseña' : state.mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'; }
  }
  function friendlyAuthError(err) {
    const message = String(err?.message || 'No se pudo completar el acceso.');
    const code = String(err?.code || err?.error_code || '');
    if (/invalid login credentials/i.test(message)) return 'Correo o contraseña incorrectos.';
    if (/already registered/i.test(message)) return 'Ya existe una cuenta con ese correo. Prueba a iniciar sesión.';
    if (/password.*(weak|short)|at least/i.test(message)) return 'La contraseña debe tener al menos 8 caracteres.';
    if (/email_address_not_authorized/i.test(code) || /email address not authorized/i.test(message)) return 'El correo de prueba de Supabase solo puede enviar mensajes a direcciones autorizadas del equipo del proyecto. Para permitir registros públicos, configura SMTP personalizado.';
    if (/over_email_send_rate_limit/i.test(code) || /rate limit|too many requests/i.test(message)) return 'Se ha alcanzado el límite de correos o solicitudes. El servicio de correo de prueba de Supabase permite actualmente 2 correos por hora por proyecto. No repitas el envío; espera al siguiente intervalo o configura SMTP personalizado.';
    if (/email not confirmed/i.test(message)) return 'Tu correo aún no está confirmado. Abre el mensaje de confirmación que te envió la aplicación y vuelve a iniciar sesión.';
    if (/invalid api key|apikey/i.test(message)) return 'La clave pública de Supabase no es válida. Comprueba que has copiado la publishable key (o la anon key antigua), no una clave secreta.';
    if (/failed to fetch|networkerror|load failed/i.test(message)) return 'No se pudo conectar con Supabase. Comprueba la URL del proyecto, tu conexión y que el proyecto no esté pausado.';
    return message;
  }
  async function resetPassword() {
    if (!state.client) { openAuth('login'); return; }
    const email = $c('cloud-auth-email').value.trim();
    if (!email) { $c('cloud-auth-error').textContent = 'Escribe primero tu correo electrónico.'; return; }
    $c('cloud-auth-error').textContent = 'Enviando enlace…';
    try {
      const { error } = await state.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      $c('cloud-auth-error').textContent = error ? friendlyAuthError(error) : 'Si el correo está registrado, recibirás un enlace para restablecer la contraseña.';
    } catch (error) { $c('cloud-auth-error').textContent = friendlyAuthError(error); }
  }
  function renderAccount() {
    const title = $c('cloud-account-title'), button = $c('cloud-auth-open');
    if (state.user) {
      const email = state.user.email || 'Cuenta conectada';
      title.textContent = email;
      button.textContent = 'Cerrar sesión';
      button.classList.remove('primary');
      setCloudStatus('online', 'Sesión guardada y sincronización activa');
      $c('cloud-user-email').textContent = email;
      $c('cloud-profile-chesscom').value = state.user.user_metadata?.chesscom_username || localStorage.getItem(PROFILE_KEY) || '';
    } else {
      title.textContent = state.configured ? 'Tu espacio de ajedrez' : 'Historial en este dispositivo';
      button.textContent = 'Iniciar sesión';
      button.classList.add('primary');
      setCloudStatus(state.configured ? '' : 'pending', state.configured ? 'Sin iniciar sesión · puedes analizar gratis' : 'Modo local listo · sincronización no configurada');
      $c('cloud-user-email').textContent = 'Modo local';
      $c('cloud-profile-chesscom').value = localStorage.getItem(PROFILE_KEY) || '';
    }
  }
  async function onSignedIn() {
    renderAccount();
    await syncLocalGames();
    await refreshGames();
    if (!$c('cloud-dashboard').hidden) renderDashboard();
  }
  async function signOut() {
    if (!state.client) return;
    const { error } = await state.client.auth.signOut();
    if (error) alert('No se pudo cerrar la sesión: ' + error.message);
    // SIGNED_OUT from the auth listener clears the cloud identity and restores local history.
  }
  async function syncLocalGames() {
    if (!state.client || !state.user) return;
    const local = readLocal();
    if (!local.length) return;
    const values = local.map(g => toCloudRow(g)).filter(Boolean);
    if (!values.length) return;
    let failed = 0;
    // Small sequential batches avoid oversized requests when games contain long evaluation series.
    for (let i = 0; i < values.length; i += 4) {
      const batch = values.slice(i, i + 4);
      const { error } = await state.client.from('chess_games').upsert(batch, { onConflict: 'user_id,fingerprint' });
      if (!error) continue;
      console.warn('Lote de historial rechazado; se reintentará partida por partida:', error.message);
      for (const row of batch) {
        const retry = await state.client.from('chess_games').upsert(row, { onConflict: 'user_id,fingerprint' });
        if (retry.error) { failed++; console.warn('No se pudo sincronizar una partida:', retry.error.message); }
      }
    }
    if (failed) setCloudStatus('pending', `${failed} partida(s) pendientes de sincronización`);
  }
  function toCloudRow(game) {
    if (!game?.pgn || !game?.fingerprint || !state.user) return null;
    const row = { ...game, user_id: state.user.id };
    delete row.phases; delete row.move_metrics; delete row.local_saved_at; delete row.id;
    return row;
  }
  async function refreshGames() {
    state.loading = true;
    try {
      if (state.client && state.user) {
        const summaryFields = 'id,fingerprint,source,chesscom_username,my_color,white_player,black_player,white_elo,black_elo,result,my_result,time_control,time_class,opening,played_at,created_at,total_plies,brilliant_count,great_count,best_count,excellent_count,good_count,book_count,inaccuracy_count,mistake_count,blunder_count,miss_count,forced_count,eval_series,phase_summary,class_summary';
        const { data, error } = await state.client.from('chess_games').select(summaryFields).order('played_at', { ascending:false, nullsFirst:false }).limit(MAX_CLOUD_GAMES);
        if (error) throw error;
        const cloud = data || [];
        const local = readLocal();
        // Cloud rows are canonical; retain local-only games if a prior sync failed.
        const seen = new Set(cloud.map(g => g.fingerprint));
        state.games = [...cloud, ...local.filter(g => !seen.has(g.fingerprint))].sort(sortGames).slice(0, MAX_CLOUD_GAMES);
      } else {
        state.games = readLocal().sort(sortGames);
      }
      state.lastError = '';
    } catch (err) {
      state.lastError = err?.message || 'No se pudo leer el historial.';
      state.games = readLocal().sort(sortGames);
      setCloudStatus('pending', 'Historial local disponible · no se pudo sincronizar');
      console.warn('Error leyendo historial:', err);
    } finally { state.loading = false; }
    if (!$c('cloud-dashboard').hidden) {
      const activeView = document.querySelector('[data-cloud-view].active')?.dataset.cloudView || 'overview';
      if (activeView === 'history') renderHistory(); else renderDashboard(activeView);
    }
    return state.games;
  }
  function sortGames(a,b) { return new Date(b.played_at || b.created_at || b.local_saved_at || 0) - new Date(a.played_at || a.created_at || a.local_saved_at || 0); }

  function openDashboard(view = 'overview') {
    $c('cloud-dashboard').hidden = false; $c('cloud-dashboard').setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    switchView(view); refreshGames();
  }
  function closeDashboard() { $c('cloud-dashboard').hidden = true; $c('cloud-dashboard').setAttribute('aria-hidden','true'); document.body.style.overflow = ''; }
  function switchView(view) {
    const active = ['overview','history','progress'].includes(view) ? view : 'overview';
    document.querySelectorAll('[data-cloud-view]').forEach(button => button.classList.toggle('active', button.dataset.cloudView === active));
    document.querySelectorAll('.cloud-view').forEach(section => section.classList.toggle('active', section.id === `cloud-view-${active}`));
    if (active === 'history') renderHistory();
    else renderDashboard(active);
  }
  function knownResultCounts(games) {
    return games.reduce((acc,g) => { if (['win','loss','draw'].includes(g.my_result)) acc[g.my_result]++; else acc.unknown++; return acc; }, {win:0,loss:0,draw:0,unknown:0});
  }
  function aggregateMoves(games) {
    const out = { brilliant:0, great:0, best:0, excellent:0, good:0, book:0, forced:0, inaccuracy:0, mistake:0, blunder:0, miss:0, phases:{opening:0,middlegame:0,endgame:0}, phaseErrors:{opening:0,middlegame:0,endgame:0} };
    for (const game of games) {
      for (const key of ['brilliant','great','best','excellent','good','book','forced','inaccuracy','mistake','blunder','miss']) out[key] += Number(game[`${key}_count`] || 0);
      if (!['white','black'].includes(game.my_color)) continue;
      const sideSummary = game.phase_summary?.[game.my_color];
      for (const phase of ['opening','middlegame','endgame']) {
        out.phases[phase] += Number(sideSummary?.[phase] || 0);
        out.phaseErrors[phase] += Number(sideSummary?.errors?.[phase] || 0);
      }
    }
    return out;
  }
  function kpi(label, symbol, value, note) {
    return `<article class="cloud-kpi"><div class="label"><span class="symbol">${symbol}</span>${escape(label)}</div><b>${escape(value)}</b><small>${escape(note)}</small></article>`;
  }
  function bar(label, value, total, kind) {
    const percent = total ? Math.max(0, Math.min(100, value * 100 / total)) : 0;
    return `<div class="cloud-bar-row"><span>${escape(label)}</span><div class="cloud-bar-track"><div class="cloud-bar-fill ${kind}" style="width:${percent}%"></div></div><b>${value}</b></div>`;
  }
  function emptyBlock(title, text, button = true) {
    return `<div class="cloud-empty"><div class="piece">♞</div><b>${escape(title)}</b><p>${escape(text)}</p>${button ? '<button class="cloud-inline-button" data-cloud-action="import">Importar una partida</button>' : ''}</div>`;
  }
  function renderDashboard(view = 'overview') {
    if (view === 'history') { renderHistory(); return; }
    const games = state.games || [];
    const host = $c(view === 'progress' ? 'cloud-progress-content' : 'cloud-overview-content');
    if (!host) return;
    if (!games.length) {
      host.innerHTML = emptyBlock('Tu historial empieza aquí','Importa un PGN o busca una partida pública. Al terminar el análisis, se guardará automáticamente.');
      return;
    }
    const results = knownResultCounts(games), stats = aggregateMoves(games);
    const played = results.win + results.loss + results.draw;
    const winRate = played ? Math.round(results.win * 100 / played) : 0;
    const errors = stats.inaccuracy + stats.mistake + stats.blunder;
    const timeTypes = ['bullet','blitz','rapid','daily','other'].map(k => [k, games.filter(g => (g.time_class || 'other') === k).length]);
    const timeLabel = {bullet:'Bala',blitz:'Rápidas',rapid:'Rápidas 10+',daily:'Diarias/largas',other:'Otras'};
    const resultCard = `<article class="cloud-card"><div class="cloud-card-head"><b>Resultados</b><small>${played} partidas con color identificado</small></div><div class="cloud-result-bars">${bar('Victorias',results.win,played,'win')}${bar('Tablas',results.draw,played,'draw')}${bar('Derrotas',results.loss,played,'loss')}</div>${results.unknown?`<p class="cloud-profile-note">${results.unknown} partida(s) sin color asignado: el resultado personal no se incluye todavía.</p>`:''}</article>`;
    const phaseCard = `<article class="cloud-card"><div class="cloud-card-head"><b>Fases de la partida</b><small>Jugada analizada por fase</small></div><div class="cloud-phase-chart">${[['Apertura','opening'],['Medio juego','middlegame'],['Final','endgame']].map(([label,key])=>{const max=Math.max(1,...Object.values(stats.phases));return `<div class="cloud-phase-row"><span>${label}</span><div class="cloud-phase-track"><div class="cloud-phase-fill" style="width:${stats.phases[key]*100/max}%"></div></div><b>${stats.phases[key]}</b></div>`}).join('')}</div><p class="cloud-profile-note">Errores detectados por fase: apertura ${stats.phaseErrors.opening}, medio juego ${stats.phaseErrors.middlegame}, final ${stats.phaseErrors.endgame}.</p></article>`;
    const activityCard = renderActivity(games);
    const timeCard = `<article class="cloud-card"><div class="cloud-card-head"><b>Ritmo de juego</b><small>Partidas por modalidad</small></div><div class="cloud-time-types">${timeTypes.filter(([,n])=>n>0).map(([k,n])=>`<div class="cloud-time-chip"><span>${timeLabel[k]}</span><b>${n}</b></div>`).join('') || '<span class="cloud-profile-note">Aún no hay datos de ritmo.</span>'}</div></article>`;
    const evaluationCard = renderEvaluationCard(games[0]);
    const qualityCard = renderMoveQualityCard(stats);
    const openingCard = renderOpeningCard(games);
    if (view === 'overview') {
      host.innerHTML = `<div class="cloud-kpis">${kpi('Partidas guardadas','♟',games.length,'Historial personal')}${kpi('Victorias','↗',results.win,`${winRate}% de los resultados conocidos`)}${kpi('Jugadas brillantes','✦',stats.brilliant,'Sacrificios detectados en tus partidas')}${kpi('Errores importantes','!',errors,'Imprecisiones, errores y errores graves')}</div><div class="cloud-grid">${resultCard}${phaseCard}${activityCard}${timeCard}${evaluationCard}${qualityCard}${openingCard}</div>`;
    } else {
      const topOpponent = mostFrequentOpponent(games);
      host.innerHTML = `<div class="cloud-kpis">${kpi('Partidas evaluadas','♟',games.length,'Partidas en tu historial')}${kpi('Victorias','↗',results.win,`${results.loss} derrotas · ${results.draw} tablas`)}${kpi('Geniales y brillantes','✦',stats.brilliant+stats.great,'Jugadas excepcionales')}${kpi('Rival más frecuente','♙',topOpponent,'Según los nombres del PGN')}</div><div class="cloud-grid">${resultCard}${timeCard}${phaseCard}${activityCard}${evaluationCard}${qualityCard}${openingCard}</div>`;
    }
    host.querySelectorAll('[data-cloud-action="import"]').forEach(button => button.addEventListener('click',()=>{closeDashboard();document.getElementById('import-pgn-open')?.click()}));
  }
  function mostFrequentOpponent(games) {
    const counts = new Map();
    for (const g of games) { const name = g.my_color === 'white' ? g.black_player : g.my_color === 'black' ? g.white_player : null; if (name) counts.set(name,(counts.get(name)||0)+1); }
    return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0] || '—';
  }
  function renderActivity(games) {
    const weeks = [];
    const now = new Date();
    for (let i=7;i>=0;i--) {
      const start = new Date(now); start.setHours(0,0,0,0); start.setDate(start.getDate() - (start.getDay()+6)%7 - i*7);
      const end = new Date(start); end.setDate(end.getDate()+7);
      const count = games.filter(g => { const d = new Date(g.played_at || g.created_at || g.local_saved_at || 0); return d >= start && d < end; }).length;
      weeks.push({ label:`S${8-i}`, count });
    }
    const max = Math.max(1,...weeks.map(w=>w.count));
    return `<article class="cloud-card"><div class="cloud-card-head"><b>Actividad reciente</b><small>Últimas 8 semanas</small></div><div class="cloud-activity">${weeks.map(w=>`<div class="cloud-activity-col"><div class="cloud-activity-barwrap"><div class="cloud-activity-bar" style="height:${Math.max(3,w.count*100/max)}%" title="${w.count} partidas"></div></div><small>${w.label}</small></div>`).join('')}</div></article>`;
  }
  function renderMoveQualityCard(stats) {
    const values = [
      ['Brillantes',stats.brilliant,'win'], ['Geniales',stats.great,'win'], ['Mejores',stats.best,'draw'],
      ['Excelentes',stats.excellent,'draw'], ['Buenas',stats.good,'draw'], ['De libro',stats.book,'draw'], ['Forzadas',stats.forced,'draw'],
      ['Imprecisiones',stats.inaccuracy,'draw'], ['Errores',stats.mistake,'loss'], ['Errores graves',stats.blunder,'loss'], ['Omisiones',stats.miss,'loss']
    ];
    const total = values.reduce((sum,item)=>sum+item[1],0);
    return `<article class="cloud-card"><div class="cloud-card-head"><b>Calidad de tus movimientos</b><small>${total} jugadas clasificadas</small></div><div class="cloud-result-bars">${values.map(([label,value,kind])=>bar(label,value,total,kind)).join('')}</div></article>`;
  }
  function renderOpeningCard(games) {
    const counts = new Map();
    for (const game of games) {
      const opening = String(game.opening || '').trim();
      if (opening) counts.set(opening,(counts.get(opening)||0)+1);
    }
    const top = [...counts].sort((a,b)=>b[1]-a[1]).slice(0,5);
    const total = top.reduce((sum,item)=>sum+item[1],0);
    return `<article class="cloud-card"><div class="cloud-card-head"><b>Aperturas más frecuentes</b><small>Según las cabeceras PGN</small></div>${top.length?`<div class="cloud-result-bars">${top.map(([name,value])=>bar(name,value,total,'win')).join('')}</div>`:'<p class="cloud-profile-note">Los PGN todavía no incluyen nombres de aperturas. Puedes añadir el código ECO o la apertura a las cabeceras PGN.</p>'}</article>`;
  }
  function renderEvaluationCard(game) {
    const series = Array.isArray(game?.eval_series) ? game.eval_series.filter(p=>Number.isFinite(p.cp)||Number.isFinite(p.mate)) : [];
    if (series.length < 2) return `<article class="cloud-card"><div class="cloud-card-head"><b>Terreno de la partida</b><small>Evaluación de Stockfish</small></div><p class="cloud-profile-note">Todavía no hay suficientes evaluaciones guardadas para dibujar el gráfico.</p></article>`;
    const values = series.map(p=>p.mate != null ? Math.sign(p.mate)*1000 : p.cp || 0);
    const min = Math.min(-500,...values), max = Math.max(500,...values), range = max-min || 1;
    const coords = values.map((v,i)=>`${(i/(values.length-1))*100},${94-((v-min)/range)*88}`).join(' ');
    const title = `${game.white_player || 'Blancas'} vs ${game.black_player || 'Negras'}`;
    return `<article class="cloud-card"><div class="cloud-card-head"><b>Terreno de la última partida</b><small>${escape(title)}</small></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:130px;overflow:visible"><path d="M0 50H100" stroke="#ffffff30" stroke-dasharray="2 2" fill="none"/><polyline points="${coords}" fill="none" stroke="#91c75c" stroke-width="2.3" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${(values.length-1)/(values.length-1)*100}" cy="${coords.split(' ').at(-1).split(',')[1]}" r="2.5" fill="#d5edbe"/></svg><p class="cloud-profile-note">Perspectiva blanca: por encima de la línea central favorece a blancas; por debajo, a negras. Valores limitados para facilitar la lectura.</p></article>`;
  }
  function renderMiniEvaluation(game) {
    const series = Array.isArray(game?.eval_series) ? game.eval_series.filter(p=>Number.isFinite(p.cp)||Number.isFinite(p.mate)) : [];
    if (series.length < 2) return '';
    const values = series.map(p=>p.mate != null ? Math.sign(p.mate)*1000 : p.cp || 0);
    const low = Math.min(-450,...values), high = Math.max(450,...values), span = high-low || 1;
    const points = values.map((v,i)=>`${(i/(values.length-1))*100},${27-((v-low)/span)*22}`).join(' ');
    return `<svg class="cloud-mini-eval" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="Gráfico de evaluación de la partida"><path d="M0 16H100" stroke="#ffffff30" stroke-dasharray="2 2"/><polyline points="${points}" fill="none" stroke="#91c75c" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function renderHistory() {
    const host = $c('cloud-history-list'); if (!host) return;
    const search = ($c('cloud-history-search').value || '').trim().toLowerCase();
    const result = $c('cloud-history-result').value;
    const list = state.games.filter(g => {
      const haystack = [g.white_player,g.black_player,g.opening,g.time_class].join(' ').toLowerCase();
      return (!search || haystack.includes(search)) && (result === 'all' || (g.my_result || 'unknown') === result);
    });
    if (!list.length) { host.innerHTML = emptyBlock(state.games.length ? 'No hay coincidencias' : 'Todavía no hay partidas guardadas',state.games.length ? 'Prueba con otro nombre o cambia el filtro.' : 'Analiza una partida y se añadirá aquí automáticamente.'); return; }
    host.innerHTML = list.map((game,index) => {
      const outcome = game.my_result || 'unknown';
      const symbol = outcome === 'win' ? 'V' : outcome === 'loss' ? 'D' : outcome === 'draw' ? '½' : '—';
      const date = game.played_at || game.created_at || game.local_saved_at;
      const dateText = date ? new Date(date).toLocaleDateString(window.ChessI18n?.language || navigator.language || 'es-ES',{day:'2-digit',month:'short',year:'numeric'}) : 'Fecha desconocida';
      const opponent = game.my_color === 'white' ? game.black_player : game.my_color === 'black' ? game.white_player : null;
      const title = opponent ? `vs ${opponent}` : `${game.white_player || 'Blancas'} · ${game.black_player || 'Negras'}`;
      return `<article class="cloud-game-row" data-fingerprint="${escape(game.fingerprint)}"><div class="cloud-game-main"><div class="cloud-game-title">${escape(title)}</div><div class="cloud-game-meta"><span>${dateText}</span><span>${escape(game.time_class || 'otro')}</span><span>${Math.ceil(Number(game.total_plies||0)/2)} movimientos</span><span>✦ ${Number(game.brilliant_count||0)} brillantes</span>${game.opening?`<span>${escape(game.opening)}</span>`:''}</div></div><div class="cloud-game-actions"><span class="cloud-result-pill ${outcome}">${symbol}</span>${outcome==='unknown'?`<select class="cloud-color-select" data-set-color="${escape(game.fingerprint)}" aria-label="Con qué color jugaste"><option value="">¿Tu color?</option><option value="white">Blancas</option><option value="black">Negras</option></select>`:''}<button class="cloud-game-open" data-open-game="${escape(game.fingerprint)}" type="button">Abrir</button><button class="cloud-game-delete" data-delete-game="${escape(game.fingerprint)}" type="button" title="Eliminar del historial">×</button></div></article>`;
    }).join('');
    host.querySelectorAll('[data-open-game]').forEach(button => button.addEventListener('click',()=>openSavedGame(button.dataset.openGame)));
    host.querySelectorAll('[data-delete-game]').forEach(button => button.addEventListener('click',()=>deleteSavedGame(button.dataset.deleteGame)));
    host.querySelectorAll('[data-set-color]').forEach(select => select.addEventListener('change',()=>{if(select.value)assignGameColor(select.dataset.setColor,select.value)}));
  }
  function classCountsForColor(game, color) {
    const counts = game?.class_summary?.[color];
    if (!counts) return {};
    return Object.fromEntries(CLASS_KEYS.map(key => [`${key}_count`, Number(counts[key] || 0)]));
  }
  async function assignGameColor(hash,color) {
    const game = state.games.find(g=>g.fingerprint===hash); if (!game || !['white','black'].includes(color)) return;
    game.my_color = color; game.my_result = resultForUser(game.result,color);
    const colorCounts = classCountsForColor(game,color);
    Object.assign(game,colorCounts);
    const local = readLocal().map(g=>g.fingerprint===hash?{...g,my_color:color,my_result:game.my_result,...classCountsForColor(g,color)}:g); writeLocal(local);
    if (state.user && state.client) {
      const { error } = await state.client.from('chess_games').update({my_color:color,my_result:game.my_result,...colorCounts}).eq('fingerprint',hash);
      if (error) console.warn('No se pudo sincronizar el color elegido',error.message);
    }
    await refreshGames(); renderHistory();
  }
  async function openSavedGame(hash) {
    const game = state.games.find(g=>g.fingerprint===hash); if (!game) return;
    let pgn = game.pgn || '';
    if (!pgn && state.client && state.user) {
      const { data, error } = await state.client.from('chess_games').select('pgn').eq('fingerprint',hash).single();
      if (error) { alert('No se pudo recuperar el PGN: ' + error.message); return; }
      pgn = data?.pgn || '';
    }
    if (!pgn) { alert('El PGN de esta partida no está disponible.'); return; }
    window.chessSetGameContext({ source: game.source === 'chesscom' ? 'chesscom' : 'pgn', chesscomUsername: game.chesscom_username, myColor: game.my_color, playedAt: game.played_at, timeClass: game.time_class });
    closeDashboard();
    if (load(pgn)) { document.getElementById('side').classList.remove('pick'); document.getElementById('err').textContent=''; render(); }
    else alert('No se pudo volver a abrir el PGN guardado.');
  }
  async function deleteSavedGame(hash) {
    const game = state.games.find(g=>g.fingerprint===hash); if (!game) return;
    if (!confirm('¿Eliminar esta partida de tu historial? Esta acción no se puede deshacer.')) return;
    writeLocal(readLocal().filter(g=>g.fingerprint!==hash));
    if (state.client && state.user) {
      const { error } = await state.client.from('chess_games').delete().eq('fingerprint',hash);
      if (error) { alert('No se pudo eliminar de la nube: '+error.message); return; }
    }
    await refreshGames(); renderHistory();
  }

  async function saveProfileUsername() {
    const value = $c('cloud-profile-chesscom').value.trim().replace(/^@/,'');
    try {
      localStorage.setItem(PROFILE_KEY,value);
      if (state.user && state.client) {
        const { error } = await state.client.auth.updateUser({ data: { chesscom_username: value || null } });
        if (error) throw error;
        const { data } = await state.client.auth.getUser(); state.user = data.user || state.user;
      }
      // Resolve the color for older PGNs that were saved before the username was configured.
      if (value) {
        const norm = normalizeName(value);
        const local = readLocal().map(game => {
          if (game.my_color && game.my_color !== 'unknown') return game;
          try {
            const parsed = new Chess();
            if (!parsed.load_pgn(game.pgn,{sloppy:true})) return game;
            const headers = parsed.header();
            const color = normalizeName(headers.White) === norm ? 'white' : normalizeName(headers.Black) === norm ? 'black' : 'unknown';
            if (color === 'unknown') return game;
            return { ...game, ...classCountsForColor(game,color), my_color:color, my_result:resultForUser(game.result,color), chesscom_username:value };
          } catch { return game; }
        });
        writeLocal(local);
        if (state.user && state.client) {
          const toSync = local.filter(g => g.my_color !== 'unknown').map(g => toCloudRow(g)).filter(Boolean);
          if (toSync.length) {
            const { error } = await state.client.from('chess_games').upsert(toSync,{onConflict:'user_id,fingerprint'});
            if (error) console.warn('No se pudieron actualizar los colores de algunas partidas',error.message);
          }
        }
        await refreshGames();
      }
      $c('cloud-profile-message').textContent = value ? 'Usuario guardado. Se ha actualizado el color de las partidas que coinciden.' : 'Usuario eliminado del perfil.';
    } catch (err) { $c('cloud-profile-message').textContent = err?.message || 'No se pudo guardar el usuario.'; }
  }

  // The existing Chess.com and PGN import handlers set a precise source context
  // before calling load(). No mutation observer or DOM scraping is needed.

  // Controls and keyboard handling.
  $c('cloud-auth-open').addEventListener('click',()=>state.user?signOut():openAuth('login'));
  $c('cloud-auth-tab-login').addEventListener('click',()=>setAuthMode('login'));
  $c('cloud-auth-tab-signup').addEventListener('click',()=>setAuthMode('signup'));
  $c('cloud-auth-close').addEventListener('click',closeAuth);
  $c('cloud-auth-overlay').addEventListener('click',e=>{if(e.target.id==='cloud-auth-overlay')closeAuth()});
  $c('cloud-auth-form').addEventListener('submit',handleAuthSubmit);
  $c('cloud-auth-reset').addEventListener('click',resetPassword);
  $c('cloud-dashboard-open').addEventListener('click',()=>openDashboard('overview'));
  $c('cloud-dashboard-close').addEventListener('click',closeDashboard);
  $c('cloud-dashboard').addEventListener('click',e=>{if(e.target.id==='cloud-dashboard')closeDashboard()});
  document.querySelectorAll('[data-cloud-view]').forEach(button=>button.addEventListener('click',()=>switchView(button.dataset.cloudView)));
  $c('cloud-overview-refresh').addEventListener('click',()=>refreshGames());
  $c('cloud-history-search').addEventListener('input',renderHistory);
  $c('cloud-history-result').addEventListener('change',renderHistory);
  $c('cloud-profile-save').addEventListener('click',saveProfileUsername);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$c('cloud-dashboard').hidden)closeDashboard();else if(!$c('cloud-auth-overlay').hidden)closeAuth();}});

  // Auth client loads the persisted session from local storage automatically.
  window.addEventListener('online', () => {
    if (state.user && state.client) syncLocalGames().then(refreshGames).catch(err => console.warn('La sincronización al recuperar conexión quedó pendiente:', err));
  });
  async function boot() {
    state.games = readLocal();
    if (!state.client) {
      renderAccount();
      if (window.CHESS_APP_CONFIG?.supabaseUrl && !window.supabase?.createClient) setCloudStatus('pending','No se pudo cargar el cliente de sincronización');
      return;
    }
    state.client.auth.onAuthStateChange((event, session) => {
      state.session = session; state.user = session?.user || null; renderAccount();
      if (event === 'PASSWORD_RECOVERY') openAuth('recovery');
      if (event === 'SIGNED_IN') {
        // Defer database work: Supabase recommends keeping the auth callback synchronous.
        setTimeout(()=>onSignedIn().catch(err=>console.warn('No se pudo cargar el espacio personal',err)),0);
      }
      if (event === 'SIGNED_OUT') { state.games = readLocal(); refreshGames(); }
    });
    const { data, error } = await state.client.auth.getSession();
    if (error) console.warn('No se pudo recuperar la sesión guardada:',error.message);
    state.session = data?.session || null; state.user = state.session?.user || null;
    renderAccount();
    if (state.user) await onSignedIn();
  }

  window.ChessCloud = {
    openDashboard, refreshGames,
    get state() { return { configured:state.configured, signedIn:!!state.user, savedGames:state.games.length, lastError:state.lastError }; },
    get localHistory() { return readLocal(); }
  };
  boot().catch(err=>{console.error('Error inicializando la cuenta',err);renderAccount();});
})();
