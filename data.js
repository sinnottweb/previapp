/**
 * PreviAPP - data.js
 * Contenido localizado en español rioplatense para los 5 juegos.
 * Todos los ítems están definidos acá; app.js los consume por ID.
 */

const PREVIAPP_DATA = {
  // -------------------------------------------------------------------------
  // JUEGO 1: EL IMPOSTOR (roles ocultos)
  // -------------------------------------------------------------------------
  impostor: {
    title: "El Impostor",
    icon: "🎭",
    minPlayers: 4,
    maxImpostors: 2,
    // Lugares típicos de una previa / cumple en Argentina con su categoría
    places: [
      { name: "La cancha de fútbol", category: "Deporte" },
      { name: "Un telo", category: "Entretenimiento" },
      { name: "Un velorio", category: "Social" },
      { name: "La fila del banco", category: "Trámites" },
      { name: "Un asado familiar", category: "Comida" },
      { name: "El boliche", category: "Entretenimiento" },
      { name: "La guardia del hospital", category: "Salud" },
      { name: "Una peña folclórica", category: "Entretenimiento" },
      { name: "El kiosco de la esquina", category: "Comida" },
      { name: "Una parrilla", category: "Comida" },
      { name: "Un remate", category: "Trámites" },
      { name: "La fila del súper un domingo", category: "Comida" },
      { name: "Una plaza con mates", category: "Social" },
      { name: "Un cumpleaños de quince", category: "Social" },
      { name: "Un casamiento", category: "Social" },
      { name: "El consultorio del dentista", category: "Salud" },
      { name: "Una fila para sacar el DNI", category: "Trámites" },
      { name: "Un colectivo en hora pico", category: "Transporte" },
      { name: "Una cancha de paddle", category: "Deporte" },
      { name: "Un quincho", category: "Comida" },
      { name: "Un velorio de perro", category: "Social" },
      { name: "La entrega de diplomas del colegio", category: "Social" },
      { name: "Un bar de barrio", category: "Entretenimiento" },
      { name: "Una discoteca", category: "Entretenimiento" },
      { name: "Un gimnasio", category: "Deporte" },
      { name: "Un cabaret", category: "Entretenimiento" },
      { name: "Un show de stand up", category: "Entretenimiento" },
      { name: "Un programa de televisión en vivo", category: "Entretenimiento" },
      { name: "Una fila para entrar al boliche", category: "Entretenimiento" },
      { name: "Un baby shower", category: "Social" },
      { name: "Un bautismo", category: "Social" },
      { name: "Una casa en construcción", category: "Hogar" },
      { name: "Un shopping los sábados", category: "Comida" },
      { name: "Una fila de la AFIP", category: "Trámites" },
      { name: "Un velatorio", category: "Social" },
      { name: "Un garage sale", category: "Hogar" },
      { name: "Un cumpleaños infantil con payaso", category: "Social" },
      { name: "Un teatro", category: "Entretenimiento" },
      { name: "Un río de fin de semana", category: "Naturaleza" },
      { name: "Una cancha de básquet del barrio", category: "Deporte" },
      { name: "Una cena de amigos", category: "Comida" },
      { name: "Un karaoke", category: "Entretenimiento" },
      { name: "Un viaje en micro de larga distancia", category: "Transporte" },
    ],
  },

  // -------------------------------------------------------------------------
  // JUEGO 2: LA BOMBA (contra reloj, consignas)
  // -------------------------------------------------------------------------
  bomba: {
    title: "La Bomba",
    icon: "💣",
    minPlayers: 3,
    prompts: [
      "Marcas de cerveza",
      "Excusas para llegar tarde",
      "Cosas que hay en un baño",
      "Insultos argentinos",
      "Comidas que se comen con la mano",
      "Marcas de fernet",
      "Apodos de Messi",
      "Cosas que se toman con mate",
      "Barrios de Buenos Aires",
      "Apodos de la inflación",
      "Canales de televisión argentinos",
      "Cosas que llevás a la previa",
      "Palabras lunfardas",
      "Tipos de carne para asar",
      "Deportes con pelota",
      "Canciones de cumbia",
      "Bebidas con alcohol",
      "Cosas que se rompen en una fiesta",
      "Apodos de tus amigos",
      "Comidas típicas argentinas",
      "Marcas de autos argentinos",
      "Cosas que decís cuando te enojás",
      "Apodos de la novia o el novio",
      "Cosas que hacés borracho",
      "Bebidas sin alcohol",
      "Nombres de fiestas argentinas",
      "Marcas de ropa deportiva",
      "Cosas que llevás a la playa",
      "Películas argentinas",
      "Cosas que se hacen en un asado",
      "Apodos de políticos",
      "Cosas que decís borracho",
      "Bebidas energizantes",
      "Cosas que tenés en el bolsillo",
      "Apodos de famosos argentinos",
      "Comidas de street food",
      "Cosas que decís en el boliche",
      "Bebidas calientes",
      "Apodos de la suegra",
      "Apodos de tu ex",
    ],
  },

  // -------------------------------------------------------------------------
  // JUEGO 3: ¿QUIÉN ES MÁS PROBABLE QUE...? (votación secreta)
  // -------------------------------------------------------------------------
  probable: {
    title: "¿Quién es más probable que...?",
    icon: "🗳️",
    minPlayers: 4,
    questions: [
      "¿Quién es más probable que termine mandándole un mensaje a su ex hoy?",
      "¿Quién sobreviviría menos en un apocalipsis zombie?",
      "¿Quién se queda dormido primero después de tomar fernet?",
      "¿Quién se durmió más veces en el cumple?",
      "¿Quién es más probable que se pierda yendo a una previa?",
      "¿Quién es más probable que termine bailando solo en el boliche?",
      "¿Quién olvidó más veces el celular en la mesa del restaurante?",
      "¿Quién es más probable que se coma toda la comida antes de que lleguen los otros?",
      "¿Quién es más probable que se caiga borracho?",
      "¿Quién se toma más tragos en una noche?",
      "¿Quién es más probable que se enamore de un extraño en el boliche?",
      "¿Quién se duerme en cualquier lado?",
      "¿Quién es más probable que llegue tarde a todo?",
      "¿Quién es más probable que se pelee con el mozo?",
      "¿Quién es más probable que pida la cuenta y no pague?",
      "¿Quién es más probable que termine durmiendo en el piso?",
      "¿Quién se baña menos veces por semana?",
      "¿Quién es más probable que se olvide el cumpleaños de su mejor amigo?",
      "¿Quién es más probable que termine cantando en el baño del boliche?",
      "¿Quién es más probable que se lastime haciendo una locura?",
      "¿Quién es más probable que se coma la última empanada sin preguntar?",
      "¿Quién se queda más tiempo en el baño?",
      "¿Quién es más probable que le mienta a su pareja por dónde anduvo?",
      "¿Quién es más probable que termine peleado con todo el grupo?",
      "¿Quién es más probable que se coma algo del piso?",
      "¿Quién se enamora más rápido?",
      "¿Quién es más probable que se duerma viendo una película?",
      "¿Quién es más probable que se confunda de persona al mandar un mensaje?",
      "¿Quién es más probable que se levante y se vaya sin decir nada?",
      "¿Quién es más probable que se coma toda la tortilla de papas?",
      "¿Quién es más probable que termine bailando en la mesa?",
      "¿Quién es más probable que se olvide las llaves adentro de la casa?",
      "¿Quién es más probable que se pelee por el control remoto?",
      "¿Quién es más probable que termine durmiendo en el colectivo?",
      "¿Quién es más probable que se coma el asado de otro?",
      "¿Quién es más probable que se confunda y salude a un desconocido?",
      "¿Quién es más probable que se duerma en la previa y no vaya al boliche?",
      "¿Quién es más probable que termine con el celular sin batería en medio de la noche?",
      "¿Quién es más probable que le mienta al grupo para irse a dormir temprano?",
      "¿Quién es más probable que termine pagando la ronda de todos?",
    ],
  },

  // -------------------------------------------------------------------------
  // JUEGO 4: DUELO DE MÍMICA Y SONIDOS (por equipos)
  // -------------------------------------------------------------------------
  mimica: {
    title: "Duelo de Mímica y Sonidos",
    icon: "🎭",
    minPlayers: 4,
    // Cada tarjeta: concepto + restricción
    cards: [
      { concept: "Hacer un asado", restriction: "en cámara lenta" },
      { concept: "Titanic", restriction: "usando solo sonidos sin palabras" },
      { concept: "Messi levantando la copa", restriction: "como un robot" },
      { concept: "Bailar tango", restriction: "con los pies atados (simulado)" },
      { concept: "Caminar como un pingüino", restriction: "sin doblar las rodillas" },
      { concept: "Hacer un sándwich de miga", restriction: "en cámara lenta" },
      { concept: "Leer un libro", restriction: "gritando cada palabra" },
      { concept: "Pintar una casa", restriction: "con una sola mano" },
      { concept: "Ser una fuente de soda", restriction: "sin mover los brazos" },
      { concept: "Hacer gym", restriction: "como un jubilado" },
      { concept: "Ser un chef famoso", restriction: "gritando órdenes" },
      { concept: "Bailar reggaetón", restriction: "como una estatua" },
      { concept: "Ser un novio nervioso", restriction: "en una cita" },
      { concept: "Hacer yoga", restriction: "en un micro lleno" },
      { concept: "Ser un rockero", restriction: "rompiendo una guitarra (imaginaria)" },
      { concept: "Correr un maratón", restriction: "en cámara lenta" },
      { concept: "Ser un piloto de colectivo", restriction: "con tráfico" },
      { concept: "Bailar cumbia", restriction: "como un abuelo" },
      { concept: "Hacer un asado", restriction: "soplando las brasas" },
      { concept: "Ser un fantasma", restriction: "caminando" },
      { concept: "Hacer malabares", restriction: "con manzanas" },
      { concept: "Ser un ladrón", restriction: "entrando sigiloso" },
      { concept: "Bailar salsa", restriction: "con un palo de escoba" },
      { concept: "Ser un piloto de avión", restriction: "aterrizando de emergencia" },
      { concept: "Hacer un churrasco", restriction: "como un experto" },
      { concept: "Ser un payaso", restriction: "haciendo reír" },
      { concept: "Bailar cuarteto", restriction: "como un loco" },
      { concept: "Ser un bombero", restriction: "apagando un incendio (imaginario)" },
      { concept: "Hacer gimnasia", restriction: "con pesas imaginarias" },
      { concept: "Ser un cantante de ópera", restriction: "cantando una nota larga" },
      { concept: "Bailar hip hop", restriction: "como un robot oxidado" },
      { concept: "Ser un detective", restriction: "buscando pistas" },
      { concept: "Hacer flexiones", restriction: "como un niño pequeño" },
      { concept: "Ser un mago", restriction: "haciendo aparecer un conejo" },
      { concept: "Bailar bachata", restriction: "como un principiante" },
      { concept: "Ser un jinete", restriction: "montando un caballo imaginario" },
      { concept: "Hacer sentadillas", restriction: "con una mochila llena" },
      { concept: "Ser un payaso de hospital", restriction: "haciendo reír a un enfermo" },
      { concept: "Hacer un brindis", restriction: "con voz de locutor deportivo" },
      { concept: "Ser un jugador de truco", restriction: "tirando el envido" },
    ],
  },

  // -------------------------------------------------------------------------
  // JUEGO 5: VERDAD, RETO O TRAGO (ruleta dinámica)
  // -------------------------------------------------------------------------
  verdad: {
    title: "Verdad, Reto o Trago",
    icon: "🍸",
    minPlayers: 3,
    truths: [
      "¿Cuál fue tu borrachera más vergonzosa?",
      "¿Con quién del grupo saldrías si estuvieras soltero/a?",
      "¿Cuál es la mentira más grande que le dijiste a tus padres?",
      "¿Cuántas veces te fuiste a dormir borracho/a este mes?",
      "¿Cuál es tu excusa favorita para no ir a una previa?",
      "¿Cuál es la canción que más te da vergüenza que te guste?",
      "¿Con quién del grupo te peleaste feo una vez?",
      "¿Cuál fue tu peor cita?",
      "¿Cuál es el trago más raro que probaste?",
      "¿Le mentirías a tu mejor amigo/a para protegerlo/a?",
      "¿Cuál es tu miedo más ridículo?",
      "¿Te robaste algo alguna vez?",
      "¿Cuál es la cosa más infantil que todavía hacés?",
      "¿Con qué famoso te acostarías si pudieras?",
      "¿Cuál es tu peor hábito?",
      "¿Te enamoraste de un amigo/a del grupo?",
      "¿Cuál fue tu borrachera más cara?",
      "¿Le sos infiel a tu dieta todos los fines de semana?",
      "¿Cuál es el sueño más raro que tuviste?",
      "¿Le mentiste a tu pareja alguna vez?",
      "¿Cuál es tu canción de karaoke favorita?",
      "¿Cuántos tragos te tomás en una noche normal?",
      "¿Cuál es tu comida favorita de las previas?",
      "¿Con quién del grupo compartirías un telo?",
      "¿Cuál es tu secreto más sucio?",
      "¿Te gustó alguna vez un ex de un amigo?",
      "¿Cuál es la peor decisión que tomaste borracho/a?",
      "¿Le pegarías a alguien por defender a un amigo?",
      "¿Cuál es tu peor miedo en el boliche?",
      "¿Cuántas veces te quedaste dormido en la previa?",
    ],
    dares: [
      "Cantar un trozo de cumbia a voz en cuello",
      "Hacer una imitación de alguien del grupo",
      "Bailar reggaetón durante 30 segundos",
      "Pedirle una selfie a un extraño (simulado)",
      "Comer una cucharada de mostaza",
      "Hacer 5 flexiones",
      "Cantar el estribillo de tu canción favorita",
      "Hacer una declaración de amor al grupo",
      "Bailar tango con la pared",
      "Decir un verso de rap inventado",
      "Hacer el payaso durante 1 minuto",
      "Cantar una canción de rock en inglés",
      "Bailar cumbia como un abuelo",
      "Hacer 10 sentadillas",
      "Cantar el cumpleaños feliz a alguien al azar",
      "Decir un chiste malo",
      "Hacer una cara de asco por 30 segundos",
      "Bailar cuarteto como si estuvieras en una peña",
      "Pedir un deseo en voz alta",
      "Hacer una imitación de un animal",
      "Bailar salsa solo/a",
      "Cantar una balada romántica",
      "Hacer 15 abdominales",
      "Decir un trabalenguas",
      "Hacer una danza del vientre",
      "Cantar el himno nacional (un pedazo)",
      "Bailar reggaetón como un robot",
      "Hacer el payaso contando chistes",
      "Cantar una canción de cumbia villera",
      "Bailar con la escoba como pareja",
    ],
  },
};

/**
 * Devuelve un ítem aleatorio de un arreglo sin repetir el inmediatamente anterior.
 * Se usa para no mostrar la misma consigna dos veces seguidas.
 */
function pickRandom(arr, previous) {
  if (arr.length === 0) return null;
  if (arr.length === 1) return arr[0];
  let item;
  do {
    item = arr[Math.floor(Math.random() * arr.length)];
  } while (item === previous && arr.length > 1);
  return item;
}

/**
 * Mezcla un arreglo (Fisher-Yates) y devuelve uno nuevo.
 */
function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Divide un arreglo de jugadores en dos equipos lo más parejos posible,
 * asignados al azar.
 */
function splitIntoTeams(players) {
  const shuffled = shuffle(players);
  const mid = Math.ceil(shuffled.length / 2);
  return {
    teamA: shuffled.slice(0, mid),
    teamB: shuffled.slice(mid),
  };
}
