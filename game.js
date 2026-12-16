/* ════════════════════════════════════════════════════════════════════════
   LA CASA DE LOS 7 DÍAS — game.js
   Juego de terror sobrenatural en primera persona.
   Stack: HTML5 + CSS3 + JS vanilla (ES6+) + Three.js r160 (CDN importmap).
   Autocontenido: sin backend, sin build. Listo para GitHub Pages.

   SECCIONES (en orden):
     1. IMPORTS Y CONFIGURACIÓN GLOBAL
     2. i18n — diccionario ES / EN completo
     3. ESTADO GLOBAL, UTILIDADES Y SUBTÍTULOS
     4. AUDIO — Web Audio API (música y SFX procedurales)
     5. GUARDADO — localStorage (3 slots + autoguardado)
     6. MENÚS Y UI (pantallas, sliders, slots de guardado)
     7. TEXTURAS PROCEDURALES (canvas) Y MATERIALES
     8. MUNDO — construcción de la casa (2 plantas + sótano), colisiones
     9. JUGADOR — controles desktop/móvil, física, interacción raycast
    10. PUZLES Y FLUJO NARRATIVO (Día 1 → Día 7)
    11. ENTIDADES — 3 enemigas + 3 aliadas, cordura, jumpscares
    12. HUD — día, inventario, tareas, cordura, joystick
    13. BUCLE PRINCIPAL, RESIZE Y ARRANQUE
   ════════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════ 1. IMPORTS Y CONFIG ══════════════════════════ */
import * as THREE from 'three';

const CONFIG = {
  version: '1.0',
  saveKey: 'casa7dias_',        // prefijo localStorage
  slots: [1, 2, 3],
  eyeHeight: 1.55,
  playerRadius: 0.34,
  playerHeight: 1.75,
  stepUp: 0.36,                 // altura máxima de peldañeable
  gravity: 14,
  walkSpeed: 3.1,
  runSpeed: 4.6,
  interactDist: 3.0,
  fogMacabra: 14,
  fogBonita: 30,
};

/* ══════════════════════════ 2. i18n ══════════════════════════════════════ */
const i18n = {
  /* ─────────── ESPAÑOL ─────────── */
  es: {
    menu_comenzar: 'COMENZAR', menu_opciones: 'OPCIONES', menu_idioma: 'IDIOMA',
    menu_guardar: 'GUARDAR / CARGAR / NUEVA PARTIDA', menu_salir: 'SALIR',
    menu_tagline: '— Siente. Observa. Sobrevive. —',
    options_title: 'OPCIONES', options_music: 'Música', options_sfx: 'Efectos',
    options_quality: 'Calidad', options_quality_high: 'Alta', options_quality_low: 'Baja (móvil)',
    lang_title: 'IDIOMA / LANGUAGE',
    saves_title: 'PARTIDAS GUARDADAS', saves_new: 'NUEVA PARTIDA',
    saves_empty: '— vacío —', saves_auto: 'AUTOGUARDADO',
    saves_save: 'Guardar', saves_load: 'Cargar', saves_delete: 'Borrar',
    saves_phase_bonita: 'Casa Acogedora', saves_phase_macabra: 'Casa Macabra',
    confirm_new_title: '¿NUEVA PARTIDA?', confirm_new_text: 'Se perderá el progreso no guardado de la partida actual.',
    ui_back: 'VOLVER', ui_yes: 'SÍ', ui_no: 'NO', ui_close: 'CERRAR', ui_cancel: 'CANCELAR',
    exit_text: 'Puedes cerrar la pestaña para salir', exit_back: 'Volver al menú',
    pause_title: 'PAUSA', pause_resume: 'REANUDAR', pause_tomenu: 'MENÚ PRINCIPAL',
    pause_exit_confirm: '¿VOLVER AL MENÚ?', pause_exit_text: 'El progreso no guardado se perderá.',
    day_label: 'DÍA {d}',
    day1_sub: 'Una nueva casa. Un nuevo comienzo.',
    day2_sub: 'Algo ha cambiado mientras dormías.',
    day3_sub: 'Los espejos no mienten. La gente sí.',
    day4_sub: 'El niño sabía la combinación.',
    day5_sub: 'Tres objetos. Tres guardianes.',
    day6_sub: 'El colgante revela lo que ocultan.',
    day7_sub: 'Ya entiendo. Ya entiendo todo.',
    task_title: 'TAREAS',
    task_d1_1: 'Toma un vaso de agua en la cocina',
    task_d1_2: 'Cocina algo en el fogón',
    task_d1_3: 'Ve a dormir a la habitación principal',
    obj_d1: 'Explora la casa y completa las tareas del día.',
    obj_d2a: 'Explora la casa. Algo es distinto...',
    obj_d2a2: 'Revisa los relojes de la casa.',
    obj_d2a3: 'Intenta salir por la puerta principal.',
    obj_d2: 'Encuentra una manera de abrir la puerta del sótano.',
    obj_d3: 'El anciano susurró: “Donde la luz se refleja, la verdad se esconde.”',
    obj_d4: 'Introduce el código del espejo en la caja del niño.',
    obj_d5: 'Reúne los 3 objetos del ritual: vela, mechón y fotografía.',
    obj_d6: 'Coloca los 3 objetos en el altar del sótano, en el orden correcto.',
    obj_d7: 'Baja al sótano. Sella a la entidad de aura roja.',
    int_pickup: 'Coger {x}', int_use: 'Usar {x}', int_look: 'Mirar {x}',
    int_grifo: 'Llenar el vaso en el grifo', int_fogon: 'Cocinar en el fogón',
    int_cama: 'Acostarse a dormir', int_cama_no: 'Aún no... algo queda pendiente.',
    int_puerta: 'Abrir la puerta principal', int_puerta_macabra: 'Forzar la puerta',
    int_reloj: 'Mirar el reloj', int_espejo: 'Mirar el espejo',
    int_espejo_romper: 'Romper el espejo', int_caja: 'Introducir código en la caja',
    int_armario_trasero: 'Abrir el panel del armario', int_armario_cerrado: 'Panel del armario',
    int_altar: 'Colocar objetos en el altar', int_sellar: 'Sellar la entidad',
    int_tablones: 'Arrancar tablones con el martillo', int_sotano_cerrada: 'Puerta del sótano',
    int_portal_down: 'Bajar al sótano (esfera de paso)', int_portal_up: 'Subir a planta baja (esfera de paso)',
    sub_portal: 'La esfera te envuelve... el suelo parece disolverse un instante.',
    int_dibujo: 'Examinar el dibujo', int_diario: 'Leer el diario', int_nota: 'Leer la nota',
    int_bebedero: 'Beber agua', int_tv: 'Encender la televisión',
    item_vaso: 'Vaso', item_vaso_d: 'Un vaso de cristal. Vacío, por ahora.',
    item_vaso_agua: 'Vaso de agua', item_vaso_agua_d: 'Agua fresca. Refresca la mente.',
    item_espatula: 'Espátula', item_espatula_d: 'Para dar la vuelta a lo que se cocina.',
    item_plato: 'Plato', item_plato_d: 'Un plato llano. Algo caliente encima.',
    item_comida: 'Plato de comida', item_comida_d: 'Huele a hogar. A otro tiempo.',
    item_martillo: 'Martillo', item_martillo_d: 'Herramienta pesada. Rompe tablones y espejos.',
    item_nota: 'Nota del espejo', item_nota_d: '“3-1-4-1”. Un papel cubierto de cristales rotos.',
    item_llave: 'Llave oxidada', item_llave_d: 'Abre algo que estuvo cerrado mucho tiempo.',
    item_diario: 'Diario del primer huésped', item_diario_d: 'Páginas amarillas. El ritual está incompleto.',
    item_vela: 'Vela', item_vela_d: 'La cera aún huele a aquella noche.',
    item_mechon: 'Mechón de pelo', item_mechon_d: 'Pelo oscuro. De alguien que ya no está.',
    item_foto: 'Fotografía', item_foto_d: 'Una familia sonríe. Ninguno eres tú.',
    item_artefacto: 'Artefacto (colgante)', item_artefacto_d: 'Azul: alma aliada. Rojo: alma corrompida.',
    sub_d1_llegada: 'Qué casa tan bonita... Por fin, un lugar para empezar de cero.',
    sub_vaso_cogido: 'Un vaso. El grifo de la cocina lo llenará.',
    sub_vaso_lleno: 'Agua fresca. Beber despacio...',
    sub_vaso_gone: '¿Qué...? Juraría que lo tenía... Bah, estaré cansado.',
    sub_bebido: 'Ah. Eso estaba bien.',
    sub_cocina_start: 'Espátula en mano. Lo de siempre: fuego medio y paciencia.',
    sub_comida_volteada: '¡Y ahora, el giro! Doradita por ambos lados.',
    sub_falta_plato: 'Necesito un plato para servirla. La pila está en la encimera.',
    sub_plato_cogido: 'Un plato llano. Perfecto para servir.',
    sub_comida_servida: 'Lista. Ahora, a la mesa con ella.',
    sub_comida_mesa: 'El plato debería estar en la mesa... y yo sentado.',
    sub_comer_start: 'Sentado por fin. Esto huele a hogar.',
    sub_comido: 'Delicioso... como lo cocinaba ella.',
    sub_esp_gone: '¿La espátula? Otra vez... Estoy muy despistado hoy.',
    sub_plato_gone: 'El plato... En esta casa las cosas no se quedan quietas.',
    sub_comida_ok: 'Al fin. Comer algo y a descansar.',
    sub_freezer_open: 'El congelador zumba. Hay comida de hace... ¿cuánto tiempo?',
    sub_freezer_close: 'Mejor cerrarlo. Ese zumbido no me gusta.',
    int_congelador: 'Abrir el congelador', int_platero: 'Coger un plato',
    int_silla: 'Sentarse a comer', int_fogon_voltear: 'Voltear la comida con la espátula',
    int_fogon_servir: 'Servir la comida en el plato',
    sub_cama_d1: 'Qué día. Mañana ordenaré la casa... mañana...',
    sub_d2_despierto: 'Todo esto estaba... ¿distinto? ¿Esa mesa siempre estuvo ahí?',
    sub_reloj_stop: 'El tic-tac... se ha detenido. Marca las 3:33. Pero si son las...',
    sub_relojes_333: 'Todos a la misma hora... esto no puede ser normal.',
    sub_mareo: 'No... la puerta... el suelo gira... no puedo...',
    sub_d2_macabra: '¿Dónde...? La casa... ¿qué le ha pasado a la casa? Esto no es un sueño. No puede serlo.',
    sub_puerta_bloqueada: 'Tablones. Clavados desde fuera. ¿Quién ha hecho esto... y cuándo?',
    sub_puerta_cerrada: 'Cerrada con llave. La llave... ¿dónde dejé la llave?',
    sub_armario_hierro: 'El viejo susurró algo de “donde guardas los recuerdos duerme el hierro”. El armario de arriba, tal vez.',
    sub_martillo_ok: 'Con esto podré arrancar los tablones del sótano.',
    sub_sotano_open: 'Listo. El sótano... Ese escalofrío no es normal.',
    sub_espejo_roto: 'Había algo detrás del espejo... una nota.',
    sub_caja_ok: 'Se ha abierto. Hay una llave oxidada dentro... y un olor a encerrado.',
    sub_oculta_open: 'Una habitación oculta... lleva aquí más tiempo que yo.',
    sub_diario_leido: 'Un ritual a medias. Una vela, un mechón, una fotografía. Tres almas guardianas.',
    sub_objetos_ok: 'Los tres. Que el altar sepa lo que hace.',
    sub_altar_ok: 'El colgante... ¿por qué brilla distinto con cada sombra?',
    sub_altar_bad: '¡No! ¡El orden! ¡Era el orden!',
    sub_artefacto_risa: 'Esa risa... la de un niño... viene de todas partes a la vez.',
    sub_d7_enter: 'Ya entiendo. Ya entiendo todo. Ellas me esperaban. Y una de ellas miente.',
    sub_sello_done: 'Se rompe. La maldición se rompe. La puerta... ¡la puerta está abierta!',
    sub_final: 'La luz entra por primera vez en cincuenta años. Suben. Por fin suben.',
    sub_muerte: 'Frío... un frío que muerde por dentro... No. No era mi hora.',
    wh_anciano_d2: '«Arriba... donde guardas los recuerdos... duerme el hierro...»',
    wh_anciano_d3: '«Donde la luz se refleja... la verdad se esconde...»',
    wh_velada_codigo: '«Tres hermanos lloraban... uno calló... cuatro velas quedaron... uno se apagó...»',
    wh_nina_salida: '«Ven... aquí hay una salida... ven...»',
    wh_nina_trampa: '«Te lo dije... te lo dije...»',
    wh_colgado: '«qssttt... no... te... mue... vas...»',
    wh_nino_poema1: '«Cinco escalones sin luz, el sexto te espera; guarda el orden, guarda la espera...»',
    wh_nino_poema2: '«Dibujo mapas con tiza de luna; sígueme pronto, la luna se apaga...»',
    wh_nino_mapa: '«La vela vela en el salón, el pelo en el agua duerme, la foto sonríe en mi cama...»',
    wh_velada_orden: '«Primero el que ilumina... luego el que ata... al final el que recuerda...»',
    wh_velada_final: '«La que te llamó “huésped” con voz de niña... nunca fue niña...»',
    note_mirror_title: 'Nota detrás del espejo',
    note_mirror_body: 'Letra infantil, temblorosa:\n\n“3 - 1 - 4 - 1\n\nPapá dice que si algo te habla con voz de amigo, pero te pide que cierres los ojos, no lo escuches.\n\nLa caja de mis juguetes sabe el número. Yo ya no lo necesito.”',
    note_diario_title: 'Diario del primer huésped — 1954',
    note_diario_body: '“Día 1: La casa era hermosa. Día 3: Los relojes se detienen a las 3:33. Ella no quiere que midamos el tiempo.\n\nDía 5: El ritual del altar necesita tres ofrendas y un orden. El que ilumina primero. Luego el que ata. Al final, el que recuerda.\n\nDía 7: Si fallas, te quedas. Si aciertas, la puerta se abre... hasta que otro incauto entre.\n\nQue quien lea esto no haya llegado tarde.”',
    note_diario2_title: 'Página arrancada del diario',
    note_diario2_body: '“La madre de todas llegó antes que la casa. No la verás venir: usará una voz que confíes.\n\nEl colgante del altar no perdona: azul para los que sufren, rojo para los que hacen sufrir.\n\nSella a la roja mientras los que sufren sostienen las velas.”',
    blood_d2: 'CUATRO DÍAS', blood_d3: 'EL MARTILLO ESTÁ EN EL BAÑO', blood_d4: '3 3 3',
    blood_d5: 'NO CIERRES LOS OJOS', blood_d6: 'ELLA MINTIÓ', blood_d7: 'HOY TE QUEDAS',
    code_title: 'CAJA DE JUGUETES — INTRODUCE EL CÓDIGO',
    code_correct: '*CLIC* La caja se abre.',
    code_wrong: 'La caja rechaza el código.',
    order_title: 'EL ALTAR — ORDEN DE LAS OFRENDAS',
    order_reset: 'REINICIAR', order_confirm: 'CONFIRMAR',
    order_wrong: 'Las velas se apagan solas. Algo ha despertado...',
    order_right: 'Un destello. El colgante flota sobre el altar.',
    seal_title: 'EL ORIGEN',
    seal_prompt: 'Solo una presencia es la madre de todas. Observa su aura. Sella a la roja.',
    seal_ok: 'El grito que atraviesa la casa ya no suena a rabia. Suena a descanso.',
    credits_title: 'LA CASA QUEDA EN SILENCIO',
    credits_role1: 'Diseño y código', credits_role2: 'Arte procedural y audio', credits_role3: 'Idea y textos',
    credits_thanks: 'A ti, huésped. La puerta seguirá abierta... hasta que otro incauto entre.',
    credits_tomenu: 'VOLVER AL MENÚ',
    hud_sanity: 'Cordura', hud_seconds: 's',
    msg_saved: 'Partida guardada en el slot {s}.', msg_loaded: 'Partida cargada.',
    msg_deleted: 'Slot {s} borrado.', msg_auto_saved: 'Autoguardado...',
    err_no_save: 'Ese slot está vacío.',
    js_caught: 'TE ATRAPÓ',
    tooltip_hint: 'Pulsa 1-5 para seleccionar · E para interactuar',
  },

  /* ─────────── ENGLISH ─────────── */
  en: {
    menu_comenzar: 'START', menu_opciones: 'OPTIONS', menu_idioma: 'LANGUAGE',
    menu_guardar: 'SAVE / LOAD / NEW GAME', menu_salir: 'QUIT',
    menu_tagline: '— Feel. Watch. Survive. —',
    options_title: 'OPTIONS', options_music: 'Music', options_sfx: 'Sound FX',
    options_quality: 'Quality', options_quality_high: 'High', options_quality_low: 'Low (mobile)',
    lang_title: 'LANGUAGE / IDIOMA',
    saves_title: 'SAVED GAMES', saves_new: 'NEW GAME',
    saves_empty: '— empty —', saves_auto: 'AUTOSAVE',
    saves_save: 'Save', saves_load: 'Load', saves_delete: 'Delete',
    saves_phase_bonita: 'Cozy House', saves_phase_macabra: 'Macabre House',
    confirm_new_title: 'NEW GAME?', confirm_new_text: 'Unsaved progress in the current game will be lost.',
    ui_back: 'BACK', ui_yes: 'YES', ui_no: 'NO', ui_close: 'CLOSE', ui_cancel: 'CANCEL',
    exit_text: 'You can close the tab to quit', exit_back: 'Back to menu',
    pause_title: 'PAUSED', pause_resume: 'RESUME', pause_tomenu: 'MAIN MENU',
    pause_exit_confirm: 'BACK TO MENU?', pause_exit_text: 'Unsaved progress will be lost.',
    day_label: 'DAY {d}',
    day1_sub: 'A new house. A new beginning.',
    day2_sub: 'Something changed while you slept.',
    day3_sub: 'Mirrors don\u2019t lie. People do.',
    day4_sub: 'The child knew the combination.',
    day5_sub: 'Three offerings. Three keepers.',
    day6_sub: 'The pendant reveals what they hide.',
    day7_sub: 'Now I understand. Now I understand everything.',
    task_title: 'TASKS',
    task_d1_1: 'Get a glass of water in the kitchen',
    task_d1_2: 'Cook something on the stove',
    task_d1_3: 'Go sleep in the master bedroom',
    obj_d1: 'Explore the house and finish today\u2019s tasks.',
    obj_d2a: 'Explore the house. Something is different...',
    obj_d2a2: 'Check the clocks around the house.',
    obj_d2a3: 'Try to leave through the front door.',
    obj_d2: 'Find a way to open the basement door.',
    obj_d3: 'The old man whispered: \u201cWhere light reflects, truth hides.\u201d',
    obj_d4: 'Enter the mirror\u2019s code into the child\u2019s box.',
    obj_d5: 'Gather the 3 ritual items: candle, lock of hair, photograph.',
    obj_d6: 'Place the 3 items on the basement altar, in the correct order.',
    obj_d7: 'Go down to the basement. Seal the red-aura entity.',
    int_pickup: 'Pick up {x}', int_use: 'Use {x}', int_look: 'Look at {x}',
    int_grifo: 'Fill the glass at the tap', int_fogon: 'Cook on the stove',
    int_cama: 'Lie down to sleep', int_cama_no: 'Not yet... something is pending.',
    int_puerta: 'Open the front door', int_puerta_macabra: 'Force the door',
    int_reloj: 'Look at the clock', int_espejo: 'Look at the mirror',
    int_espejo_romper: 'Break the mirror', int_caja: 'Enter the code on the box',
    int_armario_trasero: 'Open the wardrobe panel', int_armario_cerrado: 'Wardrobe panel',
    int_altar: 'Place items on the altar', int_sellar: 'Seal the entity',
    int_tablones: 'Pry the boards with the hammer', int_sotano_cerrada: 'Basement door',
    int_portal_down: 'Descend to the basement (passage sphere)', int_portal_up: 'Go back upstairs (passage sphere)',
    sub_portal: 'The sphere engulfs you... the floor seems to dissolve for a moment.',
    int_dibujo: 'Examine the drawing', int_diario: 'Read the diary', int_nota: 'Read the note',
    int_bebedero: 'Drink water', int_tv: 'Turn on the TV',
    item_vaso: 'Glass', item_vaso_d: 'A glass. Empty, for now.',
    item_vaso_agua: 'Glass of water', item_vaso_agua_d: 'Fresh water. Clears the mind.',
    item_espatula: 'Spatula', item_espatula_d: 'For flipping whatever you cook.',
    item_plato: 'Plate', item_plato_d: 'A flat plate. Something warm on top.',
    item_comida: 'Plate of food', item_comida_d: 'It smells like home. Another time\u2019s home.',
    item_martillo: 'Hammer', item_martillo_d: 'A heavy tool. Breaks boards and mirrors.',
    item_nota: 'Mirror note', item_nota_d: '\u201c3-1-4-1\u201d. A paper covered in broken glass.',
    item_llave: 'Rusty key', item_llave_d: 'Opens something closed for a very long time.',
    item_diario: 'First guest\u2019s diary', item_diario_d: 'Yellowed pages. The ritual is incomplete.',
    item_vela: 'Candle', item_vela_d: 'The wax still smells of that night.',
    item_mechon: 'Lock of hair', item_mechon_d: 'Dark hair. From someone no longer here.',
    item_foto: 'Photograph', item_foto_d: 'A family smiles. None of them is you.',
    item_artefacto: 'Artifact (pendant)', item_artefacto_d: 'Blue: allied soul. Red: corrupted soul.',
    sub_d1_llegada: 'What a lovely house... Finally, a place to start over.',
    sub_vaso_cogido: 'A glass. The kitchen tap will fill it.',
    sub_vaso_lleno: 'Fresh water. Drink slowly...',
    sub_vaso_gone: 'What...? I swear I had it... Meh, I must be tired.',
    sub_bebido: 'Ah. That hit the spot.',
    sub_cocina_start: 'Spatula in hand. As always: medium heat and patience.',
    sub_comida_volteada: 'And now, the flip! Golden on both sides.',
    sub_falta_plato: 'I need a plate to serve it. The stack is on the counter.',
    sub_plato_cogido: 'A flat plate. Perfect for serving.',
    sub_comida_servida: 'Ready. Now, to the table with it.',
    sub_comida_mesa: 'The plate should be on the table... and me seated.',
    sub_comer_start: 'Finally seated. This smells like home.',
    sub_comido: 'Delicious... just like she used to cook it.',
    sub_esp_gone: 'The spatula? Again... I\u2019m so absent-minded today.',
    sub_plato_gone: 'The plate... Things don\u2019t stay put in this house.',
    sub_comida_ok: 'Finally. Eat something and rest.',
    sub_freezer_open: 'The freezer hums. There\u2019s food from... how long ago?',
    sub_freezer_close: 'Better close it. I don\u2019t like that hum.',
    int_congelador: 'Open the freezer', int_platero: 'Take a plate',
    int_silla: 'Sit down to eat', int_fogon_voltear: 'Flip the food with the spatula',
    int_fogon_servir: 'Serve the food onto the plate',
    sub_cama_d1: 'What a day. Tomorrow I\u2019ll tidy up... tomorrow...',
    sub_d2_despierto: 'All of this was... different? Was that table always there?',
    sub_reloj_stop: 'The ticking... it stopped. It shows 3:33. But it should be...',
    sub_relojes_333: 'All at the same time... this cannot be normal.',
    sub_mareo: 'No... the door... the floor is spinning... I can\u2019t...',
    sub_d2_macabra: 'Where...? The house... what happened to the house? This is not a dream. It can\u2019t be.',
    sub_puerta_bloqueada: 'Boards. Nailed from the outside. Who did this... and when?',
    sub_puerta_cerrada: 'Locked. The key... where did I leave the key?',
    sub_armario_hierro: 'The old one whispered about \u201cwhere you keep your memories, iron sleeps\u201d. The upstairs wardrobe, maybe.',
    sub_martillo_ok: 'With this I can pry the basement boards.',
    sub_sotano_open: 'Done. The basement... That shiver is not normal.',
    sub_espejo_roto: 'There was something behind the mirror... a note.',
    sub_caja_ok: 'It opened. There\u2019s a rusty key inside... and a smell of shut-in years.',
    sub_oculta_open: 'A hidden room... it has been here longer than I have.',
    sub_diario_leido: 'A half-finished ritual. A candle, a lock of hair, a photograph. Three guardian souls.',
    sub_objetos_ok: 'All three. May the altar know what it\u2019s doing.',
    sub_altar_ok: 'The pendant... why does it glow differently with each shadow?',
    sub_altar_bad: 'No! The order! It was the order!',
    sub_artefacto_risa: 'That laugh... a child\u2019s laugh... it comes from everywhere at once.',
    sub_d7_enter: 'Now I understand. Now I understand everything. They were waiting for me. And one of them lies.',
    sub_sello_done: 'It breaks. The curse breaks. The door... the door is open!',
    sub_final: 'Light comes in for the first time in fifty years. They rise. They finally rise.',
    sub_muerte: 'Cold... a cold that bites from inside... No. It was not my time.',
    wh_anciano_d2: '\u201cUpstairs... where you keep your memories... iron sleeps...\u201d',
    wh_anciano_d3: '\u201cWhere light reflects... truth hides...\u201d',
    wh_velada_codigo: '\u201cThree brothers cried... one fell silent... four candles remained... one went out...\u201d',
    wh_nina_salida: '\u201cCome... there is an exit here... come...\u201d',
    wh_nina_trampa: '\u201cI told you... I told you...\u201d',
    wh_colgado: '\u201cqssttt... do... not... move...\u201d',
    wh_nino_poema1: '\u201cFive steps without light, the sixth awaits you; keep the order, keep the wait...\u201d',
    wh_nino_poema2: '\u201cI draw maps with moon chalk; follow me soon, the moon is fading...\u201d',
    wh_nino_mapa: '\u201cThe candle watches in the living room, the hair sleeps in the water, the photo smiles in my bed...\u201d',
    wh_velada_orden: '\u201cFirst the one that lights... then the one that binds... last, the one that remembers...\u201d',
    wh_velada_final: '\u201cThe one who called you \u2018guest\u2019 with a child\u2019s voice... was never a child...\u201d',
    note_mirror_title: 'Note behind the mirror',
    note_mirror_body: 'Childlike, trembling handwriting:\n\n\u201c3 - 1 - 4 - 1\n\nDad says if something talks to you with a friend\u2019s voice but asks you to close your eyes, do not listen.\n\nMy toy box knows the number. I don\u2019t need it anymore.\u201d',
    note_diario_title: 'First guest\u2019s diary — 1954',
    note_diario_body: '\u201cDay 1: The house was beautiful. Day 3: The clocks stop at 3:33. She doesn\u2019t want us to measure time.\n\nDay 5: The altar ritual needs three offerings and an order. The one that lights first. Then the one that binds. Last, the one that remembers.\n\nDay 7: If you fail, you stay. If you succeed, the door opens... until another fool walks in.\n\nMay whoever reads this not be too late.\u201d',
    note_diario2_title: 'Page torn from the diary',
    note_diario2_body: '\u201cThe mother of all arrived before the house. You won\u2019t see her coming: she will use a voice you trust.\n\nThe altar pendant does not forgive: blue for those who suffer, red for those who make others suffer.\n\nSeal the red one while those who suffer hold the candles.\u201d',
    blood_d2: 'FOUR DAYS', blood_d3: 'THE HAMMER IS IN THE BATHROOM', blood_d4: '3 3 3',
    blood_d5: 'DO NOT CLOSE YOUR EYES', blood_d6: 'SHE LIED', blood_d7: 'TODAY YOU STAY',
    code_title: 'TOY BOX — ENTER THE CODE',
    code_correct: '*CLICK* The box opens.',
    code_wrong: 'The box rejects the code.',
    order_title: 'THE ALTAR — ORDER OF THE OFFERINGS',
    order_reset: 'RESET', order_confirm: 'CONFIRM',
    order_wrong: 'The candles go out on their own. Something has woken up...',
    order_right: 'A flash. The pendant floats above the altar.',
    seal_title: 'THE ORIGIN',
    seal_prompt: 'Only one presence is the mother of all. Watch her aura. Seal the red one.',
    seal_ok: 'The scream crossing the house no longer sounds like rage. It sounds like rest.',
    credits_title: 'THE HOUSE FALLS SILENT',
    credits_role1: 'Design & code', credits_role2: 'Procedural art & audio', credits_role3: 'Idea & writing',
    credits_thanks: 'To you, guest. The door will stay open... until another fool walks in.',
    credits_tomenu: 'BACK TO MENU',
    hud_sanity: 'Sanity', hud_seconds: 's',
    msg_saved: 'Game saved in slot {s}.', msg_loaded: 'Game loaded.',
    msg_deleted: 'Slot {s} deleted.', msg_auto_saved: 'Autosaving...',
    err_no_save: 'That slot is empty.',
    js_caught: 'IT CAUGHT YOU',
    tooltip_hint: 'Press 1-5 to select · E to interact',
  }
};

/* ══════════════════════════ 3. ESTADO GLOBAL Y UTILIDADES ════════════════ */
const $  = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const Game = {
  state: 'menu',            // menu | playing | paused | cinematic | dead | credits
  day: 1,
  phase: 'bonita',          // bonita | macabra
  inventory: [],            // [{id, name_key, desc_key, emoji}]
  selectedSlot: 0,          // índice del inventario
  puzzles: {},              // {p1: true, ...}
  tasksDone: [],
  flags: {},                // banderas narrativas variadas
  sanity: 100,
  hasArtifact: false,
  playTime: 0,
  playerStart: { x: 0, y: 1.6, z: 0 },
  clock: null,
};

let lang = localStorage.getItem(CONFIG.saveKey + 'idioma');
if (lang !== 'es' && lang !== 'en') lang = (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';

/** Traducción con formato simple {var}. */
function T(key, vars) {
  let s = (i18n[lang] && i18n[lang][key]) != null ? i18n[lang][key] : (i18n.es[key] || key);
  if (vars) for (const k of Object.keys(vars)) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
  return s;
}
const fmtTime = (iso) => { try { return new Date(iso).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } };

/* Subtítulos del protagonista (cola con duración) */
const Subtitle = {
  box: null, queue: [], active: null,
  show(keyOrText, seconds = 4.2) { this.queue.push({ text: keyOrText.startsWith('sub_') || keyOrText.startsWith('wh_') ? T(keyOrText) : keyOrText, seconds }); if (!this.active) this.next(); },
  next() {
    const it = this.queue.shift();
    if (!it) { this.active = null; if (this.box) this.box.classList.add('hidden'); return; }
    this.active = it;
    this.box.textContent = it.text;
    this.box.classList.remove('hidden');
    clearTimeout(this._t);
    this._t = setTimeout(() => this.next(), it.seconds * 1000);
  },
  clear() { this.queue.length = 0; clearTimeout(this._t); if (this.active) { this.active = null; } this.box.classList.add('hidden'); },
};

/** Susurro de entidad (visual + sonido). */
function whisper(textKey, sound = 'whisper') {
  const w = $('#whisper');
  w.textContent = T(textKey);
  w.classList.remove('hidden');
  Audio.playSfx(sound);
  clearTimeout(whisper._t);
  whisper._t = setTimeout(() => w.classList.add('hidden'), 6000);
}

/** Breve mensaje no bloqueante (arriba). */
function toast(msg) { const w = $('#whisper'); w.textContent = msg; w.classList.remove('hidden'); clearTimeout(whisper._t); whisper._t = setTimeout(() => w.classList.add('hidden'), 2600); }

/** Fundido a negro. fast=true → 0.6s. Devuelve promesa. */
function fadeOut(dur = 1500) { const f = $('#fade-layer'); f.style.transitionDuration = dur + 'ms'; f.classList.add('fade-in'); f.classList.add('fast'); return new Promise(r => setTimeout(r, dur + 60)); }
function fadeIn(dur = 1500) { const f = $('#fade-layer'); f.style.transitionDuration = dur + 'ms'; f.classList.remove('fade-in'); return new Promise(r => setTimeout(r, dur + 60)); }

/* ══════════════════════════ 4. AUDIO — Web Audio API ══════════════════════
   Todo se sintetiza: música ambiental, latidos, risa infantil, susurros,
   puertas, pasos, tic-tac, jumpscare. Si existe /assets/audio/<nombre>.mp3
   se usa ese archivo en su lugar (opcional).
   ════════════════════════════════════════════════════════════════════════ */
const Audio = {
  ctx: null, master: null, musicBus: null, sfxBus: null,
  musicVol: 0.7, sfxVol: 0.8,
  musicNodes: null, ambientNodes: null, chaseNodes: null, tickTimer: null,
  stepPhase: 0, files: {},

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 1; this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = this.musicVol; this.musicBus.connect(this.master);
    this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = this.sfxVol; this.sfxBus.connect(this.master);
  },
  resume() { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },

  setMusicVol(v) { this.musicVol = v; if (this.musicBus) this.musicBus.gain.value = v; },
  setSfxVol(v)   { this.sfxVol = v;   if (this.sfxBus)   this.sfxBus.gain.value = v; },

  /* Intenta cargar un archivo opcional de /assets/audio/; si no existe, sintetiza. */
  async tryFile(name) {
    if (this.files[name] !== undefined) return this.files[name];
    try {
      const r = await fetch('assets/audio/' + name + '.mp3');
      if (!r.ok) throw 0;
      const buf = await r.arrayBuffer();
      this.files[name] = { type: 'file', buffer: buf };
    } catch (e) { this.files[name] = null; }
    return this.files[name];
  },

  /* ── SFX sintetizados ── */
  playSfx(name, opts = {}) {
    if (!this.ctx) { this.init(); if (!this.ctx) return; }
    const t = this.ctx.currentTime;
    const bus = this.sfxBus;
    const env = (g, a, d, peak = 1) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    const noiseBuf = (dur) => { const n = this.ctx.sampleRate * dur; const b = this.ctx.createBuffer(1, n, this.ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; };

    switch (name) {
      case 'step': { // paso: golpe corto filtrado
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(0.09);
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
        const g = this.ctx.createGain(); env(g, 0.005, 0.08, 0.5);
        src.connect(f); f.connect(g); g.connect(bus); src.start(t); break;
      }
      case 'door': { // chirrido de puerta: sierra + caída de tono
        const o = this.ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(160, t); o.frequency.linearRampToValueAtTime(60, t + 0.7);
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        const g = this.ctx.createGain(); env(g, 0.05, 0.8, 0.35);
        o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + 1); break;
      }
      case 'doorLocked': {
        for (let i = 0; i < 3; i++) { const tt = t + i * 0.16; const o = this.ctx.createOscillator(); o.type='square'; o.frequency.value = 120 - i * 15;
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.25, tt + .01); g.gain.exponentialRampToValueAtTime(0.0001, tt + .09);
          o.connect(g); g.connect(bus); o.start(tt); o.stop(tt + .1); }
        break;
      }
      case 'pickup': {
        const o = this.ctx.createOscillator(); o.type = 'triangle';
        o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(780, t + 0.12);
        const g = this.ctx.createGain(); env(g, 0.01, 0.18, 0.3);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.25); break;
      }
      case 'fuego': { // fogón encendiéndose: siseo + crepitar
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(1.2);
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        const g = this.ctx.createGain(); env(g, 0.05, 1.1, 0.28);
        src.connect(f); f.connect(g); g.connect(bus); src.start(t);
        const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(45, t + .4);
        const g2 = this.ctx.createGain(); env(g2, 0.02, 0.4, 0.3);
        o.connect(g2); g2.connect(bus); o.start(t); o.stop(t + .5);
        break;
      }
      case 'water': { // agua: gluglú + tragar
        for (let i = 0; i < 3; i++) { const tt = t + i * 0.13;
          const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(300 + Math.random() * 250, tt); o.frequency.exponentialRampToValueAtTime(130, tt + .1);
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.14, tt + .015); g.gain.exponentialRampToValueAtTime(0.0001, tt + .12);
          o.connect(g); g.connect(bus); o.start(tt); o.stop(tt + .14); }
        break;
      }
      case 'whoosh': { // voltear la comida: ráfaga de aire
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(0.45);
        const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(1600, t + .3); f.Q.value = 1.2;
        const g = this.ctx.createGain(); env(g, 0.04, 0.4, 0.3);
        src.connect(f); f.connect(g); g.connect(bus); src.start(t);
        break;
      }
      case 'chair': { // silla al sentarse: golpe seco de madera
        const o = this.ctx.createOscillator(); o.type='square'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(60, t + .09);
        const g = this.ctx.createGain(); env(g, 0.004, 0.12, 0.32);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + .15);
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(0.06);
        const f = this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 700;
        const g2 = this.ctx.createGain(); env(g2, 0.003, 0.05, 0.2);
        src.connect(f); f.connect(g2); g2.connect(bus); src.start(t);
        break;
      }
      case 'glass': { // cristal roto: ráfaga de ruido agudo
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(0.5);
        const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2600;
        const g = this.ctx.createGain(); env(g, 0.005, 0.45, 0.55);
        src.connect(f); f.connect(g); g.connect(bus); src.start(t);
        for (let i = 0; i < 5; i++) { const tt = t + 0.05 + i * 0.06; const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.value = 1800 + Math.random() * 2500;
          const gg = this.ctx.createGain(); gg.gain.setValueAtTime(0.0001, tt); gg.gain.exponentialRampToValueAtTime(0.12, tt + .005); gg.gain.exponentialRampToValueAtTime(0.0001, tt + .05);
          o.connect(gg); gg.connect(bus); o.start(tt); o.stop(tt + .08); }
        break;
      }
      case 'hammer': {
        const o = this.ctx.createOscillator(); o.type='square'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
        const g = this.ctx.createGain(); env(g, 0.004, 0.16, 0.5);
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(0.08); const f = this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 500;
        const g2 = this.ctx.createGain(); env(g2, 0.003, 0.07, 0.35);
        o.connect(g); g.connect(bus); src.connect(f); f.connect(g2); g2.connect(bus);
        o.start(t); o.stop(t + 0.2); src.start(t); break;
      }
      case 'heartbeat': {
        const beat = (tt, amp) => { const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(65, tt); o.frequency.exponentialRampToValueAtTime(28, tt + 0.16);
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(amp, tt + .02); g.gain.exponentialRampToValueAtTime(0.0001, tt + .22);
          o.connect(g); g.connect(this.sfxBus); o.start(tt); o.stop(tt + .3); };
        beat(t, 0.7); beat(t + 0.28, 0.45); break;
      }
      case 'whisper': {
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(1.6);
        const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 6;
        const lfo = this.ctx.createOscillator(); lfo.frequency.value = 5.5; const lg = this.ctx.createGain(); lg.gain.value = 900;
        lfo.connect(lg); lg.connect(f.frequency); lfo.start(t); lfo.stop(t + 2);
        const g = this.ctx.createGain(); env(g, 0.4, 1.4, 0.16);
        src.connect(f); f.connect(g); g.connect(bus); src.start(t); break;
      }
      case 'childlaugh': { // risa macabra de niño
        const notes = [660, 620, 690, 590, 720];
        notes.forEach((fr, i) => { const tt = t + i * 0.16; const o = this.ctx.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(fr, tt); o.frequency.exponentialRampToValueAtTime(fr * .8, tt + .1);
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.22, tt + .02); g.gain.exponentialRampToValueAtTime(0.0001, tt + .15);
          const dl = this.ctx.createDelay(); dl.delayTime.value = 0.09; const fb = this.ctx.createGain(); fb.gain.value = 0.3;
          o.connect(g); g.connect(bus); g.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(bus);
          o.start(tt); o.stop(tt + .2); });
        break;
      }
      case 'jumpscare': {
        const o = this.ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.5); o.frequency.exponentialRampToValueAtTime(50, t + 1.4);
        const g = this.ctx.createGain(); env(g, 0.01, 1.5, 1.0);
        const src = this.ctx.createBufferSource(); src.buffer = noiseBuf(1.2); const f = this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 800;
        const g2 = this.ctx.createGain(); env(g2, 0.01, 1.1, 0.8);
        o.connect(g); g.connect(bus); src.connect(f); f.connect(g2); g2.connect(bus);
        o.start(t); o.stop(t + 1.8); src.start(t); break;
      }
      case 'stinger': { // acorde disonante (cambio a macabra / trampas)
        [220, 233, 311, 466].forEach((fr, i) => { const o = this.ctx.createOscillator(); o.type='sawtooth'; o.frequency.value = fr;
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
          o.connect(g); g.connect(this.sfxBus); o.start(t); o.stop(t + 2.5); });
        break;
      }
      case 'click': {
        const o = this.ctx.createOscillator(); o.type='square'; o.frequency.value = 900;
        const g = this.ctx.createGain(); env(g, 0.003, 0.05, 0.2);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.08); break;
      }
      case 'bell': { // campanilla al completar puzle
        [880, 1320].forEach((fr, i) => { const tt = t + i * 0.18; const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.value = fr;
          const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.25, tt + .01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 1.1);
          o.connect(g); g.connect(bus); o.start(tt); o.stop(tt + 1.2); });
        break;
      }
      case 'tick': { // reloj tic-tac (volumen bajo para no agobiar)
        const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.value = this.stepPhase ? 620 : 780;
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + .06);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + .08);
        this.stepPhase ^= 1; break;
      }
      case 'rumble': { // retumbo sótano
        const o = this.ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(34, t); o.frequency.linearRampToValueAtTime(24, t + 2.4);
        const g = this.ctx.createGain(); env(g, 0.6, 2.4, 0.5);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + 3.2); break;
      }
    }
  },

  /* ── Música / ambientes en bucle ── */
  stopMusic() {
    if (this.musicNodes) { try { this.musicNodes.g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8); } catch (e) {} const nodes = this.musicNodes; setTimeout(() => { try { nodes.stops.forEach(s => s()); } catch (e) {} }, 900); this.musicNodes = null; }
    clearInterval(this.tickTimer); this.tickTimer = null;
  },

  playMusic(kind) {
    if (!this.ctx) { this.init(); if (!this.ctx) return; }
    this.stopMusic();
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain(); g.gain.value = 0.0001; g.connect(this.musicBus);
    g.gain.exponentialRampToValueAtTime(kind === 'chase' ? 0.5 : 0.32, t + 1.5);
    const stops = [];
    const osc = (type, freq, gain, detune = 0) => { const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
      const og = this.ctx.createGain(); og.gain.value = gain; o.connect(og); og.connect(g); o.start(); stops.push(() => o.stop()); return o; };

    if (kind === 'calm') {          // Día 1: relajante
      osc('sine', 196, .16); osc('sine', 294, .10); osc('sine', 392, .07); osc('sine', 494, .04);
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.09; const lg = this.ctx.createGain(); lg.gain.value = 60;
      lfo.connect(lg); musicTargets(g, lg); lfo.start(); stops.push(() => lfo.stop());
    } else if (kind === 'eerie') {  // Día 2+: tétrica
      osc('sawtooth', 55, .10); osc('sine', 110, .12); osc('sine', 116.5, .10); osc('sine', 233, .05);
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = this.ctx.createGain(); lg.gain.value = 8;
      lfo.connect(lg); lg.connect(g.gain ? g : g); lfo.start(); stops.push(() => lfo.stop());
    } else if (kind === 'chase') {  // persecución
      osc('sawtooth', 98, .16); osc('sawtooth', 103, .14); osc('square', 196, .06);
      const trem = this.ctx.createOscillator(); trem.frequency.value = 7; const tg = this.ctx.createGain(); tg.gain.value = .1;
      trem.connect(tg); tg.connect(g.gain); trem.start(); stops.push(() => trem.stop());
    }
    this.musicNodes = { g, stops };
    function musicTargets() {}
  },

  /* Tic-tac del reloj de la sala (Día 1). onTick callback opcional por pulso. */
  startClockTic() {
    if (this.tickTimer) return;
    this.tickTimer = setInterval(() => { if (Game.state === 'playing') this.playSfx('tick'); }, 1000);
  },
  stopClockTic() { clearInterval(this.tickTimer); this.tickTimer = null; },
};

/* ══════════════════════════ 5. GUARDADO — localStorage ════════════════════
   3 slots manuales (1|2|3) + autoguardado (clave "auto").
   Estructura según especificación del juego.
   ════════════════════════════════════════════════════════════════════════ */
const Save = {
  key(slot) { return CONFIG.saveKey + 'slot' + slot; },

  build() {
    return {
      version: CONFIG.version,
      slot: Game.currentSlot || 0,
      dia: Game.day,
      fase: Game.phase,
      inventario: Game.inventory.map(i => i.id),
      puzlesResueltos: Object.assign({}, Game.puzzles),
      tareasCompletadas: Game.tasksDone.slice(),
      artefactoObtenido: Game.hasArtifact,
      posicionJugador: Player ? { x: Player.pos.x, y: Player.pos.y, z: Player.pos.z } : Game.playerStart,
      timestamp: new Date().toISOString(),
      idioma: lang,
      volumen: { musica: Audio.musicVol, sfx: Audio.sfxVol },
      cordura: Game.sanity,
      flags: Object.assign({}, Game.flags),
    };
  },

  write(slot) {
    try {
      localStorage.setItem(this.key(slot), JSON.stringify(this.build()));
      localStorage.setItem(CONFIG.saveKey + 'idioma', lang);
      return true;
    } catch (e) { console.warn('Save failed', e); return false; }
  },
  auto() { try { localStorage.setItem(this.key('auto'), JSON.stringify(this.build())); } catch (e) {} },

  read(slot) {
    try { const raw = localStorage.getItem(this.key(slot)); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  },
  erase(slot) { try { localStorage.removeItem(this.key(slot)); } catch (e) {} },
  has(slot) { return !!localStorage.getItem(this.key(slot)); },

  /** Aplica un objeto de guardado al estado del juego (antes de reconstruir escena). */
  apply(data) {
    Game.day = data.dia || 1;
    Game.phase = data.fase || 'bonita';
    Game.inventory = (data.inventario || []).map(id => Items.make(id)).filter(Boolean);
    Game.puzzles = data.puzlesResueltos || {};
    Game.tasksDone = data.tareasCompletadas || [];
    Game.hasArtifact = !!data.artefactoObtenido;
    Game.sanity = typeof data.cordura === 'number' ? data.cordura : 100;
    Game.flags = data.flags || {};
    if (data.idioma === 'es' || data.idioma === 'en') lang = data.idioma;
    if (data.volumen) { Audio.setMusicVol(data.volumen.musica ?? .7); Audio.setSfxVol(data.volumen.sfx ?? .8); }
    Game.playerStart = data.posicionJugador || { x: 0, y: 1.6, z: 4 };
    Game.currentSlot = data.slot || 0;
  },

  /** Resumen para la UI de slots: "Día 3 — Casa Macabra — 12:45". */
  summary(data) {
    if (!data) return { title: T('saves_empty'), sub: '' };
    return {
      title: T('day_label', { d: data.dia }) + ' — ' + T(data.fase === 'macabra' ? 'saves_phase_macabra' : 'saves_phase_bonita'),
      sub: fmtTime(data.timestamp),
    };
  },
};

/* ══════════════════════════ 6. MENÚS Y UI ════════════════════════════════ */
const UI = {
  confirmCb: null,

  init() {
    /* Botones del menú principal */
    $('#btn-start').addEventListener('click', () => { Audio.resume(); Menu.startNewGame(); });
    $('#btn-options').addEventListener('click', () => this.show('options-menu'));
    $('#btn-language').addEventListener('click', () => this.show('language-menu'));
    $('#btn-saves').addEventListener('click', () => { this.renderSaves(); this.show('saves-menu'); });
    $('#btn-quit').addEventListener('click', () => {
      window.close();
      setTimeout(() => { this.show('exit-screen'); }, 250);
    });
    $('#btn-exit-back').addEventListener('click', () => this.show('menu'));

    /* Submenús: botones volver / abrir (delegación) */
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-close],[data-open]');
      if (!el) return;
      if (el.dataset.close) this.hide('#' + el.dataset.close);
      if (el.dataset.open) { this.hideAllSubmenus(); this.show(el.dataset.open); }
      Audio.playSfx('click');
    });

    /* Idioma */
    $$('.lang-btn').forEach(b => b.addEventListener('click', () => {
      lang = b.dataset.lang;
      localStorage.setItem(CONFIG.saveKey + 'idioma', lang);
      this.applyLanguage();
      Audio.playSfx('click');
    }));

    /* Sliders de volumen (menú y pausa sincronizados) */
    const pairs = [['#music-slider', '#music-slider2', '#music-val', '#music-val2', v => { Audio.setMusicVol(v / 100); }],
                   ['#sfx-slider', '#sfx-slider2', '#sfx-val', '#sfx-val2', v => { Audio.setSfxVol(v / 100); Audio.playSfx('pickup'); }]];
    pairs.forEach(([a, b, va, vb, fn]) => {
      const els = [$(a), $(b)];
      els.forEach(s => s.addEventListener('input', () => {
        const v = parseInt(s.value, 10);
        els.forEach(x => { x.value = v; });
        $(va).textContent = v; $(vb).textContent = v;
        fn(v);
        localStorage.setItem(CONFIG.saveKey + 'vol', JSON.stringify({ m: Audio.musicVol, s: Audio.sfxVol }));
      }));
    });

    /* Nueva partida con confirmación */
    $('#btn-new-game').addEventListener('click', () => {
      this.confirm(T('confirm_new_title'), T('confirm_new_text'), () => { this.hide('#saves-menu'); Menu.startNewGame(); });
    });

    /* Confirmación genérica */
    $('#confirm-yes').addEventListener('click', () => { const cb = this.confirmCb; this.confirmCb = null; this.hide('#confirm-menu'); if (cb) cb(); });
    $('#confirm-no').addEventListener('click', () => { this.confirmCb = null; this.hide('#confirm-menu'); });

    /* Pausa */
    $('#pause-btn').addEventListener('click', () => PlayerControls.togglePause());
    $('#btn-resume').addEventListener('click', () => PlayerControls.togglePause());
    $('#btn-pause-menu').addEventListener('click', () => {
      this.confirm(T('pause_exit_confirm'), T('pause_exit_text'), () => { Menu.toMainMenu(); });
    });

    /* Calidad */
    $('#quality-select').addEventListener('change', (e) => {
      World.setQuality(e.target.value);
      localStorage.setItem(CONFIG.saveKey + 'quality', e.target.value);
    });

    this.applyLanguage();
    this.restorePrefs();
  },

  restorePrefs() {
    try {
      const vol = JSON.parse(localStorage.getItem(CONFIG.saveKey + 'vol') || 'null');
      if (vol) {
        ['#music-slider', '#music-slider2'].forEach(s => $(s).value = Math.round((vol.m ?? .7) * 100));
        ['#sfx-slider', '#sfx-slider2'].forEach(s => $(s).value = Math.round((vol.s ?? .8) * 100));
        ['#music-val', '#music-val2'].forEach(s => $(s).textContent = Math.round((vol.m ?? .7) * 100));
        ['#sfx-val', '#sfx-val2'].forEach(s => $(s).textContent = Math.round((vol.s ?? .8) * 100));
        Audio.setMusicVol(vol.m ?? .7); Audio.setSfxVol(vol.s ?? .8);
      }
      const q = localStorage.getItem(CONFIG.saveKey + 'quality');
      if (q) { $('#quality-select').value = q; }
      if (q === 'low') World.setQuality('low');
    } catch (e) {}
  },

  /** Re-traduce TODOS los textos con data-i18n y los dinámicos. */
  applyLanguage() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
    $('#menu-title').innerHTML = lang === 'es' ? 'LA CASA<br>DE LOS 7 DÍAS' : 'THE HOUSE<br>OF 7 DAYS';
    $('#menu-tagline').textContent = T('menu_tagline');
    $('#day-label').textContent = T('day_label', { d: Game.day });
    $('#day-intro-text').textContent = T('day_label', { d: Game.day });
    $('#day-intro-sub').textContent = T('day' + Game.day + '_sub');
    $('#task-title').textContent = T('task_title');
    $('#note-close').textContent = T('ui_close');
    $('#code-cancel').textContent = T('ui_cancel');
    this.renderSaves();
    HUD.refresh();
  },

  show(id) { this.hideAllSubmenus(); $(id === 'menu' ? '#menu' : '#' + id).classList.add('visible'); },
  hide(sel) { $(sel).classList.remove('visible'); },
  hideAllSubmenus() { $$('.submenu').forEach(s => s.classList.remove('visible')); $('#exit-screen').classList.remove('visible'); },

  confirm(title, text, cb) {
    this.hideAllSubmenus();
    $('#confirm-title').textContent = title;
    $('#confirm-text').textContent = text;
    $('#confirm-menu').classList.add('visible');
    this.confirmCb = cb;
  },

  /** Render de los 3 slots + autoguardado (solo lectura). */
  renderSaves() {
    const wrap = $('#save-slots');
    wrap.innerHTML = '';
    const mkSlot = (slot, data, readonly) => {
      const s = Save.summary(data);
      const div = document.createElement('div');
      div.className = 'save-slot' + (data ? '' : ' empty');
      const info = document.createElement('div');
      info.className = 'ss-info';
      info.innerHTML = `<div class="ss-title">${slot === 'auto' ? '💾 ' + T('saves_auto') : ' SLOT ' + slot} · ${s.title}</div><div class="ss-sub">${data ? s.sub : T('saves_empty')}</div>`;
      div.appendChild(info);
      const acts = document.createElement('div');
      acts.className = 'ss-actions';
      if (!readonly) {
        const bSave = document.createElement('button'); bSave.className = 'ss-btn'; bSave.textContent = T('saves_save');
        bSave.onclick = () => { if (Game.state === 'playing' || Game.state === 'paused') { Save.write(slot); this.renderSaves(); toast(T('msg_saved', { s: slot })); } else toast(T('err_no_save')); };
        acts.appendChild(bSave);
      }
      if (data) {
        const bLoad = document.createElement('button'); bLoad.className = 'ss-btn'; bLoad.textContent = T('saves_load');
        bLoad.onclick = () => Menu.loadGame(slot);
        acts.appendChild(bLoad);
        if (!readonly) {
          const bDel = document.createElement('button'); bDel.className = 'ss-btn del'; bDel.textContent = T('saves_delete');
          bDel.onclick = () => { this.confirm(T('confirm_new_title'), T('msg_deleted', { s: slot }), () => { Save.erase(slot); this.renderSaves(); }); };
          acts.appendChild(bDel);
        }
      }
      div.appendChild(acts);
      wrap.appendChild(div);
    };
    mkSlot('auto', Save.read('auto'), true);
    CONFIG.slots.forEach(sl => mkSlot(sl, Save.read(sl), false));
  },
};

/* ══════════════════════════ 7. TEXTURAS PROCEDURALES ══════════════════════
   Se generan por canvas (sin archivos externos): madera, pared, óxido,
   sangre, papel... y variantes "macabras" de cada una.
   ════════════════════════════════════════════════════════════════════════ */
const Tex = {
  cache: {},

  make(name) {
    if (this.cache[name]) return this.cache[name];
    const cv = document.createElement('canvas');
    const S = 256;
    cv.width = cv.height = S;
    const x = cv.getContext('2d');
    const rnd = mulberry32(hashStr(name));
    const mac = Game.phase === 'macabra';

    const fill = (c) => { x.fillStyle = c; x.fillRect(0, 0, S, S); };
    const noise = (n, alpha, mono = true) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = mono ? `rgba(${rnd()>.5?255:0},${rnd()>.5?255:0},${rnd()>.5?255:0},${alpha})` : `rgba(0,0,0,${alpha})`;
        x.globalAlpha = alpha * (0.5 + rnd() * 0.5);
        x.fillStyle = mono ? (rnd() > .5 ? '#fff' : '#000') : '#000';
        x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 3, 1 + rnd() * 3);
        x.globalAlpha = 1;
      }
    };

    switch (name) {
      case 'madera': case 'madera_macabra': {
        // tablones horizontales con vetas, nudos y juntas — mucho más realista que rayas sueltas
        fill(mac ? '#33241a' : '#8a6a4e');
        const plank = S / 5;
        for (let p = 0; p < 5; p++) {
          const py = p * plank;
          // tono ligeramente distinto por tablón
          x.fillStyle = mac
            ? `rgba(${38 + rnd() * 14 | 0},${26 + rnd() * 10 | 0},${18 + rnd() * 8 | 0},.55)`
            : `rgba(${120 + rnd() * 40 | 0},${90 + rnd() * 28 | 0},${58 + rnd() * 20 | 0},.4)`;
          x.fillRect(0, py, S, plank);
          // vetas
          for (let v = 0; v < 9; v++) {
            x.strokeStyle = mac ? `rgba(16,10,6,${.3 + rnd() * .35})` : `rgba(${58 + rnd() * 20 | 0},${38 + rnd() * 14 | 0},${22 + rnd() * 10 | 0},${.28 + rnd() * .3})`;
            x.lineWidth = .8 + rnd() * 1.6;
            x.beginPath();
            const y0 = py + 4 + rnd() * (plank - 8); let y = y0;
            x.moveTo(0, y);
            for (let px = 0; px <= S; px += 14) { y = y0 + Math.sin(px * .03 + v * 2 + p) * 2.5 + (rnd() - .5) * 2; x.lineTo(px, y); }
            x.stroke();
          }
          // nudo de madera ocasional
          if (rnd() < .7) {
            const kx = 20 + rnd() * (S - 40), ky = py + plank * .5;
            for (let r = 6; r > 0; r--) {
              x.strokeStyle = mac ? `rgba(18,10,6,${.25 + r * .06})` : `rgba(60,38,20,${.22 + r * .06})`;
              x.lineWidth = 1.4; x.beginPath(); x.ellipse(kx, ky, r * 1.6, r * .9, 0, 0, 7); x.stroke();
            }
          }
          // junta entre tablones
          x.fillStyle = mac ? 'rgba(8,4,2,.85)' : 'rgba(38,24,12,.7)';
          x.fillRect(0, py, S, 1.6);
        }
        if (mac) { x.strokeStyle = 'rgba(15,8,4,.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(S * .1, S * .8); x.lineTo(S * .9, S * .2); x.stroke(); }
        break;
      }
      case 'pared': case 'pared_macabra': {
        fill(mac ? '#4f463c' : '#cfc4ae');
        noise(900, .06);
        // zócalo
        x.fillStyle = mac ? '#241a12' : '#7a5c40'; x.fillRect(0, S * .82, S, S * .18);
        if (mac) {
          x.fillStyle = 'rgba(90,10,10,.55)';
          for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(rnd() * S, rnd() * S * .8, 10 + rnd() * 30, 20 + rnd() * 50, 0, 0, 7); x.fill(); }
          x.strokeStyle = 'rgba(70,8,8,.7)'; x.lineWidth = 2;
          for (let i = 0; i < 3; i++) { x.beginPath(); let px = rnd() * S, py = 0; x.moveTo(px, py); while (py < S * .8) { px += (rnd() - .5) * 30; py += 20 + rnd() * 30; x.lineTo(px, py); } x.stroke(); }
        }
        break;
      }
      case 'suelo': case 'suelo_macabra': {
        // tarima de tablones largos con vetas y variación de tono
        fill(mac ? '#2c221a' : '#9c7a58');
        const pl = S / 3;
        for (let r = 0; r < 3; r++) {
          const off = (r % 2) * pl * .5;                       // juntas desfasadas
          for (let c = -1; c < 3; c++) {
            const px = c * pl + off, py = r * pl;
            x.fillStyle = `rgba(${rnd() * (mac ? 20 : 36) | 0},${rnd() * (mac ? 14 : 26) | 0},${rnd() * (mac ? 10 : 16) | 0},${.22 + rnd() * .2})`;
            x.fillRect(px + 1, py + 1, pl - 2, pl - 2);
            // vetas del tablón
            for (let v = 0; v < 3; v++) {
              x.strokeStyle = mac ? `rgba(10,6,3,${.3 + rnd() * .3})` : `rgba(70,48,26,${.25 + rnd() * .3})`;
              x.lineWidth = .8 + rnd();
              x.beginPath();
              const y0 = py + 4 + rnd() * (pl - 8);
              x.moveTo(Math.max(px, 0), y0);
              for (let sx = Math.max(px, 0); sx < Math.min(px + pl, S); sx += 12) x.lineTo(sx, y0 + Math.sin(sx * .05 + v) * 1.6);
              x.stroke();
            }
            x.strokeStyle = mac ? 'rgba(8,5,2,.95)' : 'rgba(52,34,18,.75)';
            x.lineWidth = 1.6;
            x.strokeRect(px + .5, py + .5, pl - 1, pl - 1);
          }
        }
        noise(400, .07);
        if (mac) { x.fillStyle = 'rgba(80,10,10,.4)'; x.beginPath(); x.ellipse(S * .5, S * .55, 70, 40, .4, 0, 7); x.fill(); }
        break;
      }
      case 'metal': case 'metal_oxido': {
        fill(mac ? '#5a3525' : '#9aa0a6');
        if (mac) {
          for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${120 + rnd() * 60 | 0},${60 + rnd() * 40 | 0},20,${.3 + rnd() * .4})`;
            x.beginPath(); x.ellipse(rnd() * S, rnd() * S, 4 + rnd() * 26, 4 + rnd() * 20, rnd() * 3, 0, 7); x.fill(); }
        } else {
          x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, S, 8);
          noise(300, .1);
        }
        break;
      }
      case 'tela': case 'tela_macabra': {
        fill(mac ? '#3c3a52' : '#7a8a9c');
        // tejido visible: trama diagonal fina + hilos
        x.globalAlpha = .13;
        for (let i = -S; i < S * 2; i += 5) {
          x.strokeStyle = rnd() > .5 ? '#fff' : '#000'; x.lineWidth = 1.4;
          x.beginPath(); x.moveTo(i, 0); x.lineTo(i - S, S); x.stroke();
          x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke();
        }
        x.globalAlpha = 1;
        noise(900, .06);
        if (mac) { x.fillStyle = 'rgba(60,55,90,.5)'; x.fillRect(0, 0, S, 30); x.fillStyle = 'rgba(30,28,45,.6)'; x.fillRect(0, S - 40, S, 40); }
        break;
      }
      case 'papel': {
        fill('#e8e2d0');
        noise(300, .05);
        x.fillStyle = 'rgba(120,100,60,.4)';
        for (let i = 0; i < 5; i++) x.fillRect(20, 30 + i * 40, 180 - rnd() * 60, 2);
        break;
      }
      case 'espejo': {
        const gr = x.createLinearGradient(0, 0, S, S);
        gr.addColorStop(0, '#c8d4dc'); gr.addColorStop(.5, '#8fa4b0'); gr.addColorStop(1, '#b0c4cc');
        x.fillStyle = gr; x.fillRect(0, 0, S, S);
        x.strokeStyle = '#6a5a40'; x.lineWidth = 10; x.strokeRect(5, 5, S - 10, S - 10);
        break;
      }
      case 'espejo_roto': {
        const gr = x.createLinearGradient(0, 0, S, S);
        gr.addColorStop(0, '#20262a'); gr.addColorStop(.5, '#0d1214'); gr.addColorStop(1, '#1a2024');
        x.fillStyle = gr; x.fillRect(0, 0, S, S);
        x.strokeStyle = '#0a0e10';
        for (let i = 0; i < 14; i++) { x.lineWidth = 1 + rnd() * 2; x.beginPath();
          x.moveTo(rnd() * S, rnd() * S); x.lineTo(rnd() * S, rnd() * S); x.lineTo(rnd() * S, rnd() * S); x.closePath();
          x.fillStyle = `rgba(${180 + rnd() * 60 | 0},${200 + rnd() * 40 | 0},210,.18)`; x.fill(); x.stroke(); }
        x.fillStyle = 'rgba(120,15,15,.35)'; x.beginPath(); x.ellipse(S * .3, S * .7, 40, 24, .5, 0, 7); x.fill();
        break;
      }
      case 'sangre': {
        fill('#5a0a0a');
        for (let i = 0; i < 10; i++) { x.fillStyle = `rgba(${80 + rnd() * 60 | 0},5,5,${.5 + rnd() * .5})`;
          x.beginPath(); x.ellipse(rnd() * S, rnd() * S, 8 + rnd() * 40, 12 + rnd() * 60, rnd() * 3, 0, 7); x.fill(); }
        break;
      }
      case 'piedra': case 'piedra_macabra': {
        // mampostería: bloques con borde biselado y variación de tono
        fill(mac ? '#3f3a34' : '#8f8a80');
        const bh = S / 4;
        for (let r = 0; r < 4; r++) {
          const off = (r % 2) * (S / 8);
          for (let c = -1; c < 4; c++) {
            const px = c * (S / 4) + off, py = r * bh;
            const g = 34 + rnd() * 26;
            x.fillStyle = mac
              ? `rgba(${g * .82 | 0},${g * .76 | 0},${g * .68 | 0},.55)`
              : `rgba(${g + 110 | 0},${g + 106 | 0},${g + 98 | 0},.5)`;
            x.fillRect(px + 2, py + 2, S / 4 - 3, bh - 3);
            // highlight/sombra para dar volumen
            x.fillStyle = 'rgba(255,255,255,.09)'; x.fillRect(px + 2, py + 2, S / 4 - 3, 2);
            x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(px + 2, py + bh - 4, S / 4 - 3, 2);
          }
          x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, r * bh, S, 1.4);
        }
        // desgaste
        for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(0,0,0,${.08 + rnd() * .12})`; x.beginPath(); x.ellipse(rnd() * S, rnd() * S, 6 + rnd() * 20, 4 + rnd() * 12, rnd() * 3, 0, 7); x.fill(); }
        if (mac) { x.fillStyle = 'rgba(70,10,10,.4)'; x.beginPath(); x.ellipse(S * .6, S * .3, 50, 26, .3, 0, 7); x.fill(); }
        break;
      }
      default: { fill('#888'); noise(400, .1); }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache[name] = tex;
    return tex;
  },

  /** Textura de escritura en sangre (mensaje del día). */
  bloodWriting(textKey) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const x = cv.getContext('2d');
    x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 512, 256);
    x.font = 'bold 64px Georgia, serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#7a0f0f';
    x.shadowColor = '#3a0505'; x.shadowBlur = 12;
    const lines = wrapText(x, T(textKey), 460).split('\n');
    lines.forEach((ln, i) => x.fillText(ln, 256, 70 + i * 76));
    x.shadowBlur = 0;
    // goteo
    const rnd = mulberry32(hashStr(textKey + 'drip'));
    for (let i = 0; i < lines.length; i++) {
      const w = x.measureText(lines[i]).width;
      for (let d = 0; d < 4; d++) { const px = 256 - w / 2 + rnd() * w; const py = 70 + i * 76 + 30;
        x.fillRect(px, py, 3, 20 + rnd() * 70); }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  /** Dibujo infantil con tiza (mapa de pistas del Niño). */
  chalkDrawing(kind) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const x = cv.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(230,230,240,.85)'; x.lineWidth = 5; x.lineCap = 'round';
    const rnd = mulberry32(hashStr(kind));
    if (kind === 'mapa1') { // plano de la planta baja con X en el salón
      x.strokeRect(28, 40, 200, 180);
      x.beginPath(); x.moveTo(128, 40); x.lineTo(128, 150); x.moveTo(28, 150); x.lineTo(228, 150); x.stroke();
      x.font = 'bold 42px Georgia'; x.fillStyle = 'rgba(255,80,80,.9)'; x.textAlign='center';
      x.fillText('X', 70 + rnd() * 20, 110);
    } else if (kind === 'mapa2') { // plano planta alta con X en el baño2
      x.strokeRect(28, 30, 200, 190);
      x.beginPath(); x.moveTo(28, 130); x.lineTo(228, 130); x.moveTo(130, 30); x.lineTo(130, 220); x.stroke();
      x.font = 'bold 42px Georgia'; x.fillStyle = 'rgba(255,80,80,.9)'; x.textAlign='center';
      x.fillText('X', 190, 90);
    } else { // luna + familia
      x.beginPath(); x.arc(180, 60, 26, 0, 7); x.stroke();
      [40, 80, 120].forEach((px, i) => { x.beginPath(); x.arc(px, 180 - i * 8, 16 + (i === 1 ? 8 : 0), 0, 7); x.stroke(); });
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },
};

/* PRNG determinista para texturas */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function wrapText(ctx, text, maxW) {
  const words = String(text).split(' '); const lines = []; let cur = '';
  words.forEach(w => { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; });
  if (cur) lines.push(cur);
  return lines.join('\n');
}

/* ══════════════════════════ 8. MUNDO — CASA, COLISIONES ══════════════════
   Casa de 2 plantas + sótano con la MISMA geometría en versión bonita y
   macabra (solo cambian texturas/luz/niebla). Colisión: AABB por pared/mueble.
   ════════════════════════════════════════════════════════════════════════ */

/** Añade a un mesh/grupo una hitbox de interacción invisible y generosa
 *  (para objetos pequeños o de superficie: vaso, martillo, grifo, fogón…).
 *  El Raycaster de Three ignora .visible, así que usamos material invisible.
 *  sizeXZ: lado horizontal · sizeY: alto · liftY: elevación sobre el origen. */
function addPickupHitbox(group, sizeXZ = .5, sizeY = .5, liftY = 0) {
  const hb = new THREE.Mesh(
    new THREE.BoxGeometry(sizeXZ, sizeY, sizeXZ),
    new THREE.MeshBasicMaterial({ visible: false }));
  hb.position.y = liftY + sizeY / 2;
  group.add(hb);
  return hb;
}

const World = {
  scene: null, renderer: null, camera: null,
  houseGroup: null, lightsGroup: null,
  colliders: [],            // THREE.Box3
  interactables: [],        // meshes con userData.interact
  tweens: [],
  quality: 'high',
  clockMeshes: [],
  flickerLights: [],
  raycaster: new THREE.Raycaster(),

  init(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality === 'high', powerPreference: 'high-performance' });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality === 'high' ? 2 : 1.25));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050505);
    this.camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.08, 90);
    this.camera.rotation.order = 'YXZ';

    this.scene.add(this.camera);
    addEventListener('resize', () => {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });
  },

  setQuality(q) {
    this.quality = q;
    if (this.renderer) {
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, q === 'high' ? 2 : 1.25));
    }
  },

  /* ── Construcción total (al iniciar día, cargar partida o cambiar de fase) ── */
  buildAll() {
    if (this.houseGroup) { this.scene.remove(this.houseGroup); this.houseGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    if (this.lightsGroup) { this.scene.remove(this.lightsGroup); }
    // FIX: limpiar caché de texturas para que se regeneren según la fase (bonita/macabra);
    // antes las variantes macabras nunca se veían porque la caché conservaba las del arranque
    Tex.cache = {};
    this.colliders = []; this.interactables = []; this.clockMeshes = []; this.flickerLights = []; this.tweens = [];
    this.houseGroup = new THREE.Group();
    this.lightsGroup = new THREE.Group();
    this.scene.add(this.houseGroup, this.lightsGroup);

    const mac = Game.phase === 'macabra';
    this.scene.fog = new THREE.FogExp2(mac ? 0x1a0505 : 0x0a0a12, mac ? 0.11 : 0.028);
    this.scene.background = new THREE.Color(mac ? 0x160404 : 0x0a0a12);

    this.buildSlabsAndStairs();
    this.buildFloor1();
    this.buildFloor2();
    this.buildBasement();
    this.applyAtmosphere();
    Narrative.decorateForState();   // añade notas de sangre, dibujos, objetos de puzle según el día
  },

  /* ═�═══ Helpers de geometría ════ */
  box(x, y, z, w, h, d, mat, opts = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = m.receiveShadow = false;
    this.houseGroup.add(m);
    if (opts.collide !== false) this.colliders.push(new THREE.Box3(
      new THREE.Vector3(x - w / 2, y, z - d / 2),
      new THREE.Vector3(x + w / 2, y + h, z + d / 2)));
    if (opts.name) m.name = opts.name;
    return m;
  },
  mat(texName, repeat = 1, rx = 1, ry = 1) {
    const t = Tex.make(texName).clone();
    t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx * repeat, ry * repeat);
    return new THREE.MeshLambertMaterial({ map: t });
  },
  plainMat(color) { return new THREE.MeshLambertMaterial({ color }); },

  /** Muro a lo largo de X o Z con huecos (puertas). w= grosor. */
  wallX(z, x1, x2, y0, h, texName, gaps = [], thick = 0.3) {
    let cur = Math.min(x1, x2);
    const end = Math.max(x1, x2);
    const segs = gaps.map(g => [g[0], g[1]]).sort((a, b) => a[0] - b[0]);
    for (const [gs, ge] of segs.concat([[end, end]])) {
      if (gs > cur) this.box((cur + gs) / 2, y0, z, gs - cur, h, thick, this.mat(texName, 1, Math.max(1, (gs - cur) / 2), 1), { collide: true });
      cur = Math.max(cur, ge);
    }
  },
  wallZ(x, z1, z2, y0, h, texName, gaps = [], thick = 0.3) {
    let cur = Math.min(z1, z2);
    const end = Math.max(z1, z2);
    const segs = gaps.map(g => [g[0], g[1]]).sort((a, b) => a[0] - b[0]);
    for (const [gs, ge] of segs.concat([[end, end]])) {
      if (gs > cur) this.box(x, y0, (cur + gs) / 2, thick, h, gs - cur, this.mat(texName, 1, 1, Math.max(1, (gs - cur) / 2)), { collide: true });
      cur = Math.max(cur, ge);
    }
  },

  /** Escalera recta: N peldaños sólidos desde (x,z) dirección dz±/dx±. */
  stairs(x, z, dirX, dirZ, steps, rise, depth, width, y0, texStep, texSide) {
    for (let i = 1; i <= steps; i++) {
      const top = y0 + i * rise;
      const cx = x + dirX * (i - 0.5) * depth;
      const cz = z + dirZ * (i - 0.5) * depth;
      const w = dirX ? depth : width, d = dirZ ? depth : width;
      this.box(cx, y0, cz, w, top - y0, d, this.mat(texStep, 1, 2, 1));
    }
  },

  /** Reloj de pared/mesita: caja + esfera con hora dibujada. */
  clock(x, y, z, ry, size, timeStr, macabra, interactId) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const c2 = cv.getContext('2d');
    c2.fillStyle = macabra ? '#241a14' : '#d8d2c4'; c2.fillRect(0, 0, 256, 256);
    c2.beginPath(); c2.arc(128, 128, 108, 0, 7); c2.fillStyle = macabra ? '#15100b' : '#f5f2e8'; c2.fill();
    c2.lineWidth = 9; c2.strokeStyle = macabra ? '#3a3025' : '#4a3b28'; c2.stroke();
    c2.fillStyle = '#111';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const big = i % 3 === 0;
      c2.beginPath(); c2.arc(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90, big ? 7 : 4, 0, 7); c2.fill();
    }
    // marcas de minutos
    c2.fillStyle = macabra ? '#4a3828' : '#8a8070';
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; c2.fillRect(128 + Math.sin(a) * 101 - 1, 128 - Math.cos(a) * 101 - 1, 2, 2); }
    if (macabra) { c2.fillStyle = 'rgba(122,16,16,.75)'; c2.font = 'bold 34px monospace'; c2.textAlign = 'center'; c2.fillText(timeStr, 128, 242); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const body = new THREE.Mesh(new THREE.BoxGeometry(size, size, .07), this.plainMat(macabra ? 0x241a14 : 0x6a5a40));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(size * .92, size * .92), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = .04;
    body.add(face);
    // MANILLAS como meshes independientes (giran al acercarse)
    const mkHand = (len, w, col) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .015), new THREE.MeshBasicMaterial({ color: col }));
      m.position.y = len / 2;
      g.add(m); g.position.z = .06;
      body.add(g);
      return g;
    };
    const hourHand = mkHand(size * .21, size * .045, macabra ? 0x7a1010 : 0x2a2a2a);
    const minHand = mkHand(size * .33, size * .03, macabra ? 0x5a0c0c : 0x111111);
    const pivot = new THREE.Mesh(new THREE.CircleGeometry(size * .025, 10), new THREE.MeshBasicMaterial({ color: macabra ? 0x7a1010 : 0x333333 }));
    pivot.position.z = .075; body.add(pivot);
    // ángulo inicial según "H:MM"
    const mmatch = /(\d+):(\d+)/.exec(timeStr);
    let hAng = 0, mAng = 0, paused = !!(Game.flags.relojParado || macabra);
    if (mmatch) {
      const hh = parseInt(mmatch[1]) % 12, mm = parseInt(mmatch[2]);
      hAng = -(hh + mm / 60) / 12 * Math.PI * 2;
      mAng = -mm / 60 * Math.PI * 2;
    }
    hourHand.rotation.z = hAng; minHand.rotation.z = mAng;
    // animación al acercarse (ver World.update): las manillas avanzan visiblemente
    body.userData.clockAnim = (dt) => {
      const spin = paused ? dt * 2.6 : dt * 1.1;           // parado/macabro: giran solas más rápido (inquietante)
      minHand.rotation.z -= spin;
      hourHand.rotation.z -= spin / 12;
    };
    body.position.set(x, y, z); body.rotation.y = ry;
    this.houseGroup.add(body);
    this.clockMeshes.push(body);
    if (interactId) this.makeInteractable(body, interactId, { promptKey: 'int_reloj' });
    return body;
  },

  /** Ventana con marco + cortinas (decorativa, sobre muro perimetral). */
  window(x, y, z, ry) {
    const mac = Game.phase === 'macabra';
    const grp = new THREE.Group();
    // ── EXTERIOR VISIBLE: dos capas de bosque para dar profundidad + suelo ──
    const far = this.makeForestCanvas(true);    // lejana: difusa, pequeña
    const near = this.makeForestCanvas(false);  // cercana: detallada
    far.tex.repeat.set(2, 1); near.tex.repeat.set(3, 1);
    far.tex.wrapS = near.tex.wrapS = THREE.RepeatWrapping;
    const forestFar = new THREE.Mesh(new THREE.PlaneGeometry(26, 9),
      new THREE.MeshBasicMaterial({ map: far.tex, transparent: true, opacity: .85 }));
    forestFar.position.set(0, 2.2, -14);
    const forestNear = new THREE.Mesh(new THREE.PlaneGeometry(16, 6.5),
      new THREE.MeshBasicMaterial({ map: near.tex, transparent: true }));
    forestNear.position.set(0, .2, -7.5);
    grp.add(forestFar, forestNear);
    // suelo exterior (colina de hierba hasta el horizonte)
    const groundCv = document.createElement('canvas'); groundCv.width = 128; groundCv.height = 64;
    const gc = groundCv.getContext('2d');
    const gg = gc.createLinearGradient(0, 0, 0, 64);
    if (mac) { gg.addColorStop(0, '#241a10'); gg.addColorStop(1, '#0e0a06'); }
    else if (Game.day >= 2) { gg.addColorStop(0, '#16301f'); gg.addColorStop(1, '#0a1810'); }
    else { gg.addColorStop(0, '#4a7a3a'); gg.addColorStop(1, '#2e5026'); }
    gc.fillStyle = gg; gc.fillRect(0, 0, 128, 64);
    // briznas de hierba en el suelo
    gc.strokeStyle = mac ? 'rgba(40,32,20,.5)' : (Game.day >= 2 ? 'rgba(30,60,40,.6)' : 'rgba(90,140,70,.55)');
    gc.lineWidth = 1;
    for (let i = 0; i < 240; i++) {
      const px = Math.random() * 128, py = 10 + Math.random() * 54;
      gc.beginPath(); gc.moveTo(px, py); gc.lineTo(px + (Math.random() - .5) * 3, py - 4 - Math.random() * 4); gc.stroke();
    }
    const groundTex = new THREE.CanvasTexture(groundCv); groundTex.colorSpace = THREE.SRGBColorSpace;
    groundTex.wrapS = THREE.RepeatWrapping; groundTex.repeat.set(3, 1);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 12),
      new THREE.MeshBasicMaterial({ map: groundTex }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -2.1, -8);
    grp.add(ground);
    // hierba 3D animada en primer plano (mechones con sway por viento)
    const grassBlades = [];
    const gmat = this.plainMat(mac ? 0x2a2a1c : 0x3e6b30);
    for (let i = 0; i < 34; i++) {
      const bl = new THREE.Mesh(new THREE.PlaneGeometry(.09, .4 + Math.random() * .3), gmat.clone());
      bl.material.side = THREE.DoubleSide;
      const gx = -4.6 + Math.random() * 9.2, gz = -2.9 - Math.random() * 3.8;
      bl.position.set(gx, -1.35 + Math.random() * .22, gz);
      bl.rotation.y = Math.random() * Math.PI;
      grp.add(bl);
      grassBlades.push({ m: bl, ph: Math.random() * 7 });
    }
    this.tweens.push((dt, t) => {
      for (const g of grassBlades) {
        g.m.rotation.z = Math.sin(t * 1.7 + g.ph) * .22 + Math.sin(t * 3.1 + g.ph * 2) * .08;
      }
    });
    // ── cristal semitransparente (se ve el bosque a través) ──
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4),
      new THREE.MeshBasicMaterial({ color: mac ? 0x180a10 : 0xa8c4d8, transparent: true, opacity: mac ? .35 : .16 }));
    grp.add(glass);
    const frameMat = this.plainMat(mac ? 0x181008 : 0x8a7a5e);
    const fm = (w, h, px, py) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), frameMat); f.position.set(px, py, .02); grp.add(f); };
    fm(1.2, .08, 0, .72); fm(1.2, .08, 0, -.72); fm(.08, 1.5, .58, 0); fm(.08, 1.5, -.58, 0); fm(.05, 1.5, 0, 0);
    const curt = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.5), this.mat(mac ? 'tela_macabra' : 'tela', 1, 1, 2));
    curt.position.set(-.72, 0, .06); grp.add(curt);
    const curt2 = curt.clone(); curt2.position.x = .72; grp.add(curt2);
    grp.position.set(x, y, z); grp.rotation.y = ry;
    this.houseGroup.add(grp);
    return grp;
  },

  /** Canvas del bosque exterior (día 1: luz de día; después: noche; macabra: bosque muerto).
   *  far=true → versión difusa para la capa lejana. */
  makeForestCanvas(far) {
    const mac = Game.phase === 'macabra';
    const night = Game.day >= 2;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 341;
    const c = cv.getContext('2d');
    // cielo
    if (mac) {
      const g1 = c.createLinearGradient(0, 0, 0, 341); g1.addColorStop(0, '#0a0306'); g1.addColorStop(1, '#1a0808');
      c.fillStyle = g1; c.fillRect(0, 0, 512, 341);
    } else if (night) {
      const g1 = c.createLinearGradient(0, 0, 0, 341); g1.addColorStop(0, '#060913'); g1.addColorStop(.7, '#0c1424'); g1.addColorStop(1, '#101a2c');
      c.fillStyle = g1; c.fillRect(0, 0, 512, 341);
      // luna con halo + estrellas de distinto brillo
      const halo = c.createRadialGradient(410, 60, 10, 410, 60, 70);
      halo.addColorStop(0, 'rgba(232,232,216,.5)'); halo.addColorStop(1, 'rgba(232,232,216,0)');
      c.fillStyle = halo; c.fillRect(340, 0, 140, 130);
      c.fillStyle = '#e8e8d8'; c.beginPath(); c.arc(410, 60, 22, 0, 7); c.fill();
      c.fillStyle = 'rgba(200,200,190,.35)'; c.beginPath(); c.arc(403, 55, 6, 0, 7); c.fill();
      c.beginPath(); c.arc(416, 66, 4, 0, 7); c.fill();
      for (let i = 0; i < 90; i++) {
        c.globalAlpha = .3 + Math.random() * .7;
        const ss = Math.random() > .85 ? 2.2 : 1.4;
        c.fillStyle = '#dde4f0'; c.fillRect(Math.random() * 512, Math.random() * 160, ss, ss);
      }
      c.globalAlpha = 1;
    } else {
      const g1 = c.createLinearGradient(0, 0, 0, 341); g1.addColorStop(0, '#6ab0e4'); g1.addColorStop(.55, '#9ccbe8'); g1.addColorStop(1, '#c9e2d8');
      c.fillStyle = g1; c.fillRect(0, 0, 512, 341);
      // sol con halo cálido
      const sunHalo = c.createRadialGradient(120, 70, 12, 120, 70, 90);
      sunHalo.addColorStop(0, 'rgba(255,243,201,.9)'); sunHalo.addColorStop(1, 'rgba(255,243,201,0)');
      c.fillStyle = sunHalo; c.fillRect(30, 0, 190, 160);
      c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(120, 70, 24, 0, 7); c.fill();
      // nubes con volumen (capas de elipses)
      for (let i = 0; i < 6; i++) {
        const cx = Math.random() * 512, cy = 30 + Math.random() * 80;
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j < 3 ? 'rgba(255,255,255,.85)' : 'rgba(230,238,246,.7)';
          c.beginPath(); c.ellipse(cx + j * 16 - 40, cy + (j % 2) * 7, 28 - j * 2, 13, 0, 0, 7); c.fill();
        }
      }
    }
    // suelo del bosque con sendero sinuoso
    c.fillStyle = mac ? '#140c08' : (night ? '#0a1410' : '#3e5a34');
    c.fillRect(0, 210, 512, 131);
    if (!mac && !night) {
      // sendero de tierra que serpentea
      c.strokeStyle = '#8a7350'; c.lineWidth = 26; c.lineCap = 'round';
      c.beginPath(); c.moveTo(80, 341);
      c.bezierCurveTo(160, 300, 260, 320, 340, 280);
      c.bezierCurveTo(400, 255, 440, 270, 480, 250);
      c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1;
      // sombras de los árboles (luz desde la izquierda)
      c.fillStyle = 'rgba(20,40,16,.25)';
      for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(60 + i * 60, 240, 40, 9, .1, 0, 7); c.fill(); }
    }
    // árboles (troncos con sombreado + copas con volumen), 3 filas de profundidad
    const rnd = mulberry32(far ? 77 : 33);
    const rows = far
      ? [{ y: 205, s: .5, col: mac ? '#0f0a06' : (night ? '#0c1a12' : '#33552d'), trunk: mac ? '#0a0705' : (night ? '#080c0a' : '#4a3826') }]
      : [
        { y: 205, s: .7, col: mac ? '#120b07' : (night ? '#10201a' : '#2e4a28'), trunk: mac ? '#0a0705' : (night ? '#080c0a' : '#4a3826') },
        { y: 185, s: .95, col: mac ? '#160e08' : (night ? '#14281e' : '#386032'), trunk: mac ? '#0c0806' : (night ? '#0a100c' : '#52402c') },
        { y: 160, s: 1.25, col: mac ? '#1c120a' : (night ? '#18301f' : '#467a3c'), trunk: mac ? '#0e0a07' : (night ? '#0c120e' : '#5c4832') },
      ];
    for (const r of rows) {
      for (let i = 0; i < 10; i++) {
        const tx = 15 + i * 52 + (rnd() - .5) * 20;
        const th = 100 * r.s, tw = 14 * r.s;
        // tronco con sombreado lateral (gradiente)
        const tg = c.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0);
        tg.addColorStop(0, 'rgba(0,0,0,.35)'); tg.addColorStop(.4, r.trunk); tg.addColorStop(1, 'rgba(0,0,0,.45)');
        c.fillStyle = tg;
        c.fillRect(tx - tw / 2, r.y - th, tw, th);
        // copas: 4 blobs con luz/sombra
        if (mac) {
          c.strokeStyle = '#0a0705'; c.lineWidth = 4;
          c.beginPath(); c.moveTo(tx, r.y - th * .8); c.lineTo(tx - 22 * r.s, r.y - th - 18); c.stroke();
          c.beginPath(); c.moveTo(tx, r.y - th * .7); c.lineTo(tx + 24 * r.s, r.y - th - 8); c.stroke();
          c.beginPath(); c.moveTo(tx, r.y - th * .9); c.lineTo(tx + 8 * r.s, r.y - th - 26); c.stroke();
        } else {
          for (let b = 0; b < 4; b++) {
            const bx = tx + (b - 1.5) * 13 * r.s, by = r.y - th - 8 * r.s + (b % 2) * 9;
            c.fillStyle = r.col;
            c.beginPath(); c.ellipse(bx, by, 24 * r.s, 27 * r.s, 0, 0, 7); c.fill();
            // iluminación superior
            c.fillStyle = night ? 'rgba(60,90,70,.18)' : 'rgba(190,230,150,.28)';
            c.beginPath(); c.ellipse(bx - 6 * r.s, by - 10 * r.s, 13 * r.s, 14 * r.s, -.3, 0, 7); c.fill();
          }
        }
      }
    }
    // niebla baja (macabra/noche) / bruma diurna
    const gf = c.createLinearGradient(0, 170, 0, 341);
    if (mac) { gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(26,8,8,.6)'); }
    else if (night) { gf.addColorStop(0, 'rgba(10,16,28,0)'); gf.addColorStop(1, 'rgba(10,16,28,.5)'); }
    else { gf.addColorStop(0, 'rgba(220,235,225,0)'); gf.addColorStop(1, 'rgba(215,232,222,.35)'); }
    c.fillStyle = gf; c.fillRect(0, 170, 512, 171);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    return { tex };
  },

  /** Puerta con hoja que gira (animación). */
  door(x, y, z, w, h, ry, texName, hingeSign = 1) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), this.mat(texName, 1, 1, 2));
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.rotation.y = ry;
    leaf.position.set(hingeSign * w / 2, h / 2, 0);
    pivot.add(leaf);
    // pomo
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), this.plainMat(0xc9a227));
    knob.position.set(hingeSign * (w - .14), .95, .07); pivot.add(knob);
    this.houseGroup.add(pivot);
    return pivot;
  },

  makeInteractable(mesh, id, data) {
    mesh.userData.interact = Object.assign({ id }, data);
    this.interactables.push(mesh);
    return mesh;
  },

  /** Tablones clavados (puerta del sótano) — grupo removible, con hitbox completa. */
  boards(x, y, z, ry) {
    const g = new THREE.Group();
    const woodMat = this.mat(Game.phase === 'macabra' ? 'madera_macabra' : 'madera', 1, 1.5, .3);
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, .22, .07), woodMat);
      p.position.set((Math.random() - .5) * .12, .35 + i * .62, .02 + (Math.random() - .5) * .05);
      p.rotation.z = (Math.random() - .5) * .18;
      g.add(p);
    }
    addPickupHitbox(g, 1.5, 2.2, .3);   // hitbox que cubre todo el hueco (y .3..2.5)
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    return g;
  },

  /* ══ MOBILIARIO DECORATIVO (versión bonita / macabra) ══ */
  /** Silla de madera; macabra: volcada en el suelo. */
  chair(x, y, z, ry, mac) {
    const g = new THREE.Group();
    const m = this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 1);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(.46, .08, .46), m); seat.position.y = .45;
    const back = new THREE.Mesh(new THREE.BoxGeometry(.46, .55, .08), m); back.position.set(0, .74, -.2);
    g.add(seat, back);
    [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.05, .44, .05), m); leg.position.set(lx, .22, lz); g.add(leg);
    });
    g.position.set(x, y, z); g.rotation.y = ry;
    if (mac) { g.rotation.z = Math.PI * .46; g.position.y = y + .12; }
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - .3, y, z - .3), new THREE.Vector3(x + .3, y + .95, z + .3)));
    return g;
  },

  /** Planta en maceta; macabra: seca y ladeada. */
  plant(x, y, z, s = 1, mac) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.17 * s, .13 * s, .32 * s, 10), this.plainMat(mac ? 0x2a1c14 : 0x8a5a3c));
    pot.position.y = .16 * s;
    const bush = new THREE.Mesh(new THREE.SphereGeometry(.3 * s, 8, 8), this.plainMat(mac ? 0x4a3a22 : 0x2e6b30));
    bush.position.y = .52 * s;
    if (mac) { bush.scale.set(1, .75, 1); bush.position.x = .1 * s; pot.rotation.z = .16; }
    g.add(pot, bush); g.position.set(x, y, z);
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - .22 * s, y, z - .22 * s), new THREE.Vector3(x + .22 * s, y + .7 * s, z + .22 * s)));
    return g;
  },

  /** Lámpara de pie; macabra: ladeada y sin bombilla. */
  floorLamp(x, y, z, mac) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .06, 10), this.plainMat(mac ? 0x2a241c : 0x3a342c));
    base.position.y = .03;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.45, 8), this.plainMat(mac ? 0x241f18 : 0x6a6458));
    pole.position.y = .78;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(.26, .3, 10, 1, true), this.plainMat(mac ? 0x1c1712 : 0xe8d9b0));
    shade.position.y = 1.58; shade.rotation.x = Math.PI;
    g.add(base, pole, shade);
    if (!mac) { const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe8b0 })); bulb.position.y = 1.5; g.add(bulb); }
    if (mac) { g.rotation.x = .22; shade.rotation.z = .5; }
    g.position.set(x, y, z);
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - .22, y, z - .22), new THREE.Vector3(x + .22, y + 1.6, z + .22)));
    return g;
  },

  /** Lámpara de techo (cordón + pantalla); macabra: torcida y apagada. */
  ceilingLamp(x, y, z, mac) {
    const g = new THREE.Group();
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 6), this.plainMat(0x1a1814));
    cord.position.y = .28;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(.3, .22, 10, 1, true), this.plainMat(mac ? 0x1c1712 : 0xe8d9b0));
    shade.position.y = -.06; shade.rotation.x = Math.PI;
    g.add(cord, shade);
    if (!mac) { const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe8b0 })); bulb.position.y = -.12; g.add(bulb); }
    else g.rotation.z = .3;
    g.position.set(x, y, z);
    this.houseGroup.add(g);
    return g;
  },

  /** Alfombra (pisable, sin colisión); macabra: oscurecida. */
  rug(x, y, z, w, d, color, mac) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.plainMat(mac ? 0x241418 : color));
    r.rotation.x = -Math.PI / 2; r.position.set(x, y + .012, z);
    this.houseGroup.add(r);
    return r;
  },

  /** Cortina de ventana; macabra: rasgada (un paño torcido).
   *  alongX=true → ventana en muro norte/sur (paños separan en X, pegados al muro);
   *  alongX=false → ventana en muro este/oeste (paños separan en Z). */
  curtain(x, y0, z, w, mac, alongX = true) {
    const g = new THREE.Group();
    const m = this.plainMat(mac ? 0x241c1a : 0xa89a80);
    if (mac) {
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(.3, 2.0, .06), m);
      if (alongX) p1.position.set(x - w / 2, y0 + 1.0, z); else { p1.position.set(x, y0 + 1.0, z - w / 2); p1.rotation.y = Math.PI / 2; }
      p1.rotation.z = .12; g.add(p1);
      const rag = new THREE.Mesh(new THREE.BoxGeometry(.14, .9, .06), this.plainMat(0x1c1614));
      if (alongX) { rag.position.set(x + w / 2, y0 + .55, z); } else { rag.position.set(x, y0 + .55, z + w / 2); rag.rotation.y = Math.PI / 2; }
      rag.rotation.z = -.5; g.add(rag);
    } else {
      const mkPane = (px, pz) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(.38, 2.2, .07), m);
        p.position.set(px, y0 + 1.1, pz);
        if (!alongX) p.rotation.y = Math.PI / 2;
        return p;
      };
      g.add(mkPane(x - w / 2, z), mkPane(x + w / 2, z));
    }
    this.houseGroup.add(g);
    return g;
  },

  /** Cuadro con marco; macabra: torcido y sombrío. */
  picture(x, y, z, ry, mac, w = .8, h = .6, kind = 'paisaje') {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + .1, h + .1, .05), this.plainMat(mac ? 0x1c1512 : 0x4a3b28));
    // retrato pintado (óleo) según kind: entidades buenas del lore
    const cv = document.createElement('canvas'); cv.width = 128 * (w / h > 1.1 ? 2 : 1); cv.height = 128;
    const c = cv.getContext('2d');
    const rndP = mulberry32(hashStr(kind));
    // fondo de óleo con pinceladas
    const bg = mac ? '#181008' : '#5a5244';
    c.fillStyle = bg; c.fillRect(0, 0, cv.width, 128);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(${rndP() * 60 | 0},${rndP() * 50 | 0},${rndP() * 36 | 0},.25)`;
      c.fillRect(rndP() * cv.width, rndP() * 128, 8 + rndP() * 20, 3 + rndP() * 5);
    }
    const skin = mac ? '#4a3a30' : '#c9a482', cloth = mac ? '#241a14' : '#3a4a5c';
    if (kind === 'anciano') {
      // EL ANCIANO: figura con bastón, barba larga, mirada serena
      c.fillStyle = cloth; c.beginPath(); c.ellipse(64, 105, 30, 34, 0, 0, 7); c.fill();   // torso
      c.fillStyle = skin; c.beginPath(); c.arc(64, 62, 20, 0, 7); c.fill();                // cabeza
      c.fillStyle = mac ? '#3a3028' : '#d8d2c4';                                            // barba
      c.beginPath(); c.moveTo(46, 66); c.quadraticCurveTo(64, 116, 82, 66); c.quadraticCurveTo(64, 78, 46, 66); c.fill();
      c.fillStyle = '#1a1410'; c.beginPath(); c.arc(56, 58, 2.6, 0, 7); c.arc(72, 58, 2.6, 0, 7); c.fill();  // ojos
      // bastón
      c.strokeStyle = mac ? '#241a10' : '#6a5a40'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(94, 112); c.lineTo(90, 52); c.stroke();
      c.strokeStyle = mac ? '#3a2a1a' : '#8a7a5e'; c.lineWidth = 3;
      c.beginPath(); c.arc(90, 50, 5, Math.PI, 0); c.stroke();
    } else if (kind === 'nino') {
      // EL NIÑO: pequeño, con su caballito de madera
      c.fillStyle = mac ? '#2a1a16' : '#7a9c5c'; c.beginPath(); c.ellipse(64, 100, 24, 26, 0, 0, 7); c.fill();
      c.fillStyle = skin; c.beginPath(); c.arc(64, 58, 18, 0, 7); c.fill();
      c.fillStyle = mac ? '#241a12' : '#8a5a3b';                                             // pelo
      c.beginPath(); c.arc(64, 50, 17, Math.PI, 0); c.fill();
      c.fillStyle = '#1a1410'; c.beginPath(); c.arc(57, 58, 2.4, 0, 7); c.arc(71, 58, 2.4, 0, 7); c.fill();
      c.strokeStyle = mac ? '#241a10' : '#c98a4b'; c.lineWidth = 3;                          // sonrisa
      c.beginPath(); c.arc(64, 64, 7, .2, Math.PI - .2); c.stroke();
      // caballito
      c.strokeStyle = mac ? '#1c140c' : '#8a6a4e'; c.lineWidth = 4;
      c.beginPath(); c.arc(100, 92, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.beginPath(); c.moveTo(110, 84); c.lineTo(118, 74); c.stroke();
    } else if (kind === 'familia') {
      // LA FAMILIA (de la fotografía): padre, madre y niño sonriendo
      const fam = [[34, cloth], [94, '#5c4a3c'], [64, '#4a6a5c']];
      fam.forEach(([fx, fc], i) => {
        const fy = i === 2 ? 1.18 : 1;   // el niño más pequeño
        c.fillStyle = fc;
        c.beginPath(); c.ellipse(fx, 96 * fy + 6, 16, 26 * fy, 0, 0, 7); c.fill();
        c.fillStyle = skin; c.beginPath(); c.arc(fx, 58 * fy + 8, 12 * fy, 0, 7); c.fill();
        c.fillStyle = '#1a1410';
        c.beginPath(); c.arc(fx - 4, 57 * fy + 8, 1.8, 0, 7); c.arc(fx + 4, 57 * fy + 8, 1.8, 0, 7); c.fill();
        c.strokeStyle = '#7a3020'; c.lineWidth = 2;
        c.beginPath(); c.arc(fx, 62 * fy + 8, 5, .2, Math.PI - .2); c.stroke();
      });
    } else {
      // paisaje clásico: casa y colina
      c.fillStyle = mac ? '#241a10' : '#7aa05c'; c.beginPath(); c.ellipse(64, 118, 80, 40, 0, 0, 7); c.fill();
      c.fillStyle = mac ? '#1a120c' : '#8a7a5e'; c.fillRect(44, 68, 40, 34);              // casa
      c.fillStyle = mac ? '#100a06' : '#5c3a2a';
      c.beginPath(); c.moveTo(38, 68); c.lineTo(64, 48); c.lineTo(90, 68); c.fill();       // tejado
      c.fillStyle = mac ? '#241a12' : '#3a2a1a'; c.fillRect(60, 82, 8, 20);               // puerta
      c.fillStyle = mac ? '#0a0604' : '#c9e2ea'; c.fillRect(48, 76, 8, 8); c.fillRect(72, 76, 8, 8);
      c.strokeStyle = mac ? '#0e0a06' : '#3e5a34'; c.lineWidth = 4;                        // árbol
      c.beginPath(); c.moveTo(104, 100); c.lineTo(104, 70); c.stroke();
      c.fillStyle = mac ? '#14100a' : '#4a7a3c'; c.beginPath(); c.arc(104, 62, 18, 0, 7); c.fill();
    }
    // firma/fecha del cuadro
    c.fillStyle = 'rgba(220,210,180,.5)'; c.font = '7px serif';
    c.fillText('la casa — 1974', cv.width - 58, 122);
    // velo macabro
    if (mac) { c.fillStyle = 'rgba(10,4,4,.45)'; c.fillRect(0, 0, cv.width, 128); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    art.position.z = .03;
    g.add(frame, art);
    if (mac) g.rotation.z = .38;
    g.rotation.y = ry;
    g.position.set(x, y, z);
    this.houseGroup.add(g);
    return g;
  },

  /** Librería con libros de colores; macabra: ladeada y libros por el suelo. */
  shelfBooks(x, y, z, ry, mac) {
    const g = new THREE.Group();
    const m = this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2);
    const body = new THREE.Group();
    [[-.62], [.62]].forEach(([lx]) => { const side = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.9, .68), m); side.position.set(lx, .95, .34); body.add(side); });
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.9, .04), m); back.position.set(0, .95, .48); body.add(back);
    [.12, .72, 1.32].forEach(by => { const bald = new THREE.Mesh(new THREE.BoxGeometry(1.24, .05, .62), m); bald.position.set(0, by, .06); body.add(bald); });
    const bookCols = mac ? [0x2a2018, 0x1f1a14, 0x241c14] : [0x8a3b3b, 0x3b6b8a, 0x8a7a3b, 0x5a8a4a, 0x6a4a8a];
    [.17, .77, 1.37].forEach(by => {
      let x2 = -.55;
      while (x2 < .48) {
        const bw = .07 + Math.random() * .05;
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, .34, .3), this.plainMat(bookCols[Math.floor(Math.random() * bookCols.length)]));
        b.position.set(x2 + bw / 2, by + .19, .06); body.add(b);
        x2 += bw + .015 + Math.random() * .04;
      }
    });
    g.add(body);
    if (mac) {
      g.rotation.z = .07;
      for (let i = 0; i < 3; i++) {
        const fb = new THREE.Mesh(new THREE.BoxGeometry(.3, .07, .22), this.plainMat(0x241c14));
        fb.position.set(.5 + Math.random() * .4, .04, .6 + Math.random() * .3); fb.rotation.y = Math.random() * 1.5; g.add(fb);
      }
    }
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    const horiz = Math.abs(Math.sin(ry)) > .7;   // girada 90°: la profundidad va en X
    this.colliders.push(horiz
      ? new THREE.Box3(new THREE.Vector3(x - .42, y, z - .8), new THREE.Vector3(x + .42, y + 1.95, z + .8))
      : new THREE.Box3(new THREE.Vector3(x - .8, y, z - .42), new THREE.Vector3(x + .8, y + 1.95, z + .42)));
    return g;
  },

  /** Telaraña de esquina (solo fase macabra). */
  cobweb(x, y, z, ry) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c2 = cv.getContext('2d');
    c2.strokeStyle = 'rgba(200,195,180,.5)'; c2.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; c2.beginPath(); c2.moveTo(4, 4); c2.lineTo(4 + Math.cos(a) * 118, 4 + Math.sin(a) * 118); c2.stroke(); }
    for (let r = 14; r <= 112; r += 16) { c2.beginPath(); c2.arc(4, 4, r, 0, Math.PI / 2); c2.stroke(); }
    const web = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    web.position.set(x, y, z); web.rotation.y = ry;
    this.houseGroup.add(web);
    return web;
  },

  /** ESFERA DE PASO: teletransporte planta baja ↔ sótano (la escalera se derrumbó). */
  portalSphere(x, y, z, id) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x8ac9ff, transparent: true, opacity: .55 }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x4a8aff, transparent: true, opacity: .18 }));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, .08, 14),
      this.plainMat(Game.phase === 'macabra' ? 0x2a3038 : 0x3a4450));
    base.position.y = .04;
    g.add(core, halo, base);
    g.position.set(x, y + 1.1, z);
    // animación: flotar + latir (se procesa en update())
    g.userData.portal = { t0: Math.random() * 7, core, halo };
    this.tweens.push(dt => {
      const p = g.userData.portal; p.t0 += dt;
      g.position.y = y + 1.1 + Math.sin(p.t0 * 1.6) * .08;
      const s = 1 + Math.sin(p.t0 * 2.4) * .06;
      core.scale.setScalar(s); halo.scale.setScalar(1.05 + Math.sin(p.t0 * 2.4) * .08);
      halo.rotation.y += dt * .6;
    });
    this.houseGroup.add(g);
    addPickupHitbox(g, .8, 1.4, -.6);
    this.makeInteractable(g, id, { promptKey: id === 'bajar_sotano' ? 'int_portal_down' : 'int_portal_up' });
    return g;
  },

  /* ══ MOBILIARIO REALISTA (sustituye cajas simples) ══ */

  /** Mesa realista: tablero con canto + 4 patas torneadas. */
  table(x, y, z, w, h, d, mac, ry = 0) {
    const g = new THREE.Group();
    const wood = this.mat(mac ? 'madera_macabra' : 'madera', 1, 2, 1);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, .06, d), wood); top.position.y = h;
    const apronW = w - .16, apronD = d - .16;
    [[0, -.045, apronD / 2 - .03], [0, -.045, -apronD / 2 + .03]].forEach(([px, py, pz]) => {
      const a = new THREE.Mesh(new THREE.BoxGeometry(apronW, .07, .04), wood); a.position.set(px, h + py - .05, pz); g.add(a);
    });
    [[apronW / 2 - .03, 0], [-apronW / 2 + .03, 0]].forEach(([px, pz]) => {
      const a = new THREE.Mesh(new THREE.BoxGeometry(.04, .07, apronD), wood); a.position.set(px, h - .095, pz); g.add(a);
    });
    const legX = w / 2 - .09, legZ = d / 2 - .09;
    [[-legX, -legZ], [legX, -legZ], [-legX, legZ], [legX, legZ]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, h - .03, 8), wood);
      leg.position.set(lx, (h - .03) / 2, lz); g.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(.1, .04, .1), wood); foot.position.set(lx, .02, lz); g.add(foot);
    });
    g.add(top);
    if (mac) { g.rotation.z = .03; top.rotation.z = .012; }
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h + .06, z + d / 2)));
    return g;
  },

  /** Sofá realista: base + cojines de asiento + respaldo con cojines + brazos. */
  sofa(x, y, z, w, d, mac, ry = 0) {
    const g = new THREE.Group();
    const fabric = this.mat(mac ? 'tela_macabra' : 'tela', 1, 2, 1);
    const fab2 = this.plainMat(mac ? 0x3a2a28 : 0x9c8470);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, .28, d), fabric); base.position.y = .3;
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, .55, .22), fabric); back.position.set(0, .62, -d / 2 + .11);
    g.add(base, back);
    [-w / 2 + .12, w / 2 - .12].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.22, .32, d), fabric); arm.position.set(ax, .58, 0); g.add(arm);
    });
    const seats = Math.max(2, Math.round(w / 1.1));
    for (let i = 0; i < seats; i++) {
      const cw = (w - .5) / seats - .03;
      const cx = -w / 2 + .25 + cw / 2 + i * ((w - .5) / seats);
      const cush = new THREE.Mesh(new THREE.BoxGeometry(cw, .13, d - .32), fab2); cush.position.set(cx, .5, .04); g.add(cush);
      const backC = new THREE.Mesh(new THREE.BoxGeometry(cw, .34, .12), fab2); backC.position.set(cx, .72, -d / 2 + .2); backC.rotation.x = -.12; g.add(backC);
    }
    if (mac) { g.rotation.z = .05; g.position.y = y + .05; }
    g.position.x = x; g.position.z = z; g.rotation.y = ry;
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + .9, z + d / 2)));
    return g;
  },

  /** Cama realista: somier de listones + colchón + cabecero tapizado + almohadas mullidas + edredón acolchado. */
  bedReal(x, y, z, w, d, mac, interactId) {
    const g = new THREE.Group();
    const wood = this.mat(mac ? 'madera_macabra' : 'madera', 1, 2, 1);
    // cabecero tapizado (panel con rectángulos acolchados)
    const head = new THREE.Group();
    const headBase = new THREE.Mesh(new THREE.BoxGeometry(w, .85, .07), this.mat(mac ? 'tela_macabra' : 'tela', 1, 2, 1));
    headBase.position.y = .58;
    head.add(headBase);
    const rows = Math.max(2, Math.round(w / .75)), cols = 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cw = (w - .14) / rows;
      const boton = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 8), this.plainMat(mac ? 0x241c18 : 0x7a6a58));
      boton.position.set(-w / 2 + .07 + cw / 2 + r * cw, .42 + .18 + c * .3, .05);
      boton.scale.z = .5;
      head.add(boton);
    }
    head.position.set(0, 0, -d / 2 + .05);
    g.add(head);
    // somier de listones
    const slatBase = new THREE.Mesh(new THREE.BoxGeometry(w - .06, .1, d - .1), wood);
    slatBase.position.y = .3; g.add(slatBase);
    for (let i = 0; i < 5; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - .1, .035, .09), wood);
      slat.position.set(0, .37, -d / 2 + .14 + i * (d - .3) / 4);
      g.add(slat);
    }
    // patas
    [-w / 2 + .08, w / 2 - .08].forEach(ax => {
      [-d / 2 + .08, d / 2 - .08].forEach(az => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(.07, .28, .07), wood); leg.position.set(ax, .14, az); g.add(leg);
      });
    });
    // colchón con borde redondeado (cilindros en los bordes + caja central)
    const sheet = this.plainMat(mac ? 0x4a3a36 : 0xefe9da);
    const matt = new THREE.Mesh(new THREE.BoxGeometry(w - .12, .17, d - .16), sheet);
    matt.position.y = .48; g.add(matt);
    [[(w - .12) / 2 - .035, 0, 0, 0], [-(w - .12) / 2 + .035, 0, 0, 0]].forEach(([cx, , cz]) => {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, d - .18, 8), sheet);
      roll.rotation.x = Math.PI / 2; roll.position.set(cx, .52, cz); g.add(roll);
    });
    if (!mac) {
      // almohadas mullidas (escala esférica aplastada, no cajas)
      [-w / 4 + .04, w / 4 - .04].forEach(px => {
        const pil = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 10), this.plainMat(0xf7f4ec));
        pil.scale.set(1, .38, .75);
        pil.position.set(px, .6, -d / 2 + .3); g.add(pil);
      });
      // edredón acolchado: caja + textura de rombos cosidos
      const quiltCv = document.createElement('canvas'); quiltCv.width = quiltCv.height = 128;
      const qc = quiltCv.getContext('2d');
      qc.fillStyle = '#8a5a4a'; qc.fillRect(0, 0, 128, 128);
      qc.strokeStyle = 'rgba(60,30,24,.5)'; qc.lineWidth = 2;
      for (let i = -128; i < 256; i += 24) {
        qc.beginPath(); qc.moveTo(i, 0); qc.lineTo(i + 128, 128); qc.stroke();
        qc.beginPath(); qc.moveTo(i + 128, 0); qc.lineTo(i, 128); qc.stroke();
      }
      qc.strokeStyle = 'rgba(255,235,220,.16)';
      for (let i = -128; i < 256; i += 24) {
        qc.beginPath(); qc.moveTo(i + 4, 0); qc.lineTo(i + 132, 128); qc.stroke();
      }
      const qTex = new THREE.CanvasTexture(quiltCv); qTex.wrapS = qTex.wrapT = THREE.RepeatWrapping;
      qTex.repeat.set(2, 2); qTex.colorSpace = THREE.SRGBColorSpace;
      const quilt = new THREE.Mesh(new THREE.BoxGeometry(w - .04, .09, d * .6),
        new THREE.MeshLambertMaterial({ map: qTex }));
      quilt.position.set(0, .56, d / 4 + .04);
      quilt.rotation.x = -.04;                       // dobladillo levantado
      g.add(quilt);
      // cabecera del edredón doblada sobre el colchón
      const fold = new THREE.Mesh(new THREE.BoxGeometry(w - .04, .05, .22), new THREE.MeshLambertMaterial({ map: qTex }));
      fold.position.set(0, .585, -d / 2 + .52); g.add(fold);
    } else {
      // sábana revuelta (macabra): tirada al suelo
      const sheet2 = new THREE.Mesh(new THREE.BoxGeometry(w - .1, .04, d * .8), this.plainMat(0x5a4a46));
      sheet2.position.y = .55; sheet2.rotation.z = .05; sheet2.rotation.y = .12; g.add(sheet2);
      const crumple = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), this.plainMat(0x4a403c));
      crumple.scale.set(1.3, .3, .9); crumple.position.set(w / 2 - .3, .5, d / 4); crumple.rotation.y = .5; g.add(crumple);
    }
    g.position.set(x, y, z);
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + .62, z + d / 2)));
    if (interactId) this.makeInteractable(g, interactId, { promptKey: 'int_cama' });
    return g;
  },

  /** Armario/estantería con puertas y tiradores. */
  wardrobe(x, y, z, w, h, d, mac, ry = 0) {
    const g = new THREE.Group();
    const wood = this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); body.position.y = h / 2;
    g.add(body);
    const doorW = w / 2 - .02;
    [-w / 4 - .01, w / 4 + .01].forEach(dx => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(doorW, h - .1, .03), this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 1));
      door.position.set(dx, h / 2, d / 2 + .015);
      if (mac && Math.random() < .5) door.rotation.x = .18;   // puerta torcida
      g.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), this.plainMat(mac ? 0x241f18 : 0xc9a227));
      knob.position.set(dx + (dx < 0 ? doorW / 2 - .06 : -doorW / 2 + .06), h / 2, d / 2 + .05);
      g.add(knob);
    });
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    const horiz = Math.abs(Math.sin(ry)) > .7;
    this.colliders.push(horiz
      ? new THREE.Box3(new THREE.Vector3(x - d / 2, y, z - w / 2), new THREE.Vector3(x + d / 2, y + h, z + w / 2))
      : new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)));
    return g;
  },

  /** Nevera con congelador, manetas y notas. El congelador es interactuable: se abre y tiene comida. */
  fridge(x, y, z, mac, ry = 0) {
    const g = new THREE.Group();
    const met = this.plainMat(mac ? 0x4a4038 : 0xc8ccd0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.85, 1.9, .8), met); body.position.y = .95;
    const line = new THREE.Mesh(new THREE.BoxGeometry(.86, .02, .81), this.plainMat(mac ? 0x2a241c : 0x8a9096));
    line.position.y = 1.28; g.add(body, line);
    [-.32, .32].forEach(hx => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(.05, hx > 0 ? .5 : .28, .05), this.plainMat(mac ? 0x241f18 : 0x6a7078));
      handle.position.set(hx, hx > 0 ? .95 : 1.5, .43); g.add(handle);
    });
    // interior del congelador (visible al abrir): estantes con comida congelada
    const freezer = new THREE.Group();
    const inner = new THREE.Mesh(new THREE.BoxGeometry(.72, .6, .6), this.plainMat(mac ? 0x1a1410 : 0xe8ecf0));
    inner.position.y = 1.55; freezer.add(inner);
    const foods = mac
      ? [[-.15, 1.42, 0x2a1a12, .12], [.18, 1.42, 0x1a1210, .1], [0, 1.68, 0x241812, .09]]
      : [[-.18, 1.42, 0xc9a2a2, .11], [.16, 1.42, 0x8ab0c9, .09], [-.02, 1.68, 0xd8c98a, .08], [.2, 1.68, 0xa8c98a, .07]];
    foods.forEach(([fx, fy, col, r]) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), this.plainMat(col));
      f.scale.set(1.25, .7, .85); f.position.set(fx, fy, 0); freezer.add(f);
    });
    // puerta del congelador (gira al abrir)
    const fdoor = new THREE.Group();
    const fdoorM = new THREE.Mesh(new THREE.BoxGeometry(.78, .64, .05), met); fdoorM.position.y = 1.55;
    fdoor.add(fdoorM);
    const fhandle = new THREE.Mesh(new THREE.BoxGeometry(.04, .22, .04), this.plainMat(mac ? 0x241f18 : 0x6a7078));
    fhandle.position.set(.3, 1.55, .05); fdoor.add(fhandle);
    g.add(freezer, fdoor);
    freezer.visible = false;   // el interior solo se ve con la puerta abierta
    if (mac) { body.rotation.z = .04; }
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(x - .45, y, z - .45), new THREE.Vector3(x + .45, y + 1.95, z + .45)));
    // hitbox de interacción del congelador (la parte alta de la nevera)
    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .5), new THREE.MeshBasicMaterial({ visible: false }));
    hitbox.position.set(x, y + 1.55, z + .2);
    this.houseGroup.add(hitbox);
    this.makeInteractable(hitbox, 'congelador', { promptKey: 'int_congelador' });
    // interacción: abrir/cerrar congelador (la puerta gira y se ve la comida dentro)
    Game.flags.freezerDoor = fdoor;
    Game.flags.freezerInner = freezer;
    Game.flags.freezerOpen = false;
    return g;
  },

  /** Espejo con reflejo: silueta del jugador que aparece al acercarse (<2.5 m),
   *  se desplaza según la posición lateral del jugador y se ve borrosa (no total claridad). */
  mirrorWithReflection(x, y, z, ry, w, h, mac, interactId, broken) {
    const g = new THREE.Group();
    // marco
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + .12, h + .12, .06), this.plainMat(mac ? 0x1c1512 : 0x4a3b28));
    g.add(frame);
    // superficie: canvas dinámico (bruma + silueta)
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
    const c2 = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    surf.position.z = .035; g.add(surf);
    const draw = (proximity, lateral) => {   // 0..1 cercanía, -1..1 offset lateral
      // fondo: bruma metálica
      const grad = c2.createLinearGradient(0, 0, 128, 160);
      grad.addColorStop(0, mac ? '#20242a' : '#9aa8b4'); grad.addColorStop(.5, mac ? '#171b20' : '#b8c4cc'); grad.addColorStop(1, mac ? '#101318' : '#8a98a4');
      c2.fillStyle = grad; c2.fillRect(0, 0, 128, 160);
      // veta del espejo
      c2.strokeStyle = 'rgba(255,255,255,.08)'; c2.lineWidth = 14;
      c2.beginPath(); c2.moveTo(30, 0); c2.lineTo(80, 160); c2.stroke();
      // silueta del jugador (opacidad según cercanía; se desplaza con la posición real)
      const cx = 64 + lateral * 34;
      const a = proximity * (mac ? .8 : .55);
      if (a > .02) {
        c2.save();
        c2.filter = 'blur(3px)';   // sin total claridad
        c2.fillStyle = `rgba(${mac ? '12,10,14' : '30,36,44'},${a})`;
        // cabeza
        c2.beginPath(); c2.arc(cx, 48, 14, 0, 7); c2.fill();
        // hombros/cuerpo
        c2.beginPath(); c2.moveTo(cx - 20, 160); c2.quadraticCurveTo(cx - 22, 78, cx, 66);
        c2.quadraticCurveTo(cx + 22, 78, cx + 20, 160); c2.closePath(); c2.fill();
        c2.restore();
      }
      if (broken) {   // grietas
        c2.strokeStyle = 'rgba(230,235,240,.85)'; c2.lineWidth = 2;
        c2.beginPath(); c2.moveTo(64, 10);
        c2.lineTo(50, 55); c2.lineTo(70, 80); c2.lineTo(55, 120); c2.stroke();
        [[64, 10], [50, 55], [70, 80]].forEach(([qx, qy]) => {
          c2.beginPath(); c2.moveTo(qx, qy); c2.lineTo(qx + (Math.random() - .5) * 40, qy + (Math.random() - .5) * 40); c2.stroke();
        });
      }
      tex.needsUpdate = true;
    };
    draw(0, 0);
    g.position.set(x, y, z); g.rotation.y = ry;
    this.houseGroup.add(g);
    if (interactId) this.makeInteractable(g, interactId, { promptKey: 'int_espejo' });
    // animar reflejo: cercanía + lateral según el jugador
    const wp = new (this.scene.position.constructor)();
    this.tweens.push((dt) => {
      g.getWorldPosition(wp);
      const d = wp.distanceTo(Player.pos);
      const prox = Math.max(0, Math.min(1, 1 - (d - .8) / 1.9));
      // lateral: componente del vector jugador→espejo en el eje X local del espejo
      const right = new (this.scene.position.constructor)(Math.cos(ry), 0, -Math.sin(ry));
      const toM = new (this.scene.position.constructor)().subVectors(wp, Player.pos);
      const lat = Math.max(-1, Math.min(1, toM.dot(right) / 1.6));
      draw(prox, lat);
    });
    return g;
  },

  /** Frutero (bol + frutas); macabra: podrido y volcado. */
  fruitBowl(x, y, z, mac) {
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .1, .09, 12), this.plainMat(mac ? 0x2a2018 : 0xd8d2c4));
    bowl.position.y = .045; g.add(bowl);
    if (!mac) {
      [[0, 0], [.07, .04], [-.06, -.03]].forEach(([fx, fz], i) => {
        const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), this.plainMat([0xc0392b, 0xd4a017, 0x8a4a2a][i]));
        f.position.set(fx, .17, fz); g.add(f);
      });
    } else {
      const rot = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 8), this.plainMat(0x3a2a18)); rot.position.set(.16, .07, .1); g.add(rot);
      bowl.rotation.z = .4;
    }
    g.position.set(x, y, z);
    this.houseGroup.add(g);
    return g;
  },

  /* ══ FORJADOS Y ESCALERAS ══ */
  buildSlabsAndStairs() {
    const mac = Game.phase === 'macabra';
    const floorTex = mac ? 'suelo_macabra' : 'suelo';
    const wallUp = mac ? 'pared_macabra' : 'pared';

    /* ── Losa planta baja (y top 0) — SÓLIDA: el hueco de la escalera del sótano se rellenó.
       El acceso al sótano es la ESFERA DE PASO que hay tras la puerta tablada (puzle 1). ── */
    this.box(0, -0.2, 0, 16, 0.2, 12, this.mat(floorTex, 1, 8, 6));

    /* ── Losa planta 1 (y top 3.2) con hueco sobre escalera de subida (x 6.2..8, z -1.2..2.5) ── */
    this.box(-0.9, 3.0, 0, 14.2, 0.2, 12, this.mat(floorTex, 1, 7, 6));     // x -8..6.2
    this.box(7.1, 3.0, -3.6, 1.8, 0.2, 4.8, this.mat(floorTex, 1, 1, 2));   // x 6.2..8, z -6..-1.2
    this.box(7.1, 3.0, 4.25, 1.8, 0.2, 3.5, this.mat(floorTex, 1, 1, 2));   // x 6.2..8, z 2.5..6

    /* ── Losa sótano (y top -3.0) ── */
    this.box(0, -3.2, 0, 16, 0.2, 12, this.mat(mac ? 'piedra_macabra' : 'piedra', 1, 8, 6));

    /* Techo planta baja = losa p1 (3.0..3.2 ya creada, su cara inferior cierra a 3.0) */
    /* Techo planta 1 (cierra a 6.2) */
    this.box(0, 6.2, 0, 16, 0.2, 12, this.mat(floorTex, 1, 8, 6));
    /* Techo sótano: losa suelo p0 (y -0.2..0) cierra por abajo; paredes hasta -0.2 */

    /* ── Escalera de subida p0→p1 (recibidor, lado este): 16 peldaños, sube hacia el norte ── */
    this.stairs(7.1, 2.3, 0, -1, 16, 0.2, 0.2, 1.5, 0, mac ? 'madera_macabra' : 'madera', null);
    // rellano que conecta el último peldaño (z≈-0.8) con la losa P1 (z<-1.2): cierra el gap de caída
    this.box(7.1, 2.9, -1.05, 1.7, 0.3, 0.55, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 1));
    // barandilla en p1 alrededor del hueco (oeste y sur)
    this.box(6.2, 3.2, 0.65, 0.12, 1.0, 3.7, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2));
    this.box(7.1, 3.2, 2.5, 1.9, 1.0, 0.12, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2));

    /* ── Acceso al sótano: la escalera se derrumbó; ahora una ESFERA DE PASO (tras la puerta) ──
       La puerta del sótano está en el muro del fondo del pasillo noreste (x 6.6..7.7, z=-2.95).
       El hueco de la escalera vieja se rellenó con suelo: no hay forma de caerse. */
    // muro del pasillito que enmarca la puerta (cierra el antiguo hueco por oeste y sur)
    this.box(6.35, -3.2, -4.4, 0.3, 6.4, 3.2, this.mat(mac ? 'pared_macabra' : 'pared', 1, 1, 3));
    this.box(7.15, 2.4, -2.95, 1.66, .8, 0.3, this.mat(mac ? 'pared_macabra' : 'pared', 1, 1, 3)); // dintel sobre la puerta (y 2.4..3.2)
  },

  /* ══ PLANTA BAJA ══ */
  buildFloor1() {
    const mac = Game.phase === 'macabra';
    const W = mac ? 'pared_macabra' : 'pared';
    const WOOD = mac ? 'madera_macabra' : 'madera';
    const MET = mac ? 'metal_oxido' : 'metal';

    /* Perímetro p0 (y 0..3.0) — sólido; la puerta del sótano da al hueco interior (z=-2.95) */
    this.wallX(-6, -8, 8, 0, 3.0, W, []);                    // norte
    this.wallX(6, -8, 8, 0, 3.0, W, [[-0.8, 0.8]]);          // sur: puerta principal
    this.wallZ(-8, -6, 6, 0, 3.0, W, []);
    this.wallZ(8, -6, 6, 0, 3.0, W, []);

    /* Divisiones interiores p0 */
    this.wallZ(-3, -6, 6, 0, 3.0, W, [[-4.6, -3.4], [1.8, 3.0]]);  // oeste-interior: puertas cocina y sala
    this.wallX(-1, -8, -3, 0, 3.0, W, [[-6.6, -5.4]]);             // cocina/sala
    this.wallX(3.4, 4.6, 8, 0, 3.0, W, [[5.4, 6.4]]);              // baño1: frontal con puerta
    this.wallZ(4.6, 3.4, 6, 0, 3.0, W, []);                        // baño1: lateral

    /* Ventanas p0 (decorativas, al exterior) */
    this.window(-8, 1.7, 2, Math.PI / 2); this.window(-8, 1.7, -3, Math.PI / 2);
    this.window(0, 1.7, 6 - .18, Math.PI); this.window(-5, 1.7, 6 - .18, Math.PI);
    this.window(8, 1.7, -1.5, -Math.PI / 2);

    /* ── SALA DE ESTAR (x -8..-3, z -1..6) ── */
    const subtle = Game.flags.d2Sutil && !mac;
    this.sofa(-5.2, 0, 4.6, 2.4, 1.0, mac);
    // sillón girado (cambio sutil día 2 / volcado en macabra)
    this.sofa(subtle ? -3.9 : -7.2, 0, subtle ? 1.2 : 2.4, 1.0, .95, mac, subtle ? .4 : 0);
    // mesa de centro — se mueve en día 2 sutil
    this.table(subtle ? -6.9 : -5.3, 0, subtle ? 4.7 : 2.6, 1.3, .5, .8, mac);
    // TV
    this.box(-7.55, .55, 2.6, .3, .9, 1.5, this.mat(MET, 1, 1, 1));
    this.makeInteractable(this.houseGroup.children[this.houseGroup.children.length - 1], 'tv', { promptKey: 'int_tv' });
    // mueble de la TV con puertas (bonita) / volcado con cajones fuera (macabra)
    this.box(-7.5, 0, 2.6, .5, .42, 1.7, this.mat(WOOD, 1, 1, 2));
    if (mac) {
      const drawer = this.box(-7.2, .05, 2.0, .5, .18, .42, this.mat(WOOD, 1, 1, 1), { collide: false }); drawer.rotation.y = .4;
      const drawer2 = this.box(-7.3, .05, 3.2, .5, .18, .42, this.mat(WOOD, 1, 1, 1), { collide: false }); drawer2.rotation.y = -.3;
    }
    // pantalla de la TV (mosaico estático en macabra)
    const tvCv = document.createElement('canvas'); tvCv.width = 64; tvCv.height = 96;
    const tc = tvCv.getContext('2d');
    if (mac) { for (let i = 0; i < 300; i++) { tc.fillStyle = `rgba(${40 + Math.random() * 60},${30 + Math.random() * 40},${25 + Math.random() * 30},.8)`; tc.fillRect(Math.random() * 64, Math.random() * 96, 3, 3); } }
    else { tc.fillStyle = '#101418'; tc.fillRect(0, 0, 64, 96); tc.fillStyle = '#2a3a4a'; tc.fillRect(4, 4, 56, 40); }
    const tvTex = new THREE.CanvasTexture(tvCv); tvTex.colorSpace = THREE.SRGBColorSpace;
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshBasicMaterial({ map: tvTex }));
    tvScreen.position.set(-7.36, 1.0, 2.6); tvScreen.rotation.y = Math.PI / 2;
    this.houseGroup.add(tvScreen);
    // LÁMPARA DE PIE junto al sofá
    this.floorLamp(-3.6, 0, 4.9, mac);
    this.floorLamp(-7.5, 0, .1, mac);
    // MESITA AUXILIAR con frutero (mesa realista pequeña)
    this.table(subtle ? -4.0 : -4.2, 0, subtle ? 2.0 : 1.8, .6, .52, .6, mac);
    this.fruitBowl(subtle ? -4.0 : -4.2, .55, subtle ? 2.0 : 1.8, mac);
    // plantas grandes
    this.plant(-3.6, 0, 5.5, 1.25, mac);
    this.plant(-3.6, 0, -.6, .9, mac);
    // cuadros de la sala
    this.picture(-7.83, 2.0, 3.9, Math.PI / 2, mac, .9, .7, 'anciano');   // retrato de El Anciano (aliado)
    this.picture(-7.83, 1.9, .5, Math.PI / 2, mac, .8, .62, 'familia');   // retrato de la familia
    // cortina en la ventana sur (x=0); la ventana x=-5 queda despejada para el reloj
    this.curtain(0, 0, 5.72, 1.5, mac);
    // alfombra bajo la mesa de centro
    this.rug(-5.2, 0, 2.6, 3.2, 2.4, 0x7a4a3a, mac);
    // sillas junto a la mesa de centro (macabras: volcadas)
    this.chair(-6.1, 0, 1.5, .5, mac);
    this.chair(-4.3, 0, 3.7, -2.4, mac);
    // RELOJ DE PARED — clave narrativa
    this.clock(-5.4, 2.2, 5.82, Math.PI, .95, Game.flags.relojParado ? '3:33' : '10:12', mac, 'reloj_sala');
    // cuadro (torcido en día 2 sutil)
    const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .8), new THREE.MeshLambertMaterial({ color: mac ? 0x1a1210 : 0x6a8a9c }));
    cuadro.position.set(-7.82, 1.9, .5); cuadro.rotation.y = Math.PI / 2;
    if (subtle || mac) cuadro.rotation.z = .35;
    this.houseGroup.add(cuadro);
    // telarañas (solo macabra)
    if (mac) { this.cobweb(-7.8, 2.75, 5.6, Math.PI / 2.2); this.cobweb(-3.25, 2.75, 5.6, -Math.PI / 2.2); this.cobweb(-7.8, 2.6, -.7, Math.PI / 2.4); }

    /* ── COCINA (x -8..-3, z -6..-1) ── */
    this.fridge(-7.5, 0, -5.3, mac);                                                // nevera realista (con congelador interactuable)
    this.box(-6.2, 0, -5.55, 3.4, .95, .7, this.mat(MET, 1, 3, 1));                // encimera: fogón + fregadero
    // FOGÓN con sartén (interactuable: cocinar → voltear → servir)
    const fogon = this.box(-6.9, .95, -5.55, .8, .08, .5, this.plainMat(mac ? 0x3a1008 : 0x444444), { collide: false });
    addPickupHitbox(fogon, .7, .35);
    this.makeInteractable(fogon, 'fogon', { promptKey: 'int_fogon' });
    // sartén sobre el fogón: aparece cuando se cocina (fase cocinando/volteada)
    if (Game.day === 1 && (Game.flags.cocinando || Game.flags.comidaVolteada) && !Game.flags.comidaServida) {
      const sarten = new THREE.Group();
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(.19, .16, .05, 14), this.plainMat(mac ? 0x2a1a12 : 0x2e2e34));
      const mango = new THREE.Mesh(new THREE.BoxGeometry(.22, .035, .05), this.mat(WOOD, 1, 1, 1));
      mango.position.set(.28, .015, 0);
      const comida = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .035, 12), this.plainMat(mac ? 0x3a2010 : 0xc98a3b));
      comida.position.y = .04;
      sarten.add(pan, mango, comida);
      sarten.position.set(-6.9, 1.02, -5.55);
      sarten.userData.comidaMesh = comida;
      this.houseGroup.add(sarten);
      Game.flags.sartenMesh = sarten;   // referencia para la narrativa (voltear/servir)
      // chisporroteo: pequeñas partículas que saltan mientras se cocina
      if (!Game.flags.comidaVolteada) {
        for (let i = 0; i < 7; i++) {
          const p = new THREE.Mesh(new THREE.SphereGeometry(.014, 5, 5), new THREE.MeshBasicMaterial({ color: mac ? 0x6a3010 : 0xe8b050 }));
          p.position.set(-6.9 + (Math.random() - .5) * .2, 1.06, -5.55 + (Math.random() - .5) * .2);
          p.userData.ph = Math.random() * 7;
          this.houseGroup.add(p);
          this.tweens.push((dt, t) => {
            const ph = (t * 1.4 + p.userData.ph) % 1;
            p.position.y = 1.06 + ph * .16;
            p.scale.setScalar(1 - ph * .8);
            p.visible = ph < .7 && !Game.flags.comidaVolteada;
          });
        }
      }
    }
    // GRIFO / fregadero (interactuable: llenar vaso)
    const grifo = this.box(-5.3, .95, -5.55, .7, .12, .5, this.plainMat(mac ? 0x2a1512 : 0xb8c0c8), { collide: false });
    addPickupHitbox(grifo, .7, .35);
    this.makeInteractable(grifo, 'grifo', { promptKey: 'int_grifo' });
    // grifo con caño (más realista)
    const cano = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .3, 8), this.plainMat(mac ? 0x1a1210 : 0xa8b0b8));
    cano.position.set(-5.3, 1.16, -5.68); cano.rotation.x = .5; this.houseGroup.add(cano);
    // PLATERO: pila de platos en la encimera (interactuable: coger plato)
    const platosRestantes = 4 - (Game.flags.platosCogidos || 0);
    if (platosRestantes > 0) {
      const platero = new THREE.Group();
      for (let i = 0; i < platosRestantes; i++) {
        const pl = new THREE.Mesh(new THREE.CylinderGeometry(.11, .1, .022, 14), this.plainMat(mac ? 0x3a3430 : 0xe8e2d4));
        pl.position.y = i * .026;
        platero.add(pl);
      }
      platero.position.set(-4.62, 1.0, -5.45);
      this.houseGroup.add(platero);
      addPickupHitbox(platero, .5, .3);
      this.makeInteractable(platero, 'platero', { promptKey: 'int_platero' });
    }
    this.box(-4.2, 0, -5.6, 1.6, 2.2, .5, this.mat(WOOD, 1, 2, 2));                // armarios
    this.table(-5.2, 0, -2.6, 1.5, .78, .9, mac);                                  // mesa cocina realista
    // sillas de la mesa de cocina (macabras: volcadas) — la del sur es la SILLA PARA COMER
    this.chair(-4.5, 0, -1.7, Math.PI, mac);
    const sillaComer = this.chair(-6.2, 0, -3.5, 0, mac);
    addPickupHitbox(sillaComer, .55, .9, -.4);
    this.makeInteractable(sillaComer, 'silla_cocina', { promptKey: 'int_silla' });
    // taburetes junto a la encimera
    this.box(-6.4, 0, -4.2, .42, .62, .42, this.mat(WOOD, 1, 1, 1));
    this.box(-5.9, 0, -4.2, .42, .62, .42, this.mat(WOOD, 1, 1, 1));
    // Utensilios colgantes / botes en la encimera (bonita: colores; macabra: oscuros)
    if (!mac) {
      [[-6.7, -5.35], [-6.5, -5.7]].forEach(([ux, uz], i) => { const u = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .22, 8), this.plainMat(i ? 0xd8d2c4 : 0x8a8a92)); u.position.set(ux, 1.12, uz); this.houseGroup.add(u); });
      [[-4.5, -5.35, 0xc0392b], [-4.3, -5.6, 0x8a7a3b], [-4.05, -5.4, 0x3b6b8a]].forEach(([bx, bz, col]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .18, 8), this.plainMat(col)); b.position.set(bx, 1.05, bz); this.houseGroup.add(b); });
      // utensilios colgados de la pared (espátula, cucharón, varilla)
      [[-7.6, 1.7, -5.75, 0xc0392b], [-7.3, 1.7, -5.78, 0x8a8a92], [-7.0, 1.75, -5.78, 0x3b6b8a]].forEach(([ux, uy, uz, col]) => {
        const mang = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .24, 6), this.mat(WOOD, 1, 1, 1));
        mang.position.set(ux, uy, uz); this.houseGroup.add(mang);
        const cabe = new THREE.Mesh(new THREE.BoxGeometry(.09, .05, .02), this.plainMat(col));
        cabe.position.set(ux, uy - .13, uz); this.houseGroup.add(cabe);
      });
      // tabla de cortar con pan
      const tabla = new THREE.Mesh(new THREE.BoxGeometry(.3, .03, .2), this.mat(WOOD, 1, 1, 1));
      tabla.position.set(-5.9, .99, -5.4); this.houseGroup.add(tabla);
      const pan = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), this.plainMat(0xc98a4b));
      pan.scale.set(1.3, .7, .8); pan.position.set(-5.9, 1.06, -5.4); this.houseGroup.add(pan);
    } else {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.1, .08, .2, 8), this.plainMat(0x2a2018)); pot.position.set(-6.5, 1.05, -5.5); pot.rotation.z = .3; this.houseGroup.add(pot);
    }
    // lámpara de techo sobre la mesa de cocina + foco extra sobre la encimera (cocina más iluminada)
    this.ceilingLamp(-5.2, 2.72, -2.6, mac);
    if (!mac) {
      const spot = new THREE.PointLight(0xffe8c0, .8, 6, 1.6);
      spot.position.set(-6.2, 2.6, -5.3);
      this.lightsGroup.add(spot);
      // tubo fluorescente bajo los armarios
      const tubo = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, .08), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }));
      tubo.position.set(-6.4, 2.35, -5.5); this.houseGroup.add(tubo);
    }
    // planta pequeña junto a la nevera
    this.plant(-7.6, 0, -3.2, .55, mac);
    // nevera: notas imantadas (bonita) / mancha oscura (macabra)
    if (!mac) {
      const cvn = document.createElement('canvas'); cvn.width = cvn.height = 32;
      const cn = cvn.getContext('2d'); cn.fillStyle = '#d8d2c4'; cn.fillRect(0, 0, 32, 32);
      cn.fillStyle = '#c9a227'; cn.fillRect(4, 8, 24, 12);
      const note = new THREE.Mesh(new THREE.PlaneGeometry(.22, .16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cvn) }));
      note.position.set(-7.07, 1.5, -5.3); note.rotation.y = Math.PI / 2; this.houseGroup.add(note);
    } else {
      const stain = new THREE.Mesh(new THREE.CircleGeometry(.25, 10), new THREE.MeshBasicMaterial({ color: 0x2a0f08 }));
      stain.position.set(-7.07, 1.2, -5.3); stain.rotation.y = Math.PI / 2; this.houseGroup.add(stain);
    }
    // telaraña cocina (macabra)
    if (mac) this.cobweb(-7.8, 2.7, -1.1, Math.PI / 2.3);
    // VASO (día 1, tarea 1): en la mesa de la cocina, visible solo día 1
    if (Game.day === 1 && !Game.flags.vasoCogido) {
      const vasoM = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .14, 10), this.plainMat(mac ? 0x3a3030 : 0xcfe8f0));
      vasoM.position.set(-5.2, .87, -2.6);   // sobre el tablero de la mesa (y .78 + .06 + media altura del vaso)
      const vasoGrp = new THREE.Group();
      vasoGrp.position.copy(vasoM.position);
      vasoM.position.set(0, 0, 0);
      vasoGrp.add(vasoM);
      addPickupHitbox(vasoGrp, .5);
      this.houseGroup.add(vasoGrp);
      this.makeInteractable(vasoGrp, 'vaso', { promptKey: 'int_pickup', item: 'vaso' });
    }
    this.clock(-3.16, 2.1, -3.2, -Math.PI / 2, .6, Game.flags.relojParado ? '3:33' : '10:12', mac, 'reloj_cocina');

    /* ── BAÑO 1 (x 4.6..8, z 3.4..6) ── */
    this.box(7.5, 0, 4.2, .6, .85, .6, this.plainMat(mac ? 0x4a4038 : 0xd8d4cc));  // inodoro
    this.box(5.0, 0, 5.5, .7, .9, .6, this.plainMat(mac ? 0x4a4038 : 0xd8d4cc));   // lavabo
    // toallero con toallas
    if (!mac) {
      [[4.95, 5.6], [5.25, 5.6]].forEach(([tx, tz], i) => { const t = new THREE.Mesh(new THREE.BoxGeometry(.16, .5, .05), this.plainMat(i ? 0xa89a80 : 0xd8d2c4)); t.position.set(tx, 1.3, tz); this.houseGroup.add(t); });
    } else {
      const rag = new THREE.Mesh(new THREE.BoxGeometry(.3, .55, .05), this.plainMat(0x241c1a)); rag.position.set(5.1, .8, 5.7); rag.rotation.z = .6; this.houseGroup.add(rag);
    }
    // alfombrilla frente al lavabo
    this.rug(6.4, 0, 4.9, .9, .6, 0xa89a80, mac);
    // estantería con botes (bonita) / rota (macabra) — pegada al muro este, sin penetrar
    if (!mac) {
      this.box(7.6, 0, 5.4, .35, 1.5, .5, this.mat(WOOD, 1, 1, 2));
      [[7.6, 1.0, 5.3, 0x8ab0c9], [7.6, 1.4, 5.45, 0xc9a2a2], [7.6, 1.15, 5.55, 0xd8d2c4]].forEach(([bx, by, bz, col]) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .16, 8), this.plainMat(col)); b.position.set(bx, by, bz); this.houseGroup.add(b);
      });
    } else {
      const broken = this.box(7.7, 0, 5.3, .35, .3, .5, this.mat('madera_macabra', 1, 1, 1)); broken.rotation.z = .2;
    }
    // ESPEJO 1 sobre el lavabo (interactuable: romper → nota; refleja tu silueta)
    this.mirrorWithReflection(5.0, 1.75, 5.78, Math.PI, .9, 1.1, mac, 'espejo1', !!(Game.puzzles.p2 || mac));
    this.clock(7.82, 2.1, 4.7, -Math.PI / 2, .55, Game.flags.relojParado ? '3:33' : '10:12', mac, 'reloj_bano1');

    /* ── RECIBIDOR: puerta principal + mesa comedor ── */
    const puertaOK = Game.flags.puertaAbiertaFinal; // solo en el final se abre de verdad
    const frontDoor = this.door(-0.75, 0, 6, 1.5, 2.4, 0, mac ? 'madera_macabra' : 'madera', 1);
    frontDoor.rotation.y = 0;
    if (puertaOK) frontDoor.rotation.y = -1.9;
    // tablones en fase macabra (día 2+, según spec: bloqueada con tablones)
    if (mac && !Game.flags.puertaAbiertaFinal) {
      const tb = this.boards(0, 0, 5.72, 0);   // tablas a y .35..2.2 dentro del hueco
      this.makeInteractable(tb, 'puerta_principal', { promptKey: 'int_puerta_macabra' });
    } else {
      this.makeInteractable(frontDoor, 'puerta_principal', { promptKey: 'int_puerta' });
    }
    // mesa del comedor (en recibidor; se mueve sutilmente día 2) — realista
    this.table(subtle ? 1.2 : 0, 0, subtle ? 1.4 : .2, 1.8, .76, 1.1, mac);
    // frutero y dos velas sobre la mesa del comedor
    this.fruitBowl(subtle ? 1.2 : 0, .82, subtle ? 1.4 : .2, mac);
    if (!mac) {
      [[-.5, -.2], [.5, .3]].forEach(([cx, cz]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .14, 8), this.plainMat(0xd8d2c4)); c.position.set((subtle ? 1.2 : 0) + cx, .89, (subtle ? 1.4 : .2) + cz); this.houseGroup.add(c); });
    }
    // sillas del comedor (pegadas a la mesa, sin tocar paredes ni puertas)
    this.chair(subtle ? 2.3 : 1.1, 0, subtle ? 2.6 : 1.5, -2.2, mac);
    this.chair(subtle ? 0.1 : -1.2, 0, subtle ? .2 : -.2, 2.2, mac);
    // macetas junto a la entrada
    [-1.6, 1.6].forEach(px => { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .16, .4, 8), this.plainMat(mac ? 0x3a2a1a : 0x8a5a3c)); pot.position.set(px, .2, 5.3); this.houseGroup.add(pot); });
    // plantas junto a la puerta principal (macetas grandes)
    this.plant(-1.6, .4, 5.3, 1.1, mac);
    this.plant(1.6, .4, 5.3, 1.1, mac);
    // alfombra del recibidor
    this.rug(0, 0, 3.2, 2.2, 1.6, 0x8a7a5a, mac);
    // lámpara de techo del recibidor
    this.ceilingLamp(0, 2.72, 2.4, mac);
    // perchero y cuadros del recibidor
    if (!mac) {
      const perch = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1.1, 8), this.plainMat(0x6a6458)); perch.position.set(-2.6, 1.2, 5.6); this.houseGroup.add(perch);
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, .1, 10), this.plainMat(0x4a3b28)); hat.position.set(-2.6, 1.7, 5.6); this.houseGroup.add(hat);
    } else {
      const perch = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1.1, 8), this.plainMat(0x241f18)); perch.position.set(-2.6, .55, 5.6); perch.rotation.z = 1.2; this.houseGroup.add(perch);
    }
    this.picture(-2.95, 1.9, 4.4, Math.PI / 2, mac, .7, .55, 'familia');
    this.picture(2.95, 1.9, 4.4, -Math.PI / 2, mac, .7, .55, 'paisaje');
    // cuadro grande sobre la mesa del comedor (pared este no existe: es la escalera) — usar pared sur junto a la puerta
    this.picture(subtle ? 2.0 : 2.4, 2.0, 5.83, Math.PI, mac, 1.1, .8, 'familia');   // gran retrato familiar
    // telarañas recibidor (macabra)
    if (mac) { this.cobweb(-3.3, 2.75, 5.55, -Math.PI / 2.3); this.cobweb(3.3, 2.75, 5.55, Math.PI / 2.3); }

    /* PUERTA DEL SÓTANO (hueco x 6.6..7.7, z=-2.95): tablones hasta puzle 1; tras ella, la ESFERA DE PASO */
    if (!Game.puzzles.p1) {
      // puerta cerrada + tablones encima (los tablones son el interactuable)
      this.box(7.2, 0, -2.95, 1.15, 2.3, .09, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2), { collide: true });
      const b2 = this.boards(7.2, 0, -2.72, 0);   // tablas a y .35..2.2
      this.makeInteractable(b2, 'sotano', { promptKey: 'int_tablones' });
    } else {
      // puerta abierta + ESFERA DE PASO al sótano (bajar) en el pequeño recibidor tras la puerta
      this.box(7.2, 0, -3.6, 1.15, 2.3, .09, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 2), { collide: false });
      this.houseGroup.children[this.houseGroup.children.length - 1].rotation.y = 0.5;
      this.portalSphere(7.2, .05, -4.3, 'bajar_sotano');
    }
  },

  /* ══ PLANTA ALTA ══ */
  buildFloor2() {
    const mac = Game.phase === 'macabra';
    const W = mac ? 'pared_macabra' : 'pared';
    const WOOD = mac ? 'madera_macabra' : 'madera';

    /* Perímetro p1 (y 3.2..6.2) */
    this.wallX(-6, -8, 8, 3.2, 3.0, W, []);                    // norte
    this.wallX(6, -8, 8, 3.2, 3.0, W, [[-0.6, 0.6]]);          // sur: puerta principal
    this.wallZ(-8, -6, 6, 3.2, 3.0, W, []);
    this.wallZ(8, -6, 6, 3.2, 3.0, W, []);

    /* Divisiones interiores p1 */
    this.wallZ(-3, -6, 6, 3.2, 3.0, W, [[-4.6, -3.4], [-0.2, 1.0]]);   // oeste: puertas infantil y principal
    this.wallX(-1, -8, -3, 3.2, 3.0, W, []);                           // separa infantil/principal
    this.wallX(3.4, 4.6, 8, 3.2, 3.0, W, [[5.4, 6.4]]);                // baño2 frontal
    this.wallZ(4.6, 3.4, 6, 3.2, 3.0, W, []);                          // baño2 lateral
    this.wallX(-3.0, 4.6, 8, 3.2, 3.0, W, [[5.4, 6.4]]);               // armario frontal
    this.wallZ(4.6, -6, -3.0, 3.2, 3.0, W, []);                        // armario lateral
    this.wallZ(7.0, -6, -3.0, 3.2, 3.0, W, []);                        // pared trasera del armario (panel oculto)
    // FIX: sellar el hueco del lado este del pasillo (x=4.6, z -1.2..3.4 estaba abierto al vacío).
    // Solo queda libre z -3..-1.2: el paso al rellano de la escalera.
    this.wallZ(4.6, -1.2, 3.4, 3.2, 3.0, W, []);

    /* Ventanas p1 */
    this.window(-8, 4.9, 2, Math.PI / 2); this.window(-8, 4.9, -3.5, Math.PI / 2);
    this.window(-5, 4.9, 6 - .18, Math.PI); this.window(2, 4.9, 6 - .18, Math.PI);
    this.window(8, 4.9, 1.5, -Math.PI / 2);

    /* ── DORMITORIO PRINCIPAL (x -8..-3, z -1..6) ── */
    this.bedReal(-6.4, 3.2, 3.8, 2.2, 1.6, mac, 'cama');
    this.table(-7.6, 3.2, 3.8, .8, .5, .8, mac);                                    // mesita realista
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(.22, .35, 8), this.plainMat(mac ? 0x2a2018 : 0xd8c9a0));
    lamp.position.set(-7.6, 3.72, 3.8); this.houseGroup.add(lamp);
    if (!mac) { const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe8b0 })); bulb.position.set(-7.6, 3.67, 3.8); this.houseGroup.add(bulb); }
    this.wardrobe(-7.6, 3.2, .8, 1.4, 2.3, 1.0, mac);                               // armario ropero realista
    // RELOJ de mesita
    this.clock(-7.6, 4.0, 3.55, Math.PI / 2, .4, Game.flags.relojParado ? '3:33' : '10:12', mac, 'reloj_mesita');
    // segunda mesita + lámpara simétrica al otro lado de la cama
    this.table(-5.2, 3.2, 3.8, .8, .5, .8, mac);
    const lamp2 = new THREE.Mesh(new THREE.ConeGeometry(.22, .35, 8), this.plainMat(mac ? 0x2a2018 : 0xd8c9a0));
    lamp2.position.set(-5.2, 3.72, 3.8); this.houseGroup.add(lamp2);
    if (!mac) { const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe8b0 })); bulb2.position.set(-5.2, 3.67, 3.8); this.houseGroup.add(bulb2); }
    // alfombra bajo la cama, cortinas, cuadro y banco a los pies de la cama
    this.rug(-6.0, 3.2, 2.4, 2.8, 2.0, 0x6a5a8a, mac);
    this.curtain(-8, 3.2, 2, 1.5, mac, false);      // ventana oeste (muro este/oeste)
    this.curtain(-5, 3.2, 5.72, 1.5, mac);          // ventana sur
    this.picture(-3.17, 4.9, 2.2, -Math.PI / 2, mac, .9, .7, 'familia');
    this.box(-5.9, 3.2, .9, 1.5, .45, .55, this.mat(mac ? 'tela_macabra' : 'tela', 1, 1, 1));   // banco tapizado
    if (mac) this.box(-5.9, 3.42, .9, 1.5, .45, .55, this.mat('tela_macabra', 1, 1, 1), { collide: false }).rotation.x = .35;
    // espejo de pie (bonita) / cubierto con sábana (macabra)
    if (!mac) {
      const mf = this.box(-3.4, 3.2, 5.4, .12, 1.7, .5, this.plainMat(0x6a6458));
      const mir = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.4), new THREE.MeshBasicMaterial({ map: Tex.make('espejo') }));
      mir.position.set(-3.46, 4.05, 5.4); mir.rotation.y = -Math.PI / 2; this.houseGroup.add(mir);
    } else {
      const sheet = this.box(-3.4, 3.2, 5.4, .3, 1.8, .6, this.plainMat(0x4a443c), { collide: false }); sheet.rotation.y = .3;
    }
    // telarañas dormitorio (macabra)
    if (mac) this.cobweb(-7.8, 5.9, 5.55, Math.PI / 2.3);

    /* ── DORMITORIO INFANTIL (x -8..-3, z -6..-1) ── */
    this.bedReal(-6.6, 3.2, -4.6, 1.5, 1.0, mac, null);                            // cama pequeña realista
    // juguetes (en el centro de la habitación, sin bloquear la puerta)
    const toyMat = this.plainMat(mac ? 0x3a2020 : 0xb85a5a);
    [-5.2, -4.8, -5.5].forEach((px, i) => { const t = new THREE.Mesh(i === 1 ? new THREE.SphereGeometry(.16, 10, 10) : new THREE.BoxGeometry(.3, .3, .3), toyMat); t.position.set(px, 3.36 + (i === 1 ? .16 : .15), -2 + i * .4); this.houseGroup.add(t); });
    // ESTANTERÍA de libros (pared oeste de la habitación; macabra: ladeada + libros por el suelo)
    this.shelfBooks(-3.7, 3.2, -2.6, Math.PI / 2, mac);
    // caja de juguetes abierta (bonita) / volcada con juguetes regados (macabra)
    if (!mac) {
      const toybox = this.box(-7.5, 3.2, -2.0, 1.0, .55, .65, this.plainMat(0x3b6b8a));
      const lid = this.box(-7.5, 3.75, -2.25, 1.0, .09, .5, this.plainMat(0x8ab0c9), { collide: false }); lid.rotation.x = -.7; lid.position.set(-7.5, 3.85, -2.3);
      [[-6.9, -2.3, 0xc0392b], [-7.2, -1.7, 0x8a7a3b], [-6.7, -1.9, 0x5a8a4a]].forEach(([bx, bz, col]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, .22), this.plainMat(col)); b.position.set(bx, 3.31, bz); b.rotation.y = Math.random(); this.houseGroup.add(b);
      });
    } else {
      const toybox = this.box(-7.5, 3.2, -2.0, 1.0, .55, .65, this.plainMat(0x2a2020)); toybox.rotation.z = .18;
      [[-6.9, -2.4], [-6.5, -1.8], [-7.0, -1.5]].forEach(([bx, bz]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, .22), this.plainMat(0x241c1a)); b.position.set(bx, 3.31, bz); b.rotation.y = Math.random() * 2; this.houseGroup.add(b);
      });
    }
    // lámpara de estrella en la mesita de la cama infantil
    this.table(-7.55, 3.2, -4.6, .7, .5, .7, mac);
    if (!mac) {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(.16), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
      star.position.set(-7.55, 3.98, -4.6); this.houseGroup.add(star);
    } else {
      const starOff = new THREE.Mesh(new THREE.OctahedronGeometry(.16), this.plainMat(0x1c1712));
      starOff.position.set(-7.55, 3.88, -4.6); starOff.rotation.z = .5; this.houseGroup.add(starOff);
    }
    // alfombra con dibujos + cortina + dibujo infantil en pared
    this.rug(-5.4, 3.2, -3.0, 2.2, 1.6, 0x8a7a3b, mac);
    this.curtain(-8, 3.2, -3.5, 1.5, mac, false);   // ventana oeste del dormitorio infantil
    this.picture(-5.4, 4.9, -5.83, 0, mac, .7, .55, 'paisaje');
    // juguete favorito: caballito de madera (macabra: tumbado)
    const horse = new THREE.Group();
    const hm = this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 1);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .22), hm); body.position.y = .5;
    const head = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .2), hm); head.position.set(.28, .72, 0);
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(.8, .06, .1), hm); rocker.position.y = .12;
    [[-.2], [.2]].forEach(([rx]) => { const rr = new THREE.Mesh(new THREE.BoxGeometry(.06, .5, .1), hm); rr.position.set(rx, .38, .24); horse.add(rr); const rr2 = rr.clone(); rr2.position.z = -.24; horse.add(rr2); });
    horse.add(body, head, rocker);
    horse.position.set(-5.0, 3.2, -2.2); horse.rotation.y = .4;
    if (mac) { horse.rotation.z = 1.35; horse.position.y = 3.38; }
    this.houseGroup.add(horse);
    this.colliders.push(new THREE.Box3(new THREE.Vector3(-5.4, 3.2, -2.6), new THREE.Vector3(-4.6, 4.0, -1.8)));
    // telarañas infantil (macabra)
    if (mac) this.cobweb(-7.8, 5.9, -5.55, Math.PI / 2.3);
    // CAJA FUERTE DE JUGUETE (interactuable: código)
    const caja = this.box(-7.4, 3.2, -5.4, 1.1, .9, .8, this.mat(mac ? 'metal_oxido' : 'metal', 1, 1, 1));
    caja.add(new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ color: mac ? 0x1a0a0a : 0x9c8a6a, map: null })));
    this.makeInteractable(caja, 'caja', { promptKey: 'int_caja' });

    /* ── BAÑO 2 (x 4.6..8, z 3.4..6) ── */
    this.box(6.9, 3.2, 4.7, 1.9, .65, 1.0, this.plainMat(mac ? 0x4a3830 : 0xd8d4cc)); // bañera
    this.mirrorWithReflection(6.0, 4.95, 5.78, Math.PI, .9, 1.1, mac, 'espejo2', mac);
    // alfombrilla + toallero + estantería de baño2
    this.rug(6.9, 3.2, 3.9, 1.1, .6, 0xa89a80, mac);
    if (!mac) {
      [[7.5, 5.6], [7.8, 5.6]].forEach(([tx, tz], i) => { const t = new THREE.Mesh(new THREE.BoxGeometry(.16, .5, .05), this.plainMat(i ? 0xa89a80 : 0xd8d2c4)); t.position.set(tx, 4.5, tz); this.houseGroup.add(t); });
      [[7.6, 4.35, 0x8ab0c9], [7.85, 4.15, 0xc9a2a2]].forEach(([bx, by, col]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .16, 8), this.plainMat(col)); b.position.set(bx, by, 5.5); this.houseGroup.add(b); });
    } else {
      const rag = new THREE.Mesh(new THREE.BoxGeometry(.3, .55, .05), this.plainMat(0x241c1a)); rag.position.set(7.65, 3.6, 5.7); rag.rotation.z = .7; this.houseGroup.add(rag);
    }
    // cuadro pequeño en baño2 + telaraña (macabra)
    this.picture(4.78, 4.9, 4.4, Math.PI / 2, mac, .6, .45, 'paisaje');
    if (mac) this.cobweb(7.8, 5.9, 5.55, Math.PI / 2.3);

    /* ── PASILLO P1 (x -3..4.6): lámpara de techo + cuadros en las paredes reales + alfombra ── */
    this.ceilingLamp(1, 5.95, 0, mac);
    this.rug(0.5, 3.2, .0, 1.6, 4.5, 0x8a5a4a, mac);
    this.picture(-2.83, 4.9, -1.6, Math.PI / 2, mac, .8, .6, 'anciano');   // pared oeste del pasillo (muro x=-3)
    this.picture(4.43, 4.9, 1.6, -Math.PI / 2, mac, .8, .6, 'nino');      // pared este del pasillo (muro x=4.6)
    if (mac) { this.cobweb(-2.9, 5.9, -1.4, Math.PI / 2.5); this.cobweb(4.4, 5.9, -1.4, -Math.PI / 2.5); }

    /* ── ARMARIO EMPOTRADO (x 4.6..8, z -6..-3): estantes + MARTILLO + PANEL OCULTO ── */
    this.box(5.1, 3.2, -4.5, .8, 2.2, 2.4, this.mat(WOOD, 1, 1, 2));   // estantes laterales
    this.box(6.6, 3.2, -5.6, 2.4, .1, .8, this.mat(WOOD, 1, 2, 1), { collide: false }); // balda
    // MARTILLO (visible hasta puzle 1)
    if (!Game.flags.martilloCogido) {
      const martillo = new THREE.Group();
      const mango = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .34, 8), this.mat(WOOD, 1, 1, 1));
      const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .2, 10), this.mat(mac ? 'metal_oxido' : 'metal', 1, 1, 1));
      cabeza.rotation.z = Math.PI / 2; cabeza.position.x = .12; mango.position.y = .17;
      martillo.add(mango, cabeza);
      martillo.position.set(6.2, 3.3, -5.5); martillo.rotation.y = .6;
      addPickupHitbox(martillo, .55);
      this.houseGroup.add(martillo);
      this.makeInteractable(martillo, 'martillo', { promptKey: 'int_pickup', item: 'martillo' });
    }
    // PANEL OCULTO (x=7.0, z -6..-3): bloqueado hasta p3 (llave)
    if (!Game.puzzles.p3) {
      const panel = this.box(7.0, 3.2, -4.5, .12, 2.6, 2.8, this.mat(mac ? 'madera_macabra' : 'madera', 1, 1, 3));
      this.makeInteractable(panel, 'panel', { promptKey: 'int_armario_cerrado' });
    } else {
      // panel abierto: hueco + diario en la habitación oculta
      this.wallZ(7.0, -6, -3.0, 3.2, 3.0, W, [[-5.2, -3.8]]);
      const ped = this.box(7.6, 3.2, -4.5, .7, .95, .7, this.mat(mac ? 'piedra_macabra' : 'piedra', 1, 1, 1));
      if (!Game.flags.diarioLeido || true) { // siempre interactuable (releíble)
        const diario = new THREE.Mesh(new THREE.BoxGeometry(.4, .08, .55), this.mat('papel', 1, 1, 1));
        diario.position.set(7.6, 4.2, -4.5); diario.rotation.y = .4;
        this.houseGroup.add(diario);
        this.makeInteractable(diario, 'diario', { promptKey: 'int_diario' });
      }
    }
  },

  /* ══ SÓTANO ══ */
  buildBasement() {
    const mac = true; // el sótano solo se ve en fase macabra
    const W = 'pared_macabra';
    /* Perímetro sótano (y -3.0..-0.2): sin hueco de escalera (acceso por esfera de paso) */
    this.wallX(-6, -8, 8, -3.0, 2.8, W, []);
    this.wallX(6, -8, 8, -3.0, 2.8, W, []);
    this.wallZ(-8, -6, 6, -3.0, 2.8, W, []);
    this.wallZ(8, -6, 6, -3.0, 2.8, W, []);

    // ESFERA DE PASO para volver a subir (junto a la pared donde estaba la escalera)
    if (Game.puzzles.p1) this.portalSphere(7.2, -3.0, -4.3, 'subir_sotano');

    /* SALA RITUAL (centro-oeste del sótano) */
    const piedra = this.mat('piedra_macabra', 1, 2, 2);
    // ALTAR (interactuable día 6)
    this.box(-3.5, -3.0, 0, 2.2, .95, 1.2, piedra);
    const altarMesh = this.houseGroup.children[this.houseGroup.children.length - 1];
    this.makeInteractable(altarMesh, 'altar', { promptKey: 'int_altar' });
    // símbolos en el suelo (círculo ritual)
    const symCv = document.createElement('canvas'); symCv.width = symCv.height = 256;
    const sx = symCv.getContext('2d');
    sx.strokeStyle = 'rgba(122,16,16,.85)'; sx.lineWidth = 6;
    sx.beginPath(); sx.arc(128, 128, 100, 0, 7); sx.stroke();
    sx.beginPath(); sx.arc(128, 128, 70, 0, 7); sx.stroke();
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; sx.beginPath(); sx.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); sx.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); sx.stroke(); }
    const symTex = new THREE.CanvasTexture(symCv); symTex.colorSpace = THREE.SRGBColorSpace;
    const sym = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: symTex, transparent: true }));
    sym.rotation.x = -Math.PI / 2; sym.position.set(-3.5, -2.98, 0);
    this.houseGroup.add(sym);
    // velas decorativas
    [[-5, 1.4], [-2, 1.6], [-4.6, -1.5], [-2.4, -1.3]].forEach(([cx, cz]) => {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, .35, 8), this.plainMat(0xd8d2c4));
      v.position.set(cx, -2.82, cz); this.houseGroup.add(v);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff9a3c }));
      flame.position.set(cx, -2.6, cz); this.houseGroup.add(flame);
    });
    // estantería con reliquias + caja de fusibles (decoración)
    this.box(-7.4, -3.0, 2.5, 1.0, 2.0, .8, this.mat('madera_macabra', 1, 1, 2));
    // botes y frascos en la estantería
    [[-7.55, -2.6, 2.2], [-7.3, -2.35, 2.6], [-7.5, -1.9, 2.3], [-7.2, -1.7, 2.5]].forEach(([bx, by, bz]) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .2, 8), this.plainMat(0x3a3a2e));
      jar.position.set(bx, by, bz); this.houseGroup.add(jar);
    });
    // caja de fusibles en la pared
    this.box(-5.5, -3.0, -5.7, .7, .9, .25, this.mat('metal_oxido', 1, 1, 1));
    const fuse = new THREE.Mesh(new THREE.PlaneGeometry(.5, .6), new THREE.MeshBasicMaterial({ color: 0x14100c }));
    fuse.position.set(-5.5, -2.5, -5.56); this.houseGroup.add(fuse);
    // cajas apiladas (montón 1: junto a la escalera; montón 2: pared oeste)
    [[6.2, -3.0, -5.4, .8], [6.2, -2.35, -5.4, .65], [5.4, -3.0, -5.2, .6]].forEach(([cx, cy, cz, s]) => {
      const cb = this.box(cx, cy, cz, s, s, s, this.mat('madera_macabra', 1, 1, 1));
      cb.rotation.y = (Math.random() - .5) * .5;
    });
    const cb2 = this.box(-7.5, -3.0, -1.0, .9, .75, .9, this.mat('madera_macabra', 1, 1, 1)); cb2.rotation.y = .3;
    const cb3 = this.box(-7.5, -2.25, -1.0, .7, .55, .7, this.mat('madera_macabra', 1, 1, 1)); cb3.rotation.y = -.2;
    // herramientas colgadas (palas, rastrillo) en pared sur
    [[-7.5, -5.7, .12], [-6.9, -5.7, -.14]].forEach(([tx, tz, rot]) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 6), this.plainMat(0x241f18));
      stick.position.set(tx, -2.1, tz); stick.rotation.z = rot; this.houseGroup.add(stick);
    });
    // mancha oscura en el suelo (solo base del ritual ya existe) + telarañas sótano
    this.cobweb(-7.8, -.6, -5.55, Math.PI / 2.3);
    this.cobweb(7.8, -.6, -5.55, -Math.PI / 2.3);
    this.cobweb(-7.8, -.6, 5.55, Math.PI / 2.3);
    // gotera: charco (círculo oscuro)
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(.5, 12), new THREE.MeshBasicMaterial({ color: 0x14100c }));
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(4.5, -2.99, 3.4); this.houseGroup.add(puddle);
  },

  /* ══ ATMÓSFERA: luces + niebla CSS ══ */
  applyAtmosphere() {
    const mac = Game.phase === 'macabra';
    this.lightsGroup.clear();
    this.flickerLights = [];
    const amb = new THREE.AmbientLight(mac ? 0x401414 : 0x8a8a96, mac ? .5 : .8);
    this.lightsGroup.add(amb);
    const hemi = new THREE.HemisphereLight(mac ? 0x300808 : 0x4a4a60, mac ? 0x0a0202 : 0x2a2018, mac ? .4 : 1.0);
    this.lightsGroup.add(hemi);

    const mkPoint = (x, y, z, color, dist, flicker) => {
      const p = new THREE.PointLight(color, mac ? .9 : 1.1, dist, 2);
      p.position.set(x, y, z);
      this.lightsGroup.add(p);
      if (flicker) this.flickerLights.push(p);
      return p;
    };
    if (mac) {
      mkPoint(0, 2.7, 2, 0x8a1a1a, 9, true);      // recibidor
      mkPoint(-5.4, 2.7, 2.5, 0x7a1a1a, 9, true); // sala
      mkPoint(-5.4, 2.7, -4, 0x6a1414, 8, true);   // cocina
      mkPoint(6, 2.4, 4.8, 0x6a1414, 7, false);    // baño1
      mkPoint(1, 5.8, 0, 0x5a1010, 10, true);      // pasillo p1
      mkPoint(-5.4, 5.9, 2.5, 0x7a1a1a, 9, true);  // dorm principal
      mkPoint(-5.4, 5.9, -4, 0x6a1414, 8, false);  // dorm infantil
      mkPoint(-3.5, -1.2, 0, 0x9a2a10, 9, true);   // altar (velas)
      mkPoint(7.1, -1.4, -4.5, 0x4a0f0f, 7, true); // escalera sótano
    } else {
      mkPoint(0, 2.7, 2, 0xffe8c0, 12, false);
      mkPoint(-5.4, 2.7, 2.5, 0xffe0b0, 11, false);
      mkPoint(-5.4, 2.7, -4, 0xffe8c8, 10, false);
      mkPoint(6, 2.4, 4.8, 0xffe8d0, 8, false);
      mkPoint(1, 5.8, 0, 0xffe0b0, 12, false);
      mkPoint(-5.4, 5.9, 2.5, 0xffe8c0, 11, false);
      mkPoint(-5.4, 5.9, -4, 0xffe8c8, 10, false);
      mkPoint(6.8, 5.9, 4.7, 0xffe8d0, 8, false);
    }
    // niebla CSS
    $('#mist-layer').classList.toggle('on', mac);
    $('#vignette').classList.toggle('creepy', mac);
  },

  /* Animaciones menores (parpadeo de luces). */
  update(dt, t) {
    for (const p of this.flickerLights) {
      p.intensity = .55 + Math.abs(Math.sin(t * 7.3 + p.position.x)) * .55 + (Math.random() < .04 ? -.4 : 0);
    }
    for (const fn of this.tweens) { try { fn(dt, t); } catch (e) { /* tween de escena vieja */ } }
    // relojes: si el jugador está cerca (<3 m), las manillas se mueven en tiempo real
    if (Player && Player.pos) {
      for (const c of this.clockMeshes) {
        const d = c.position.distanceTo(Player.pos);
        if (c.userData.clockAnim) {
          if (d < 3.2) c.userData.clockAnim(dt, t);
        }
      }
    }
  },
};

/* ══════════════════════════ 9. JUGADOR ════════════════════════════════════
   Controles desktop (WASD + pointer lock) y móvil (joystick + swipe).
   Física: gravedad, colisión AABB con resolución por ejes, step-up en escalones.
   ════════════════════════════════════════════════════════════════════════ */
const Player = {
  pos: new THREE.Vector3(0, 1.6, 4),
  vel: new THREE.Vector3(),
  yaw: Math.PI, pitch: 0,
  onGround: false,
  frozen: false,         // cinemáticas / parálisis
  paralysis: 0,          // segundos restantes de parálisis (El Colgado)
  stepTimer: 0,
  lookTouchId: null, lookLast: { x: 0, y: 0 },

  reset(x, y, z, yaw = Math.PI) {
    this.pos.set(x, y, z);
    this.vel.set(0, 0, 0);
    this.yaw = yaw; this.pitch = 0;
    this.frozen = false; this.paralysis = 0;
  },

  eyePos() { return new THREE.Vector3(this.pos.x, this.pos.y + CONFIG.eyeHeight - CONFIG.playerHeight + CONFIG.playerHeight * 0, this.pos.z); },

  applyToCamera() {
    World.camera.position.set(this.pos.x, this.pos.y + CONFIG.eyeHeight - CONFIG.playerHeight, this.pos.z);
    // La cámara es la "cabeza": pos.y es la altura de los PIES. eye=1.55, altura total 1.75.
    World.camera.position.y = this.pos.y + CONFIG.eyeHeight;
    World.camera.rotation.set(this.pitch, this.yaw, 0);
  },

  physics(dt) {
    if (this.frozen || this.paralysis > 0) { this.paralysis = Math.max(0, this.paralysis - dt); this.vel.x = 0; this.vel.z = 0; }
    // input
    let ix = 0, iz = 0;
    if (!this.frozen && this.paralysis <= 0) {
      iz = (Keys.w ? 1 : 0) - (Keys.s ? 1 : 0) + Joy.y;
      ix = (Keys.d ? 1 : 0) - (Keys.a ? 1 : 0) + Joy.x;
      const m = Math.hypot(ix, iz);
      if (m > 1) { ix /= m; iz /= m; }
    }
    const speed = (Keys.shift ? CONFIG.runSpeed : CONFIG.walkSpeed) * (Game.sanity < 30 ? .85 : 1);
    // dirección relativa al yaw
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    // yaw=0 mira -Z; derecha del jugador = (cos yaw, 0, -sin yaw), adelante = (-sin yaw, 0, -cos yaw)
    const wx = (ix * cos - iz * sin) * speed;
    const wz = -(iz * cos + ix * sin) * speed;
    this.vel.x = wx; this.vel.z = wz;

    // gravedad
    this.vel.y -= CONFIG.gravity * dt;

    // mover con colisión (por ejes)
    this.moveAxis('x', this.vel.x * dt);
    this.moveAxis('z', this.vel.z * dt);
    this.vertical(dt);

    // pasos
    const moving = Math.hypot(this.vel.x, this.vel.z) > .4 && this.onGround;
    if (moving) {
      this.stepTimer -= dt * (Keys.shift ? 1.55 : 1);
      if (this.stepTimer <= 0) { Audio.playSfx('step'); this.stepTimer = .52; }
    }

    // caída al vacío (seguridad)
    if (this.pos.y < -12) { this.pos.y = 2; this.vel.y = 0; }

    this.applyToCamera();
  },

  moveAxis(axis, delta) {
    if (!delta) return;
    const r = CONFIG.playerRadius;
    const p = this.pos;
    const next = axis === 'x' ? p.x + delta : p.z + delta;
    // caja del jugador a altura actual (permite step-up en vertical())
    const feet = p.y + .05, head = p.y + CONFIG.playerHeight - .1;
    const test = new THREE.Box3(
      new THREE.Vector3(axis === 'x' ? next - r : p.x - r, feet, axis === 'z' ? next - r : p.z - r),
      new THREE.Vector3(axis === 'x' ? next + r : p.x + r, head, axis === 'z' ? next + r : p.z + r));
    for (const c of World.colliders) {
      // ignora colisiones por debajo del tobillo (subirás con step-up) o sobre la cabeza
      if (c.max.y <= p.y + CONFIG.stepUp && c.min.y < p.y + CONFIG.playerHeight) {
        // peldaño bajo: no bloquea horizontal, se resuelve en vertical()
        if (c.max.y <= p.y + CONFIG.stepUp) continue;
      }
      if (test.intersectsBox(c)) { return; }   // bloqueado
    }
    if (axis === 'x') p.x = next; else p.z = next;
  },

  vertical(dt) {
    const p = this.pos;
    p.y += this.vel.y * dt;
    this.onGround = false;
    const r = CONFIG.playerRadius * .9;
    const below = new THREE.Box3(new THREE.Vector3(p.x - r, p.y - .25, p.z - r), new THREE.Vector3(p.x + r, p.y + .3, p.z + r));
    let highest = -100;
    for (const c of World.colliders) {
      if (below.intersectsBox(c) && c.max.y <= p.y + CONFIG.stepUp + .12 && c.max.y > highest) {
        // el suelo/escalón bajo los pies
        if (c.min.y < p.y + CONFIG.playerHeight) highest = c.max.y;
      }
    }
    if (highest > -100 && p.y <= highest + .01) {
      p.y = highest; this.vel.y = 0; this.onGround = true;
    }
    // techo
    const above = new THREE.Box3(new THREE.Vector3(p.x - r, p.y + CONFIG.playerHeight, p.z - r), new THREE.Vector3(p.x + r, p.y + CONFIG.playerHeight + .2, p.z + r));
    for (const c of World.colliders) if (above.intersectsBox(c)) { this.vel.y = Math.min(this.vel.y, 0); }
  },

  /** Raycast de interacción (3 m). Devuelve {mesh, id, data} o null. */
  findInteract() {
    const cam = World.camera;
    const dir = cam.getWorldDirection(new THREE.Vector3());
    World.raycaster.set(cam.position, dir);
    World.raycaster.far = CONFIG.interactDist;
    const hits = World.raycaster.intersectObjects(World.interactables, true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.interact) o = o.parent;
      if (o && o.userData.interact) return { mesh: o, id: o.userData.interact.id, data: o.userData.interact };
    }
    return null;
  },
};

/* ══ TECLADO ══ */
const Keys = { w: false, a: false, s: false, d: false, shift: false };

/* ══ JOYSTICK ══ */
const Joy = { x: 0, y: 0, active: false, id: null };
const PlayerControls = {
  usingJoystick: false,
  isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 900),

  init(canvas) {
    /* Teclado */
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') Keys.w = true;
      if (k === 'a' || k === 'arrowleft') Keys.a = true;
      if (k === 's' || k === 'arrowdown') Keys.s = true;
      if (k === 'd' || k === 'arrowright') Keys.d = true;
      if (k === 'shift') Keys.shift = true;
      if (Game.state === 'playing') {
        if (k === 'e') Narrative.tryInteract();
        if (k === 'i') HUD.toggleInventoryTip();
        if (k >= '1' && k <= '5') HUD.selectSlot(parseInt(k) - 1);
      }
      if (k === 'escape') {
        if (Game.state === 'playing') this.togglePause();
        else if (Game.state === 'paused') this.togglePause();
      }
    });
    addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') Keys.w = false;
      if (k === 'a' || k === 'arrowleft') Keys.a = false;
      if (k === 's' || k === 'arrowdown') Keys.s = false;
      if (k === 'd' || k === 'arrowright') Keys.d = false;
      if (k === 'shift') Keys.shift = false;
    });

    /* Ratón: pointer lock + mirar */
    canvas.addEventListener('click', () => {
      if (Game.state === 'playing' && !this.isMobile && !document.pointerLockElement) canvas.requestPointerLock();
    });
    addEventListener('mousemove', (e) => {
      if (Game.state !== 'playing') return;
      if (document.pointerLockElement === canvas || true) { // también sin lock (fallback)
        if (document.pointerLockElement === canvas) {
          Player.yaw -= e.movementX * .0024;
          Player.pitch = Math.max(-1.35, Math.min(1.35, Player.pitch - e.movementY * .0024));
        }
      }
    });
    addEventListener('mousedown', (e) => { if (Game.state === 'playing' && e.button === 2) Narrative.tryInteract(); });
    addEventListener('contextmenu', (e) => { if (Game.state === 'playing') e.preventDefault(); });

    /* ══ JOYSTICK ══ */
    const joy = $('#joystick'), knob = $('#joy-knob');
    const setKnob = (dx, dy) => { knob.style.transform = `translate(${dx}px,${dy}px)`; };
    const joyStart = (x, y, id) => { Joy.active = true; Joy.id = id; joy.classList.add('on'); joyMove(x, y); };
    const joyMove = (x, y) => {
      const r = joy.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = x - cx, dy = y - cy;
      const max = r.width / 2 - 25;
      const d = Math.hypot(dx, dy);
      if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      setKnob(dx, dy);
      Joy.x = dx / max; Joy.y = -dy / max;
      this.usingJoystick = true;
      $('#joystick').classList.add('on');
    };
    const joyEnd = () => { Joy.active = false; Joy.x = 0; Joy.y = 0; Joy.id = null; setKnob(0, 0); };
    joy.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; joyStart(t.clientX, t.clientY, t.identifier); e.preventDefault(); }, { passive: false });
    joy.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (t.identifier === Joy.id) joyMove(t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
    joy.addEventListener('touchend', (e) => { for (const t of e.changedTouches) if (t.identifier === Joy.id) joyEnd(); }, { passive: false });
    // soporte ratón en el joystick
    joy.addEventListener('mousedown', (e) => { joyStart(e.clientX, e.clientY, 'mouse');
      const mm = (ev) => joyMove(ev.clientX, ev.clientY);
      const mu = () => { joyEnd(); removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); };
      addEventListener('mousemove', mm); addEventListener('mouseup', mu); });

    /* auto-ocultar joystick si usa WASD */
    addEventListener('keydown', (e) => {
      if (['w', 'a', 's', 'd'].includes(e.key.toLowerCase())) { this.usingJoystick = false; if (!this.isMobile) joy.classList.remove('on'); }
    });

    /* ══ SWIPES en mitad derecha (mirar en móvil) — funciona a la vez que el joystick (multitáctil) ══ */
    const look = { id: null, x: 0, y: 0 };
    const isHUDTouch = (target) => !!(target && target.closest && target.closest('#joystick,#mobile-interact,#hud,#pause-btn,#confirm-modal,#settings-modal,#intro-modal'));
    addEventListener('touchstart', (e) => {
      if (Game.state !== 'playing') return;
      for (const t of e.changedTouches) {
        // ignorar el dedo del joystick y cualquier toque sobre botones del HUD; el resto puede girar la cámara
        if (t.identifier === Joy.id || isHUDTouch(t.target)) continue;
        if (t.clientX > innerWidth * .45 && look.id === null) { look.id = t.identifier; look.x = t.clientX; look.y = t.clientY; }
      }
    }, { passive: true });
    addEventListener('touchmove', (e) => {
      if (Game.state !== 'playing') return;
      for (const t of e.changedTouches) if (t.identifier === look.id) {
        Player.yaw -= (t.clientX - look.x) * .005;
        Player.pitch = Math.max(-1.35, Math.min(1.35, Player.pitch - (t.clientY - look.y) * .005));
        look.x = t.clientX; look.y = t.clientY;
      }
    }, { passive: true });
    addEventListener('touchend', (e) => { for (const t of e.changedTouches) if (t.identifier === look.id) look.id = null; }, { passive: true });
    addEventListener('touchcancel', (e) => { for (const t of e.changedTouches) if (t.identifier === look.id) look.id = null; }, { passive: true });

    /* Botón interactuar móvil */
    $('#mobile-interact').addEventListener('click', () => { if (Game.state === 'playing') Narrative.tryInteract(); });

    /* Mostrar joystick según dispositivo */
    if (this.isMobile) $('#joystick').classList.add('on'), $('#mobile-interact').classList.remove('hidden');
  },

  togglePause() {
    if (Game.state === 'playing') {
      Game.state = 'paused';
      $('#hud').classList.remove('on');
      $('#pause-menu').classList.add('visible');
      $('#pause-btn').classList.add('hidden');
      Audio.stopMusic();
      document.exitPointerLock && document.exitPointerLock();
    } else if (Game.state === 'paused') {
      Game.state = 'playing';
      $('#hud').classList.add('on');
      $('#pause-menu').classList.remove('visible');
      UI.hideAllSubmenus();
      $('#pause-btn').classList.remove('hidden');
      Audio.resume();
      Narrative.playMusicForDay();
    }
  },
};

/* ══════════════════════════ 10. NARRATIVA Y PUZLES ════════════════════════
   Orquesta el Día 1 → Día 7: tareas, relojes 3:33, desmayo, 6 puzles.
   ════════════════════════════════════════════════════════════════════════ */

/* Catálogo de ítems (id → i18n + emoji) */
const Items = {
  catalog: {
    vaso:        { emoji: '🥛', name: 'item_vaso', desc: 'item_vaso_d' },
    vaso_agua:   { emoji: '💧', name: 'item_vaso_agua', desc: 'item_vaso_agua_d' },
    espatula:    { emoji: '🍳', name: 'item_espatula', desc: 'item_espatula_d' },
    plato:       { emoji: '🍽️', name: 'item_plato', desc: 'item_plato_d' },
    comida:      { emoji: '🍝', name: 'item_comida', desc: 'item_comida_d' },
    martillo:    { emoji: '🔨', name: 'item_martillo', desc: 'item_martillo_d' },
    nota:        { emoji: '📜', name: 'item_nota', desc: 'item_nota_d' },
    llave:       { emoji: '🗝️', name: 'item_llave', desc: 'item_llave_d' },
    diario:      { emoji: '📕', name: 'item_diario', desc: 'item_diario_d' },
    vela:        { emoji: '🕯️', name: 'item_vela', desc: 'item_vela_d' },
    mechon:      { emoji: '🧵', name: 'item_mechon', desc: 'item_mechon_d' },
    foto:        { emoji: '🖼️', name: 'item_foto', desc: 'item_foto_d' },
    artefacto:   { emoji: '📿', name: 'item_artefacto', desc: 'item_artefacto_d' },
  },
  make(id) { const c = this.catalog[id]; return c ? { id, emoji: c.emoji, name: c.name, desc: c.desc } : null; },
  give(id) { if (Game.inventory.length >= 5) { HUD.blinkInventory(); return false; } Game.inventory.push(this.make(id)); HUD.refresh(); Audio.playSfx('pickup'); return true; },
  take(id) { const i = Game.inventory.findIndex(x => x.id === id); if (i >= 0) { Game.inventory.splice(i, 1); HUD.refresh(); return true; } return false; },
  has(id) { return Game.inventory.some(x => x.id === id); },
};

const Narrative = {
  timer: null,

  /* ── Empieza un día (intro + reconstrucción) ── */
  async startDay(day, fromSleep = false) {
    Game.day = day;
    Game.state = 'cinematic';
    HUD.hideAll();
    Subtitle.clear();
    await fadeOut(400);
    // intro día
    $('#day-intro-text').textContent = T('day_label', { d: day });
    $('#day-intro-sub').textContent = T('day' + day + '_sub');
    $('#day-intro').classList.add('visible');
    await fadeIn(600);
    await sleep(2200);
    await fadeOut(600);
    $('#day-intro').classList.remove('visible');

    // estado por día
    if (day === 1) { Game.phase = 'bonita'; }
    if (day === 2 && Game.phase === 'bonita') {
      // Día 2 primera parte: casa "sutilmente cambiada" (sigue bonita pero retocada)
      Game.flags.d2Sutil = true;
    }
    World.buildAll();
    Entities.spawnForDay();
    // ítems rituales (día 5+): vela, mechón y foto; se colocan aunque no se haya leído el diario
    if (Game.day >= 5 && !Game.hasArtifact) Entities.spawnRitualItems();
    this.setupDayLogic();
    Player.reset(Game.playerStart.x, Game.playerStart.y, Game.playerStart.z, Game.playerStart.yaw ?? Math.PI);
    HUD.showAll();
    Game.state = 'playing';
    await fadeIn(900);
    // primera línea
    if (day === 1) Subtitle.show('sub_d1_llegada', 5);
    if (day === 2 && !Game.flags.macabraVista) Subtitle.show('sub_d2_despierto', 5);
    this.playMusicForDay();
    if (Game.phase === 'bonita' && day === 1) Audio.startClockTic();
  },

  playMusicForDay() {
    if (Game.phase === 'bonita') Audio.playMusic('calm');
    else if (Entities.chasing) Audio.playMusic('chase');
    else Audio.playMusic('eerie');
  },

  /* ── Lógica diaria: objetivos, tareas, susurros ── */
  setupDayLogic() {
    HUD.setObjective('');
    switch (Game.day) {
      case 1:
        HUD.setTasks([T('task_d1_1'), T('task_d1_2'), T('task_d1_3')]);
        HUD.setObjective(T('obj_d1'));
        Game.flags.d1Stage = Game.flags.d1Stage || 0;
        break;
      case 2:
        if (Game.phase === 'bonita') {
          HUD.setObjective(T('obj_d2a'));
        } else {
          HUD.setObjective(Game.puzzles.p1 ? T('obj_d3') : T('obj_d2'));
        }
        break;
      case 3: HUD.setObjective(Game.puzzles.p2 ? T('obj_d4') : T('obj_d3')); break;
      case 4: HUD.setObjective(Game.puzzles.p3 ? T('obj_d5') : T('obj_d4')); break;
      case 5: HUD.setObjective(Game.puzzles.p4 ? T('obj_d6') : T('obj_d5')); break;
      case 6: HUD.setObjective(Game.hasArtifact ? T('obj_d7') : T('obj_d6')); break;
      case 7: HUD.setObjective(T('obj_d7')); this.beginDay7(); break;
    }
  },

  /* ── Interacción central ── */
  tryInteract() {
    if (Game.state !== 'playing' || Player.frozen) return;
    const hit = Player.findInteract();
    if (!hit) return;
    const { id, data } = hit;
    const H = () => Items.has('martillo');

    switch (id) {
      /* DÍA 1 — tareas (cadena completa: coger vaso → llenar → BEBER; cocinar → voltear → plato → comer) */
      case 'vaso':
        if (Game.day === 1 && !Game.flags.vasoCogido) {
          Game.flags.vasoCogido = true;
          Items.give('vaso');
          hit.mesh.visible = false;
          World.interactables = World.interactables.filter(m => m !== hit.mesh);
          Subtitle.show('sub_vaso_cogido', 3.5);
        }
        break;
      case 'grifo':
        if (Game.day === 1 && Game.flags.d1Stage === 0 && Items.has('vaso')) {
          Items.take('vaso'); Items.give('vaso_agua');
          Game.flags.vasoLleno = true;
          this.animBeber('grifo');
        } else if (Items.has('vaso')) { Items.take('vaso'); Items.give('vaso_agua'); this.animBeber('grifo'); }
        break;
      case 'congelador': {
        // abrir/cerrar la puerta del congelador: la puerta gira y se ve la comida dentro
        const door = Game.flags.freezerDoor, inner = Game.flags.freezerInner;
        if (door) {
          Game.flags.freezerOpen = !Game.flags.freezerOpen;
          const target = Game.flags.freezerOpen ? -2.0 : 0;
          const from = door.rotation.y, t0 = performance.now();
          const anim = () => {
            const k = Math.min(1, (performance.now() - t0) / 400);
            door.rotation.y = from + (target - from) * k;
            inner.visible = k > .3;
            if (k < 1) requestAnimationFrame(anim);
          };
          anim();
          Audio.playSfx('door');
          Subtitle.show(Game.flags.freezerOpen ? 'sub_freezer_open' : 'sub_freezer_close', 2.5);
        }
        break;
      }
      case 'platero': {
        // coger un plato de la pila (máx 4)
        const cogidos = Game.flags.platosCogidos || 0;
        if (cogidos < 4 && !Items.has('plato')) {
          Game.flags.platosCogidos = cogidos + 1;
          Items.give('plato');
          Subtitle.show('sub_plato_cogido', 3);
          World.buildAll();   // reconstruir para que la pila muestre un plato menos
        }
        break;
      }
      case 'fogon':
        if (Game.day === 1 && Game.flags.d1Stage === 1) {
          if (!Game.flags.cocinando) {
            // empezar a cocinar: sartén al fuego
            Game.flags.cocinando = true;
            if (!Items.has('espatula')) Items.give('espatula');
            World.buildAll();
            Subtitle.show('sub_cocina_start', 4);
            Audio.playSfx('fuego');
          } else if (Game.flags.cocinando && !Game.flags.comidaVolteada && Items.has('espatula')) {
            // VOLTEAR la comida con la espátula
            Game.flags.comidaVolteada = true;
            const sarten = Game.flags.sartenMesh;
            if (sarten && sarten.userData.comidaMesh) {
              const c = sarten.userData.comidaMesh, t0 = performance.now(), yBase = c.position.y;
              const anim = () => {
                const k = Math.min(1, (performance.now() - t0) / 600);
                c.position.y = yBase + Math.sin(k * Math.PI) * .35;
                c.rotation.y = k * Math.PI * 2;
                if (k < 1) requestAnimationFrame(anim);
              };
              anim();
            }
            Audio.playSfx('whoosh');
            Subtitle.show('sub_comida_volteada', 3.5);
          } else if (Game.flags.comidaVolteada && !Game.flags.comidaServida && Items.has('plato')) {
            // SERVIR la comida en el plato
            Game.flags.comidaServida = true;
            Items.take('plato'); Items.take('espatula');
            Items.give('comida');
            Game.flags.comidaLista = true;
            HUD.completeTask(1);
            World.buildAll();
            Subtitle.show('sub_comida_servida', 4);
          } else if (Game.flags.comidaVolteada && !Game.flags.comidaServida) {
            Subtitle.show('sub_falta_plato', 3.5);
          }
        } else if (Game.day === 1) toast('...');
        break;
      case 'silla_cocina':
        // sentarse a comer con el plato servido
        if (Game.day === 1 && Items.has('comida')) {
          this.animComer();
        } else if (Game.day === 1 && Game.flags.comidaServida) {
          Subtitle.show('sub_comida_mesa', 3);
        }
        break;
      case 'cama':
        if (Game.day === 1 && Game.flags.d1Stage === 2) { this.cinematicSleepDay1(); }
        else if (Game.day >= 2 && Game.phase === 'macabra' && Game.flags.canFinishDay) { this.sleepToNextDay(); }
        else Subtitle.show(T('int_cama_no'), 3);
        break;
      case 'tv': Audio.playSfx('click'); break;

      /* DÍA 2 — relojes y puerta */
      case 'reloj_sala': case 'reloj_cocina': case 'reloj_bano1': case 'reloj_mesita': case 'reloj_bano2':
        this.checkClock(id);
        break;
      case 'puerta_principal':
        if (Game.day === 2 && Game.phase === 'bonita' && !Game.flags.desmayo) this.cinematicFaint();
        else if (Game.flags.puertaAbiertaFinal) { this.playFinal(); }
        else { Audio.playSfx('doorLocked'); if (Game.phase === 'macabra') Subtitle.show('sub_puerta_bloqueada', 4); else Subtitle.show('sub_puerta_cerrada', 3.5); }
        break;

      /* PUZLE 1 — sótano */
      case 'sotano':
        if (H()) { this.solveP1(hit); } else { Audio.playSfx('doorLocked'); Subtitle.show('sub_armario_hierro', 5); whisper('wh_anciano_d2'); }
        break;

      /* ESFERAS DE PASO: bajar al sótano / subir a planta baja */
      case 'bajar_sotano':
        Audio.playSfx('door');
        Player.pos.set(7.2, -2.9, -4.3); Player.vel.set(0, 0, 0); Player.applyToCamera();
        Subtitle.show('sub_portal', 3.5);
        break;
      case 'subir_sotano':
        Audio.playSfx('door');
        Player.pos.set(7.2, .05, -4.3); Player.vel.set(0, 0, 0); Player.applyToCamera();
        Subtitle.show('sub_portal', 3.5);
        break;

      case 'martillo':
        Items.give('martillo');
        Game.flags.martilloCogido = true;
        hit.mesh.visible = false;
        World.interactables = World.interactables.filter(m => m !== hit.mesh);
        Subtitle.show('sub_martillo_ok', 4);
        if (Game.day >= 2 && Game.phase === 'macabra') Entities.ancianoHint();
        break;

      /* PUZLE 2 — espejo (día 3+; el martillo rompe y la nota sale) */
      case 'espejo1':
        if (Game.day >= 3 && !Game.puzzles.p2) {
          if (H()) { this.solveP2(hit); }
          else { Audio.playSfx('doorLocked'); }
        } else if (Game.puzzles.p2) { this.showNote('note_mirror'); }
        else Audio.playSfx('whisper');
        break;
      case 'espejo2':
        if (Game.day >= 4 && Game.puzzles.p3 && !Game.puzzles.p4) { /* espejo del aliado: pista día 5 */ }
        Audio.playSfx('whisper');
        whisper(Game.day >= 4 ? 'wh_nino_mapa' : 'wh_anciano_d3');
        break;

      /* PUZLE 3 — caja */
      case 'caja':
        if (Game.puzzles.p3open) toast(T('sub_caja_ok'));   // ya resuelta: solo mensaje
        else if (Game.day >= 4 || Game.puzzles.p2) this.openCodeInput();
        else Audio.playSfx('doorLocked');
        break;

      /* panel armario */
      case 'panel':
        if (Items.has('llave')) { this.solveP3(hit); }
        else { Audio.playSfx('doorLocked'); }
        break;

      /* diario */
      case 'diario':
        this.showNote('note_diario');
        if (!Game.puzzles.p4) { Game.puzzles.p4 = true; Game.flags.canFinishDay = true; Subtitle.show('sub_diario_leido', 5); HUD.setObjective(T('obj_d5')); Entities.spawnRitualItems(); }
        break;

      /* PUZLE 5 — altar */
      case 'altar':
        if (Game.day >= 6 && Game.puzzles.p4 && !Game.hasArtifact) { this.openOrderPuzzle(); }
        else if (Game.hasArtifact) toast(T('obj_d7'));
        else if (Game.day >= 6) toast('...');
        break;

      /* ítems rituales (día 5): colocados por Entities.spawnRitualItems */
      case 'item_vela': case 'item_mechon': case 'item_foto':
        Items.give(id.replace('item_', ''));
        hit.mesh.visible = false;
        World.interactables = World.interactables.filter(m => m !== hit.mesh);
        if (Items.has('vela') && Items.has('mechon') && Items.has('foto')) {
          Subtitle.show('sub_objetos_ok', 4); Game.flags.canFinishDay = true;
        }
        break;

      /* DÍA 7 — sellar */
      case 'sellar': this.trySeal(hit); break;

      /* notas / dibujos genéricos */
      case 'dibujo': this.showNote('note_dibujo_' + (hit.data.kind || 1)); break;
      case 'nota_sangre': this.showNote('blood_' + (hit.data.day || 2), true); break;

      default: break;
    }
  },

  /* ── DÍA 1: avanzar tareas ── */
  advanceDay1() {
    if (Game.day !== 1) return;
    const st = Game.flags.d1Stage;
    if (st === 0 && Game.flags.aguaBebida) { Game.flags.d1Stage = 1; }
    if (st === 1 && Game.flags.comidaComida) { Game.flags.d1Stage = 2; }
  },

  /* ── Animación: beber el vaso de agua (primer plano, trago a trago) ── */
  async animBeber() {
    if (Game.state !== 'playing') return;
    Game.state = 'cinematic';
    Subtitle.show('sub_vaso_lleno', 3);
    Audio.playSfx('water');
    // acercar la cámara (como levantando el vaso): bajar pitch y aproximar FOV
    const cam = World.camera, fov0 = cam.fov, yaw0 = Player.yaw, pitch0 = Player.pitch;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 900);
      cam.fov = fov0 - k * 12;                       // zoom sutil (brazos extendidos)
      Player.pitch = pitch0 + k * .22;               // mirar un poco arriba (beber)
      cam.updateProjectionMatrix(); Player.applyToCamera();
      if (k < 1 && Game.state === 'cinematic') requestAnimationFrame(step);
    };
    step();
    await sleep(1400);
    // dos tragos
    Audio.playSfx('water'); await sleep(900); Audio.playSfx('water'); await sleep(900);
    Subtitle.show('sub_bebido', 3);
    // restaurar cámara y quitar el vaso (desaparece: la casa se lo queda)
    Items.take('vaso_agua');
    Game.flags.aguaBebida = true;
    HUD.completeTask(0);
    cam.fov = fov0; cam.updateProjectionMatrix();
    Player.pitch = pitch0; Player.applyToCamera();
    await sleep(600);
    Subtitle.show('sub_vaso_gone', 4.5);
    Audio.playSfx('whisper');
    Game.state = 'playing';
    this.advanceDay1();
  },

  /* ── Animación: sentarse en la silla y comerse el plato ── */
  async animComer() {
    if (Game.state !== 'playing') return;
    Game.state = 'cinematic';
    Audio.playSfx('chair');
    // teletransporte suave a la silla (-6.2, -3.5) mirando a la mesa (norte)
    Player.pos.set(-6.2, .05, -3.5);
    Player.yaw = 0; Player.pitch = .35;              // sentado, mirando algo abajo (el plato)
    Player.vel.set(0, 0, 0); Player.applyToCamera();
    // plato de comida delante (en la mesa, primer plano)
    const platoGrp = new THREE.Group();
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, .025, 14), World.plainMat(Game.phase === 'macabra' ? 0x3a3430 : 0xe8e2d4));
    const com = new THREE.Mesh(new THREE.CylinderGeometry(.1, .09, .035, 12), World.plainMat(Game.phase === 'macabra' ? 0x3a2010 : 0xc98a3b));
    com.position.y = .03; platoGrp.add(pl, com);
    platoGrp.position.set(-6.2, .86, -3.1);
    World.scene.add(platoGrp);
    // pincho tenedor (baja hacia el plato)
    const tenedor = new THREE.Group();
    const mango = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .16, 6), World.plainMat(0x8a8a92));
    mango.rotation.z = Math.PI / 2.4;
    tenedor.add(mango);
    tenedor.position.set(-6.05, 1.25, -3.2);
    tenedor.rotation.z = -.6;
    World.scene.add(tenedor);
    const t0 = performance.now();
    let bite = 0;
    Subtitle.show('sub_comer_start', 3);
    const anim = async () => {
      // 5 bocados: tenedor baja al plato, sube a la boca, la comida encoge
      while (bite < 5 && Game.state === 'cinematic') {
        Audio.playSfx('pickup');
        const tb = performance.now();
        await new Promise(res => {
          const st = () => {
            const k = Math.min(1, (performance.now() - tb) / 800);
            // ciclo: baja (0-.4), sube a boca (.4-.7), a la boca (.7-1)
            const dip = k < .4 ? k / .4 : k < .7 ? 1 - (k - .4) / .3 : 0;
            const lift = k < .4 ? 0 : k < .7 ? (k - .4) / .3 : 1;
            tenedor.position.y = 1.25 - dip * .32 + lift * .18;
            tenedor.position.x = -6.05 + lift * .08;
            tenedor.rotation.z = -.6 - lift * .5;
            if (k < 1) requestAnimationFrame(st); else res();
          };
          st();
        });
        bite++;
        com.scale.setScalar(Math.max(.05, 1 - bite * .19));   // cada bocado encoge la comida
        com.position.y = .03 * Math.max(.05, 1 - bite * .19);
        Audio.playSfx('water');   // masticar/tragar
        await sleep(350);
      }
    };
    await anim();
    // fin: plato vacío; se recoge y desaparece
    Subtitle.show('sub_comido', 3.5);
    await sleep(800);
    World.scene.remove(platoGrp); World.scene.remove(tenedor);
    Items.take('comida');
    Game.flags.comidaComida = true;
    HUD.completeTask(1);
    Game.flags.comidaLista = true;
    Player.pitch = 0; Player.applyToCamera();
    Subtitle.show('sub_plato_gone', 4);
    Audio.playSfx('whisper');
    Game.state = 'playing';
    this.advanceDay1();
  },

  /* ── Cinemática: acostarse día 1 ── */
  async cinematicSleepDay1() {
    Game.state = 'cinematic';
    HUD.completeTask(2);
    Subtitle.show('sub_cama_d1', 4);
    await sleep(1500);
    await fadeOut(1800);
    Audio.stopClockTic();
    // tic-tac durante el fundido
    let n = 0; const tic = setInterval(() => { if (n++ < 8) Audio.playSfx('tick'); }, 700);
    setTimeout(() => clearInterval(tic), 6500);
    await sleep(2500);
    Game.day = 2; Game.flags.d2Sutil = true;
    Game.playerStart = { x: -6.4, y: 3.75, z: 3.8, yaw: Math.PI * .8 }; // despierta en la cama
    Save.auto();
    toast(T('msg_auto_saved'));
    await this.startDay(2, true);
  },

  /* ── Cinemática: mirar relojes ── */
  checkClock(id) {
    if (Game.day === 2 && Game.phase === 'bonita') {
      if (!Game.flags.relojVistoSala && id === 'reloj_sala') {
        // el tic-tac se detiene → marca 3:33
        Game.flags.relojVistoSala = true;
        Game.flags.relojParado = true;
        Audio.stopClockTic();
        Audio.playSfx('stinger');
        // actualizar TODOS los relojes a 3:33
        World.clockMeshes.forEach(c => { /* se redibujan al reconstruir; aquí animamos el actual */ });
        World.buildAll(); Player.applyToCamera();
        Subtitle.show('sub_reloj_stop', 5);
        HUD.setObjective(T('obj_d2a2'));
        Game.flags.relojesVistos = (Game.flags.relojesVistos || 0);
        setTimeout(() => { if (Game.phase === 'bonita') whisper('wh_velada_codigo'); }, 9000);
      } else if (Game.flags.relojParado) {
        Game.flags.relojesVistos = (Game.flags.relojesVistos || 0) + 1;
        if (Game.flags.relojesVistos === 3) {
          Subtitle.show('sub_relojes_333', 5);
          HUD.setObjective(T('obj_d2a3'));
        }
      }
    }
  },

  /* ── Cinemática: mareo + desmayo en la puerta principal ── */
  async cinematicFaint() {
    if (Game.flags.desmayando) return;
    Game.flags.desmayando = true;
    Game.state = 'cinematic';
    Player.frozen = true;
    HUD.setObjective('');
    Audio.playSfx('doorLocked');
    Audio.playSfx('heartbeat');
    $('#damage-overlay').classList.add('hit');
    // giro de cámara + caída
    const startPitch = Player.pitch, startYaw = Player.yaw;
    let t = 0;
    const anim = setInterval(() => {
      t += .016;
      Player.pitch = startPitch - t * .9;
      Player.yaw = startYaw + t * 1.6;
      Player.pos.y = Math.max(.35, 1.6 - t * 1.1);
      Player.applyToCamera();
      if (t >= 1.3) { clearInterval(anim); }
    }, 16);
    Subtitle.show('sub_mareo', 4);
    await sleep(2600);
    $('#damage-overlay').classList.remove('hit');
    await fadeOut(1200);
    clearInterval(anim);
    // → despierta en versión MACABRA (Día 2 macabro)
    Game.phase = 'macabra';
    Game.flags.macabraVista = true;
    Game.flags.desmayo = true;
    Game.playerStart = { x: 0, y: .05, z: 3.4, yaw: Math.PI };
    Save.auto();
    await this.startDay(2, true);
  },

  /* ── Dormir → siguiente día (fase macabra) ── */
  async sleepToNextDay() {
    if (Game.day >= 7) return;
    Game.state = 'cinematic';
    await fadeOut(1500);
    Save.auto();
    toast(T('msg_auto_saved'));
    Game.day += 1;
    Game.playerStart = { x: -6.4, y: 3.75, z: 3.8, yaw: Math.PI * .8 };
    Game.flags.canFinishDay = false;
    Game.flags.ritualSpawned = false;   // los ítems rituales se recolocan si siguen sin cogerse
    await this.startDay(Game.day);
  },

  /* ── PUZLE 1: romper tablones ── */
  async solveP1(hit) {
    Game.state = 'cinematic';
    let hits = 0;
    const finish = () => {
      Game.puzzles.p1 = true;
      Game.flags.canFinishDay = true;
      World.buildAll(); Player.applyToCamera();
      Subtitle.show('sub_sotano_open', 4.5);
      HUD.setObjective(T('obj_d2'));
      Game.state = 'playing';
      Audio.playSfx('door');
    };    const bash = setInterval(() => {
      Audio.playSfx('hammer');
      if (++hits >= 4) { clearInterval(bash); finish(); }
    }, 650);
  },

  /* ── PUZLE 2: romper espejo → nota ── */
  async solveP2(hit) {
    Audio.playSfx('glass');
    Game.puzzles.p2 = true;
    Items.give('nota');
    Game.flags.canFinishDay = true;   // p2 resuelto → se puede dormir
    World.buildAll(); Player.applyToCamera();
    Subtitle.show('sub_espejo_roto', 4);
    this.showNote('note_mirror');
    HUD.setObjective(T('obj_d4'));
    // susurro de la Niña (falso aliado): trampa
    setTimeout(() => whisper('wh_nina_salida'), 5000);
  },
  /* ── PUZLE 3: abrir panel con llave ── */
  solveP3(hit) {
    Audio.playSfx('door');
    Game.puzzles.p3 = true;
    Game.flags.canFinishDay = true;
    Items.take('llave');
    World.buildAll(); Player.applyToCamera();
    Subtitle.show('sub_oculta_open', 4);
  },

  /* ── Caja de código (puzle 3) ── */
  openCodeInput() {
    Game.state = 'cinematic';
    $('#code-title').textContent = T('code_title');
    $('#code-hint').textContent = Game.day >= 4 ? 'Tres hermanos lloraban, uno calló, cuatro velas quedaron, uno se apagó.' : '···';
    CodeInput.open('3141', (ok) => {
      Game.state = 'playing';   // restaurar estado (la caja no es cinemática sostenida)
      if (ok) {
        Game.puzzles.p3open = true;
        Items.give('llave');
        Subtitle.show('sub_caja_ok', 4.5);
        Audio.playSfx('bell');
        HUD.setObjective(T('obj_d5'));
      } else {
        Audio.playSfx('doorLocked');
        toast(T('code_wrong'));
      }
    });
  },
  /* ── Puzle de orden en el altar (puzle 5) ── */
  openOrderPuzzle() {
    Game.state = 'cinematic';
    $('#order-title').textContent = T('order_title');
    $('#order-parable').textContent = T('wh_velada_orden');
    OrderPuzzle.open((ok) => {
      Game.state = 'playing';   // restaurar estado tras el puzle
      if (ok) {
        Items.take('vela'); Items.take('mechon'); Items.take('foto');
        Game.hasArtifact = true;
        Items.give('artefacto');
        HUD.refresh();
        Subtitle.show('sub_altar_ok', 5);
        setTimeout(() => { Subtitle.show('sub_artefacto_risa', 5); Audio.playSfx('childlaugh'); }, 3000);
        HUD.setObjective(T('obj_d7'));
      } else {
        Subtitle.show('sub_altar_bad', 3.5);
        Entities.trapPunish();
      }
    });
  },
  /* ── DÍA 7 ── */
  beginDay7() {
    Subtitle.show('sub_d7_enter', 6);
    setTimeout(() => whisper('wh_velada_final'), 7000);
  },

  trySeal(hit) {
    // hit.data.entIndex → la entidad elegida
    Entities.sealAttempt(hit.data.entIndex);
  },

  /* ── Final ── */
  async playFinal() {
    if (Game.state === 'cinematic') return;
    Game.state = 'cinematic';
    Player.frozen = true;
    Subtitle.show('sub_sello_done', 5);
    await sleep(2000);
    // luz blanca creciente
    $('#fade-layer').style.background = 'radial-gradient(circle,#fff,#e8e2d0 60%,#c9c4ae)';
    await fadeOut(2500);
    Subtitle.show('sub_final', 6);
    await sleep(2500);
    // créditos
    $('#credits-text').innerHTML = [
      '“LA CASA DE LOS 7 DÍAS”', '',
      `${T('credits_role1')}: ZCode senior web-game dev`,
      `${T('credits_role2')}: procedural canvas & Web Audio`,
      `${T('credits_role3')}: original lore, ES/EN`,
      '', T('credits_thanks'), '',
    ].join('<br>');
    $('#credits').classList.add('visible');
    $('#hud').classList.remove('on');
    $('#fade-layer').style.background = '#000';
    $('#fade-layer').classList.remove('fade-in');
    Game.state = 'credits';
  },

  /** Decoración dinámica según estado (escrituras sangre, dibujos, ítems rituales). */
  decorateForState() {
    const mac = Game.phase === 'macabra';
    if (!mac) return;
    // escritura en sangre del día actual
    const bloodDay = Math.min(Game.day, 7);
    const bkey = 'blood_d' + bloodDay;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6),
      new THREE.MeshBasicMaterial({ map: Tex.bloodWriting(bkey), transparent: true }));
    plane.position.set(-7.8, 2.1, .5 - 4.2 * 0); // pared oeste del recibidor
    plane.position.set(-7.8, 2.1, .5);
    plane.rotation.y = Math.PI / 2;
    World.houseGroup.add(plane);
    World.makeInteractable(plane, 'nota_sangre', { promptKey: 'int_nota', day: bloodDay, invisibleText: true });

    // dibujos del Niño (día ≥ 3): mapas de tiza en el suelo
    if (Game.day >= 3) {
      const d1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: Tex.chalkDrawing('mapa1'), transparent: true }));
      d1.rotation.x = -Math.PI / 2; d1.position.set(-5, .02, 1.5);
      World.houseGroup.add(d1);
      World.makeInteractable(d1, 'dibujo', { promptKey: 'int_dibujo', kind: 1 });
    }
    if (Game.day >= 5) {
      const d2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: Tex.chalkDrawing('mapa2'), transparent: true }));
      d2.rotation.x = -Math.PI / 2; d2.position.set(1, 3.22, 0);
      World.houseGroup.add(d2);
      World.makeInteractable(d2, 'dibujo', { promptKey: 'int_dibujo', kind: 2 });
    }
    // ítems rituales: colocados por Entities.spawnRitualItems desde startDay (día 5+)
  },

  /** Muestra una nota en el lector. */
  showNote(key, isBlood = false) {
    Game.state = 'cinematic';
    $('#note-title').textContent = T(key + '_title');
    $('#note-body').textContent = T(key + '_body');
    $('#note-reader').classList.add('visible');
    NoteReader.onClose = () => { if (Game.state === 'cinematic') Game.state = 'playing'; };
  },
};

/* Utilidades */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ══ LECTOR DE NOTAS ══ */
const NoteReader = { onClose: null, init() { $('#note-close').addEventListener('click', () => { $('#note-reader').classList.remove('visible'); if (this.onClose) this.onClose(); }); } };

/* ══ INPUT DE CÓDIGO (caja fuerte) ══ */
const CodeInput = {
  value: '', answer: null, cb: null,
  open(answer, cb) {
    this.answer = answer; this.cb = cb; this.value = '';
    this.render();
    $('#code-input').classList.add('visible');
  },
  render() { $('#code-display').textContent = (this.value + '____').slice(0, 4); },
  press(k) {
    Audio.playSfx('click');
    if (k === 'del') this.value = this.value.slice(0, -1);
    else if (k === 'ok') {
      const ok = this.value === this.answer;
      $('#code-input').classList.remove('visible');
      if (this.cb) this.cb(ok);
      return;
    } else if (this.value.length < 4) this.value += k;
    this.render();
  },
  init() {
    $$('#code-input .key').forEach(b => b.addEventListener('click', () => this.press(b.dataset.k)));
    $('#code-cancel').addEventListener('click', () => { $('#code-input').classList.remove('visible'); if (this.cb) this.cb(null); });
  },
};

/* ══ PUZLE DE ORDEN (altar) ══ */
const OrderPuzzle = {
  seq: [], cb: null,
  open(cb) {
    this.cb = cb; this.seq = [];
    this.render();
    $('#order-puzzle').classList.add('visible');
  },
  render() {
    $$('#order-puzzle .order-slot').forEach((s, i) => {
      const item = this.seq[i];
      s.innerHTML = item ? `${item === 'vela' ? '🕯️' : item === 'mechon' ? '🧵' : '🖼️'}<span class="o-num">${i + 1}</span>` : `—<span class="o-num">${i + 1}</span>`;
      s.classList.toggle('full', !!item);
    });
    $$('#order-puzzle .order-item').forEach(it => {
      it.style.opacity = this.seq.includes(it.dataset.item) ? .25 : 1;
    });
  },
  init() {
    $$('#order-puzzle .order-item').forEach(it => it.addEventListener('click', () => {
      if (this.seq.length < 3 && !this.seq.includes(it.dataset.item)) { this.seq.push(it.dataset.item); Audio.playSfx('click'); this.render(); }
    }));
    $$('#order-puzzle .order-slot').forEach(s => s.addEventListener('click', () => {
      const i = parseInt(s.dataset.pos, 10);
      if (this.seq[i]) { this.seq.splice(i, 1); Audio.playSfx('click'); this.render(); }
    }));
    $('#order-reset').addEventListener('click', () => { this.seq = []; this.render(); });
    $('#order-cancel').addEventListener('click', () => { $('#order-puzzle').classList.remove('visible'); if (this.cb) this.cb(null); });
    $('#order-confirm').addEventListener('click', () => {
      if (this.seq.length < 3) return;
      // correcto: vela (ilumina) → mechón (ata) → foto (recuerda)
      const ok = this.seq[0] === 'vela' && this.seq[1] === 'mechon' && this.seq[2] === 'foto';
      $('#order-puzzle').classList.remove('visible');
      Game.state = 'playing';
      if (this.cb) this.cb(ok);
    });
  },
};

/* ══════════════════════════ 11. ENTIDADES ════════════════════════════════
   3 enemigas (El Que Ríe, La Niña del Pasillo, El Colgado) +
   3 aliadas (El Anciano, La Mujer Velada, El Niño).
   Regla de oro: NUNCA hablan con voz clara; comunicación indirecta.
   ════════════════════════════════════════════════════════════════════════ */
const Entities = {
  list: [],           // entidades activas con mesh
  chasing: false,
  chaseCooldown: 0,
  lastDamage: 0,

  /* Fabrica la malla de una entidad (silueta oscura). */
  makeMesh(type) {
    const g = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: 0x080608 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.26, .9, 4, 10), dark);
    body.position.y = .85; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 12), new THREE.MeshBasicMaterial({ color: 0x0a080a }));
    head.position.y = 1.52; g.add(head);
    let extra = null;
    if (type === 'rie') { // El Que Ríe: sonrisa
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64);
      x.strokeStyle = '#c9c4ae'; x.lineWidth = 4; x.beginPath(); x.arc(32, 26, 16, .15 * Math.PI, .85 * Math.PI); x.stroke();
      x.fillStyle = '#c9c4ae'; x.beginPath(); x.arc(22, 20, 3, 0, 7); x.arc(42, 20, 3, 0, 7); x.fill();
      const tex = new THREE.CanvasTexture(cv);
      extra = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      extra.position.set(0, 1.52, .21); g.add(extra);
    }
    if (type === 'nina') { // La Niña: figura pequeña
      body.scale.set(.7, .6, .7); head.scale.set(.8, .8, .8); head.position.y = 1.2;
    }
    if (type === 'colgado') { // El Colgado: brazos largos hacia abajo
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(.05, .03, 1.3, 6), dark);
      arm.position.set(.34, .8, 0); arm.rotation.z = .12; g.add(arm);
      const arm2 = arm.clone(); arm2.position.x = -.34; arm2.rotation.z = -.12; g.add(arm2);
      body.position.y = 1.15; head.position.y = 1.9;
    }
    if (type === 'anciano') { // El Anciano: bastón
      const cane = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.0, 6), new THREE.MeshBasicMaterial({ color: 0x4a3b28 }));
      cane.position.set(.34, .5, 0); g.add(cane);
      body.scale.set(.9, .95, .9);
    }
    if (type === 'velada') { // La Mujer Velada: velo
      const veil = new THREE.Mesh(new THREE.ConeGeometry(.34, .9, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x1a141e, side: THREE.DoubleSide, transparent: true, opacity: .8 }));
      veil.position.y = 1.35; g.add(veil);
    }
    if (type === 'nino') { // El Niño: pequeño
      body.scale.set(.6, .55, .6); head.scale.set(.85, .85, .85); head.position.y = 1.1;
    }
    // aura (solo visible con artefacto)
    const aura = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x0000ff, transparent: true, opacity: .22 }));
    aura.position.y = 1.0; aura.visible = false; g.add(aura);
    g.userData.aura = aura;
    return g;
  },

  addEntity(type, x, y, z, role, home) {
    const mesh = this.makeMesh(type);
    mesh.position.set(x, y, z);
    World.houseGroup.add(mesh);
    const e = { type, role, mesh, home: home || { x, y, z }, state: 'idle', t: 0, tpTimer: 3 + Math.random() * 5 };
    this.list.push(e);
    return e;
  },

  /* Qué entidades existen según el día (misma geometría, se acumulan). */
  spawnForDay() {
    this.list = [];
    this.chasing = false;
    this.grace = 3;   // segundos de gracia al aparecer (sin daño ni persecución)
    const mac = Game.phase === 'macabra';
    if (!mac) return;
    const d = Game.day;
    // ENEMIGAS
    if (d >= 2) this.addEntity('rie', 1, 0, 1.5, 'enemiga', { x: 1, y: 0, z: 1.5 });
    if (d >= 3) this.addEntity('nina', -5.4, 0, 2.6, 'enemiga', { x: -5.4, y: 0, z: 2.6 });
    if (d >= 5 && Game.puzzles.p1) this.addEntity('colgado', -3.5, -3, 2.2, 'enemiga', { x: -3.5, y: -3, z: 2.2 });
    // ALIADAS
    if (d >= 2) this.addEntity('anciano', -5, 0, 4, 'aliada', { x: -5, y: 0, z: 4 });
    if (d >= 3) this.addEntity('velada', 1, 3.2, 0, 'aliada', { x: 1, y: 3.2, z: 0 });
    if (d >= 4) this.addEntity('nino', -6, 3.2, -4, 'aliada', { x: -6, y: 3.2, z: -4 });

    // DÍA 7: tres figuras en el sótano que parecen aliadas — solo una es la madre
    if (d >= 7 && Game.hasArtifact) this.spawnFinale();

    this.applyAuras();
  },

  /* El artefacto revela auras: azul aliada, rojo enemiga. */
  applyAuras() {
    const show = Game.hasArtifact;
    this.list.forEach(e => {
      const aura = e.mesh.userData.aura;
      aura.visible = show;
      aura.material.color.setHex(e.role === 'enemiga' ? (e.finaleMother ? 0xff0000 : (e.finale ? 0x2244ff : 0xff2020)) : 0x2244ff);
      // matiz: en el final del día 7, la madre es la única ROJA aunque "parece aliada"
      if (e.finale) aura.material.color.setHex(e.finaleMother ? 0xff0000 : 0x2244ff);
    });
  },

  /* ── Día 7: las tres presencias en el sótano ── */
  spawnFinale() {
    // tres "niñas" idénticas alrededor del altar; la madre es aleatoria
    const spots = [[-5, -3, 1.4], [-2, -3, -1.4], [-3.5, -3, 2.4]];
    this.list = this.list.filter(e => !e.finale);
    const motherIdx = Math.floor(Math.random() * 3);
    spots.forEach((s, i) => {
      const e = this.addEntity('nina', s[0], s[1], s[2], i === motherIdx ? 'enemiga' : 'aliada', { x: s[0], y: s[1], z: s[2] });
      e.finale = true; e.finaleMother = (i === motherIdx);
      // interactuable para sellar
      World.makeInteractable(e.mesh, 'sellar', { promptKey: 'int_sellar', entIndex: this.list.indexOf(e) });
    });
    this.applyAuras();
  },

  sealAttempt(idx) {
    const e = this.list[idx];
    if (!e || !e.finale) return;
    if (e.finaleMother) {
      // ¡correcto! ritual completo: las aliadas sostienen las velas
      Audio.playSfx('bell');
      setTimeout(() => Audio.playSfx('door'), 1200);
      Game.puzzles.final = true;
      Game.flags.puertaAbiertaFinal = true;
      // las almas suben
      this.list.forEach(x => { x.state = 'ascend'; });
      World.buildAll(); Player.applyToCamera();
      Subtitle.show('seal_ok' in i18n[lang] ? 'sub_sello_done' : 'sub_sello_done', 5);
      HUD.setObjective(T('obj_d7'));
      // abrir la puerta principal de verdad → final al tocarla
    } else {
      // elegiste mal: trampa
      this.trapPunish(true);
    }
  },

  /* ── Comportamiento por frame ── */
  update(dt, t) {
    if (Game.phase !== 'macabra' || Game.state !== 'playing') return;
    const p = Player.pos;
    // gracia de 3 s tras despertar/reaparecer (evita muertes injustas al cargar)
    this.grace = Math.max(0, (this.grace || 0) - dt);
    const canHurt = this.grace <= 0;
    this.list.forEach(e => {
      e.t += dt;
      const m = e.mesh;
      // ascenso final
      if (e.state === 'ascend') { m.position.y += dt * .8; m.rotation.y += dt * 2; if (m.position.y > 8) m.visible = false; return; }
      if (e.finale) { m.rotation.y = Math.sin(t * .6 + e.home.x) * .4; return; }

      if (e.role === 'enemiga') {
        if (e.type === 'rie') {
          // teletransporte cada 6-12 s; si te ve a <6 m, persigue
          e.tpTimer -= dt;
          const dist = m.position.distanceTo(p);
          if (canHurt && (dist < 6 || e.state === 'chase')) {
            e.state = 'chase';
            this.chasing = true;
            const dir = new THREE.Vector3().subVectors(p, m.position); dir.y = 0;
            if (dir.length() > .4) { dir.normalize(); m.position.addScaledVector(dir, dt * 1.9); }
            m.rotation.y = Math.atan2(dir.x, dir.z);
            // latidos
            if (t - this.lastDamage > .9) { this.lastDamage = t; Audio.playSfx('heartbeat'); }
            if (dist < .9) this.caught(e);
          } else {
            e.state = 'idle';
            if (e.tpTimer <= 0) { e.tpTimer = 6 + Math.random() * 7; this.teleport(e); }
          }
        }
        if (e.type === 'nina') {
          // aparece a lo lejos, susurra mentiras; si te acercas a <2 m, trampa
          const dist = m.position.distanceTo(p);
          m.rotation.y = Math.atan2(p.x - m.position.x, p.z - m.position.z);
          if (canHurt && dist < 2.2) {
            whisper('wh_nina_trampa');
            this.trapPunish();
            m.position.set(e.home.x, e.home.y, e.home.z - 3);
          } else if (Math.random() < .0012) whisper('wh_nina_salida');
        }
        if (e.type === 'colgado') {
          // solo en el sótano: parálisis de 3 s si te ve
          if (p.y < -1 && m.position.distanceTo(p) < 7) {
            if (canHurt && Player.paralysis <= 0 && Math.random() < .02) {
              Player.paralysis = 3;
              whisper('wh_colgado');
              $('#vignette').classList.add('panic');
              setTimeout(() => $('#vignette').classList.remove('panic'), 3000);
            }
          }
        }
      } else {
        // aliadas: deambulan despacio cerca de su casa
        if (e.type === 'anciano' && e.t > 4) { e.t = 0; const a = Math.random() * 7; m.position.x = e.home.x + Math.cos(a) * 1.2; m.position.z = e.home.z + Math.sin(a) * 1.2; }
        if (e.type === 'velada') { m.rotation.y = Math.sin(t * .3) * .5; }
        if (e.type === 'nino') { m.rotation.y = t * .5; }
      }
    });
    // música de persecución
    if (this.chasing && !this._chaseMusic) { this._chaseMusic = true; Audio.playMusic('chase'); }
    if (!this.chasing && this._chaseMusic) { this._chaseMusic = false; Narrative.playMusicForDay(); }
    this.chasing = false; // se recalcula al siguiente frame
  },

  teleport(e) {
    // salas válidas según planta del jugador
    const spotsF0 = [[-5, 0, 2.5], [0, 0, 2], [-5, 0, -4], [6.8, 0, 4.8]];
    const spotsF1 = [[-5, 3.2, 2.5], [-6, 3.2, -4], [1, 3.2, 0], [6.8, 3.2, 4.7]];
    const spots = Player.pos.y > 1.6 ? spotsF1 : spotsF0;
    const s = spots[Math.floor(Math.random() * spots.length)];
    e.mesh.position.set(s[0], s[1], s[2]);
    if (Math.random() < .4) Audio.playSfx('whisper');
  },

  caught(e) {
    if (Game.state !== 'playing') return;   // no reentrar durante cinemática/dead
    Game.state = 'dead';
    Game.sanity = Math.max(0, Game.sanity - 25);
    Audio.playSfx('jumpscare');
    $('#jumpscare').classList.add('on');
    Subtitle.show('sub_muerte', 4);
    // reinicio del día desde el último checkpoint (autoguardado)
    setTimeout(async () => {
      $('#jumpscare').classList.remove('on');
      const last = Save.read('auto');
      if (last) { Save.apply(last); }
      Game.playerStart = { x: 0, y: .05, z: 3.4, yaw: Math.PI };
      await Narrative.startDay(Game.day);
    }, 2400);
  },

  /** Trampa (elegir mal / puzle incorrecto): daño de cordura + jumpscare suave. */
  trapPunish(hard = false) {
    Audio.playSfx('jumpscare');
    $('#damage-overlay').classList.add('hit');
    Game.sanity = Math.max(0, Game.sanity - (hard ? 35 : 18));
    HUD.updateSanity();
    $('#jumpscare').classList.add('on');
    setTimeout(() => {
      $('#jumpscare').classList.remove('on');
      $('#damage-overlay').classList.remove('hit');
      if (Game.sanity <= 0) {
        // cordura 0 → jumpscare + reinicio del día desde checkpoint
        this.caught({ type: 'x' });
      } else if (hard) {
        // reinicio del puzle del altar
        toast(T('order_wrong'));
      }
    }, 1400);
  },

  /** Coloca los ítems del ritual (vela, mechón, foto) por la casa. */
  spawnRitualItems() {
    if (Game.flags.ritualSpawned) return;
    Game.flags.ritualSpawned = true;
    const defs = [
      ['vela', -5.3, .55, 2.6, '🕯️'],   // salón, sobre la mesa
      ['mechon', 7.5, 1.0, 5.5, '🧵'],   // baño1, junto al lavabo
      ['foto', -6.6, 3.8, -4.6, '🖼️'],  // cama infantil
    ];
    defs.forEach(([id, x, y, z, emoji]) => {
      if (Items.has(id)) return;
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const c2 = cv.getContext('2d'); c2.font = '48px serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
      c2.fillText(emoji, 32, 34);
      const tex = new THREE.CanvasTexture(cv);
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      const sprite = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
      sprite.rotation.x = -Math.PI / 2; grp.add(sprite);
      addPickupHitbox(grp, .55);
      World.houseGroup.add(grp);
      World.makeInteractable(grp, 'item_' + id, { promptKey: 'int_pickup', item: id });
    });
  },

  /** Pista del anciano al coger el martillo (día 2): susurro indirecto. */
  ancianoHint() { setTimeout(() => whisper('wh_anciano_d2'), 1500); },
};

/* ══════════════════════════ 12. HUD ══════════════════════════════════════ */
const HUD = {
  tasks: [],

  init() {
    /* Tooltips de inventario (ratón y touch) */
    $$('.inv-slot').forEach((slot, idx) => {
      slot.addEventListener('mouseenter', () => this.showTip(idx));
      slot.addEventListener('mouseleave', () => $('#inv-tooltip').classList.add('hidden'));
      slot.addEventListener('touchstart', () => { this.showTip(idx); setTimeout(() => $('#inv-tooltip').classList.add('hidden'), 2200); }, { passive: true });
      slot.addEventListener('click', () => this.selectSlot(idx));
    });
    $('#day-label').textContent = T('day_label', { d: Game.day });
  },

  showAll() {
    $('#hud').classList.add('on');
    $('#hud').setAttribute('aria-hidden', 'false');
    this.refresh();
    this.updateSanity();
    $('#day-label').textContent = T('day_label', { d: Game.day });
    $('#time-label').textContent = Game.phase === 'bonita' ? (Game.day === 1 ? '10:12' : '18:00') : '3:33';
  },
  hideAll() { $('#hud').classList.remove('on'); },

  refresh() {
    $$('.inv-slot').forEach((slot, idx) => {
      const item = Game.inventory[idx];
      slot.classList.toggle('full', !!item);
      slot.classList.toggle('selected', idx === Game.selectedSlot);
      slot.querySelector('.inv-emoji').textContent = item ? item.emoji : '';
    });
    $('#day-label').textContent = T('day_label', { d: Game.day });
  },

  selectSlot(i) { Game.selectedSlot = i; this.refresh(); },

  showTip(idx) {
    const item = Game.inventory[idx];
    const tip = $('#inv-tooltip');
    if (!item) { tip.classList.add('hidden'); return; }
    tip.innerHTML = `<span class="tt-name">${T(item.name)}</span>${T(item.desc)}`;
    const slot = $$('.inv-slot')[idx].getBoundingClientRect();
    tip.classList.remove('hidden');
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, slot.left + slot.width / 2 - r.width / 2)) + 'px';
    tip.style.top = Math.max(8, slot.top - r.height - 10) + 'px';
  },

  blinkInventory() { $$('.inv-slot').forEach(s => { s.style.borderColor = '#8a0f0f'; setTimeout(() => s.style.borderColor = '', 900); }); toast('Inventario lleno'); },

  toggleInventoryTip() { toast(T('tooltip_hint')); },

  /* ── Tareas (día 1) ── */
  setTasks(list) {
    this.tasks = list.map(text => ({ text, done: false }));
    this.renderTasks();
    $('#task-panel').classList.remove('hidden');
  },
  renderTasks() {
    const ul = $('#task-list'); ul.innerHTML = '';
    this.tasks.forEach((tk, i) => {
      const li = document.createElement('li');
      li.className = tk.done ? 'done' : '';
      li.innerHTML = `<span>${tk.done ? '✔' : '☐'}</span><span>${tk.text}</span>`;
      ul.appendChild(li);
    });
  },
  completeTask(i) { if (this.tasks[i]) { this.tasks[i].done = true; this.renderTasks(); Audio.playSfx('bell'); } if (this.tasks.every(t => t.done)) setTimeout(() => $('#task-panel').classList.add('hidden'), 3500); },

  /* ── Objetivo ── */
  setObjective(text) {
    if (!text) { $('#objective-panel').classList.add('hidden'); return; }
    $('#objective-text').textContent = text;
    $('#objective-panel').classList.remove('hidden');
  },

  /* ── Cordura ── */
  updateSanity() {
    const mac = Game.phase === 'macabra';
    $('#sanity-panel').classList.toggle('hidden', !mac);
    $('#sanity-fill').style.width = Game.sanity + '%';
    $('#sanity-pct').textContent = Math.round(Game.sanity);
    $('#vignette').classList.toggle('panic', Game.sanity < 35);
  },

  /** Prompt de interacción “[E] Coger martillo”. */
  showPrompt(text) {
    const el = $('#interact-prompt');
    if (!text) { el.classList.add('hidden'); return; }
    el.innerHTML = text;
    el.classList.remove('hidden');
  },
};

/* ══════════════════════════ 13. MENÚ / FLUJO DE PARTIDA ══════════════════ */
const Menu = {
  async startNewGame() {
    Audio.resume();
    UI.hideAllSubmenus();
    $('#menu').classList.remove('visible');
    Game.resetState();
    // transición fade 1.5 s
    await fadeOut(1500);
    $('#menu').classList.remove('visible');
    Game.playerStart = { x: 0, y: .05, z: 4.4, yaw: Math.PI };
    await Narrative.startDay(1);
    await fadeIn(900);
  },

  async loadGame(slot) {
    const data = Save.read(slot);
    if (!data) { toast(T('err_no_save')); return; }
    Audio.resume();
    UI.hideAllSubmenus();
    await fadeOut(1200);
    $('#menu').classList.remove('visible');
    Game.resetState();
    Save.apply(data);
    UI.applyLanguage();
    await Narrative.startDay(Game.day);
    await fadeIn(900);
    toast(T('msg_loaded'));
  },

  async toMainMenu() {
    Game.state = 'menu';
    Audio.stopMusic(); Audio.stopClockTic();
    Entities.list = [];
    UI.hideAllSubmenus();
    $('#pause-menu').classList.remove('visible');
    $('#hud').classList.remove('on');
    $('#credits').classList.remove('visible');
    $('#menu').classList.add('visible');
    if (World.scene) { World.scene.fog = null; }
    // limpiar mundo (se reconstruye al iniciar)
    if (World.houseGroup) { World.scene.remove(World.houseGroup); World.houseGroup = null; }
    if (World.lightsGroup) { World.scene.remove(World.lightsGroup); World.lightsGroup = null; }
    World.colliders = []; World.interactables = [];
    $('#fade-layer').classList.remove('fade-in');
  },
};

/* Estado: reinicio total */
Game.resetState = function () {
  this.day = 1; this.phase = 'bonita'; this.inventory = []; this.selectedSlot = 0;
  this.puzzles = {}; this.tasksDone = []; this.flags = {}; this.sanity = 100;
  this.hasArtifact = false; this.playTime = 0; this.currentSlot = 0;
};

/* ══════════════════════════ 14. BUCLE PRINCIPAL ══════════════════════════ */
let lastT = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;

  if (Game.state === 'playing') {
    Game.playTime += dt;
    Player.physics(dt);
    Entities.update(dt, t);
    Narrative.advanceDay1();
    // prompt de interacción
    const hit = Player.findInteract();
    if (hit) {
      let label = '';
      if (hit.data.promptKey === 'int_pickup') label = `[E] ${T('int_pickup', { x: T('item_' + hit.data.item) })}`;
      else if (hit.id === 'fogon' && Game.day === 1) {
        // prompt dinámico según la fase de cocina
        if (!Game.flags.cocinando) label = '[E] ' + T('int_fogon');
        else if (Game.flags.comidaVolteada && !Game.flags.comidaServida && Items.has('plato')) label = '[E] ' + T('int_fogon_servir');
        else if (Game.flags.comidaVolteada && !Game.flags.comidaServida) label = '[E] ' + T('int_fogon_voltear');
        else label = '[E] ' + T('int_fogon_voltear');
      }
      else label = '[E] ' + T(hit.data.promptKey || 'int_look');
      HUD.showPrompt(label);
      const mi = $('#mobile-interact');
      if (!mi.classList.contains('pulse')) mi.classList.add('pulse');
    } else {
      HUD.showPrompt(null);
      $('#mobile-interact').classList.remove('pulse');
    }
  } else if (Game.state === 'cinematic' || Game.state === 'dead') {
    Player.applyToCamera();
  }

  if (World.houseGroup) World.update(dt, t);
  if (World.renderer && World.scene && World.camera) World.renderer.render(World.scene, World.camera);
}

/* ══════════════════════════ ARRANQUE ══════════════════════════════════════ */
function boot() {
  const canvas = $('#game-canvas');
  World.init(canvas);
  PlayerControls.init(canvas);
  UI.init();
  HUD.init();
  NoteReader.init();
  CodeInput.init();
  OrderPuzzle.init();
  Subtitle.box = $('#subtitle');
  // idioma inicial de la UI
  UI.applyLanguage();
  // menú visible
  $('#menu').classList.add('visible');
  $('#fade-layer').classList.remove('fade-in');
  // primer gesto → audio
  addEventListener('pointerdown', () => Audio.resume(), { once: true });
  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
else boot();


window.__casa7 = { Game, Player, World, Entities, Narrative, Items, Save, HUD, Subtitle, i18n, T, getLang: () => lang, setLang: (l) => { lang = l; UI.applyLanguage(); } };
