'use strict';
const BatuData = (() => {
const media=[
 [
  "A2",
  "Mutrikuko jaiak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/A2/A2_1_ariketa.mp3",
  "Nongo festak dira? Zer janari aipatzen dute?",
  "Mutriku · berdela"
 ],
 [
  "A2",
  "Asiako bidaia",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/A2/A2_2_ariketa.mp3",
  "Zenbat herrialde bisitatu ditu? Zerk erakartzen du?",
  "34 herrialde · beste kulturak ezagutzea"
 ],
 [
  "A2",
  "Taloak eta liburuak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/A2/A2_3_ariketa.mp3",
  "Non izango da ikastaroa? Idatzi ordutegia.",
  "Ordizia · 09:30–11:30"
 ],
 [
  "B1",
  "Zelanda Berria bizikletaz",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B1/B1_1_ariketa.mp3",
  "Idatzi entzundako bi toki. Zer egin zuen protagonistak bakoitzean?",
  ""
 ],
 [
  "B1",
  "Izaskun Kortazar",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B1/B1_2_ariketa.mp3",
  "Idatzi elkarrizketatuaren bi datu eta egin beste galdera bat.",
  ""
 ],
 [
  "B1",
  "Zuhaitz Gurrutxaga",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B1/B1_3_ariketa.mp3",
  "Laburtu protagonistaren ibilbideko bi une.",
  ""
 ],
 [
  "B1",
  "Meatzarien etxea",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B1/B1_4_ariketa.mp3",
  "Deskribatu etxea eta bertako bizimodua bi esalditan.",
  "Trapagaran · etxe txiki eta xumeak"
 ],
 [
  "B2",
  "Landa-eremua",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B2/Euskara_B2_audioa_1_Landa_eremua.mp3",
  "Bereizi lekukotza bat eta iritzi orokor bat.",
  ""
 ],
 [
  "B2",
  "Zatiak eta gaiak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B2/Euskara_B2_audioa_2_Audio-zatiak.mp3",
  "Sailkatu zatiak gaiaren arabera. Idatzi bakoitzaren hitz gakoa.",
  ""
 ],
 [
  "B2",
  "Albiste laburrak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/B2/Euskara_B2_audioa_3_Albisteak.mp3",
  "Idatzi bi titular. Aipatu nork egin duen zer eta non.",
  ""
 ],
 [
  "C1",
  "Jasone Osoro",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/C1/C1_1ariketa_Jasone_Osoro.mp3",
  "Zer defendatu du elkarrizketatuak? Eman bere arrazoibidearen bi adibide.",
  ""
 ],
 [
  "C1",
  "Ahotsak eta iritziak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/C1/C1_2ariketa_AUDIO_ZATIAK.mp3",
  "Aukeratu bi hizlari. Zertan datoz bat? Zertan ez?",
  ""
 ],
 [
  "C1",
  "Albisteak",
  "https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/media/euskara/C1/C1_3ariketa_ALBISTEAK.mp3",
  "Laburtu albiste bat herritar bati. Zein datu egiaztatu beharko zenuke?",
  ""
 ]
];
const levels=['A1','A2','B1','B2','C1','C2'];
// The same encounter, six distinct jobs. Lower levels get shorter input, not a shorter timer alone.
const mini=[
 ['Ane portuan dago. Bankuan gutun-azal urdin bat dago. Barruan argazki erdi bat dago.','Zein koloretakoa da gutun-azala?','Urdina','Gorria','Beltza','Urdina da gutun-azala. Zer koloretakoa da itsasoa?','Kaixo, Ane! Hau zurea da?'],
 ['Mutikoak koilara bat du eskuan. Hiru kolpe jo ditu. Aitonari deitu nahi dio.','Zer du eskuan?','Koilara bat','Argazki bat','Giltza bat','Zopa jateko tresna da koilara.','Kaixo! Non dago aitona?'],
 ['Ane eta biok bidean gaude. Lainoa dago. Ez dugu itsasargia ikusten.','Zer dago bidean?','Lainoa','Txakur bat','Auto bat','Lainoa dagoenean, ez da urrutira ondo ikusten.','Non dago itsasargia?'],
 ['Aneren ama kaian dago. Argazkiaren beste erdia dauka.','Nork dauka beste erdia?','Aneren amak','Joxek','Anek','Nor? Ama. Nork? Amak.','Hau da beste erdia?'],
 ['Zazpiak dira. Zortzietan plazan abestuko dugu.','Non abestuko dugu?','Plazan','Etxean','Itsasoan','Non? Plazan. Nora? Plazara.','Zortzietan, plazan. Ados?'],
 ['Joxe eta Aneren ama plazan daude. Elkarrekin abesten dute. Orain zure txanda da.','Zer egiten dute?','Abestu','Igeri egin','Lo egin','Abestu eta kantatu esanahi bereko aditzak dira.','Nik ere abestu nahi dut!']
];
const angles=[
 ['Pista bat eskatu','Esan zer aurkitu duzun eta eskatu laguntza.','Kaixo! … Non dago …?','Agurtu eta galdera bat egin.'],
 ['Laguna gidatu','Esan lagun bati non zauden eta zer gertatu berri den.','Hemen nago, … aurrean. Duela gutxi …','Esan non zauden eta zer gertatu den.'],
 ['Gertatutakoa kontatu','Kontatu zer gertatu den eta eskatu entzuleari laguntza.','Hasieran … Gero … Horregatik …','Lotu bi gertaera eta itxi galdera batekin.'],
 ['Bi aukera alderatu','Alderatu bi aukera, hautatu bat eta erantzun zalantza bati.','Alde batetik … Bestetik … Nik, hala ere, …','Eman hautatzeko irizpide bat eta erantzun objekzioari.'],
 ['Irratiko kronika','Egin kronika labur bat. Bereizi ikusitakoa, entzundakoa eta oraindik argitu gabe dagoena.','Lekukoaren arabera, … Dena den, ezin da ziurtatu …','Adierazi informazioaren jatorria eta saihestu egiaztatu gabeko baieztapenak.'],
 ['Editorearen mahaia','Eman gertaeraren bi bertsio. Prestatu artxiboko ohar zehatza eta entzulea erakarriko duen irrati-sarrera.','Dokumentatuta dago … Hortik aurrera, ordea, …','Eutsi ziurtasun-maila berari, erritmoa eta erregistroa aldatuta.']
];
const challenge=[
 ['Zein da gutuna Anerena dela esatearen arazoa?','Anek begiratu egin dizu, baina horrek ez du jabetza frogatzen.','Itsasoa entzuterik ez du Anek.','Argazkia bi zatitan egoteak hartzailea baztertzen du.','Begirada gertakaria da. Jabetza, oraingoz, hipotesia.'],
 ['Aitonaz ari dela, zergatik litzateke desegokia «hil zenetik» esatea?','Urrun bizi dela dio. Ahotsaren aipamenak ez du heriotza adierazten.','Mutikoak ez du sekula haren ahotsa entzun.','Grabazioa noizkoa den esan du.','«Urruti bizi da» eta «besterik ez» bereizi behar dira.'],
 ['Zer iradokitzen du espazioaren deskribapenak?','Ahotsen banaketak elkarrizketa bat iradokitzen du.','Lainoak kantua betiko isilarazi du.','Anek eman du abestiaren bertsio osoa.','Batek goitik eta besteak behetik erantzuten zuten.'],
 ['Zer dakar «Bazen garaia!» esateak?','Aspaldiko itxaronaldia amaitu dela adierazten du.','Ordua jakiteko eskaera da.','Argazkia itzultzeko epea zehazten du.','Hogeita hamar urteko itxaronaldiak argitzen du esamoldea.'],
 ['Zer gezurtatzen du telefonoaren xehetasunak?','Hutsik ez egiteak aurrez aurre egotea eskatzen duela.','Urtero egun berean kantatzen dutela.','Aurten elkartzeko gogoa dutela.','Parte hartzea eta bertan egotea ez dira gauza bera.'],
 ['Zer esanahi hartzen du gutunaren hartzaileak amaieran?','Entzuleak egile ere bihurtzeko aukera du.','Hartzailea beti da pertsona bera.','Abestiaren hitzak ezin dira aldatu.','«Gaur zuk» esatean tradizioa luzatzeko ardura ematen dizu Joxek.']
];
const shift=[
 ['Giltza bat aurkitu duzu.','Kaixo! Zurea da giltza?','Eta gorria bada?'],
 ['Aitona urrun bizi da. Nola hitz egiten duzue?','Astero deitzen diot telefonoz.','Eta telefonorik gabe?'],
 ['Lainoa itzuli da. Bidea itxita dago.','Itxarongo dugu hemen, lainoa altxatu arte.','Ezin gara luzaroan gelditu.'],
 ['Familiarteko argazki bat erakutsi nahi duzu.','Argitaratu aurretik baimena eskatuko nieke.','Eta norbait ados ez badago?'],
 ['Kantaldia ordubete aurreratu dute.','Zazpietan hasiko da, zortzietan beharrean.','Zer egingo dugu berandu datozenekin?'],
 ['Zurea da azken lerroa.','Bien artean, joan eta etorriko hitzak.','Nori utziko diozu hurrengo bertsoa?']
];
// A prompt, a plausible response, a new turn and a way to check the second response.
const talk=[
 ['Kafetegian','Egun on! Zer hartuko duzu?','Kafe bat, esnearekin, mesedez.','Eta jateko?','Pintxo bat ere bai, eskerrik asko.','Edariaz gain beste zerbait eskatu duzu?','Orain, eskatu ura.'],
 ['Bihar elkartuko gara?','Seietan geratuko gara geltokian?','Bai, seietan ondo datorkit.','Barkatu, autobusa zazpietan iritsiko da.','Orduan, zazpietan ikusiko dugu elkar geltokian.','Ordu berria eta lekua baieztatu dituzu?','Orain aldatu lekua ere.'],
 ['Entrenamendua','Zergatik ez zinen etorri atzo?','Lana berandu amaitu nuen eta azken autobusa galdu nuen.','Nola antolatuko gara hurrengoan?','Lana luzatzen bada, aurretik abisatuko dizut.','Azaldu arrazoia eta proposatu irtenbidea.','Eman azalpena taldeko entrenatzaileari.'],
 ['Kanpoko zinema','Zinema aire zabalean egitea proposatu dute. Zer deritzozu?','Ideia polita da, baina ordezko leku bat beharko genuke.','Aretoa alokatzea garestiegia da.','Kiroldegia erabiliko bagenu, gastua txikiagoa izango litzateke.','Erantzun kostuari eta azaldu alternatiba.','Jakinarazi azken proposamena auzokideei.'],
 ['Taldeak ordua aldatu du','Seietan elkartzeko eskatu digute, baina bi familiak ezin dute. Zer egin?','Beroketa elkarrekin egitea komeni da. Hala ere, lanetik berandu ateratzen direnentzat tarte bat aztertuko nuke.','Salbuespenak eginez gero, nola ziurtatuko dugu denok arau bera dugula?','Irizpide bera erabiliko nuke kasu guztietan. Oraingoz proposamena da, klubak berretsi behar baitu.','Bereizi beharra eta proposamena. Zehaztu azken erabakia nori dagokion.','Laburtu eztabaida familien taldean, inor seinalatu gabe.'],
 ['Izenburuaren muga','Inkestatuen erdiek autobusa maizago erabiltzen dute. «Herriak autoa baztertu du» jarriko dugu?','Laginari eta galderari begiratu beharko genieke. Autobusa maizago hartzeak ez dakar ezinbestean autoa uztea.','Ñabardura guztiekin ez da inor bigarren lerrora iritsiko.','«Autobusak lekua irabazi du inkestatuen artean» proposatuko nuke. Azpitituluan, berriz, argituko nuke zer neurtu dugun.','Eutsi datuaren esparruari eta eskaini goiburu erakargarri bat.','Aldatu tonua. Aurkeztu ondorioa mugikortasun-batzordearen aurrean.']
];
const exams={
 HABE:['HABE','C1','Irakurmena · Idazmena · Entzumena · Mintzamena','https://www.habe.euskadi.eus/c1-maila-deialdi-irekia/webhabe00-edukiak/eu/','Auzoko irratiak zuzeneko saioak grabatu nahi ditu. Idatzi 300 hitzeko iritzi-artikulua. Gehitu bi ikuspegi, kasu zehatz bat eta entzuleei egindako proposamen bat.','Zuzeneko saioak ala grabazioak? Azaldu zure jarrera. Orain erantzun entzuleari. «Dena grabatuz gero, jendeak ez du hitz egingo».',300,90],
 IVAP:['IVAP','C1','Herritarrei idatzi · Elkarrizketa · Irakurmena','https://www.ivap.euskadi.eus/informacion/3-heko-azterketa-ereduak/webivap00-a3heere/eu/','Kultura-etxea bi astez itxita egongo da lanengatik. Ikasgela zabalik dago liburutegian. Idatzi elkarteei. Zehaztu eragina, ordezko lekua eta nola aurkeztu eskaerak.','Azaldu aldaketa erabiltzaile bati. «Erreserba egina dut eta ez dut beste aretorik nahi». Eskaini bi irtenbide.',180,35],
 EGA:['EGA · Nafarroa','C1','Atariko proba · Proba idatzia · Ahozkoa','https://www.educacion.navarra.es/eu/web/dpto/alumnos/aprende-idiomas/ega','Herriko dendarien eta bizilagunen iritziak bildu dituzu. Batzuentzat oinezkoen eremuak bezeroak erakartzen ditu. Besteek zamalanak zaildu direla diote. Garatu argudio-testua eta proposatu akordioa.','Eztabaidatu ea erdigunetik autoak kendu behar diren. Beste hautagaiak adinekoen joan-etorriak aipatu ditu. Jaso haren kezka, eta erantzun.',250,45],
 EOI:['EOI · HEO','C1','Ulermena · Ekoizpena · Bitartekotza','https://www.euskadi.eus/contenidos/informacion/dic6_modelos_de_examen/es_def/index.shtml','Udako ordutegia aldatu da. Astelehenetik ostiralera 08:00–14:00, astearteetan 18:00–20:00 ere bai. Tailerrak erreserba behar du, erakusketak ez. Asteazken arratsaldean etorri nahi duen lagunari idatzi. Hautatu behar duen informazioa eta eskaini beste aukera bat.','Ahozko bitartekotza. Azaldu aurreko oharra goizez lan egiten duen eta tailerrera joan nahi duen senide bati. Bereizi ordutegia eta izena ematea.',100,25],
 EEP:['EGAk · Iparraldea','C1','Ulermena · Sintesia · Ahozko azalpena','https://www.mintzaira.fr/fileadmin/documents/Euskara_Gaitasun_Egiaztapen_Dispositiboa/EGAkC1_2025/2025_C1_Azterk_eredu_E.pdf','Iparraldeko bi elkartek gazteen aisialdia elkarlanean antolatu nahi dute. Batek herriz herriko emanaldiak nahi ditu, besteak egoitza bakarra. Egin bi ikuspegien sintesia eta proposatu formula bat.','Azaldu proposamena bi elkarteen aurrean. «Herri txikiek zer irabaziko dute?»',200,40],
 PROF:['Osakidetza','B2–C1','Osasun arloko praktika · Harrera eta koordinazioa','', 'Harrera-ordua aldatu da ostegunean. Goizeko bederatzietako taldeak hamaiketan etorri behar du, eta ezin duenak harrerara deitu. Idatzi ohar argia, inoren daturik eman gabe.','Erabiltzaile batek ez du aldaketa ulertu. Azaldu hitzordua eta egiaztatu ea beste ordua ondo datorkion.',80,15]
};
const cues=[
 ['Ane Gasteizen bizi da.','Kalea gurutzatu eta okindegian sartu da.','Non bizi da Ane?','Gasteizen','Bilbon','Getarian','Non bizi da? Gasteizen.'],
 ['Aurten igandean egingo dugu bazkaria, ez larunbatean.','Bakoitzak plater bat ekarriko du.','Noiz izango da bazkaria?','Igandean','Larunbatean','Ostiralean','Igandean izango da bazkaria. Larunbata baztertu dute.'],
 ['Kiroldegiko teilatua konpontzen ari dira.','Entrenamendua atzeratu beharrean, frontoira eraman dute.','Zer aldatu dute?','Lekua','Eguna','Taldea','Entrenamendua beste leku batera eraman dute.'],
 ['Ordutegia luzatu dute eta sarrera gehiago saldu dira.','Aste berean doako garraioa ere jarri dute.','Zer ezin da ondorioztatu?','Ordutegia dela igoeraren arrazoi bakarra','Bi aldaketa egin direla','Sarrera gehiago saldu direla','Bi faktore aldatu dira batera. Ez dago kausa bakarra zehazterik.'],
 ['Bilkuraren aktak ez du egutegia berretsi.','Idazkariak zirriborroa hilaren 20rako zabaltzeko konpromisoa hartu du.','Zer esan dezake bozeramaileak?','Hilaren 20rako proposamen bat helaraziko dute','Egutegia hilaren 20an sartuko da indarrean','Bilera bertan behera geratu da','Zirriborroa zabaltzea eta egutegia onartzea ez dira baliokideak.'],
 ['Artxiboak bi agiri jaso ditu. Batak 1912ko jaialdia aipatzen du.','Besteak, datarik gabeak, antzeko oholtza erakusten du. Bigarrena lehenaren karpetan egotea da lotura bakarra.','Zein ohar litzateke zehatzena?','Data esleitzeko ez da aski artxiboko kokapena','Bi agiriek jaialdi bera dokumentatzen dute','Bigarrena nahitaez berriagoa da','Dokumentuak elkarrekin gorde izanak ez du garaikidetasuna frogatzen.']
];
return {media,levels,mini,angles,challenge,shift,talk,exams,cues};
})();
