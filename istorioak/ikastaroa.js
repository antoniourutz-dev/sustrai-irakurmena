/* Portuko gutuna • Original, low-stakes practice. No exam items. */
'use strict';
const Getaria = (() => {
  // Gaps have one target form and two distractors. A second example is for later recall.
  const gap = (topic, line, answers, cue, tip, next, translation) => ({
    topic, line, answers: answers.split('/'), cue, tip, next, translation
  });
  const scene = (title, hook, objective, story, es, question, answers, why, paths, levels, order, model, voice, ending, words) => ({
    title, hook, objective, story, es, question, answers, why, paths, levels, order: order.split('|'), model, voice, ending, words
  });
  return [
    scene('Portuko gutuna',
      'Izenik gabeko gutun bat aurkitu duzu Getariako portuan. Norentzat ote da?',
      'Pista bat eskatu',
      'Goizeko zazpiak dira. Portuko bankuan gutun-azal urdin bat aurkitu duzu. Kanpoan, esaldi bakarra dago idatzita. «Itsasoa entzuten duenari». Barruan, berriz, argazki bat dago, erditik moztuta. Ane arrantzalea zuri begira dago.',
      'Son las siete. En un banco del puerto encuentras un sobre azul. Por fuera solo pone «A quien escucha el mar». Dentro hay una foto cortada por la mitad. Ane, la pescadora, te está mirando.',
      'Zer falta zaio argazkiari?',
      ['Beste erdia', 'Kolore urdina', 'Gutun-azala'],
      '«Erditik moztuta» dago. Zati bat duzu eskuan, eta bestea aurkitu behar duzu. Urdina gutun-azala da.',
      [
        ['Ane, zurea al da gutuna?', '¿Es tuya la carta, Ane?', '«Nirea ez, baina nik atera nuen argazkia!». Anek ontzi gorri bat seinalatu du.'],
        ['Ane, ezagutzen duzu leku hau?', 'Ane, ¿reconoces este lugar?', 'Anek argazkiari buelta eman dio. «Begira, nire aitaren ontzia da, hor dagoen gorri hori».']
      ],
      [
        gap('Non?', 'Gutuna ___ aurkitu dut.', 'portuan/portura/portutik', 'Non dago bankua?', 'Non? Portuan. Nora? Portura. Nondik? Portutik.', 'Gure ontzia ___ dago.', 'He encontrado la carta en el puerto.'),
        gap('Norentzat?', '___ ote da gutuna?', 'Norentzat/Norekin/Nondik', 'Jasoko duen pertsona bilatzen duzu.', 'Norentzat galdetuta, hartzailea bilatzen dugu. Norekin galdetuta, laguna.', '___ da opari hau?', '¿Para quién será la carta?'),
        gap('Erlatiboa', 'Itsasoa entzuten ___ eman gutuna.', 'duenari/duenak/duenaz', 'Nori eman behar zaio?', '«Entzuten duen» eta «hari» elkartuta, «entzuten duenari» lortzen dugu. Hartzailea da, ez egilea.', 'Saria irabazi ___ deitu diot.', 'Entrega la carta a quien escucha el mar.')
      ],
      'Lagunduko|didazu|argazkiaren|beste erdia|bilatzen?',
      'Lagunduko didazu argazkiaren beste erdia bilatzen?',
      'Eskatu laguntza Aneri. Esan zer galdu duzun eta zer behar duzun.',
      'Ontzi gorriaren izena irakurri duzu lehen aldiz. «Oihartzuna». Barrutik hiru kolpe entzun dira.',
      [['gutun-azal', 'sobre', 'Gutun-azala urdina da.'], ['ote', 'partícula que expresa duda o curiosidad', 'Non ote dago beste erdia?'], ['oihartzun', 'eco', 'Oihartzuna entzun dut.']]),
    scene('Hiru kolpe',
      'Norbaitek hiru kolpe jo ditu ontzi barruan. Erantzutera ausartuko zara?',
      'Zerbait azaldu',
      'Hiru kolpe jo dituzu zuk ere. Atea ireki da, eta mutiko bat agertu da, eskuan koilara bat duela. «Aitona horrela deitzen nuen bazkaltzera», esan dizu irribarrez. «Orain urruti bizi da. Haren ahotsa besterik ez zait geratzen».',
      'Devuelves los tres golpes. Abre un chico con una cuchara. «Así llamaba al abuelo para comer», te dice sonriendo. «Ahora vive lejos. Solo me queda su voz».',
      'Zertarako jotzen zuen atea mutikoak?',
      ['Aitonari bazkaltzeko ordua zela adierazteko', 'Ontzia konpontzeko', 'Koilara bat eskatzeko'],
      '«Bazkaltzera» hitzak helburua adierazten du. Koilara kolpeak jotzeko tresna da.',
      [
        ['Entzun dezaket haren ahotsa?', '¿Puedo escuchar su voz?', 'Mutikoak grabagailu zahar bat piztu du. Ahots batek kantari ekin dio.'],
        ['Nola du izena zure aitonak?', '¿Cómo se llama tu abuelo?', '«Joxe. Entzun nola abesten duen!». Mutikoak grabagailu bat atera du motxilatik.']
      ],
      [
        gap('Iragana', 'Txikitan, aitonari egunero deitzen ___.', 'nion/diot/naiz', 'Orain ala lehen?', 'Txikitan iragana da. Gaur deitzen diot, baina lehen deitzen nion.', 'Atzo Aneri deitu ___.', 'De pequeño llamaba al abuelo todos los días.'),
        gap('Helburua', 'Atea jo dut, aitona ___.', 'esnatzeko/esnatuta/esnatzen', 'Zertarako jo duzu atea?', 'Helburua adierazteko, erabili -tzeko edo -teko. «Esnatuta» egoera bat da.', 'Iratzargailua jarri dut goiz ___.', 'He llamado a la puerta para despertar al abuelo.'),
        gap('Zehar-estiloa', 'Urruti bizi ___ esan dit aitonak.', 'dela/denik/denean', 'Baiezko adierazpena da.', '«Urruti bizi naiz» esan du. Haren hitzak kontatzean, baiezko adierazpenak -(e)la hartzen du.', 'Anek esan du gaur etorriko ___.', 'El abuelo me ha dicho que vive lejos.')
      ],
      'Nola|deitzen|zenion|aitonari|bazkaltzera?',
      'Nola deitzen zenion aitonari bazkaltzera?',
      'Kontatu etxean nola egiten zenuten elkarri deitzeko.',
      '«Goian argia, behean ura…» Kantuaren erdian grabazioa eten egin da. Itsasargiaren marrazki bat dago zintan.',
      [['koilara', 'cuchara', 'Koilara batekin jo du atea.'], ['urruti', 'lejos', 'Aitona urruti bizi da.'], ['irribarrez', 'con una sonrisa', 'Irribarrez agurtu nau.']]),
    scene('Argia itzali da',
      'Itsasargirako bidean lainoa sartu da. Kantuaren bigarren zatia behar duzu.',
      'Baldintza bat jarri',
      'Itsasargira iritsi baino lehen, lainoak bidea estali du. Ane gelditu egin da. «Joxek abesti hori kantatzen zuen bakoitzean, nire amak erantzuten zion. Ez ziren inoiz elkarren ondoan egoten. Bata goian, bestea behean».',
      'Antes de llegar al faro, la niebla cubre el camino. Ane se detiene. «Cada vez que Joxe cantaba esa canción, mi madre le contestaba. Nunca estaban juntos. Uno arriba y la otra abajo».',
      'Zergatik ez da nahikoa Joxeren grabazioa?',
      ['Beste ahots bat falta delako', 'Lainoa desagertu delako', 'Joxek ez zekielako kantatzen'],
      'Aneren amak erantzuten zion. Elkarrizketa bat bezalakoa zen kantua, bi ahots behar zituen.',
      [
        ['Abestuko dugu elkarrekin?', '¿Cantamos juntos?', 'Ane eta biok kantuan hasi zarete. Behetik, emakume baten erantzuna heldu da.'],
        ['Isilik geratuko gara une batez?', '¿Nos quedamos un momento en silencio?', 'Isiltasunean, haizeak emakume baten kantua ekarri du portutik.']
      ],
      [
        gap('Nora?', 'Ane ___ doa.', 'itsasargira/itsasargian/itsasargitik', 'Helmuga bilatzen dugu.', 'Nora? Itsasargira. Non? Itsasargian. Nondik? Itsasargitik.', 'Gu ere ___ joango gara.', 'Ane va al faro.'),
        gap('Baldintza', 'Lainoa altxatzen bada, aurrera ___ gara.', 'joango/joaten/joan', 'Ondorioa etorkizunean gertatuko da.', 'Baldintza gertatuz gero, gero zer egingo dugun esaten dugu. Horregatik, «joango gara».', 'Bihar ere mendira ___ gara.', 'Si levanta la niebla, seguiremos adelante.'),
        gap('Hipotesia', 'Ahotsa entzungo banu, berehala ezagutuko ___.', 'nuke/dut/nuen', '«Banu» hipotesiari dagokion ondorioa.', '«Banu» eta «nuke» bikoteak alegiazko egoera adierazten du. «Dut» orainaldikoa da.', 'Aukera banu, berriro entzungo ___.', 'Si oyera la voz, la reconocería enseguida.')
      ],
      'Lainoa|altxatu|arte|hemen|itxarongo dugu.',
      'Lainoa altxatu arte hemen itxarongo dugu.',
      'Egin bi plan lagun batekin. Zer egingo duzue euria egiten badu? Eta euria egiteari uzten badio?',
      'Ahotsak azken bi hitzak errepikatu ditu. «Sare artean». Ane korrika abiatu da beherantz.',
      [['laino', 'niebla', 'Lainoa sartu da.'], ['itsasargi', 'faro', 'Itsasargira goaz.'], ['isilik', 'en silencio', 'Isilik geratu gara.']]),
    scene('Sare artean',
      'Sareak konpontzen ari den emakumeak ezagutzen du argazkia. Baina ez dizu dena kontatu.',
      'Arrazoiak eman',
      'Kaian, emakume bat sareak josten ari da. «Ama!», oihu egin du Anek. Emakumeak argazkia ikusi eta orratza utzi du. «Bazen garaia! Hogeita hamar urte daramatzat argazki horren zain. Beste erdia nik daukat».',
      'En el muelle una mujer está cosiendo redes. «¡Ama!», grita Ane. La mujer ve la foto y deja la aguja. «¡Ya era hora! Llevo treinta años esperando esa foto. La otra mitad la tengo yo».',
      'Zerk eten du emakumearen lana?',
      ['Argazkia ikusteak', 'Orratza galtzeak', 'Sarea amaitzeak'],
      'Argazkia ikusi bezain laster utzi du orratza. Orratza ez du galdu.',
      [
        ['Zergatik moztu zenuten argazkia?', '¿Por qué cortasteis la foto?', '«Joxe joan zenean, erdi bana hartu genuen». Bi zatiak elkartu ditu mahai gainean.'],
        ['Erakutsiko didazu zure zatia?', '¿Me enseñas tu parte?', 'Amak poltsikotik atera du beste zatia. Bi ertzak bat datoz, baita atzeko tinta ere.']
      ],
      [
        gap('Nork?', '___ orratza utzi du.', 'Emakumeak/Emakumea/Emakumeari', 'Nork utzi du?', '«Du» aditzarekin, ekintza egin duenak -k darama. Emakumea + k.', '___ sarea josi du.', 'La mujer ha dejado la aguja.'),
        gap('Kausa', 'Pozik dago, argazkia aurkitu ___.', 'duelako/duenari/duenak', 'Zergatik dago pozik?', 'Zergatik galderari erantzuteko, erantsi -(e)lako. «Duelako» kausa da.', 'Ane etorri da, lana amaitu ___.', 'Está contenta porque ha encontrado la foto.'),
        gap('Denbora', 'Argazkia ikusi ___ utzi du orratza.', 'bezain laster/arren/ez ezik', 'Une berean gertatu da, berehala.', '«Bezain laster» berehalakotasuna adierazteko erabiltzen dugu. «Arren» erabiliz gero, kontrastea genuke.', 'Deia jaso ___ abiatu gara.', 'Ha soltado la aguja en cuanto ha visto la foto.')
      ],
      'Hogeita hamar|urte|daramatzat|argazki horren|zain.',
      'Hogeita hamar urte daramatzat argazki horren zain.',
      'Deskribatu gordeta daukazun objektu bat. Zergatik da berezia zuretzat?',
      'Bi zatiak elkartzean, atzeko esaldia irakur dezakezu azkenean. «Bihar, zortzietan, plazan». Baina zein da bihar?',
      [['sare', 'red', 'Sarea josi du.'], ['orratz', 'aguja', 'Orratza mahai gainean dago.'], ['zain', 'a la espera', 'Zure zain nago.']]),
    scene('Bihar, noiz?',
      'Orain dela hogeita hamar urteko hitzordua duzu. Helduko al zara garaiz?',
      'Proposamen bat egin',
      'Plazako erlojuak zazpiak jo ditu. Aneren amak argazkiko balkoia erakutsi dizu. «Urtero, gaurko egunez, zortzietan kantatzen dut hemen. Joxek ez du inoiz hutsik egin. Azken urteotan, ordea, telefonoz kantatu dit». Aurten telefonoa hondatu zaio.',
      'Son las siete. La madre de Ane te señala el balcón de la foto. «Todos los años, tal día como hoy, canto aquí a las ocho. Joxe nunca ha faltado. Últimamente me ha cantado por teléfono». Este año se le ha roto el teléfono.',
      'Zenbat denbora dago hitzordura arte?',
      ['Ordubete', 'Zortzi ordu', 'Urtebete'],
      'Zazpiak dira, eta zortzietan kantatuko du. Urtero errepikatzen da hitzordua, baina gaur ordubete falta da.',
      [
        ['Nire mugikorra erabiliko dugu?', '¿Usamos mi móvil?', 'Zenbakia markatu duzu. Beste aldean, urrutiko olatuen hotsa entzuten da.'],
        ['Eskatuko diogu laguntza mutikoari?', '¿Le pedimos ayuda al chico?', 'Mutikoak bideo-dei bat egin dio aitonari. Irudian olatuak ageri dira, baina ez dago inor.']
      ],
      [
        gap('Noiz?', 'Gaur ___ abestuko dugu.', 'zortzietan/zortziak/zortzi', 'Zer ordutan?', 'Ordua emateko, «zortziak dira». Hitzordua jartzeko, «zortzietan».', 'Bihar ere ___ elkartuko gara.', 'Hoy cantaremos a las ocho.'),
        gap('Nor-nori', 'Telefonoa hondatu ___ Aneren amari.', 'zaio/du/diot', 'Zer hondatu da? Nori?', 'Telefonoa bera hondatu da. «Zaio» erabilita, nori gertatu zaion ere adierazten dugu.', 'Joxeri erlojua gelditu ___.', 'A la madre de Ane se le ha roto el teléfono.'),
        gap('Kontzesioa', 'Urruti egon ___, ez du inoiz hutsik egin.', 'arren/ordez/ahala', 'Distantzia oztopoa izan zitekeen.', '«Arren» hitzak espero zenaren kontrako ondorioa nabarmentzen du. Urruti dago, baina beti parte hartzen du.', 'Nekatuta egon ___, kantuan jarraitu du.', 'Pese a estar lejos, nunca ha faltado.')
      ],
      'Zer|iruditzen|zaizu|elkarrekin|abestea?',
      'Zer iruditzen zaizu elkarrekin abestea?',
      'Proposatu hitzordu bat. Zehaztu ordua, tokia eta zer egin nahi duzun.',
      'Zortziak jo dituzte. «Goian argia, behean ura…». Ahotsa ez dator telefonotik. Zure atzetik dator.',
      [['hitzordu', 'cita', 'Gaur dugu hitzordua.'], ['huts egin', 'faltar, fallar', 'Ez du inoiz hutsik egin.'], ['olatu', 'ola', 'Olatuen hotsa entzun dut.']]),
    scene('Hirugarren ahotsa',
      'Joxe plazan dago. Kantuari azken lerroa falta zaio, eta zurea da txanda.',
      'Iritzia eta desioa adierazi',
      'Joxe eta Aneren ama elkarri begira hasi dira kantuan. «Goian argia, behean ura, bien artean…». Isilik geratu dira. Joxek gutun-azal urdina hartu du. «Nik utzi dut bankuan. Urtero norbaitek lerro berri bat asmatzen du. Gaur zuk».',
      'Joxe y la madre de Ane cantan mirándose. «Arriba la luz, abajo el agua, entre ambas…». Callan. Joxe coge el sobre azul. «Lo dejé en el banco. Cada año alguien inventa un verso. Hoy te toca».',
      'Norentzat zen, beraz, gutuna?',
      ['Kantuari zerbait eransten dionarentzat', 'Joxerentzat bakarrik', 'Inorentzat ez'],
      'Joxek utzi zuen gutuna. Entzun eta erantzuteko prest zegoen norbait behar zuen. Aurten, zu.',
      [
        ['«Bien artean, gure ahotsa»', '«Entre ambas, nuestra voz»', 'Plaza osoak errepikatu du «gure ahotsa». Mutilak koilararekin markatu du erritmoa.'],
        ['«Bien artean, etxerako bidea»', '«Entre ambas, el camino a casa»', '«Etxerako bidea», esan du Joxek ahopeka. «Horixe egin dut gaur».']
      ],
      [
        gap('Nahia', 'Nik ere abestu nahi ___.', 'dut/naiz/du', 'Nik, lehen pertsonan.', 'Nik nahi dut. Hark nahi du. Jarri ekintza nahi aditzaren aurrean.', 'Zurekin kantatu nahi ___.', 'Yo también quiero cantar.'),
        gap('Iritzia', 'Istorio ederra ___ uste dut.', 'dela/da/denari', 'Lotu «ederra da» eta «uste dut».', '«Uste dut» esapidearen osagarrian -(e)la erabiltzen dugu baiezkoetan. Da + ela → dela.', 'Bihar etorriko ___ uste dut.', 'Creo que es una historia preciosa.'),
        gap('Subjuntiboa', 'Zuk ere kanta ___ nahi dut.', 'dezazun/dezadan/dezan', 'Kantatuko duena zu zara.', 'Nahia nirea da, baina ekintza zurea. Nik dezadan, zuk dezazun, hark dezan.', 'Zuk lehen lerroa asma ___ nahi dugu.', 'Quiero que tú también cantes.')
      ],
      'Orain|zure|txanda|da.',
      'Orain zure txanda da.',
      'Osatu kantua zeure hitzekin. «Goian argia, behean ura, bien artean…»',
      'Koilararen hiru kolpe entzun dira berriro. Bihar beste norbaitek topatuko du gutuna. Oraingoan, zure hitzak izango ditu barruan.',
      [['ahots', 'voz', 'Zure ahotsa ezagutu dut.'], ['ahopeka', 'en voz baja', 'Ahopeka abestu du.'], ['txanda', 'turno', 'Zure txanda da.']])
  ];
})();
if (typeof module !== 'undefined') module.exports = Getaria;

// Short tasks for real conversations. Only the learner's check mark is retained.
const Kalean = [
  ['Eskatu laguntza', 'Gaur, laguntza behar duzunean, hasi euskaraz.', 'Barkatu, lagunduko didazu?', 'Perdona, ¿me ayudas?'],
  ['Galdetu oroitzapen bati buruz', 'Galdetu etxeko bati zer egiten zuen txikitan.', 'Nola deitzen zizuten bazkaltzera?', '¿Cómo te llamaban para comer?'],
  ['Egin beste plan bat', 'Proposatu lagun bati zer egin euria egiten badu.', 'Euria egiten badu, kafe bat hartuko dugu?', 'Si llueve, ¿tomamos un café?'],
  ['Eskertu laguntza', 'Eman eskerrak gaur zerbaitetan lagundu dizunari.', 'Eskerrik asko laguntzeagatik!', '¡Gracias por ayudarme!'],
  ['Jarri hitzordua', 'Gonbidatu lagun bat paseatzera eta zehaztu ordua.', 'Zer iruditzen zaizu seietan elkartzea?', '¿Qué te parece si quedamos a las seis?'],
  ['Parte hartu', 'Beste norbait euskaraz entzuten duzunean, esan zuk ere ikasi nahi duzula.', 'Nik ere euskaraz hitz egin nahi dut.', 'Yo también quiero hablar en euskera.']
];
