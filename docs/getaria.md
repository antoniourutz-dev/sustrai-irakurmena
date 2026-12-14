# HitzBira · De la lectura a la conversación

## Producto y público

Una temporada breve para estudiantes que entienden más euskera del que se atreven a hablar. La invitación para el alumno es «Resuelve un misterio en Getaria y sal con una frase que puedas usar hoy». La primera sesión funciona como invitado. El recorrido apunta a quien prepara B2 y C1 o retoma el idioma. B1 añade apoyo a la lectura. No cubre iniciación desde cero.

En la versión anterior, la portada enviaba al alumno a cuatro catálogos. En Ariketak se podían elegir nivel, bloque y tema antes de saber si había actividades disponibles para la cuenta. La nueva portada propone una acción inmediata. Los cuatro accesos siguen disponibles y el catálogo vacío ofrece una alternativa de práctica.

[Ikasbil](https://www.ikasbil.eus/es/faq) reúne recursos de autoaprendizaje, incluidos audios y actividades. El [Gobierno Vasco](https://www.euskadi.eus/gobierno-vasco/-/euskara/aprender-euskara/) también presenta opciones de conversación como Mintzanet. La hipótesis de HitzBira es que enlazar una escena, una decisión, una corrección razonada, un repaso y una conversación cotidiana dentro del mismo relato aumentará las ganas de volver. Hay que medirlo con alumnos.

## Experiencia que se puede probar

| Atala | Función comunicativa | B1 | B2 | C1 |
| --- | --- | --- | --- | --- |
| Portuko gutuna | Pedir una pista | Non | Norentzat | Relativo en dativo |
| Hiru kolpe | Contar un recuerdo | Pasado | Finalidad | Estilo indirecto |
| Argia itzali da | Proponer un plan | Nora | Condición real | Hipótesis |
| Sare artean | Dar razones | Nork | Causa | Inmediatez |
| Bihar, noiz? | Quedar | Noiz | Nor-nori | Concesión |
| Hirugarren ahotsa | Expresar un deseo | Nahi | Opinión | Subjuntivo |

Cada capítulo contiene un texto original de ficción, una pregunta de comprensión, dos intervenciones válidas con réplicas diferentes, un hueco gramatical, la reconstrucción de una cita y una producción abierta. Las dos ramas vuelven a la trama común. Se adapta la gramática y la ayuda por nivel. La historia de base es compartida. Los cinco minutos son una estimación por capítulo.

La tarea de orden se presenta como recuerdo de la cita, pues en euskera puede haber varios órdenes válidos. El repaso escrito busca la forma concreta aprendida y muestra el modelo si no coincide. Los resultados son de práctica. No sustituyen la evaluación de un docente ni predicen la calificación en HABE o IVAP.

La locución solo aparece si el dispositivo ofrece una voz en euskera. La grabación de hasta 45 segundos se reproduce en el navegador y se descarta al cambiar de pantalla. El texto libre tampoco se guarda. Al final se propone un uso cotidiano de la expresión. Su realización es una declaración voluntaria del estudiante.

## Progreso, integración y mantenimiento

- Las entradas directas son `/#istorioa`, `/#atalak`, `/#hitzak`, `/#berrikusi` y `/#aurrerapena`.
- El modelo de `istorioak/core.js` usa el calendario local. Un fallo programa práctica hoy. Los aciertos sin ayuda espacian la revisión en 1, 3, 7, 14 y 30 días. Las tarjetas de vocabulario se practican a voluntad.
- Las tres rutas y los seis capítulos comparten un cuaderno de 18 palabras. Las casillas de uso en la calle, pasos de historia y tarjetas se guardan por nivel. La racha refleja actividad de estas historias, palabras y retos, con un máximo de 365 días guardados.
- Se reutiliza `SustraiCloud.storage` con `sustrai-istorioak-getaria-v1`. Los invitados dependen de su navegador. Las cuentas activas usan la sincronización de la aplicación. Si falla la lectura de la cuenta, la historia queda temporalmente en memoria. Una sesión sin conexión no garantiza sincronización posterior. No hay migraciones ni cambios en la corrección de exámenes.
- Los textos y soluciones de la ficción son públicos y no se usan para certificación. No hay respuestas de pruebas de examen ni claves docentes en el módulo. Para ampliar el número de capítulos, ajustar los límites de validación, las traducciones, el progreso, el calendario y las pruebas. Versionar de nuevo los recursos y la caché de la PWA.

## Prueba piloto antes de la venta

1. Revisión por un docente de euskera batua. Leer cada diálogo en voz alta. Comprobar especialmente que los distractores solo tengan una respuesta esperada y que los huecos en contextos nuevos indiquen la forma solicitada. Validar dificultad real por nivel.
2. Probar sin cuenta y con dos cuentas de prueba en dispositivos diferentes. Cerrar a mitad del capítulo, recargar, comprobar aislamiento de cuentas y continuidad. Revisar la importación voluntaria del invitado. Simular una caída de red. Comprobar inicio, cuenta y examen de prueba con un usuario de prueba autorizado.
3. En Android y iOS, comprobar teclado, orientación, lector de pantalla, micrófono denegado, grabación, detención y borrado. Comparar un dispositivo sin voz en euskera y otro con ella. Grabar locuciones humanas revisadas antes de vender una promesa de inmersión sonora.
4. Probar dos semanas con alumnos de los tres niveles. Observar si pueden empezar sin instrucciones, qué paso abandonan, si recuerdan la frase al día siguiente y si la usan fuera de la aplicación. Recoger estas respuestas de forma voluntaria. No se ha añadido seguimiento comercial.
5. Revisar con el equipo responsable los derechos de materiales previos, privacidad y soporte, así como la propuesta comercial y el acceso de centros antes de cobrar. Probar las condiciones de uso y atención a incidencias. Mantener el despliegue actual hasta aprobar la candidata.

| Indicador propuesto | Cálculo para el piloto |
| --- | --- |
| Primera experiencia | Alumnos que completan el capítulo 1 entre quienes lo inician |
| Retorno semanal | Quienes vuelven entre los días 2 y 7 entre quienes empiezan |
| Transferencia | Aciertos sin pista al día siguiente en la segunda frase entre intentos |
| Uso cotidiano | Participantes que cuentan una conversación concreta en euskera entre entrevistados |

Los indicadores son objetivos de observación. No hay datos de retención ni resultados comerciales medidos.

## Comprobación técnica

Desde la raíz, ejecutar `node --test tests/getaria.test.cjs`. Para revisar la interfaz, usar un servidor estático con la raíz del proyecto. Probar una respuesta incorrecta y una correcta, las dos intervenciones, una reconstrucción fallida, el guardado de una palabra y su tarjeta, el cambio de nivel, el regreso al original y el acceso desde Nire espazioa. Repetir con almacenamiento restringido. No utilizar expedientes reales para las pruebas.

La candidata se puede retirar volviendo al despliegue anterior sin migración de base de datos. Si se integra otro cambio en paralelo, revisar el número de caché del trabajador de servicio y fusionar ambas listas de recursos.
