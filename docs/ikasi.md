# HitzBira · Nire plana

## Qué cambia para el alumno

Entra en **Nire plana** desde cualquier cabecera. Elige para qué estudias, qué destreza quieres reforzar, tu nivel actual, los minutos disponibles por día y cuántos días quieres estudiar a la semana. Puedes usarlo sin cuenta. Los cambios como invitado quedan en el navegador cuando está disponible el almacenamiento. La cuenta activa utiliza la sincronización de trabajos de la aplicación.

Cada sesión ofrece una acción concreta y su motivo. Puedes sustituir un paso, ver la actividad de la semana en **Nire espazioa** y marcar si te ha costado. Cada actividad completada fuera de la propuesta aparece también en la semana. Las propuestas de mañana cambian con el trabajo que hagas y los repasos que venzan.

## Tres recorridos para probar

1. **Conversación, B1, 5 minutos, expresión oral**. Abre «Esan ozen», explica lo que necesitas en la situación del día, compara tu respuesta con el modelo y confirma que la has revisado. La voz se puede grabar opcionalmente si el navegador lo permite. Cierra la ventana y comprueba el círculo de progreso.
2. **IVAP, C1, 15 minutos, equilibrado**. Contesta una pregunta en una prueba. Vuelve al plan y reanuda la prueba manteniendo el modo. Tres preguntas nuevas en la misma visita y prueba cuentan como práctica. Las respuestas siguen sujetas al sistema de corrección del examen. Una prueba finalizada ya no se propone como interrumpida.
3. **Fluidez, B2, 30 minutos, gramática**. Abre el recorrido guiado o la práctica breve desde el catálogo. En una ficha de gramática escribe un ejemplo propio, compáralo y confirma el trabajo. Si marcas «Kostatu zait», mira la propuesta para mañana. Los repasos vencidos se atienden primero.

La práctica breve de conversación usa siete escenas cotidianas. Hay otras ocho consignas para quienes preparan el C1. Cuatro trabajan la comunicación con la ciudadanía y las propuestas de servicio público para IVAP. Cuatro invitan a justificar opiniones, contrastar argumentos y elegir el registro al preparar HABE. Son materiales propios, no preguntas oficiales.

## Diseño e integración

La aplicación contenía distintos encabezados, vocabulario de navegación dispar y catálogos con estilos independientes. Ahora las 18 páginas exponen la misma navegación y el mismo acceso al plan. Las pruebas a pantalla completa conservan el botón de vuelta al catálogo y su modo de concentración. En administración el plan pertenece al titular de la sesión. No es el plan del alumno inspeccionado.

- `ikasi/hitzbira.css` unifica los colores, la tipografía, las acciones, los formularios, las tarjetas y la navegación. Cada sección usa una localidad como referencia visual. Los estados de corrección siguen dependiendo del ejercicio.
- `ikasi/model.js` contiene las decisiones de planificación, fechas locales, límites de tiempo y datos validados.
- `ikasi/plan.js` presenta el plan global, las prácticas breves, el calendario y el panel personal. Los módulos notifican trabajo efectivo a `HBStudy.finish`. El controlador reutiliza `SustraiAccountKit` para reconocer trabajos de la sesión actual.
- `auth.js` ofrece únicamente claves del ámbito activo. La clave `sustrai-hitzbira-plana-v1` almacena preferencias, actividad resumida, sesión y señales recientes. Si falla la carga de una cuenta, se impide sobrescribir sus datos con un perfil vacío.
- `sw.js` incluye los recursos compartidos. El contenido remoto de los catálogos sigue necesitando el servicio de datos.

## Cómo se eligen los pasos

Las sesiones de 5, 15 y 30 minutos admiten uno, dos o tres pasos. Las duraciones son orientativas. La meta semanal puede ser de 3, 5 o 7 días. La semana va de lunes a domingo. La meta mide días con actividad y no prescribe días concretos de descanso.

Primero se consideran los repasos de historias, después la dificultad declarada y el último resultado de cada destreza por debajo del 70 % con al menos tres preguntas. Las señales de dificultad orientan los tres días siguientes. Se incorpora la prioridad elegida y el trabajo iniciado, y se completa el tiempo con una rotación según el objetivo. La actividad breve de gramática prioriza huecos pendientes del nivel. Las historias y los ejercicios breves se adaptan a B1, B2 y C1. Los exámenes son C1. El sistema no diagnostica el nivel.

Las respuestas a preguntas cerradas pueden aportar una puntuación. La escritura libre, la oralidad y la transferencia de gramática se basan en producción y autoevaluación. Los talleres reconocen 30 palabras añadidas a un borrador o la edición de dos apartados no vacíos del esquema oral durante la visita. Los juegos aportan actividad al terminar la partida. Los pasos se conservan durante el día y se recalculan si se modifican las preferencias.

El registro del plan cuenta cada tipo de actividad una vez por día y conserva hasta 90 días locales en el perfil activo. Conserva una señal reciente por destreza durante un máximo de 14 días. Los textos breves de comparación y los audios temporales no forman parte del registro. Los borradores de los talleres mantienen su sistema de guardado original.

## Validación antes de publicar

Ejecutar `node --test tests/*.test.cjs`. Las pruebas cubren la lógica del plan, sus combinaciones, navegación de 18 páginas, controladores con documento simulado, aislamiento ante fallo de carga, historias, repaso y grabación simulada.

Antes del lanzamiento general, revisar a 360, 768 y 1440 px, recorrer un examen y cada taller con una cuenta de prueba, verificar la sincronización entre dispositivos, probar el micrófono real y revisar las consignas con profesorado de euskera. Los contenidos marcados como piloto siguen sujetos a revisión. No se han introducido cambios de esquema, analítica de terceros ni barreras de pago.

## Ilustración

`ikasi/paisaiak.webp` es una lámina original generada para la aplicación y optimizada en WebP. Getaria reutiliza `istorioak/getaria.webp`. Encargo visual de la lámina de cuatro franjas

> One editorial illustrated PRINT SHEET consisting of EXACTLY FOUR horizontal panels of equal height stacked vertically, one on top of the other to fill a portrait 3:4 page. Each strip is a very wide 3:1 landscape. NO margins, no gutters, clean horizontal cuts at 25%, 50%, and 75% of total height. No text, no writing anywhere, no numbers or borders. Each band is a distinct vintage Basque travel poster panorama for one app, sophisticated handprinted screenprint on warm ivory paper, bright, charming, graphic midcentury shapes, fine tactile gouache grain. Deep midnight navy, turquoise, jade mountains, vermilion red roofs, pale warm ivory skies, mustard, soft apricot and blue. Strong silhouettes, lovely little details, atmospheric scenery, not photographs. The LEFT QUARTER of EACH PANEL, all the way to its bottom left, is airy empty pale buttercream paper that softly dissolves into the scene toward the center. All the focal points at the right. Right edge and bottom full bleed. TOP STRIP: Donostia, the curve of La Concha bay of turquoise water, Santa Clara island in the middle distance, tiny white sails and coral parasols, the iconic ornate white sea promenade railing at lower right and elegant dark street lamp, distant green mountains and a few navy seagulls. SECOND STRIP: the banks of the river in Bilbao with the sweeping metallic silver curved sculptural panels of the Guggenheim museum on the right, red bridge further behind and wooded hills, sparkling teal water, little orange tram. THIRD STRIP: The lush rolling green hills of Gipuzkoa and limestone peaks beyond, on right an idyllic white baserri Basque timber farm house with dark red beams and terracotta roof, a couple of ivory sheep, ochre meadow flowers, old oak. BOTTOM STRIP: a vibrant traditional street in Hondarribia, turquoise red and blue wooden balconies on white buildings decorated with scarlet geraniums, festive pennants, and a charming little cafe with striped awning and outdoor tables on the right in angled perspective, sunny sky. Balanced beautiful artwork, looks like collectible vintage travel tickets made by the same print artist, same technique. Exactly FOUR bands, no titles or signage.
