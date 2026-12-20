# HitzBira · Batu

Esta rama reúne el entorno de estudio de Sustrai con las actividades de HitzBira. La entrada es /batu/. La raíz conserva los enlaces de Sustrai con ancla o parámetros. El logotipo de Bira vuelve al inicio de Batu.

## Recorridos para probar

| Ruta | Actividad |
| --- | --- |
| /batu/#story/0 | Leer el sobre de Getaria, elegir un camino y dar una respuesta propia |
| /batu/#city | Cambiar de nivel y elegir una de las cuatro situaciones de Gasteiz por nivel |
| /batu/#scene/16 | Reconstruir un titular C1, responder y defender la respuesta |
| /batu/#voice | Escuchar un testimonio de Ahotsak y preparar una crónica con réplica |
| /batu/#exam/EGA | Leer un caso, redactar y responder a una objeción. El acceso desde Hoy recupera la fase de trabajo |
| /batu/#lab | Consultar y practicar verbos y declinación |
| /batu/#course | Acceder al catálogo interno con las credenciales de Sustrai autorizadas |
| /batu/#notes | Revisar los fallos, comparar escritos y exportar el cuaderno |

## Ejecución

Desde la raíz, usar Node.js moderno y tar. Ejecutar `node batu/build.mjs` en una copia limpia del repositorio. Servir la carpeta dist mediante HTTP desde su raíz. En un entorno de prueba Linux, `VERCEL_ENV=preview node batu/build.mjs` añade el recorrido automatizado en Chromium. Se necesita red para clonar los recursos públicos fijados por revisión, cargar el cliente de Supabase y probar fuentes multimedia externas. El montaje falla si no puede cargar los bancos.

La revisión de antoniourutz-dev/hitzbira fijada en build.mjs se monta en /laborategia/. Para renovarla, fijar un nuevo commit, verificar el manifiesto y probar también los accesos desde la página de práctica. Las respuestas a las pruebas oficiales permanecen bajo el control de los servicios originales.

## Datos y límites de la prueba

- El invitado trabaja en el navegador. La sincronización con cuenta utiliza el sistema de Sustrai. Esta rama no fusiona identidades ni historiales con los de otra aplicación.
- Sustrai conserva el control de acceso del catálogo interno. La interfaz descarga primero los títulos y solicita el contenido al abrir una ficha. Las cuentas sin permiso reciben solo la ruta abierta. El archivo editorial se administra por separado. Sus datos privados no se incluyen en el paquete web.
- Los audios de Drive dependen del permiso de cada fichero. Los de HEO y el testimonio de Ahotsak usan el alojamiento de la fuente. La síntesis del navegador depende de que haya una voz en euskera.
- El audio del alumno se reproduce y se puede descargar antes de cambiar de turno. No se envía al servidor. En Eguneroko mezuak tampoco se guarda el texto pegado.
- Las actividades abiertas ofrecen un modelo y criterios de autoevaluación. Los casos con tres fases son prácticas originales. Las puntuaciones de lectura y autoevaluación se guardan por separado y no certifican un nivel.
- Un identificador de prueba representa una posición de un paradigma o una pregunta. No equivale necesariamente a una frase distinta. La verificación técnica del banco no sustituye la revisión lingüística.

## Antes de integrar

En el despliegue de prueba, verificar los permisos de una cuenta real autorizada, el guardado entre dispositivos y el acceso a Drive. Revisar la reproducción de audio y los permisos del micrófono en los dispositivos objetivo. Confirmar con el equipo docente el uso de los materiales y los criterios por convocatoria. Mantener la rama separada hasta decidir la publicación.
