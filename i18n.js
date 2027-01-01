/*
 * Internationalisation layer for the Chess Analyzer.
 * - Browser-language detection by default (no IP lookup).
 * - Manual language selection in Settings.
 * - Optional country suggestion through ipwho.is only after the user presses the button.
 * - Unknown strings remain in the original Spanish instead of being mistranslated.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'xuanChessLanguage_v1';
  const LANGUAGES = [
    ['auto', 'Automático · idioma del navegador'],
    ['es', 'Español'], ['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'],
    ['pt', 'Português'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'],
    ['tr', 'Türkçe'], ['ru', 'Русский'], ['uk', 'Українська'], ['ar', 'العربية'],
    ['hi', 'हिन्दी'], ['ja', '日本語'], ['ko', '한국어'], ['zh-CN', '简体中文'],
    ['id', 'Bahasa Indonesia'], ['vi', 'Tiếng Việt'], ['ca', 'Català'], ['zh-TW', '繁體中文']
  ];
  const SUPPORTED = new Set(LANGUAGES.map(([code]) => code).filter(code => code !== 'auto'));

  // Spanish is the source language. These translations cover the main navigation,
  // settings, account and progress surfaces; additional/unknown text safely falls back to Spanish.
  const T = {
    en: {
      'Analizador de ajedrez':'Chess Analyzer','Herramienta independiente · no afiliada a Chess.com':'Independent tool · not affiliated with Chess.com',
      'Tu espacio de ajedrez':'Your chess space','Historial privado y progreso entre dispositivos':'Private history and progress across devices',
      'Iniciar sesión':'Sign in','Cerrar sesión':'Sign out','Mi progreso':'My progress','Usuario de Chess.com':'Chess.com username','Buscar':'Search',
      'Importar PGN':'Import PGN','Descargar PGN anotado':'Download annotated PGN','Copiar FEN':'Copy FEN','Analizar otra partida':'Analyze another game',
      'Empezar revisión':'Start review','⇅ Girar':'⇅ Flip board','Cargando Stockfish…':'Loading Stockfish…','Configuración':'Settings',
      'Tu espacio de análisis':'Your analysis space','PREFERENCIAS DEL ANALIZADOR':'ANALYZER PREFERENCES','Apariencia':'Appearance','Tablero':'Board','Sonido':'Sound',
      'Temas rápidos':'Quick themes','Tema de la aplicación':'Application theme','Fondo de la aplicación':'Application background','Tu propia imagen de fondo':'Your own background image',
      'Color del tablero':'Board colors','Estilo de las piezas':'Piece style','Predeterminadas · Neo':'Default · Neo','Opciones de visualización':'Display options',
      'Coordenadas':'Coordinates','Última jugada':'Last move','Movimientos legales':'Legal moves','Animaciones':'Animations','Efectos de movimiento':'Move sounds',
      'Volumen':'Volume','Probar sonidos':'Test sounds','Restablecer ajustes':'Reset settings','Cambios guardados automáticamente':'Changes saved automatically',
      'Abrir una partida PGN':'Open a PGN game','Analizar partida':'Analyze game','Archivo PGN':'PGN file','Contenido PGN':'PGN content',
      'Correo electrónico':'Email address','Contraseña':'Password','Crear cuenta':'Create account','He olvidado mi contraseña':'I forgot my password','Volver al analizador':'Back to analyzer',
      'Tu progreso':'Your progress','Historial':'History','Estadísticas':'Statistics','Victorias':'Wins','Derrotas':'Losses','Tablas':'Draws',
      'Partidas guardadas':'Saved games','Jugadas brillantes':'Brilliant moves','Errores importantes':'Major mistakes','Apertura':'Opening','Medio juego':'Middlegame','Final':'Endgame',
      'Resultados':'Results','Fases de la partida':'Game phases','Ritmo de juego':'Time control','Actividad reciente':'Recent activity','Calidad de tus movimientos':'Move quality',
      'Aperturas más frecuentes':'Most-played openings','Terreno de la partida':'Game evaluation','Abrir':'Open','Eliminar':'Delete','Idioma':'Language',
      'Idioma de la aplicación':'Application language','Detectar idioma por IP':'Suggest language by IP','Detectar idioma':'Detect language','Automático · idioma del navegador':'Automatic · browser language',
      'La detección automática usa el idioma preferido de tu navegador.':'Automatic detection uses your browser’s preferred language.',
      'La detección automática usa el idioma preferido de tu navegador. La consulta por IP solo se realiza cuando pulsas el botón; el servicio externo recibe tu IP pública y devuelve el país aproximado.':'Automatic detection uses your browser’s preferred language. An IP lookup only happens when you press the button; the external service receives your public IP and returns an approximate country.',
      'Opcional: al pulsar el botón se enviará tu IP pública a ipwho.is para conocer el país aproximado y sugerir un idioma. No se obtiene tu dirección exacta.':'Optional: pressing the button sends your public IP to ipwho.is to identify your approximate country and suggest a language. Your exact address is not obtained.',
      'Idioma sugerido aplicado.':'Suggested language applied.','No se pudo detectar el país. Puedes elegir el idioma manualmente.':'Could not detect the country. You can choose a language manually.',
      'La aplicación puede seguir el idioma de tu navegador o uno que elijas.':'The app can follow your browser language or one you choose.',
      'Idioma según tu región':'Language for your region','Opcional · sugerencia basada en el país aproximado de tu IP.':'Optional · suggestion based on your approximate IP country.',
      'Idioma de la aplicación':'Application language'
    },
    fr: {
      'Analizador de ajedrez':'Analyseur d’échecs','Herramienta independiente · no afiliada a Chess.com':'Outil indépendant · non affilié à Chess.com',
      'Tu espacio de ajedrez':'Votre espace échecs','Historial privado y progreso entre dispositivos':'Historique privé et progression entre appareils',
      'Iniciar sesión':'Se connecter','Cerrar sesión':'Se déconnecter','Mi progreso':'Ma progression','Usuario de Chess.com':'Nom d’utilisateur Chess.com','Buscar':'Rechercher',
      'Importar PGN':'Importer un PGN','Descargar PGN anotado':'Télécharger le PGN annoté','Copiar FEN':'Copier la FEN','Analizar otra partida':'Analyser une autre partie',
      'Empezar revisión':'Commencer la révision','Cargando Stockfish…':'Chargement de Stockfish…','Configuración':'Paramètres','Tu espacio de análisis':'Votre espace d’analyse',
      'PREFERENCIAS DEL ANALIZADOR':'PRÉFÉRENCES DE L’ANALYSEUR','Apariencia':'Apparence','Tablero':'Échiquier','Sonido':'Son',
      'Temas rápidos':'Thèmes rapides','Tema de la aplicación':'Thème de l’application','Fondo de la aplicación':'Arrière-plan de l’application','Tu propia imagen de fondo':'Votre image d’arrière-plan',
      'Color del tablero':'Couleurs de l’échiquier','Estilo de las piezas':'Style des pièces','Predeterminadas · Neo':'Par défaut · Neo','Opciones de visualización':'Options d’affichage',
      'Coordenadas':'Coordonnées','Última jugada':'Dernier coup','Movimientos legales':'Coups légaux','Animaciones':'Animations','Efectos de movimiento':'Sons des coups',
      'Volumen':'Volume','Probar sonidos':'Tester les sons','Restablecer ajustes':'Réinitialiser les paramètres','Cambios guardados automáticamente':'Modifications enregistrées automatiquement',
      'Abrir una partida PGN':'Ouvrir une partie PGN','Analizar partida':'Analyser la partie','Archivo PGN':'Fichier PGN','Contenido PGN':'Contenu PGN',
      'Correo electrónico':'Adresse e-mail','Contraseña':'Mot de passe','Crear cuenta':'Créer un compte','He olvidado mi contraseña':'Mot de passe oublié','Volver al analizador':'Retour à l’analyseur',
      'Tu progreso':'Votre progression','Historial':'Historique','Estadísticas':'Statistiques','Victorias':'Victoires','Derrotas':'Défaites','Tablas':'Nulles',
      'Partidas guardadas':'Parties enregistrées','Jugadas brillantes':'Coups brillants','Errores importantes':'Erreurs importantes','Apertura':'Ouverture','Medio juego':'Milieu de jeu','Final':'Finale',
      'Resultados':'Résultats','Fases de la partida':'Phases de la partie','Ritmo de juego':'Cadence','Actividad reciente':'Activité récente','Calidad de tus movimientos':'Qualité de vos coups',
      'Aperturas más frecuentes':'Ouvertures les plus fréquentes','Terreno de la partida':'Évaluation de la partie','Abrir':'Ouvrir','Eliminar':'Supprimer','Idioma':'Langue',
      'Idioma de la aplicación':'Langue de l’application','Detectar idioma por IP':'Suggérer la langue par IP','Detectar idioma':'Détecter la langue','Automático · idioma del navegador':'Automatique · langue du navigateur',
      'La detección automática usa el idioma preferido de tu navegador.':'La détection automatique utilise la langue préférée de votre navigateur.',
      'La detección automática usa el idioma preferido de tu navegador. La consulta por IP solo se realiza cuando pulsas el botón; el servicio externo recibe tu IP pública y devuelve el país aproximado.':'La détection automatique utilise la langue préférée de votre navigateur. La recherche par IP ne se fait que lorsque vous appuyez sur le bouton ; le service externe reçoit votre IP publique et renvoie un pays approximatif.',
      'Opcional: al pulsar el botón se enviará tu IP pública a ipwho.is para conocer el país aproximado y sugerir un idioma. No se obtiene tu dirección exacta.':'Facultatif : le bouton envoie votre IP publique à ipwho.is pour connaître votre pays approximatif et suggérer une langue. Votre adresse exacte n’est pas obtenue.',
      'Idioma sugerido aplicado.':'Langue suggérée appliquée.','No se pudo detectar el país. Puedes elegir el idioma manualmente.':'Impossible de détecter le pays. Vous pouvez choisir la langue manuellement.',
      'La aplicación puede seguir el idioma de tu navegador o uno que elijas.':'L’application peut suivre la langue de votre navigateur ou celle que vous choisissez.',
      'Idioma según tu región':'Langue selon votre région','Opcional · sugerencia basada en el país aproximado de tu IP.':'Facultatif · suggestion basée sur le pays approximatif de votre IP.'
    },
    de: {
      'Analizador de ajedrez':'Schachanalysator','Herramienta independiente · no afiliada a Chess.com':'Unabhängiges Tool · nicht mit Chess.com verbunden',
      'Tu espacio de ajedrez':'Dein Schachbereich','Historial privado y progreso entre dispositivos':'Private Historie und Fortschritt auf mehreren Geräten',
      'Iniciar sesión':'Anmelden','Cerrar sesión':'Abmelden','Mi progreso':'Mein Fortschritt','Usuario de Chess.com':'Chess.com-Benutzername','Buscar':'Suchen',
      'Importar PGN':'PGN importieren','Descargar PGN anotado':'Kommentiertes PGN herunterladen','Copiar FEN':'FEN kopieren','Analizar otra partida':'Andere Partie analysieren',
      'Empezar revisión':'Analyse starten','Cargando Stockfish…':'Stockfish wird geladen…','Configuración':'Einstellungen','Tu espacio de análisis':'Dein Analysebereich',
      'PREFERENCIAS DEL ANALIZADOR':'ANALYSATOR-EINSTELLUNGEN','Apariencia':'Darstellung','Tablero':'Brett','Sonido':'Sound',
      'Temas rápidos':'Schnellthemen','Tema de la aplicación':'App-Design','Fondo de la aplicación':'App-Hintergrund','Tu propia imagen de fondo':'Eigenes Hintergrundbild',
      'Color del tablero':'Brettfarben','Estilo de las piezas':'Figurenstil','Predeterminadas · Neo':'Standard · Neo','Opciones de visualización':'Anzeigeoptionen',
      'Coordenadas':'Koordinaten','Última jugada':'Letzter Zug','Movimientos legales':'Legale Züge','Animaciones':'Animationen','Efectos de movimiento':'Zuggeräusche',
      'Volumen':'Lautstärke','Probar sonidos':'Sounds testen','Restablecer ajustes':'Einstellungen zurücksetzen','Cambios guardados automáticamente':'Änderungen werden automatisch gespeichert',
      'Abrir una partida PGN':'PGN-Partie öffnen','Analizar partida':'Partie analysieren','Archivo PGN':'PGN-Datei','Contenido PGN':'PGN-Inhalt',
      'Correo electrónico':'E-Mail-Adresse','Contraseña':'Passwort','Crear cuenta':'Konto erstellen','He olvidado mi contraseña':'Passwort vergessen','Volver al analizador':'Zurück zum Analysator',
      'Tu progreso':'Dein Fortschritt','Historial':'Verlauf','Estadísticas':'Statistiken','Victorias':'Siege','Derrotas':'Niederlagen','Tablas':'Remis',
      'Partidas guardadas':'Gespeicherte Partien','Jugadas brillantes':'Brillante Züge','Errores importantes':'Wichtige Fehler','Apertura':'Eröffnung','Medio juego':'Mittelspiel','Final':'Endspiel',
      'Resultados':'Ergebnisse','Fases de la partida':'Partiephasen','Ritmo de juego':'Bedenkzeit','Actividad reciente':'Letzte Aktivität','Calidad de tus movimientos':'Zugqualität',
      'Aperturas más frecuentes':'Häufigste Eröffnungen','Terreno de la partida':'Partiebewertung','Abrir':'Öffnen','Eliminar':'Löschen','Idioma':'Sprache',
      'Idioma de la aplicación':'App-Sprache','Detectar idioma por IP':'Sprache per IP vorschlagen','Detectar idioma':'Sprache erkennen','Automático · idioma del navegador':'Automatisch · Browsersprache',
      'La detección automática usa el idioma preferido de tu navegador.':'Die automatische Erkennung verwendet deine bevorzugte Browsersprache.',
      'La detección automática usa el idioma preferido de tu navegador. La consulta por IP solo se realiza cuando pulsas el botón; el servicio externo recibe tu IP pública y devuelve el país aproximado.':'Die automatische Erkennung verwendet deine bevorzugte Browsersprache. Eine IP-Abfrage erfolgt nur, wenn du auf die Schaltfläche klickst; der externe Dienst erhält deine öffentliche IP und liefert ein ungefähres Land zurück.',
      'Idioma sugerido aplicado.':'Sprachvorschlag übernommen.','No se pudo detectar el país. Puedes elegir el idioma manualmente.':'Land konnte nicht erkannt werden. Du kannst die Sprache manuell auswählen.',
      'La aplicación puede seguir el idioma de tu navegador o uno que elijas.':'Die App kann der Browsersprache oder einer von dir gewählten Sprache folgen.',
      'Idioma según tu región':'Sprache für deine Region','Opcional · sugerencia basada en el país aproximado de tu IP.':'Optional · Vorschlag anhand des ungefähren Landes deiner IP.'
    },
    pt: {
      'Analizador de ajedrez':'Analisador de xadrez','Herramienta independiente · no afiliada a Chess.com':'Ferramenta independente · não afiliada ao Chess.com',
      'Tu espacio de ajedrez':'Seu espaço de xadrez','Historial privado y progreso entre dispositivos':'Histórico privado e progresso entre dispositivos',
      'Iniciar sesión':'Entrar','Cerrar sesión':'Sair','Mi progreso':'Meu progresso','Usuario de Chess.com':'Usuário do Chess.com','Buscar':'Buscar',
      'Importar PGN':'Importar PGN','Descargar PGN anotado':'Baixar PGN anotado','Copiar FEN':'Copiar FEN','Analizar otra partida':'Analisar outra partida',
      'Empezar revisión':'Começar revisão','Cargando Stockfish…':'Carregando Stockfish…','Configuración':'Configurações','Tu espacio de análisis':'Seu espaço de análise',
      'PREFERENCIAS DEL ANALIZADOR':'PREFERÊNCIAS DO ANALISADOR','Apariencia':'Aparência','Tablero':'Tabuleiro','Sonido':'Som',
      'Temas rápidos':'Temas rápidos','Tema de la aplicación':'Tema do aplicativo','Fondo de la aplicación':'Plano de fundo do aplicativo','Tu propia imagen de fondo':'Sua própria imagem de fundo',
      'Color del tablero':'Cores do tabuleiro','Estilo de las piezas':'Estilo das peças','Predeterminadas · Neo':'Padrão · Neo','Opciones de visualización':'Opções de exibição',
      'Coordenadas':'Coordenadas','Última jugada':'Último lance','Movimientos legales':'Lances legais','Animaciones':'Animações','Efectos de movimiento':'Sons dos lances',
      'Volumen':'Volume','Probar sonidos':'Testar sons','Restablecer ajustes':'Redefinir configurações','Cambios guardados automáticamente':'Alterações salvas automaticamente',
      'Abrir una partida PGN':'Abrir uma partida PGN','Analizar partida':'Analisar partida','Archivo PGN':'Arquivo PGN','Contenido PGN':'Conteúdo PGN',
      'Correo electrónico':'E-mail','Contraseña':'Senha','Crear cuenta':'Criar conta','He olvidado mi contraseña':'Esqueci minha senha','Volver al analizador':'Voltar ao analisador',
      'Tu progreso':'Seu progresso','Historial':'Histórico','Estadísticas':'Estatísticas','Victorias':'Vitórias','Derrotas':'Derrotas','Tablas':'Empates',
      'Partidas guardadas':'Partidas salvas','Jugadas brillantes':'Jogadas brilhantes','Errores importantes':'Erros importantes','Apertura':'Abertura','Medio juego':'Meio-jogo','Final':'Final',
      'Resultados':'Resultados','Fases de la partida':'Fases da partida','Ritmo de juego':'Ritmo de jogo','Actividad reciente':'Atividade recente','Calidad de tus movimientos':'Qualidade dos seus lances',
      'Aperturas más frecuentes':'Aberturas mais frequentes','Terreno de la partida':'Avaliação da partida','Abrir':'Abrir','Eliminar':'Excluir','Idioma':'Idioma',
      'Idioma de la aplicación':'Idioma do aplicativo','Detectar idioma por IP':'Sugerir idioma por IP','Detectar idioma':'Detectar idioma','Automático · idioma del navegador':'Automático · idioma do navegador',
      'La detección automática usa el idioma preferido de tu navegador.':'A detecção automática usa o idioma preferido do navegador.',
      'La detección automática usa el idioma preferido de tu navegador. La consulta por IP solo se realiza cuando pulsas el botón; el servicio externo recibe tu IP pública y devuelve el país aproximado.':'A detecção automática usa o idioma preferido do navegador. A consulta de IP só acontece quando você clica no botão; o serviço externo recebe seu IP público e retorna o país aproximado.',
      'Idioma sugerido aplicado.':'Idioma sugerido aplicado.','No se pudo detectar el país. Puedes elegir el idioma manualmente.':'Não foi possível detectar o país. Você pode escolher o idioma manualmente.',
      'La aplicación puede seguir el idioma de tu navegador o uno que elijas.':'O aplicativo pode seguir o idioma do navegador ou outro que você escolher.',
      'Idioma según tu región':'Idioma da sua região','Opcional · sugerencia basada en el país aproximado de tu IP.':'Opcional · sugestão baseada no país aproximado do seu IP.'
    },
    it: {
      'Analizador de ajedrez':'Analizzatore di scacchi','Herramienta independiente · no afiliada a Chess.com':'Strumento indipendente · non affiliato a Chess.com',
      'Tu espacio de ajedrez':'Il tuo spazio scacchistico','Historial privado y progreso entre dispositivos':'Cronologia privata e progressi su più dispositivi',
      'Iniciar sesión':'Accedi','Cerrar sesión':'Esci','Mi progreso':'I miei progressi','Usuario de Chess.com':'Nome utente Chess.com','Buscar':'Cerca',
      'Importar PGN':'Importa PGN','Descargar PGN anotado':'Scarica PGN annotato','Copiar FEN':'Copia FEN','Analizar otra partida':'Analizza un’altra partita',
      'Empezar revisión':'Inizia revisione','Cargando Stockfish…':'Caricamento di Stockfish…','Configuración':'Impostazioni','Tu espacio de análisis':'Il tuo spazio di analisi',
      'PREFERENCIAS DEL ANALIZADOR':'PREFERENZE DELL’ANALIZZATORE','Apariencia':'Aspetto','Tablero':'Scacchiera','Sonido':'Suono',
      'Temas rápidos':'Temi rapidi','Tema de la aplicación':'Tema dell’app','Fondo de la aplicación':'Sfondo dell’app','Tu propia imagen de fondo':'La tua immagine di sfondo',
      'Color del tablero':'Colori della scacchiera','Estilo de las piezas':'Stile dei pezzi','Predeterminadas · Neo':'Predefinite · Neo','Opciones de visualización':'Opzioni di visualizzazione',
      'Coordenadas':'Coordinate','Última jugada':'Ultima mossa','Movimientos legales':'Mosse legali','Animaciones':'Animazioni','Efectos de movimiento':'Suoni delle mosse',
      'Volumen':'Volume','Probar sonidos':'Prova i suoni','Restablecer ajustes':'Ripristina impostazioni','Cambios guardados automáticamente':'Modifiche salvate automaticamente',
      'Abrir una partida PGN':'Apri una partita PGN','Analizar partida':'Analizza partita','Archivo PGN':'File PGN','Contenido PGN':'Contenuto PGN',
      'Correo electrónico':'Indirizzo e-mail','Contraseña':'Password','Crear cuenta':'Crea account','He olvidado mi contraseña':'Ho dimenticato la password','Volver al analizador':'Torna all’analizzatore',
      'Tu progreso':'I tuoi progressi','Historial':'Cronologia','Estadísticas':'Statistiche','Victorias':'Vittorie','Derrotas':'Sconfitte','Tablas':'Patte',
      'Partidas guardadas':'Partite salvate','Jugadas brillantes':'Mosse brillanti','Errores importantes':'Errori importanti','Apertura':'Apertura','Medio juego':'Mediogioco','Final':'Finale',
      'Resultados':'Risultati','Fases de la partida':'Fasi della partita','Ritmo de juego':'Cadenza','Actividad reciente':'Attività recente','Calidad de tus movimientos':'Qualità delle mosse',
      'Aperturas más frecuentes':'Aperture più frequenti','Terreno de la partida':'Valutazione della partita','Abrir':'Apri','Eliminar':'Elimina','Idioma':'Lingua',
      'Idioma de la aplicación':'Lingua dell’app','Detectar idioma por IP':'Suggerisci lingua tramite IP','Detectar idioma':'Rileva lingua','Automático · idioma del navegador':'Automatico · lingua del browser',
      'La detección automática usa el idioma preferido de tu navegador.':'Il rilevamento automatico usa la lingua preferita del browser.',
      'Idioma sugerido aplicado.':'Lingua suggerita applicata.','No se pudo detectar el país. Puedes elegir el idioma manualmente.':'Impossibile rilevare il paese. Puoi scegliere la lingua manualmente.'
    },
    nl: {
      'Analizador de ajedrez':'Schaakanalyse','Tu espacio de ajedrez':'Jouw schaakruimte','Iniciar sesión':'Inloggen','Cerrar sesión':'Uitloggen','Mi progreso':'Mijn voortgang',
      'Usuario de Chess.com':'Chess.com-gebruikersnaam','Buscar':'Zoeken','Importar PGN':'PGN importeren','Descargar PGN anotado':'Geannoteerde PGN downloaden','Copiar FEN':'FEN kopiëren',
      'Analizar otra partida':'Andere partij analyseren','Empezar revisión':'Analyse starten','Configuración':'Instellingen','Tu espacio de análisis':'Jouw analyseomgeving',
      'Apariencia':'Uiterlijk','Tablero':'Bord','Sonido':'Geluid','Temas rápidos':'Snelle thema’s','Tema de la aplicación':'Appthema','Fondo de la aplicación':'App-achtergrond',
      'Color del tablero':'Bordkleuren','Estilo de las piezas':'Stukkenstijl','Coordenadas':'Coördinaten','Última jugada':'Laatste zet','Movimientos legales':'Legale zetten',
      'Animaciones':'Animaties','Volumen':'Volume','Probar sonidos':'Geluid testen','Restablecer ajustes':'Instellingen herstellen','Cambios guardados automáticamente':'Wijzigingen automatisch opgeslagen',
      'Abrir una partida PGN':'PGN-partij openen','Analizar partida':'Partij analyseren','Correo electrónico':'E-mailadres','Contraseña':'Wachtwoord','Crear cuenta':'Account maken',
      'Tu progreso':'Jouw voortgang','Historial':'Geschiedenis','Estadísticas':'Statistieken','Victorias':'Overwinningen','Derrotas':'Verliezen','Tablas':'Remises',
      'Partidas guardadas':'Opgeslagen partijen','Jugadas brillantes':'Briljante zetten','Idioma':'Taal','Idioma de la aplicación':'App-taal','Detectar idioma por IP':'Taal voorstellen via IP',
      'Automático · idioma del navegador':'Automatisch · browsertaal','Apertura':'Opening','Medio juego':'Middenspel','Final':'Eindspel','Resultados':'Resultaten','Abrir':'Openen','Eliminar':'Verwijderen'
    },
    pl: {
      'Analizador de ajedrez':'Analizator szachowy','Tu espacio de ajedrez':'Twoja przestrzeń szachowa','Iniciar sesión':'Zaloguj się','Cerrar sesión':'Wyloguj się','Mi progreso':'Moje postępy',
      'Usuario de Chess.com':'Nazwa użytkownika Chess.com','Buscar':'Szukaj','Importar PGN':'Importuj PGN','Descargar PGN anotado':'Pobierz PGN z adnotacjami','Copiar FEN':'Kopiuj FEN',
      'Analizar otra partida':'Analizuj kolejną partię','Empezar revisión':'Rozpocznij analizę','Configuración':'Ustawienia','Apariencia':'Wygląd','Tablero':'Szachownica','Sonido':'Dźwięk',
      'Temas rápidos':'Szybkie motywy','Tema de la aplicación':'Motyw aplikacji','Fondo de la aplicación':'Tło aplikacji','Color del tablero':'Kolory szachownicy','Estilo de las piezas':'Styl figur',
      'Coordenadas':'Współrzędne','Última jugada':'Ostatni ruch','Movimientos legales':'Dozwolone ruchy','Animaciones':'Animacje','Volumen':'Głośność','Probar sonidos':'Przetestuj dźwięki',
      'Restablecer ajustes':'Przywróć ustawienia','Cambios guardados automáticamente':'Zmiany zapisywane automatycznie','Abrir una partida PGN':'Otwórz partię PGN','Analizar partida':'Analizuj partię',
      'Correo electrónico':'Adres e-mail','Contraseña':'Hasło','Crear cuenta':'Utwórz konto','Tu progreso':'Twoje postępy','Historial':'Historia','Estadísticas':'Statystyki',
      'Victorias':'Wygrane','Derrotas':'Przegrane','Tablas':'Remisy','Partidas guardadas':'Zapisane partie','Jugadas brillantes':'Błyskotliwe ruchy','Idioma':'Język',
      'Idioma de la aplicación':'Język aplikacji','Detectar idioma por IP':'Zaproponuj język na podstawie IP','Automático · idioma del navegador':'Automatycznie · język przeglądarki',
      'Apertura':'Debiut','Medio juego':'Gra środkowa','Final':'Końcówka','Resultados':'Wyniki','Abrir':'Otwórz','Eliminar':'Usuń'
    },
    tr: {
      'Analizador de ajedrez':'Satranç Analizörü','Tu espacio de ajedrez':'Satranç alanın','Iniciar sesión':'Giriş yap','Cerrar sesión':'Çıkış yap','Mi progreso':'İlerlemem',
      'Usuario de Chess.com':'Chess.com kullanıcı adı','Buscar':'Ara','Importar PGN':'PGN içe aktar','Descargar PGN anotado':'Açıklamalı PGN indir','Copiar FEN':'FEN kopyala',
      'Analizar otra partida':'Başka bir oyunu analiz et','Empezar revisión':'İncelemeyi başlat','Configuración':'Ayarlar','Apariencia':'Görünüm','Tablero':'Tahta','Sonido':'Ses',
      'Temas rápidos':'Hızlı temalar','Tema de la aplicación':'Uygulama teması','Fondo de la aplicación':'Uygulama arka planı','Color del tablero':'Tahta renkleri','Estilo de las piezas':'Taş stili',
      'Coordenadas':'Koordinatlar','Última jugada':'Son hamle','Movimientos legales':'Yasal hamleler','Animaciones':'Animasyonlar','Volumen':'Ses düzeyi','Probar sonidos':'Sesleri dene',
      'Restablecer ajustes':'Ayarları sıfırla','Cambios guardados automáticamente':'Değişiklikler otomatik kaydedilir','Abrir una partida PGN':'PGN oyunu aç','Analizar partida':'Oyunu analiz et',
      'Correo electrónico':'E-posta','Contraseña':'Şifre','Crear cuenta':'Hesap oluştur','Tu progreso':'İlerlemen','Historial':'Geçmiş','Estadísticas':'İstatistikler',
      'Victorias':'Galibiyet','Derrotas':'Mağlubiyet','Tablas':'Beraberlik','Partidas guardadas':'Kaydedilen oyunlar','Jugadas brillantes':'Parlak hamleler','Idioma':'Dil',
      'Idioma de la aplicación':'Uygulama dili','Detectar idioma por IP':'IP ile dil öner','Automático · idioma del navegador':'Otomatik · tarayıcı dili','Apertura':'Açılış','Medio juego':'Oyun ortası','Final':'Oyun sonu','Resultados':'Sonuçlar','Abrir':'Aç','Eliminar':'Sil'
    },
    ru: {
      'Analizador de ajedrez':'Шахматный анализатор','Tu espacio de ajedrez':'Ваше шахматное пространство','Iniciar sesión':'Войти','Cerrar sesión':'Выйти','Mi progreso':'Мой прогресс',
      'Usuario de Chess.com':'Имя пользователя Chess.com','Buscar':'Найти','Importar PGN':'Импорт PGN','Descargar PGN anotado':'Скачать PGN с комментариями','Copiar FEN':'Копировать FEN',
      'Analizar otra partida':'Анализировать другую партию','Empezar revisión':'Начать разбор','Configuración':'Настройки','Apariencia':'Внешний вид','Tablero':'Доска','Sonido':'Звук',
      'Temas rápidos':'Быстрые темы','Tema de la aplicación':'Тема приложения','Fondo de la aplicación':'Фон приложения','Color del tablero':'Цвета доски','Estilo de las piezas':'Стиль фигур',
      'Coordenadas':'Координаты','Última jugada':'Последний ход','Movimientos legales':'Допустимые ходы','Animaciones':'Анимация','Volumen':'Громкость','Probar sonidos':'Проверить звук',
      'Restablecer ajustes':'Сбросить настройки','Cambios guardados automáticamente':'Изменения сохраняются автоматически','Abrir una partida PGN':'Открыть PGN-партию','Analizar partida':'Анализировать партию',
      'Correo electrónico':'Электронная почта','Contraseña':'Пароль','Crear cuenta':'Создать аккаунт','Tu progreso':'Ваш прогресс','Historial':'История','Estadísticas':'Статистика',
      'Victorias':'Победы','Derrotas':'Поражения','Tablas':'Ничьи','Partidas guardadas':'Сохранённые партии','Jugadas brillantes':'Блестящие ходы','Idioma':'Язык',
      'Idioma de la aplicación':'Язык приложения','Detectar idioma por IP':'Предложить язык по IP','Automático · idioma del navegador':'Автоматически · язык браузера','Apertura':'Дебют','Medio juego':'Миттельшпиль','Final':'Эндшпиль','Resultados':'Результаты','Abrir':'Открыть','Eliminar':'Удалить'
    },
    uk: {
      'Analizador de ajedrez':'Шаховий аналізатор','Tu espacio de ajedrez':'Ваш шаховий простір','Iniciar sesión':'Увійти','Cerrar sesión':'Вийти','Mi progreso':'Мій прогрес',
      'Usuario de Chess.com':'Ім’я користувача Chess.com','Buscar':'Знайти','Importar PGN':'Імпортувати PGN','Descargar PGN anotado':'Завантажити PGN з анотаціями','Copiar FEN':'Копіювати FEN',
      'Analizar otra partida':'Аналізувати іншу партію','Empezar revisión':'Почати огляд','Configuración':'Налаштування','Apariencia':'Вигляд','Tablero':'Дошка','Sonido':'Звук',
      'Temas rápidos':'Швидкі теми','Tema de la aplicación':'Тема застосунку','Fondo de la aplicación':'Тло застосунку','Color del tablero':'Кольори дошки','Estilo de las piezas':'Стиль фігур',
      'Coordenadas':'Координати','Última jugada':'Останній хід','Movimientos legales':'Дозволені ходи','Animaciones':'Анімація','Volumen':'Гучність','Probar sonidos':'Перевірити звук',
      'Restablecer ajustes':'Скинути налаштування','Cambios guardados automáticamente':'Зміни зберігаються автоматично','Abrir una partida PGN':'Відкрити PGN-партію','Analizar partida':'Аналізувати партію',
      'Correo electrónico':'Електронна пошта','Contraseña':'Пароль','Crear cuenta':'Створити обліковий запис','Tu progreso':'Ваш прогрес','Historial':'Історія','Estadísticas':'Статистика',
      'Victorias':'Перемоги','Derrotas':'Поразки','Tablas':'Нічиї','Partidas guardadas':'Збережені партії','Jugadas brillantes':'Блискучі ходи','Idioma':'Мова',
      'Idioma de la aplicación':'Мова застосунку','Detectar idioma por IP':'Запропонувати мову за IP','Automático · idioma del navegador':'Автоматично · мова браузера','Apertura':'Дебют','Medio juego':'Мітельшпіль','Final':'Ендшпіль','Resultados':'Результати','Abrir':'Відкрити','Eliminar':'Видалити'
    },
    ar: {
      'Analizador de ajedrez':'محلل الشطرنج','Tu espacio de ajedrez':'مساحة الشطرنج الخاصة بك','Iniciar sesión':'تسجيل الدخول','Cerrar sesión':'تسجيل الخروج','Mi progreso':'تقدمي',
      'Usuario de Chess.com':'اسم مستخدم Chess.com','Buscar':'بحث','Importar PGN':'استيراد PGN','Descargar PGN anotado':'تنزيل PGN مع التعليقات','Copiar FEN':'نسخ FEN',
      'Analizar otra partida':'تحليل مباراة أخرى','Empezar revisión':'بدء المراجعة','Configuración':'الإعدادات','Apariencia':'المظهر','Tablero':'الرقعة','Sonido':'الصوت',
      'Temas rápidos':'سمات سريعة','Tema de la aplicación':'سمة التطبيق','Fondo de la aplicación':'خلفية التطبيق','Color del tablero':'ألوان الرقعة','Estilo de las piezas':'نمط القطع',
      'Coordenadas':'الإحداثيات','Última jugada':'النقلة الأخيرة','Movimientos legales':'النقلات القانونية','Animaciones':'الحركات','Volumen':'مستوى الصوت','Probar sonidos':'اختبار الأصوات',
      'Restablecer ajustes':'إعادة ضبط الإعدادات','Cambios guardados automáticamente':'يتم حفظ التغييرات تلقائيًا','Abrir una partida PGN':'فتح مباراة PGN','Analizar partida':'تحليل المباراة',
      'Correo electrónico':'البريد الإلكتروني','Contraseña':'كلمة المرور','Crear cuenta':'إنشاء حساب','Tu progreso':'تقدمك','Historial':'السجل','Estadísticas':'الإحصاءات',
      'Victorias':'انتصارات','Derrotas':'هزائم','Tablas':'تعادلات','Partidas guardadas':'المباريات المحفوظة','Jugadas brillantes':'نقلات رائعة','Idioma':'اللغة',
      'Idioma de la aplicación':'لغة التطبيق','Detectar idioma por IP':'اقتراح اللغة حسب عنوان IP','Automático · idioma del navegador':'تلقائي · لغة المتصفح','Apertura':'الافتتاح','Medio juego':'وسط اللعب','Final':'النهاية','Resultados':'النتائج','Abrir':'فتح','Eliminar':'حذف'
    },
    hi: {
      'Analizador de ajedrez':'शतरंज विश्लेषक','Tu espacio de ajedrez':'आपका शतरंज स्थान','Iniciar sesión':'साइन इन करें','Cerrar sesión':'साइन आउट करें','Mi progreso':'मेरी प्रगति',
      'Usuario de Chess.com':'Chess.com उपयोगकर्ता नाम','Buscar':'खोजें','Importar PGN':'PGN आयात करें','Descargar PGN anotado':'टिप्पणियों सहित PGN डाउनलोड करें','Copiar FEN':'FEN कॉपी करें',
      'Analizar otra partida':'दूसरे खेल का विश्लेषण करें','Empezar revisión':'समीक्षा शुरू करें','Configuración':'सेटिंग्स','Apariencia':'दिखावट','Tablero':'बिसात','Sonido':'ध्वनि',
      'Temas rápidos':'त्वरित थीम','Tema de la aplicación':'ऐप थीम','Fondo de la aplicación':'ऐप पृष्ठभूमि','Color del tablero':'बिसात के रंग','Estilo de las piezas':'मोहरों की शैली',
      'Coordenadas':'निर्देशांक','Última jugada':'आखिरी चाल','Movimientos legales':'कानूनी चालें','Animaciones':'एनिमेशन','Volumen':'आवाज़','Probar sonidos':'ध्वनि जाँचें',
      'Restablecer ajustes':'सेटिंग्स रीसेट करें','Cambios guardados automáticamente':'बदलाव अपने आप सहेजे जाते हैं','Abrir una partida PGN':'PGN खेल खोलें','Analizar partida':'खेल का विश्लेषण करें',
      'Correo electrónico':'ईमेल','Contraseña':'पासवर्ड','Crear cuenta':'खाता बनाएँ','Tu progreso':'आपकी प्रगति','Historial':'इतिहास','Estadísticas':'आँकड़े',
      'Victorias':'जीत','Derrotas':'हार','Tablas':'ड्रॉ','Partidas guardadas':'सहेजे गए खेल','Jugadas brillantes':'शानदार चालें','Idioma':'भाषा',
      'Idioma de la aplicación':'ऐप की भाषा','Detectar idioma por IP':'IP से भाषा सुझाएँ','Automático · idioma del navegador':'स्वचालित · ब्राउज़र की भाषा','Apertura':'ओपनिंग','Medio juego':'मिडलगेम','Final':'एंडगेम','Resultados':'परिणाम','Abrir':'खोलें','Eliminar':'हटाएँ'
    },
    ja: {
      'Analizador de ajedrez':'チェス解析ツール','Tu espacio de ajedrez':'あなたのチェススペース','Iniciar sesión':'ログイン','Cerrar sesión':'ログアウト','Mi progreso':'マイ進捗',
      'Usuario de Chess.com':'Chess.com ユーザー名','Buscar':'検索','Importar PGN':'PGNをインポート','Descargar PGN anotado':'注釈付きPGNをダウンロード','Copiar FEN':'FENをコピー',
      'Analizar otra partida':'別の対局を解析','Empezar revisión':'レビュー開始','Configuración':'設定','Apariencia':'外観','Tablero':'盤面','Sonido':'サウンド',
      'Temas rápidos':'クイックテーマ','Tema de la aplicación':'アプリのテーマ','Fondo de la aplicación':'アプリの背景','Color del tablero':'盤面の色','Estilo de las piezas':'駒のスタイル',
      'Coordenadas':'座標','Última jugada':'直前の手','Movimientos legales':'合法手','Animaciones':'アニメーション','Volumen':'音量','Probar sonidos':'サウンドを試す',
      'Restablecer ajustes':'設定をリセット','Cambios guardados automáticamente':'変更は自動保存されます','Abrir una partida PGN':'PGNの対局を開く','Analizar partida':'対局を解析',
      'Correo electrónico':'メールアドレス','Contraseña':'パスワード','Crear cuenta':'アカウント作成','Tu progreso':'あなたの進捗','Historial':'履歴','Estadísticas':'統計',
      'Victorias':'勝利','Derrotas':'敗北','Tablas':'引き分け','Partidas guardadas':'保存した対局','Jugadas brillantes':'ブリリアントな手','Idioma':'言語',
      'Idioma de la aplicación':'アプリの言語','Detectar idioma por IP':'IPから言語を提案','Automático · idioma del navegador':'自動 · ブラウザーの言語','Apertura':'序盤','Medio juego':'中盤','Final':'終盤','Resultados':'結果','Abrir':'開く','Eliminar':'削除'
    },
    ko: {
      'Analizador de ajedrez':'체스 분석기','Tu espacio de ajedrez':'나의 체스 공간','Iniciar sesión':'로그인','Cerrar sesión':'로그아웃','Mi progreso':'내 진행 상황',
      'Usuario de Chess.com':'Chess.com 사용자 이름','Buscar':'검색','Importar PGN':'PGN 가져오기','Descargar PGN anotado':'주석이 포함된 PGN 다운로드','Copiar FEN':'FEN 복사',
      'Analizar otra partida':'다른 대국 분석','Empezar revisión':'복기 시작','Configuración':'설정','Apariencia':'모양','Tablero':'체스판','Sonido':'소리',
      'Temas rápidos':'빠른 테마','Tema de la aplicación':'앱 테마','Fondo de la aplicación':'앱 배경','Color del tablero':'체스판 색상','Estilo de las piezas':'기물 스타일',
      'Coordenadas':'좌표','Última jugada':'마지막 수','Movimientos legales':'가능한 수','Animaciones':'애니메이션','Volumen':'볼륨','Probar sonidos':'소리 테스트',
      'Restablecer ajustes':'설정 초기화','Cambios guardados automáticamente':'변경 사항이 자동 저장됩니다','Abrir una partida PGN':'PGN 대국 열기','Analizar partida':'대국 분석',
      'Correo electrónico':'이메일','Contraseña':'비밀번호','Crear cuenta':'계정 만들기','Tu progreso':'내 진행 상황','Historial':'기록','Estadísticas':'통계',
      'Victorias':'승리','Derrotas':'패배','Tablas':'무승부','Partidas guardadas':'저장된 대국','Jugadas brillantes':'묘수','Idioma':'언어',
      'Idioma de la aplicación':'앱 언어','Detectar idioma por IP':'IP로 언어 추천','Automático · idioma del navegador':'자동 · 브라우저 언어','Apertura':'오프닝','Medio juego':'미들게임','Final':'엔드게임','Resultados':'결과','Abrir':'열기','Eliminar':'삭제'
    },
    'zh-CN': {
      'Analizador de ajedrez':'国际象棋分析器','Tu espacio de ajedrez':'你的国际象棋空间','Iniciar sesión':'登录','Cerrar sesión':'退出登录','Mi progreso':'我的进度',
      'Usuario de Chess.com':'Chess.com 用户名','Buscar':'搜索','Importar PGN':'导入 PGN','Descargar PGN anotado':'下载带注释的 PGN','Copiar FEN':'复制 FEN',
      'Analizar otra partida':'分析另一盘棋','Empezar revisión':'开始复盘','Configuración':'设置','Apariencia':'外观','Tablero':'棋盘','Sonido':'声音',
      'Temas rápidos':'快捷主题','Tema de la aplicación':'应用主题','Fondo de la aplicación':'应用背景','Color del tablero':'棋盘颜色','Estilo de las piezas':'棋子样式',
      'Coordenadas':'坐标','Última jugada':'上一步','Movimientos legales':'合法走法','Animaciones':'动画','Volumen':'音量','Probar sonidos':'测试声音',
      'Restablecer ajustes':'重置设置','Cambios guardados automáticamente':'更改会自动保存','Abrir una partida PGN':'打开 PGN 对局','Analizar partida':'分析对局',
      'Correo electrónico':'电子邮箱','Contraseña':'密码','Crear cuenta':'创建账户','Tu progreso':'你的进度','Historial':'历史记录','Estadísticas':'统计',
      'Victorias':'胜利','Derrotas':'失败','Tablas':'和棋','Partidas guardadas':'已保存对局','Jugadas brillantes':'精彩着法','Idioma':'语言',
      'Idioma de la aplicación':'应用语言','Detectar idioma por IP':'通过 IP 推荐语言','Automático · idioma del navegador':'自动 · 浏览器语言','Apertura':'开局','Medio juego':'中局','Final':'残局','Resultados':'结果','Abrir':'打开','Eliminar':'删除'
    },
    'zh-TW': {
      'Analizador de ajedrez':'國際象棋分析器','Tu espacio de ajedrez':'你的國際象棋空間','Iniciar sesión':'登入','Cerrar sesión':'登出','Mi progreso':'我的進度',
      'Usuario de Chess.com':'Chess.com 使用者名稱','Buscar':'搜尋','Importar PGN':'匯入 PGN','Descargar PGN anotado':'下載含註解的 PGN','Copiar FEN':'複製 FEN',
      'Analizar otra partida':'分析另一盤棋','Empezar revisión':'開始覆盤','Configuración':'設定','Apariencia':'外觀','Tablero':'棋盤','Sonido':'聲音',
      'Temas rápidos':'快速主題','Tema de la aplicación':'應用程式主題','Fondo de la aplicación':'應用程式背景','Color del tablero':'棋盤顏色','Estilo de las piezas':'棋子樣式',
      'Coordenadas':'座標','Última jugada':'上一步','Movimientos legales':'合法著法','Animaciones':'動畫','Volumen':'音量','Probar sonidos':'測試聲音',
      'Restablecer ajustes':'重設設定','Cambios guardados automáticamente':'變更會自動儲存','Abrir una partida PGN':'開啟 PGN 對局','Analizar partida':'分析對局',
      'Correo electrónico':'電子郵件','Contraseña':'密碼','Crear cuenta':'建立帳戶','Tu progreso':'你的進度','Historial':'歷史紀錄','Estadísticas':'統計',
      'Victorias':'勝利','Derrotas':'失敗','Tablas':'和棋','Partidas guardadas':'已儲存對局','Jugadas brillantes':'精彩著法','Idioma':'語言',
      'Idioma de la aplicación':'應用程式語言','Detectar idioma por IP':'透過 IP 建議語言','Automático · idioma del navegador':'自動 · 瀏覽器語言','Apertura':'開局','Medio juego':'中局','Final':'殘局','Resultados':'結果','Abrir':'開啟','Eliminar':'刪除'
    },
    id: {
      'Analizador de ajedrez':'Penganalisis Catur','Tu espacio de ajedrez':'Ruang catur Anda','Iniciar sesión':'Masuk','Cerrar sesión':'Keluar','Mi progreso':'Progres saya',
      'Usuario de Chess.com':'Nama pengguna Chess.com','Buscar':'Cari','Importar PGN':'Impor PGN','Descargar PGN anotado':'Unduh PGN beranotasi','Copiar FEN':'Salin FEN',
      'Analizar otra partida':'Analisis permainan lain','Empezar revisión':'Mulai tinjauan','Configuración':'Pengaturan','Apariencia':'Tampilan','Tablero':'Papan','Sonido':'Suara',
      'Temas rápidos':'Tema cepat','Tema de la aplicación':'Tema aplikasi','Fondo de la aplicación':'Latar belakang aplikasi','Color del tablero':'Warna papan','Estilo de las piezas':'Gaya bidak',
      'Coordenadas':'Koordinat','Última jugada':'Langkah terakhir','Movimientos legales':'Langkah legal','Animaciones':'Animasi','Volumen':'Volume','Probar sonidos':'Uji suara',
      'Restablecer ajustes':'Atur ulang pengaturan','Cambios guardados automáticamente':'Perubahan disimpan otomatis','Abrir una partida PGN':'Buka permainan PGN','Analizar partida':'Analisis permainan',
      'Correo electrónico':'Email','Contraseña':'Kata sandi','Crear cuenta':'Buat akun','Tu progreso':'Progres Anda','Historial':'Riwayat','Estadísticas':'Statistik',
      'Victorias':'Menang','Derrotas':'Kalah','Tablas':'Seri','Partidas guardadas':'Permainan tersimpan','Jugadas brillantes':'Langkah brilian','Idioma':'Bahasa',
      'Idioma de la aplicación':'Bahasa aplikasi','Detectar idioma por IP':'Sarankan bahasa lewat IP','Automático · idioma del navegador':'Otomatis · bahasa browser','Apertura':'Pembukaan','Medio juego':'Permainan tengah','Final':'Akhir permainan','Resultados':'Hasil','Abrir':'Buka','Eliminar':'Hapus'
    },
    vi: {
      'Analizador de ajedrez':'Trình phân tích cờ vua','Tu espacio de ajedrez':'Không gian cờ vua của bạn','Iniciar sesión':'Đăng nhập','Cerrar sesión':'Đăng xuất','Mi progreso':'Tiến độ của tôi',
      'Usuario de Chess.com':'Tên người dùng Chess.com','Buscar':'Tìm kiếm','Importar PGN':'Nhập PGN','Descargar PGN anotado':'Tải PGN có chú thích','Copiar FEN':'Sao chép FEN',
      'Analizar otra partida':'Phân tích ván khác','Empezar revisión':'Bắt đầu xem lại','Configuración':'Cài đặt','Apariencia':'Giao diện','Tablero':'Bàn cờ','Sonido':'Âm thanh',
      'Temas rápidos':'Chủ đề nhanh','Tema de la aplicación':'Chủ đề ứng dụng','Fondo de la aplicación':'Nền ứng dụng','Color del tablero':'Màu bàn cờ','Estilo de las piezas':'Kiểu quân cờ',
      'Coordenadas':'Tọa độ','Última jugada':'Nước đi cuối','Movimientos legales':'Nước đi hợp lệ','Animaciones':'Hoạt ảnh','Volumen':'Âm lượng','Probar sonidos':'Thử âm thanh',
      'Restablecer ajustes':'Đặt lại cài đặt','Cambios guardados automáticamente':'Thay đổi được tự động lưu','Abrir una partida PGN':'Mở ván PGN','Analizar partida':'Phân tích ván cờ',
      'Correo electrónico':'Email','Contraseña':'Mật khẩu','Crear cuenta':'Tạo tài khoản','Tu progreso':'Tiến độ của bạn','Historial':'Lịch sử','Estadísticas':'Thống kê',
      'Victorias':'Thắng','Derrotas':'Thua','Tablas':'Hòa','Partidas guardadas':'Ván đã lưu','Jugadas brillantes':'Nước đi xuất sắc','Idioma':'Ngôn ngữ',
      'Idioma de la aplicación':'Ngôn ngữ ứng dụng','Detectar idioma por IP':'Gợi ý ngôn ngữ theo IP','Automático · idioma del navegador':'Tự động · ngôn ngữ trình duyệt','Apertura':'Khai cuộc','Medio juego':'Trung cuộc','Final':'Tàn cuộc','Resultados':'Kết quả','Abrir':'Mở','Eliminar':'Xóa'
    },
    ca: {
      'Analizador de ajedrez':'Analitzador d’escacs','Tu espacio de ajedrez':'El teu espai d’escacs','Iniciar sesión':'Inicia la sessió','Cerrar sesión':'Tanca la sessió','Mi progreso':'El meu progrés',
      'Usuario de Chess.com':'Nom d’usuari de Chess.com','Buscar':'Cerca','Importar PGN':'Importa PGN','Descargar PGN anotado':'Descarrega PGN anotat','Copiar FEN':'Copia FEN',
      'Analizar otra partida':'Analitza una altra partida','Empezar revisión':'Comença la revisió','Configuración':'Configuració','Apariencia':'Aparença','Tablero':'Tauler','Sonido':'So',
      'Temas rápidos':'Temes ràpids','Tema de la aplicación':'Tema de l’aplicació','Fondo de la aplicación':'Fons de l’aplicació','Color del tablero':'Colors del tauler','Estilo de las piezas':'Estil de les peces',
      'Coordenadas':'Coordenades','Última jugada':'Última jugada','Movimientos legales':'Moviments legals','Animaciones':'Animacions','Volumen':'Volum','Probar sonidos':'Prova els sons',
      'Restablecer ajustes':'Restableix la configuració','Cambios guardados automáticamente':'Els canvis es desen automàticament','Abrir una partida PGN':'Obre una partida PGN','Analizar partida':'Analitza la partida',
      'Correo electrónico':'Correu electrònic','Contraseña':'Contrasenya','Crear cuenta':'Crea un compte','Tu progreso':'El teu progrés','Historial':'Historial','Estadísticas':'Estadístiques',
      'Victorias':'Victòries','Derrotas':'Derrotes','Tablas':'Taules','Partidas guardadas':'Partides desades','Jugadas brillantes':'Jugades brillants','Idioma':'Idioma',
      'Idioma de la aplicación':'Idioma de l’aplicació','Detectar idioma por IP':'Suggereix l’idioma per IP','Automático · idioma del navegador':'Automàtic · idioma del navegador','Apertura':'Obertura','Medio juego':'Mig joc','Final':'Final','Resultados':'Resultats','Abrir':'Obre','Eliminar':'Elimina'
    }
  };

  const COUNTRY_LANGUAGE = {
    ES:'es',MX:'es',AR:'es',CO:'es',CL:'es',PE:'es',UY:'es',PY:'es',BO:'es',EC:'es',VE:'es',CR:'es',PA:'es',GT:'es',HN:'es',SV:'es',NI:'es',DO:'es',CU:'es',
    US:'en',GB:'en',IE:'en',AU:'en',NZ:'en',IN:'hi',FR:'fr',BE:'fr',CH:'de',DE:'de',AT:'de',PT:'pt',BR:'pt',IT:'it',NL:'nl',PL:'pl',TR:'tr',RU:'ru',UA:'uk',
    SA:'ar',AE:'ar',EG:'ar',MA:'ar',JP:'ja',KR:'ko',CN:'zh-CN',TW:'zh-TW',ID:'id',VN:'vi',CA:'en'
  };

  const $ = id => document.getElementById(id);
  const select = $('app-language');
  const status = $('app-language-status');
  const ipButton = $('app-detect-ip');
  if (!select) return;

  function normalize(code) {
    const raw = String(code || '').replace('_','-');
    const lower = raw.toLowerCase();
    if (lower.startsWith('zh')) return (lower.includes('tw') || lower.includes('hant') || lower.includes('hk')) ? 'zh-TW' : 'zh-CN';
    const base = lower.split('-')[0];
    return SUPPORTED.has(base) ? base : 'en';
  }
  function browserLanguage() {
    for (const candidate of (navigator.languages || [navigator.language || 'es'])) {
      const lang = normalize(candidate);
      if (SUPPORTED.has(lang)) return lang;
    }
    return 'en';
  }
  function currentPreference() {
    try { return localStorage.getItem(STORAGE_KEY) || 'auto'; } catch { return 'auto'; }
  }
  let preference = currentPreference();
  let current = preference === 'auto' ? browserLanguage() : (SUPPORTED.has(preference) ? preference : 'en');
  const reverse = new Map();
  for (const entries of Object.values(T)) {
    for (const [source, translated] of Object.entries(entries)) reverse.set(translated, source);
  }

  function translateValue(value) {
    const trimmed = String(value).trim();
    if (!trimmed) return value;
    const recovered = reverse.get(trimmed);
    const source = recovered || trimmed;
    const translated = current === 'es' && recovered ? source : (T[current]?.[source] || (recovered ? source : value));
    if (translated === value) return value;
    const leading = String(value).match(/^\s*/)?.[0] || '';
    const trailing = String(value).match(/\s*$/)?.[0] || '';
    return leading + translated + trailing;
  }
  const ATTRS = ['placeholder','title','aria-label','alt'];
  function translateElement(el) {
    if (!(el instanceof Element)) return;
    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const before = el.getAttribute(attr);
      const after = translateValue(before);
      if (after !== before) el.setAttribute(attr, after);
    }
    if (el.tagName === 'OPTION' || el.tagName === 'BUTTON' || el.tagName === 'LABEL') {
      // Text nodes are processed below; this branch is intentionally lightweight.
    }
  }
  function translateTree(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const after = translateValue(node.nodeValue);
      if (after !== node.nodeValue) node.nodeValue = after;
    }
    if (root instanceof Element) translateElement(root);
    root.querySelectorAll?.('*').forEach(translateElement);
  }
  function applyLanguage(code, save = true) {
    preference = code === 'auto' ? 'auto' : (SUPPORTED.has(code) ? code : 'auto');
    current = preference === 'auto' ? browserLanguage() : preference;
    if (save) { try { localStorage.setItem(STORAGE_KEY, preference); } catch {} }
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    document.title = T[current]?.['Analizador de ajedrez'] || 'Analizador de ajedrez';
    select.value = preference;
    translateTree();
    document.dispatchEvent(new CustomEvent('chess-language-change', { detail: { language: current, preference } }));
  }
  function buildLanguageOptions() {
    select.innerHTML = '';
    for (const [code, label] of LANGUAGES) {
      const option = document.createElement('option'); option.value = code; option.textContent = label; select.append(option);
    }
    select.value = preference;
  }
  select.addEventListener('change', () => applyLanguage(select.value));
  if (ipButton) {
    ipButton.addEventListener('click', async () => {
      const old = ipButton.textContent;
      ipButton.disabled = true; ipButton.textContent = current === 'es' ? 'Consultando…' : '…';
      if (status) status.textContent = '';
      try {
        // Explicit user action only. ipwho.is receives the visitor's public IP and returns country-level data.
        const response = await fetch('https://ipwho.is/', { method: 'GET', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(7000) });
        if (!response.ok) throw new Error('geo service unavailable');
        const data = await response.json();
        if (!data.success) throw new Error('geo lookup failed');
        const suggested = COUNTRY_LANGUAGE[String(data.country_code || '').toUpperCase()];
        if (!suggested || !SUPPORTED.has(suggested)) throw new Error('no supported language for country');
        applyLanguage(suggested);
        if (status) status.textContent = T[current]?.['Idioma sugerido aplicado.'] || 'Idioma sugerido aplicado.';
      } catch {
        if (status) status.textContent = T[current]?.['No se pudo detectar el país. Puedes elegir el idioma manualmente.'] || 'No se pudo detectar el país. Puedes elegir el idioma manualmente.';
      } finally { ipButton.disabled = false; ipButton.textContent = translateValue('Detectar idioma por IP'); }
    });
  }
  buildLanguageOptions();
  applyLanguage(preference, false);

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') {
        const after = translateValue(record.target.nodeValue);
        if (after !== record.target.nodeValue) record.target.nodeValue = after;
      } else {
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            const after = translateValue(node.nodeValue);
            if (after !== node.nodeValue) node.nodeValue = after;
          } else if (node.nodeType === Node.ELEMENT_NODE) translateTree(node);
        });
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  window.ChessI18n = {
    get language() { return current; },
    get preference() { return preference; },
    setLanguage: applyLanguage,
    supportedLanguages: LANGUAGES.map(([code,label]) => ({ code, label }))
  };
})();
