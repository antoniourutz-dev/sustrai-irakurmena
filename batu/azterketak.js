'use strict';
// Original practice scenarios. Each reading is followed by writing and a two-turn oral task.
const Saiakerak=Object.freeze({
 "HABE": [
  "Zuzenekoa ala grabazioa?",
  "Auzoko irratiak zuzeneko saioak grabatzea proposatu du. Inkestari erantzun dioten 60 entzuleetatik 42k berriz entzun nahi lituzkete saioak. Bi gonbidatuk, ordea, ez dute nahi beren hitzak testuingurutik kanpo zabaltzea. Zuzendaritzak hilabeteko proba egitea aztertuko du ostegunean.",
  [
   "Zein titular dator bat datuekin?",
   "Inkestan parte hartu duten gehienek saioak berriz entzun nahi dituzte.",
   "Auzotar guztiek grabazioak nahi dituzte.",
   "Irratiak betiko utzi ditu zuzeneko saioak.",
   "Erantzun duten 60 lagunei buruzko datua da. Ezin da auzo osora zabaldu."
  ],
  [
   "Zer dago oraindik erabakitzeko?",
   "Proba egingo den ala ez.",
   "Inkestari zenbatek erantzun dioten.",
   "Bi gonbidatuek kezkarik baduten.",
   "Aztertuko du esateak ez du esan nahi dagoeneko onartu duenik."
  ],
  [
   "Hautatu kontrastea gordetzen duen laburpena.",
   "Entzule askok grabazioak nahi dituzte. Gonbidatu batzuek, aldiz, eragozpenak dituzte.",
   "Gonbidatuek eragozpenak dituzte. Horregatik nahi dituzte entzuleek grabazioak.",
   "Entzuleek ez dute grabaziorik eskatu, gonbidatuek ere ez.",
   "Aldiz lokailuak bi jarrerak kontrajartzen ditu, kausarik iradoki gabe."
  ],
  "Prestatu entzuleentzako proposamen bat. Zer grabatuko zenuke eta zer utziko zenuke zuzeneko saioan bakarrik?",
  "Dena grabatuz gero, nork hitz egin nahiko du?",
  "Aldez aurretik adostuko nuke zati bakoitza nola erabiliko den. Zuzeneko elkarrizketa bat egin liteke, adibidez, grabazioa argitaratu gabe.",
  [
   "Inkestaren mugak azaldu ditut",
   "Bi ikuspegiak jaso ditut",
   "Proposamen zehatza egin dut"
  ]
 ],
 "IVAP": [
  "Aretorik gabe",
  "Kultura-etxea bi astez itxita egongo da, obrak direla eta. Liburutegiko ikasgelak irekita jarraituko du. Elkarteek udalaren webgunean eska dezakete ordezko aretoa ostiralera arte. Aurrez egindako erreserbak ez dira automatikoki aldatuko. Harreran laguntza emango zaie eskaera linean egiterik ez dutenei.",
  [
   "Zer egin behar du lehendik erreserba duen elkarteak ordezko aretoa behar badu?",
   "Eskaera egin epearen barruan.",
   "Itxaron aldaketa automatikoari.",
   "Obrak amaitu arte itxaron, ezinbestean.",
   "Aurreko erreserba ez da automatikoki lekualdatzen."
  ],
  [
   "Zein da hartzailearentzako ohar argiena?",
   "Ordezko aretoa behar baduzue, eskatu ostiralera arte udalaren webgunean.",
   "Egokitzat jotzen diren izapideak egingo direla jakinarazten da.",
   "Hurrengo egunetan emango da epearen berri.",
   "Ekintza, epea eta bidea zehazten dira."
  ],
  [
   "Zein da laguntza eskatzeko bidea?",
   "Harrerara jotzea.",
   "Liburutegiko ikasgela ixtea.",
   "Erreserba zaharra bertan behera uztea besterik gabe.",
   "Harreran laguntza eskaintzen dute eskaera linean egiteko."
  ],
  "Azaldu egoera aretoa aurrez erreserbatu duen elkarteko arduradunari.",
  "Webgunea erabiltzen ez badakit, erreserbarik gabe geratuko naiz?",
  "Ez. Harreran lagunduko dizugu eskaera egiten. Gogoratu epea ostiralean amaitzen dela. Eskaera egiteak ez du berez aretoa bermatzen.",
  [
   "Itxieraren eragina argitu dut",
   "Epea eta bidea eman ditut",
   "Laguntza eskaini dut, bermerik asmatu gabe"
  ]
 ],
 "EGA": [
  "Oinezkoen kalea",
  "Hiru hilabetez autoen zirkulazioa mugatu dute herriko kale nagusian. Dendarien elkarteak erosle gehiago sumatu ditu, salmenten daturik eman ez badu ere. Banatzaileek bi orduko tartea eskatu dute goizean zamalanetarako. Auzo elkarteak adinekoen joan-etorriak bermatzeko eskatu du. Neurria behin betiko bihurtzea aztertzen ari da udala.",
  [
   "Zer esan nahi du «erosle gehiago sumatu dituzte» esaldiak?",
   "Dendariek erosle gehiago antzeman dituzte.",
   "Dendariek salmentak zenbatu eta igoera frogatu dute.",
   "Erosleek ordutegia luzatzeko eskatu dute.",
   "Sumatu eta antzeman hurbileko aditzak dira hemen. Inpresioa ez da salmenten neurketa."
  ],
  [
   "Zein berridazketak eusten dio jatorrizko esanahiari?",
   "Salmenten daturik eman ez arren, erosle gehiago sumatu dituzte.",
   "Salmenten datuak eman dituztenez, erosle gehiago sumatu dituzte.",
   "Salmenten datuak eman arte ez dute erosle gehiagorik sumatu.",
   "Ez badu ere eta ez arren egiturek kontzesioa adierazten dute."
  ],
  [
   "Osatu esaldia. «Udalak neurriari eutsiko ___, zer eskatuko zenuke?»",
   "balio",
   "balu",
   "balitz",
   "Eutsi aditzarekin zeri esaten dugu. Udalak neurriari eusten dio → eutsiko balio."
  ],
  "Defendatu edo auzitan jarri kalea oinezkoentzat uzteko proposamena. Erabili testuko datu bat eta adibide bat.",
  "Eta mugitzeko zailtasunak dituztenek zer egin behar dute erdigunera joateko?",
  "Kezka hori bidezkoa da. Oinezkoen eremua mantenduko nuke, baina behar dutenentzako sarbidea eta zamalanetarako ordutegia bereiz araututa.",
  [
   "Inpresioa eta datua bereizi ditut",
   "Bestearen kezka neure hitzez jaso dut",
   "Salbuespen zehatz bat proposatu dut"
  ]
 ],
 "EOI": [
  "Goizez ezin",
  "Udako ordutegia. Astelehenetik ostiralera 08:00etatik 14:00etara. Asteartean 18:00etatik 20:00etara ere bai. Erakusketarako sarrera librea da. Tailerrerako telefonoz erreserbatu behar da. Zure lagunak goizero egiten du lan eta asteazken arratsaldean tailerrera joatea proposatu dizu.",
  [
   "Zer aukera eskainiko diozu lagunari?",
   "Astearte arratsaldean joatea.",
   "Asteazken arratsaldean joatea.",
   "Edozein goizetan joatea.",
   "Asteartea da zabalik dagoen arratsalde bakarra eta lagunak goizez lan egiten du."
  ],
  [
   "Zer egin behar du tailerrera joan aurretik?",
   "Telefonoz erreserbatu.",
   "Erakusketarako txartela erosi.",
   "Asteazkeneko ordutegia baieztatu besterik ez.",
   "Erreserba tailerrari dagokio, ez erakusketari."
  ],
  [
   "Zein mezuk egokitzen dio informazioa hartzaileari?",
   "Asteazkenean itxita egongo da arratsaldez. Asteartean joan gaitezke seietatik zortzietara, aurrez deituta.",
   "Goizeko ordutegia 08:00etatik 14:00etara da. Besterik ez.",
   "Erakusketa ikusteko ere ezinbestekoa da deitzea.",
   "Bitartekotzan hartzaileak erabakia hartzeko behar duena hautatzen dugu."
  ],
  "Azaldu aukera egokia zure lagunari, jatorrizko oharra hitzez hitz itzuli gabe.",
  "Eta tailerrera joan beharrean erakusketa ikusi nahi badut?",
  "Erakusketarako sarrera librea da. Ez duzu horretarako deitu behar. Arratsaldez asteartean bakarrik joan gaitezke.",
  [
   "Hartzailearen ordutegia errespetatu dut",
   "Bi jardueren baldintzak bereizi ditut",
   "Nire hitzekin azaldu dut"
  ]
 ],
 "EEP": [
  "Herriz herri",
  "Lehen elkarteak egoitza bakarra nahi du, tresnak eta hezitzaileak toki berean biltzeko. Bigarrenak dio gazte batzuk ezin direla hara iritsi azken autobusa goizegi ateratzen delako. Bi elkarteak prest dira hiru hilabeteko saioa elkarrekin egiteko, baldin eta gastuak nola banatu adosten badute.",
  [
   "Zein da bigarren elkartearen kezka nagusia?",
   "Gazte batzuek joan-etorria egiteko duten zailtasuna.",
   "Hezitzailerik ez izatea.",
   "Tresna guztiek matxura izatea.",
   "Azken autobusaren ordutegia da emandako oztopoa."
  ],
  [
   "Zer dute adosteko?",
   "Gastuen banaketa.",
   "Gazteen izenak.",
   "Zein elkarte desegingo den.",
   "Baldin eta egiturak bete beharreko baldintza ezartzen du."
  ],
  [
   "Aukeratu sintesirik zehatzena.",
   "Baliabideak biltzea eta sarbidea erraztea uztartu nahi dituzte.",
   "Biek baztertu dute elkarrekin aritzea.",
   "Biek onartu dute egoitza bakarra behin betiko.",
   "Bi proposamenen helburuak biltzen ditu, adostasunik asmatu gabe."
  ],
  "Aurkeztu bi elkarteei urrats egingarri bat, bakoitzaren kezka jasoz.",
  "Herri txikiek zer irabaziko dute?",
  "Oinarrizko tresnak egoitzan bilduko genituzke. Saio batzuk herriz herri eskainita, azken autobusaren mende dauden gazteek ere parte har lezakete.",
  [
   "Bi iturriak uztartu ditut",
   "Adostutakoa eta baldintza bereizi ditut",
   "Herri txikien kezka argitu dut"
  ]
 ],
 "PROF": [
  "Harrerako oharra",
  "Ostegunean goizeko bederatzietan etortzekoak ziren erabiltzaileak hamaiketan hartuko ditugu. Gainerako hitzorduek ez dute aldaketarik. Ordu berrian etortzerik ez dutenek harrerara deitu behar dute. Ohar orokorrean ez jarri izenik.",
  [
   "Nori dagokio aldaketa?",
   "Ostegunean bederatzietako hitzordua zutenei.",
   "Osteguneko erabiltzaile guztiei.",
   "Hamaiketako hitzordua zutenei soilik.",
   "Hasierako orduak zehazten du zein talderi dagokion."
  ],
  [
   "Zein da taldeari bidaltzeko mezurik egokiena?",
   "Ostegunean, bederatzietan beharrean, etorri hamaiketan, mesedez.",
   "Gaurko hitzordu guztiak bertan behera gelditu dira.",
   "Deitu pertsona guztien izenak jakiteko.",
   "Eguna, aurreko ordua eta berria ematen ditu, izenik gabe."
  ],
  [
   "Zer esan ordu berrian etortzerik ez duenari?",
   "Deitu harrerara, mesedez.",
   "Etorri hurrengo egunean abisatu gabe.",
   "Zure hitzordua galdu duzu.",
   "Oharrak harremanetarako bidea bakarrik ematen du."
  ],
  "Azaldu zer aldatu den. Egiaztatu erabiltzaileak ordua ondo ulertu duela.",
  "Orduan, ostiralean hamaiketan joango naiz, ezta?",
  "Ostegunean da, hamaiketan. Eguna ez da aldatu. Ondo datorkizu? Hala ez bada, deitu harrerara, mesedez.",
  [
   "Talde egokia identifikatu dut",
   "Aldaketa argi esan dut",
   "Ulermena egiaztatu dut"
  ]
 ]
});
