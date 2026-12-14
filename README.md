# CloudQuest

CloudQuest es un juego de trivia en español para practicar conceptos de AWS, programación e inteligencia artificial. Cada partida combina rondas por categoría, preguntas con límite de tiempo, vidas, rachas y puntuación; al terminar, puedes consultar el ranking global.

## El juego

- 45 preguntas en total, repartidas entre 3 categorías y 5 niveles.
- 3 rondas por partida, con 5 preguntas cada una.
- Temporizador, vidas, bonificaciones por tiempo y combos por racha.
- Ranking global integrado con Firebase.
- Fondo animado con una red de nodos y conexiones.
- Diseño adaptable a móvil y escritorio.

## Ejecutar en local

Necesitas Node.js y npm. Desde la raíz del proyecto:

```bash
npm start
```

El comando inicia un servidor estático con `npx serve`. Abre la dirección local que indique la terminal. La carga de fuentes y los servicios conectados necesitan acceso a internet.

## Estructura

```text
.
├── assets/           # Recursos del proyecto y video de presentación
├── css/style.css     # Sistema visual, componentes y diseño adaptable
├── js/
│   ├── game.js       # Estado, rondas, temporizador, puntuación y flujo del juego
│   ├── questions.js  # Banco de preguntas por categoría y nivel
│   ├── network.js    # Fondo animado de nodos
│   ├── firebase.js   # Integración con Firebase
│   └── api.js        # Acceso al ranking
├── game.html         # Pantalla de partida
├── index.html        # Portada y acceso a la misión
└── ranking.html      # Tabla del ranking global
```

## Recorrido del código

La selección de una categoría prepara cinco preguntas para la ronda:

```js
G.currentQs = getQuestionsForCategory(cat).slice(0, 5);
```

La puntuación combina puntos base, tiempo restante y racha:

```js
function calcPoints(timeLeft, streak) {
  const base = 100;
  const timeBonus = timeLeft * 5;
  const streakBonus = Math.min(streak - 1, 4) * 25;
  return base + timeBonus + streakBonus;
}
```

La lógica completa está en [`js/game.js`](./js/game.js); el contenido de trivia está separado en [`js/questions.js`](./js/questions.js), y los componentes visuales compartidos se encuentran en [`css/style.css`](./css/style.css).

## Publicación

El sitio es estático y puede publicarse con GitHub Pages. Selecciona la rama y la carpeta de publicación desde **Settings → Pages** en el repositorio. Comprueba que el ranking y las reglas de Firebase estén configurados para el dominio publicado.

## Seguridad y privacidad

- No incluyas claves privadas, credenciales de servicio, tokens ni datos personales en HTML, JavaScript, capturas o videos.
- La configuración web de Firebase se entrega al navegador; no la trates como una clave secreta. Restringe sus dominios permitidos y protege Firestore con reglas de acceso adecuadas.
- No pongas secretos de AWS ni credenciales de API en este proyecto estático. Cualquier operación que los necesite debe pasar por un servicio backend protegido.
- Para demostraciones, usa alias ficticios y datos de prueba. Revisa los cambios y recursos visuales antes de publicar.

## Presentación

Video de demostración: [`assets/cloudquest-demo.mp4`](./assets/cloudquest-demo.mp4).
