'use strict';
// A single model renders the sentence, the comparison table and every question.
const HBParadigmak=(()=>{
 const when=['Noiz',['Gaur','Atzo']],howMany=['Zer',['Gutuna','Bi gutun']];
 const forms=s=>s.split(' ');
 const people=['Nor',forms('Ni Zu Ane Gu Zuek Haiek')],agents=['Nork',forms('Nik Zuk Anek Guk Zuek Haiek')],receivers=['Nori',forms('Niri Zuri Aneri Guri Zuei Haiei')];
 const be=[forms('naiz zara da gara zarete dira'),forms('nintzen zinen zen ginen zineten ziren')];
 const have=[forms('dut duzu du dugu duzue dute'),forms('ditut dituzu ditu ditugu dituzue dituzte'),forms('nuen zenuen zuen genuen zenuten zuten'),forms('nituen zenituen zituen genituen zenituzten zituzten')];
 const dat=[forms('zait zaizu zaio zaigu zaizue zaie'),forms('zaizkit zaizkizu zaizkio zaizkigu zaizkizue zaizkie'),forms('zitzaidan zitzaizun zitzaion zitzaigun zitzaizuen zitzaien'),forms('zitzaizkidan zitzaizkizun zitzaizkion zitzaizkigun zitzaizkizuen zitzaizkien')];
 const send=[forms('diot dizkiot diet dizkiet'),forms('diogu dizkiogu diegu dizkiegu'),forms('nion nizkion nien nizkien'),forms('genion genizkion genien genizkien')];
 const familiar=[
  ['Azken trena joan','da','duk','dun','4.11.2'],
  ['Giltza erori','zait','zaidak','zaidan','4.11.3'],
  ['Txartela erosi','dut','diat','dinat','4.11.4'],
  ['Aneri deitu','diot','zioat','zionat','4.11.5'],
  ['Etxean','nago','nagok','nagon','4.11.6']
 ];
 const places=[
  [forms('etxean etxeetan etxetan'),forms('etxetik etxeetatik etxetatik'),forms('etxera etxeetara etxetara')],
  [forms('mendian mendietan menditan'),forms('menditik mendietatik menditatik'),forms('mendira mendietara menditara')],
  [forms('haranean haranetan haranetan'),forms('haranetik haranetatik haranetatik'),forms('haranera haranetara haranetara')]
 ];
 const time=t=>t?'atzo':'gaur',obj=o=>o?'bi gutun':'gutuna';
 const modes=[
  {id:'igorri',name:'NOR · NORI · NORK',unit:'4.2.1',axes:[['Nork',['Nik','Guk']],['Nori',['Aneri','Lagunei']],howMany,when],
   build([a,r,o,t]){return [ [a?'Guk':'Nik',r?'lagunei':'Aneri',time(t),obj(o),'bidali'],send[t*2+a][r*2+o],'',
    (o?'Bi gutun dira. Erreparatu -zki- zatiari. ':'Gutun bakarra da. ')+(r?'Hartzaileak bat baino gehiago dira. ':'Hartzailea Ane da. ')+(t?'Atzoko ekintza da.':'Gaurko ekintza da.')] }},
  {id:'nor',name:'NOR',unit:'4.1.3',axes:[people,when],
   build([a,t]){return [[people[1][a],time(t),'iritsi'],be[t][a],'',people[1][a]+' da NOR osagaia. '+(t?'Atzoko iritsiera iraganeko laguntzailearekin kontatu dugu.':'Gaurko iritsiera orainaldiko laguntzailearekin kontatu dugu.')]}},
  {id:'nork',name:'NOR · NORK',unit:'4.1.6',axes:[agents,howMany,when],
   build([a,o,t]){return [[agents[1][a],time(t),obj(o),'idatzi'],have[t*2+o][a],'',(o?'Bi gutun dira. Laguntzaileak plurala adierazten du. ':'Gutun bakarra da. ')+agents[1][a]+' da NORK osagaia.']}},
  {id:'nori',name:'NOR · NORI',unit:'4.2.2.1',axes:[receivers,howMany,when],
   build([r,o,t]){return [[receivers[1][r],time(t),obj(o),'iritsi'],dat[t*2+o][r],'',(o?'Bi gauza iritsi dira. Horregatik ageri da -zki-. ':'Gauza bakarra iritsi da. ')+receivers[1][r]+' da NORI osagaia.']}},
  {id:'lekua',name:'Leku-kasuak',unit:'3.2.9',axes:[['Izena',['Etxe','Mendi','Haran']],['Galdera',['Non','Nondik','Nora']],['Kopurua',['Bakarra','Denak','Hiru · mugagabea']]],
   build([a,k,n]){return [[n===2?'Hiru':'Gure'],places[a][k][n],[' ibili gara',' etorri gara',' joan gara'][k],
     ['Kokalekua. ','Abiapuntua. ','Helmuga. '][k]+(n===2?'Hiru zehaztugabe dira hemen. Alderatu multzo jakinarekin.':n?'Multzo osoa aipatu dugu.':'Leku jakin bakarraz ari gara.')+(a===2&&n?' Haran hitzarekin, pluraleko eta mugagabeko formek itxura bera dute.':''),
     '3.2.'+(9+k)]}},
  {id:'hika',name:'Hika',unit:'4.11.1',axes:[['Egitura',['NOR','NOR · NORI','NOR · NORK','Hiru osagai','Trinkoa']],['Tratamendua',['Zuka','Toka','Noka']]],
   build([a,r]){const v=familiar[a];return [[v[0]],v[1+r],'',r?'Entzuleari '+(r===1?'toka':'noka')+' ari gatzaizkio. Ekintzako partaideak lehengoak dira. Zuka, «'+v[0]+' '+v[1]+'».':'Hemen adizkiak ez du solaskidearen generoaren berri ematen. Alderatu tokako eta nokako formekin.',v[4]]}}
 ];
 const indices=m=>m.axes.reduce((a,[,opts])=>a.flatMap(row=>opts.map((_,i)=>row.concat(i))),[[]]);
 function result(m,v){
   const [pieces,answer,rest,why,unit]=m.build(v);
   const stem=pieces.join(' '),tail=rest+'.',context=m.axes.map(([key,opts],j)=>key+' · '+opts[v[j]]).join('   /   ');
   return {id:'bizi.'+m.id+'.'+v.join(''),v,stem,answer,tail,context,why,lesson:'argi-'+(unit||m.unit),line:stem+' '+answer+tail};
 }
 function drill(B,m,v){
  const cur=result(m,v),others=indices(m).filter(w=>w.filter((n,j)=>v[j]!==n).length===1).map(w=>result(m,w));
  const options=[...new Set(others.filter(x=>x.answer!==cur.answer).map(x=>x.answer))];
  const specific=options.map(a=>[a,'«'+a+'» beste adibide honetan ageri da. «'+others.find(x=>x.answer===a).line+'» '+cur.why]);
  return B.choice(cur.id,cur.stem+' _____'+cur.tail,cur.answer,B.shuffle(options).slice(0,3),cur.line+' '+cur.why,{context:cur.context,type:'grammar',lesson:cur.lesson,name:m.name,specific,model:true});
 }
 return {modes,indices,result,drill};
})();

// Independent short practice and self-assessment prompts, not official examination items.
const HBEgoerak=Object.freeze([
 {
  "id": "HABE",
  "name": "HABE",
  "lv": "C1",
  "title": "Argudioari eutsi",
  "goal": "Zure iritzia arrazoitu eta kontrako ikuspegia jaso.",
  "url": "https://www.habe.euskadi.eus/contenidos/informacion/azterketa_deialdiak_hobe/eu_def/HOBE-ebazpena-eus.pdf",
  "set": [
   [
    "6.3.8",
    "Onartu eragozpena. «Garestia izan [arren], berritu egingo nuke».",
    "ordez",
    "arte",
    "Salneurria oztopoa da, baina ez du azken erabakia aldatu."
   ],
   [
    "7.2.5",
    "Eman aurreko iritziaren arrazoia. «Neurria motz geratu da. [Izan ere], bi auzo kanpoan geratu dira».",
    "Hortaz",
    "Bestela",
    "Bigarren esaldiak lehenaren zergatia ematen du. Ondorioaren norabidea irauliko luke hortaz hitzak."
   ],
   [
    "7.2.3",
    "Kontrastatu bi alderdi. «Ordutegia hobetu da. Maiztasuna, [ordea], ez da aldatu».",
    "beraz",
    "izan ere",
    "Zer aldatu den eta zer ez alderatu ditugu."
   ],
   [
    "7.3.4",
    "Ikerketa bakarra duzu. Mugatu baieztapenaren indarra. «[Datu horien arabera], badirudi emaitza hobea dela».",
    "Inolako zalantzarik gabe",
    "Salbuespenik gabe",
    "Datu horien arabera esanez gero, irakurleak badaki ondorioa nondik datorren eta norainokoa den."
   ],
   [
    "4.5.1",
    "Aukera hipotetikoa. «Nire esku balego, ordutegia zabalduko [nuke]».",
    "nuen",
    "nintzen",
    "Alegiazko baldintzak ondorio hipotetikoa dakar. Nik zabalduko nuke ordutegia."
   ],
   [
    "7.3.3",
    "Desbideratu ondoren, hartu berriro hasierako gaia. «[Harira itzulita], nori dagokio kostua?»",
    "Beste kontu bat aipatze aldera",
    "Bidenabar",
    "Galdera nagusia berreskuratu nahi dugu. Beste biek alboko gaia iragartzen dute."
   ]
  ],
  "tasks": [
   {
    "title": "Liburutegia gauez",
    "oral": false,
    "lead": "Idatzi auzo-aldizkarirako iritzi laburra. Erantzun eragozpen bati eta proposatu neurri zehatz bat.",
    "text": "Azterketa garaian liburutegia gauerdira arte irekitzea eskatu dute ikasleek. Langileek segurtasun arazoak aipatu dituzte. Udalak hilabeterako dirua du.",
    "model": "Liburutegia gauerdira arte irekitzea probatuko nuke. Etxean ikasteko tokirik ez dutenentzat aukera paregabea litzateke. Langileen kezka, ordea, ez da hutsala. Horregatik, hilabetez areto bakarra irekiko nuke, gauez bi langile bertan direla. Epea amaituta, erabilera eta gorabeherak batera aztertuko nituzke.",
    "checks": "Bereizi zure iritzia, bestearen kezka eta neurria. Zer lotura dute azken biek?",
    "criteria": [
     "Jarrera argia eman dut",
     "Bestearen kezka ulertu dut",
     "Proba nola baloratu azaldu dut"
    ]
   },
   {
    "title": "Autoentzako kale gutxiago?",
    "oral": true,
    "lead": "Grabatu minutu bateko bakarrizketa. Eman zure iritzia eta erantzun merkatariari.",
    "text": "Udala erdiguneko kale bat oinezkoentzat uztekotan da. Dendari batek dio zamalanak ezinezkoak izango direla.",
    "model": "Nik kalea oinezkoentzat utziko nuke, umeek seguruago ibiltzeko aukera izan dezaten. Ulertzen dut dendariaren kezka. Hala ere, goizean ordubeteko tartea gorde liteke zamalanetarako. Proba egin ondoren, dendariei galdetuko nieke benetan zer arazo izan dituzten.",
    "checks": "Entzun grabazioa. Non egiten duzu etenaldia eragozpenetik proposamenera igarotzeko?",
    "criteria": [
     "Hasieran jarrera argitu dut",
     "Aurkako iritzia jaso dut",
     "Ahozko erritmoa zaindu dut"
    ]
   }
  ]
 },
 {
  "id": "EOI",
  "name": "HEO",
  "lv": "B2",
  "title": "Bitartekotza",
  "goal": "Hartzaileak behar duen informazioa soilik eman.",
  "url": "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/eu_def/adjuntos/descripcion_pruebas/B2_Azterk_deskribapena_v8_Orig.pdf",
  "set": [
   [
    "8.1.3",
    "Oharra. «Ostirala da azken eguna, ostirala barne». Zein da mezu zehatza? [Ostiralean ere eman dezakezu izena].",
    "Ostegunean bukatzen da epea",
    "Ostiraletik aurrera eman izena",
    "Mugako eguna barruan dago. Beste aukerek epea estutu edo irauli dute."
   ],
   [
    "8.2",
    "Saioa 17:30ean hasiko da. Noiz? «Arratsaldeko [bost eta erdietan]».",
    "bost eta erdiak",
    "bostak eta erdietan",
    "Noiz galderari erantzun behar zaio. Bereizi ordua esatea eta hitzordua ematea."
   ],
   [
    "8.1.5",
    "Itxiera astelehenean hasi eta asteazkenean amaituko da, biak barne. «[Hiru egunez] egongo da itxita».",
    "Hiru egun barru",
    "Hiru egunetik behin",
    "Astelehena, asteartea eta asteazkena. Iraupena interesatzen zaio erabiltzaileari."
   ],
   [
    "6.3.5",
    "«Txartela erakutsiz gero, doan». Ez gehitu bestelako baldintzarik. «Txartela [erakusten baduzu], ez duzu ordaindu behar».",
    "erakusten ez baduzu",
    "galdu arren",
    "Doako sarrerak baldintza bat du. Hartzaileak zein den jakin behar du."
   ],
   [
    "6.2.4.2",
    "Zuzendu zaharkitutako mezua. «Ez da bigarren solairuan, [lehenengoan baizik]».",
    "lehenengoan ere bai",
    "lehenengoan gainera",
    "Lehengo datua baztertu eta kokapen bakarra utzi dugu indarrean."
   ],
   [
    "3.2.10",
    "Irteera geltokian. Helmuga frontoian. «[Geltokitik] abiatuko zarete».",
    "Frontoitik",
    "Geltokirantz",
    "Abiagunea eta helmuga trukatuz gero, pertsona beste muturrera bidaliko genuke."
   ]
  ],
  "tasks": [
   {
    "title": "Ezin da goizean joan",
    "oral": false,
    "lead": "Idatzi mezua goizez lan egiten duen eta bizikleta konpondu nahi duen lagunari. Esan zer aukera duen eta zer egin behar duen.",
    "text": "Auzoko tailerra · Asteazkena, 10:00–12:00 edo 18:00–20:00. Bizikleta ekarri. Tresnak bertan daude. Aurretik izena eman, asteartea barne. Ostegunean josteko ikastaroa.",
    "model": "Kaixo, Uxue! Asteazkenean arratsaldeko seietatik zortzietara konpon dezakezu bizikleta. Eraman bizikleta, tresnak han utziko dizkizute eta. Eman izena beranduenez asteartean. Nahi baduzu, elkarrekin joango gara.",
    "checks": "Ez gehitu preziorik. Ez dago datu hori oharrean.",
    "criteria": [
     "Arratsaldeko aukera eman dut",
     "Epea eta materiala jaso ditut",
     "Alferrikako datuak baztertu ditut"
    ]
   },
   {
    "title": "Autobusa aldatu dute",
    "oral": true,
    "lead": "Utzi ahots-mezu bat bihar ospitalera joango den lagunari. Geltokia eta ordua argitu.",
    "text": "Astearteko obrak · 4. lineak ez du plazan geldialdirik egingo. Ospitalera doana antzoki aurretik aterako da 08:15ean. Geltokira hamar minutu lehenago joatea gomendatzen da. Itzulera betiko bidetik.",
    "model": "Aizu, bihar ez itxaron plazan. Joan antzoki aurrera. Ospitalerako laua zortziak eta laurdenean irtengo da. Hamar minutu lehenago egotea gomendatu dute, beraz, zortziak eta bost aldera joan. Bueltan ez dago aldaketarik.",
    "checks": "Bereizi irteera-ordua eta iristeko gomendioa.",
    "criteria": [
     "Geltoki berria zehaztu dut",
     "Bi orduak bereizi ditut",
     "Lagunari zuzenean hitz egin diot"
    ]
   }
  ]
 },
 {
  "id": "IVAP",
  "name": "IVAP",
  "lv": "C1",
  "title": "Administrazioko idazkera",
  "goal": "Argitu hartzailea, epea eta egin beharrekoa.",
  "url": "https://www.ivap.euskadi.eus/contenidos/informacion/azterketa_ereduak_he/eu_def/adjuntos/C1C1_eus_disein-eta-deskrib.pdf",
  "set": [
   [
    "3.2.4",
    "Nori dagokio erabakia? «[Batzordeari] dagokio eskabideak aztertzea».",
    "Batzordeak",
    "Batzordea",
    "Dagokio adizkiak datiboa eskatzen du hemen. Egilea nork kasuan emateko beste aditz bat beharko zenuke."
   ],
   [
    "4.2.1",
    "«Udalak bi jakinarazpen bidali [dizkio] eskatzaileari».",
    "dio",
    "dizkie",
    "Bi jakinarazpen dira, eta eskatzailea bakarra da. Bi informazio horiek adizki berean bildu dira."
   ],
   [
    "6.3.2",
    "Egiaztatzeko eskaera, bai ala ez. «Argitu ordainagiria jaso [duzun]».",
    "duzula",
    "duzulako",
    "Galdera irekita dago. Duzula aukeratuz gero, jaso izana baieztatuko genuke."
   ],
   [
    "8.3",
    "Idatzi esaldi barruan. «Epea apirilaren [14an] amaituko da».",
    "14a",
    "14aren",
    "Noiz amaituko den adierazteko eguna inesiboan eman dugu."
   ],
   [
    "4.4.4",
    "Herritarrari zuzen eta adeitasunez eskatu falta den agiria. «[Bidali, mesedez, sinatutako agiria]».",
    "Zerbait falta zaizu",
    "Bidali hori behingoz",
    "Erantzun egokiak zer egin eta zer bidali zehazten du. Behingoz esateak haserrea iradoki dezake."
   ],
   [
    "7.1.3",
    "Teknikariak zuzendariari bidali dio txostena. Zuzendariak sinatuko du. Anbiguotasuna saihestu. «[Zuzendariak] sinatuko du».",
    "Hark",
    "Teknikariak",
    "Bi pertsona aipatu direnean, izena errepikatzeak erantzukizuna argitzen du."
   ]
  ],
  "tasks": [
   {
    "title": "Agiri bat falta da",
    "oral": false,
    "lead": "Idatzi mezu labur bat eskatzaileari. Zehaztu zer falta den, non aurkeztu eta noiz arte. Ez asmatu ondoriorik.",
    "text": "Kultura-laguntza · Aurrekontua jaso dugu. Sinatutako eskabidea falta da. Erregistro elektronikoa edo herritarren arreta-bulegoa. Azken eguna ekainaren 18a.",
    "model": "Egun on. Kultura-laguntzarako aurrekontua jaso dugu. Espedientea osatzeko, eskabide sinatua falta zaigu. Aurkez ezazu ekainaren 18a baino lehen edo egun horretan bertan, erregistro elektronikoan edo herritarren arreta-bulegoan. Eskerrik asko.",
    "checks": "Irakurleak badaki zer egin mezua behin irakurrita?",
    "criteria": [
     "Falta den agiria izendatu dut",
     "Bi bideak eman ditut",
     "Azken eguna argi utzi dut"
    ]
   },
   {
    "title": "Aretoko lanak",
    "oral": true,
    "lead": "Azaldu aldaketa jendaurrean, udaletxeko langile gisa. Eman laguntza eskatzeko bide bat.",
    "text": "Asteleheneko bilera · Areto nagusia itxita. Bigarren solairuko 3. gelan, 11:00etan. Igogailua atarian. Zalantzak harreran.",
    "model": "Egun on guztioi. Areto nagusia itxita dagoenez, gaurko bilera bigarren solairuko hirugarren gelan egingo dugu, hamaiketan. Igogailua atarian duzue. Gela aurkitzeko laguntza behar baduzue, galdetu harreran.",
    "checks": "Saihestu esaldi luzeegiak. Entzuleak gela eta ordua lehen entzunaldian jaso behar ditu.",
    "criteria": [
     "Aldaketa azaldu dut",
     "Ordua eta gela eman ditut",
     "Laguntza non eskatu argitu dut"
    ]
   }
  ]
 },
 {
  "id": "EGA",
  "name": "EGA · Nafarroa",
  "lv": "C1",
  "title": "Esanahiari eutsi",
  "goal": "Berridatzi, ezeztapena eta ñabardurak zainduta.",
  "url": "https://www.educacion.navarra.es/eu/web/dpto/alumnos/aprende-idiomas/ega",
  "set": [
   [
    "6.3.7.7",
    "«Iritsi ginenean jada itxita zegoen». Eutsi aurrekotasunari. «Iritsi [ginenerako], itxita zegoen».",
    "ginenetik",
    "ginen arte",
    "Muga hartara heltzean aldaketa egina zegoen. Ginenetik aukerak hasiera emango luke."
   ],
   [
    "6.3.8",
    "«Presaka ibili da, baina ez da garaiz iritsi». «Presaka [ibili arren], ez da garaiz iritsi».",
    "ibili denez",
    "ibili beharrean",
    "Kontrastea mantentzen da. Kausak eta ordezkapenak beste esanahi bat emango lukete."
   ],
   [
    "6.3.2",
    "«Etxean al dago? Ez dakit». «Ez dakit etxean [dagoen]».",
    "dagoela",
    "dagoelako",
    "Jatorrizko galderak erantzunik gabe jarraitzen du. Zehar-galderak -en darama."
   ],
   [
    "6.3.5",
    "«Gonbidapenik gabe ez zara sartuko». «Gonbidapenik [ez baduzu], ez zara sartuko».",
    "baduzu",
    "izan arren",
    "Bi ezezkoak gorde behar dira. Lehenengoa baldintzari dagokio eta bigarrena ondorioari."
   ],
   [
    "6.3.7.5",
    "«Bisitara datorren bakoitzean loreak ekartzen ditu». «Bisitara datorren [guztietan] ekartzen ditu loreak».",
    "lehen aldian",
    "egun bakarrean",
    "Ohituraren maiztasuna gorde da. Ez da behin bakarrik gertatu."
   ],
   [
    "6.2.4.2",
    "«Iñigok egin du, eta ez Anek». «Ez du Anek egin, [Iñigok baizik]».",
    "Iñigok ere bai",
    "Iñigok ordea ez",
    "Ezeztatutako egilearen ordez beste bat jarri behar da. Erantsi beharrean zuzendu egin dugu."
   ]
  ],
  "tasks": [
   {
    "title": "Beste era batera",
    "oral": false,
    "lead": "Berridatzi hiru esaldiak. Erabili, hurrenez hurren, «arren», «-nerako» eta zehar-galdera. Gorde jatorrizko esanahia.",
    "text": "1. Hotz handia egiten zuen, baina kanpora atera ginen.\n2. Iritsi nintzenean bilera hasia zen jadanik.\n3. Nor etorriko da? Ez dakigu.",
    "model": "1. Hotz handia egin arren, kanpora atera ginen.\n2. Iritsi nintzenerako, bilera hasia zen.\n3. Ez dakigu nor etorriko den.",
    "checks": "Onargarriak dira beste formulazio batzuk ere. Alderatu denbora, pertsona eta lotura logikoa.",
    "criteria": [
     "Kontzesioa gorde dut",
     "Aurrekotasuna adierazi dut",
     "Zehar-galdera osatu dut"
    ]
   },
   {
    "title": "Igerilekuko eztabaida",
    "oral": true,
    "lead": "Azaldu bi ikuspegiak zeure hitzekin. Defendatu erdibide bat eta erantzun balizko kritika bati.",
    "text": "Auzokideek ordutegia luzatzea nahi dute. Langileek atsedenaldia galtzeko kezka dute. Ez dago kontratazio berririk egiteko aurrekonturik.",
    "model": "Alde batetik, berandu irteten direnek ez dute igerian egiteko tarterik. Bestetik, ezin diegu langileei lanaldia luzatu. Bi egunez beranduago ireki eta beranduago ixtea probatuko nuke. Goizeko erabiltzaileek aukera gutxiago izango lukete, egia da. Horregatik, jende gutxien dabilen bi goizak aukeratuko nituzke.",
    "checks": "Aipatu proposamenak nor kaltetuko lukeen ere. Horrek erantzun zehatzagoa ematen laguntzen du.",
    "criteria": [
     "Bi jarrerak bereizi ditut",
     "Kontratazio muga errespetatu dut",
     "Kritikari erantzun diot"
    ]
   }
  ]
 }
]);
