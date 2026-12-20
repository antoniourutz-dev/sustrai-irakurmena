'use strict';
// Original HitzBira lessons. Numeric locators refer to the 2012 third edition.
const HBGramatika=Object.freeze({
 lessons:[
  ["aurkeztu","A1","4.7.7",557,"Nor naiz eta non nago?","Aurkezteko, esan nor zaren. Kokatzeko, esan non zauden. Lehenengoan IZAN aditza erabiliko dugu. Bigarrenean, EGON.","Ni June *naiz*.","Ni plazan *nago*.","Aldatu pertsona. Zu June zara. Zu plazan zaude. Nor zaren eta non zauden bereizi dituzu.","Kaixo! Ni Peru [naiz].",["nago","da"],"Esan nor zaren eta non zauden orain.","izan egon da naiz zara dago aurkezpena"],
  ["artikulua","A1","2.4.1.1",138,"Kafe bat ala kafea?","Zerbait lehen aldiz aipatzeko, bat erabil dezakezu. Solaskideak badakienean zein den, askotan nahikoa da -a.","*Kafe bat* nahi dut, mesedez.","Oso bero dago *kafea*.","Bigarren esaldian, eskatu duzun kafeaz ari zara. Amaierako -a izenari lotuta idazten da.","Katilukada bakarra eskatu «bat» erabiliz. «[Te bat], mesedez».",["Tea","Teak"],"Eskatu edari bat. Gero, esan nolakoa den.","mugatzailea bat batzuk zehaztua"],
  ["erakusleak","A1","2.4.1.2",148,"Hau, hori ala hura?","Hurbil daukazuna seinalatzeko, erabili hau. Solaskidearen ondokoa aipatzeko, hori. Urrunekoa aipatzeko, hura.","Nire eskuko giltza *hau* da.","Zure ondoko giltza *hori* da.","Izenarekin batera ere erabil daitezke. Giltza hau, giltza hori eta giltza hura. Ez gehitu beste artikulurik.","Nire eskuan daukadan liburu [hau] da nirea.",["horiek","haiek"],"Aukeratu hiru objektu. Erakutsi non dagoen bakoitza.","erakusleak hau hori hura hauek horiek haiek"],
  ["nor-nork","A1","3.2.3",361,"Ane ala Anek?","Etorri aditzarekin, galdetu nor etorri den. Ekarri aditzarekin, galdetu nork ekarri duen zerbait. Erantzunak forma desberdina du.","*Ane* etorri da.","*Anek* ogia ekarri du.","Bigarren esaldiko -k horrek NORK adierazten du. Zer ekarri du Anek? Ogia. Begiratu bi aditzei ere. Ane etorri da. Anek ogia ekarri du.","Nork ireki du atea? [Anek] ireki du.",["Ane","Aneri"],"Egin bi esaldi zure izenarekin. Erabili iritsi eta ireki.","ergatiboa absolutiboa nor nork -k"],
  ["non","A1","3.2.9",382,"Non dago giltza?","Lekua esateko, erantzun NON galderari. Etxea hitzak etxean ematen du. Kutxa hitzak kutxan.","Giltza *etxean* dago.","Giltza *kutxa gorrian* dago.","Hitz bat baino gehiago badituzu, jarri leku-marka multzoaren azken hitzean. Kutxa gorria → kutxa gorrian.","Non dago mugikorra? [Poltsan] dago.",["Poltsara","Poltsatik"],"Ezkutatu gauza bat eta eman bi pista.","inesiboa non leku kasuak non nora nondik"],
  ["nora","A1","3.2.11",390,"Non zaude? Nora zoaz?","NON galderak lekua eskatzen du. NORA galderak, helmuga. Erreparatu aditzari ere.","*Etxean* nago.","*Etxera* noa.","Bi esaldietan, etxe bera da. Lehenengoan han zaude dagoeneko. Bigarrenean hara zoaz.","Nora zoaz? [Eskolara] noa.",["Eskolan","Eskolatik"],"Esan non zauden eta gero nora joango zaren.","adlatiboa non nora nondik"],
  ["nondik","A1","3.2.10",386,"Nondik zatoz?","Nondik galdetzean, bidearen hasiera edo igarobidea jakin nahi dugu. Hemen abiapuntua adieraziko dugu.","*Gasteiztik* nator.","*Bilbora* noa.","Lotu bi lekuak. Gasteiztik Bilbora noa. Abiapuntuaren marka -tik da adibide honetan, eta helmugarena -ra.","Nondik dator trena? [Donostiatik].",["Donostian","Donostiara"],"Aukeratu bi herri eta azaldu bidaia.","ablatiboa non nora nondik"],
  ["gustatu","A1","4.2.2.1",465,"Gustatzen zait ala zaizkit?","Zer gustatzen zaizu? Gauza bakarra bada, zait. Gauza bat baino gehiago badira, zaizkit. Bi erantzun horiek niri dagozkio.","Niri kantu hau gustatzen *zait*.","Niri bi kantu hauek gustatzen *zaizkit*.","Zeure gustuak azaltzeko, erabili zait edo zaizkit. Beste bati galdetzeko, erabili zaizu edo zaizkizu.","Niri sagarrak gustatzen [zaizkit].",["zait","zaizkizu"],"Aipatu gustuko duzun jaki bat eta gustuko dituzun bi fruta.","nor nori zaio komunztadura"],
  ["ordua","A1","8.2",921,"Zer ordu da? Zer ordutan?","Erlojuari begira, esan zer ordu den. Hitzordua jartzeko, adierazi noiz elkartuko zareten.","*Hirurak* dira.","*Hiruretan* elkartuko gara.","Ordu bata da. Ordu batean elkartuko gara. Ordu biak dira. Ordu bietan elkartuko gara.","Zer ordutan hasiko da filma? [Zazpietan].",["Zazpiak","Zazpi ordu"],"Begiratu erlojuari eta proposatu elkartzeko ordu bat.","orduak orduetan ordu erdiak"],
  ["ezezkoa","A1","5.2.4",666,"Nola esan ezetz?","Esaldi labur hauetan, jarri ez laguntzailearen aurrean. Ezezkoan laguntzailea eta aditz nagusia lekuz aldatu dira.","Ane *etorri da*.","Ane *ez da etorri*.","Ez eta da bereiz idazten dira. Antzera gertatzen da ikusi dut → ez dut ikusi bikotean.","Ez dut egin. Gaur ez [dut] bazkaria prestatu.",["naiz","zait"],"Esan atzo zer egin zenuen eta zer ez zenuen egin.","ez ezezko perpausa"],
  ["galdera","A1","5.1.1",635,"Nor, zer ala non?","Pertsona jakiteko, galdetu nor. Gauza jakiteko, zer. Lekua jakiteko, non. Erantzunak emango dizu pista.","*Nor* dago atean? Unai.","*Zer* dago mahai gainean? Ogia.","Atea eta mahaia lekuak dira. Hala ere, galderak pertsonari edo gauzari buruzkoak dira. Non dago Unai? Atean.","[Non] dago ogia? Mahai gainean.",["Nor","Nork"],"Egin hiru galdera gelan ikusten duzunari buruz.","galdetzaileak galderak"],
  ["agurra","A1","8.7.1",949,"Kaixo, Ane! Eta gero?","Elkarrizketa hasteko, agurtu. Amaitzeko, aukeratu hurrengo topaketari egokitzen zaion agurra.","*Egun on*, Ane!","*Bihar arte*, Ane!","Aneri zuzenean hitz egiten diozu. Horregatik, izena komaz bereizi dugu. Gero arte ere erabil dezakezu.","Bihar elkartuko zarete. Esan agur. «[Bihar arte], Iker!»",["Egun on","Kaixo"],"Grabatu bi lagunen agurra goizean eta arratsaldean.","agurrak deikia bokatiboa"],
  ["nori","A2","3.2.4",364,"Nori eman diozu mezua?","Mezuak hartzailea du. Hartzailea aipatzeko, erantzun NORI galderari. Laguntzailean ere ageri da hartzailearen arrastoa.","*Aneri* mezua bidali diot.","*Lagunei* mezua bidali diet.","Lehenengo esaldian hartzailea bakarra da. Bigarrenean bat baino gehiago dira. Mezua bera da. Horregatik darabilgu lehenengoan diot eta bigarrenean diet.","Nik [amari] argazkia erakutsi diot.",["ama","amak"],"Esan nori bidali diozun azken mezua. Ez aipatu benetako izenik.","datiboa eman dio die"],
  ["noren","A2","3.2.5",366,"Noren giltzak dira?","Giltzak norenak diren esateko, jarri jabea izenaren aurrean. Izena isilduz gero, gorde amaierako marka.","Hauek *Aneren giltzak* dira.","Giltza hauek *Anerenak* dira.","Zer dago isilik bigarren erantzunean? Giltzak. Giltza bakarra balitz, Anerena esango genuke.","Norenak dira bi poltsak? [Junerenak].",["Juneri","Junerekin"],"Aukeratu zure bi gauza eta lagun baten gauza bat. Esan norena den bakoitza.","genitiboa jabegoa -ren"],
  ["norekin","A2","3.2.7",373,"Norekin etorri zara?","Ekintza beste norbaitekin egin duzunean, erabili NOREKIN. Pertsona bakarra edo talde bat izan daiteke.","*Lagunarekin* etorri naiz.","*Lagunekin* etorri naiz.","Lehenengoan lagun bat dago zurekin. Bigarrenean, bi edo gehiago. Nirekin, zurekin eta gurekin ere sail berekoak dira.","Bi ahizpa ditut. Gaur biekin etorri naiz, nire [ahizpekin].",["ahizparekin","ahizpentzat"],"Proposatu plan bat eta esan norekin egingo duzun.","soziatiboa -rekin -ekin"],
  ["bizidunak","A2","3.2.18",414,"Medikuarengana ala anbulatoriora?","Helmuga pertsona denean, maiz -gana erabiltzen dugu. Eraikina bada, -ra. Bi bideek leku berera eraman zaitzakete.","*Medikuarengana* noa.","*Anbulatoriora* noa.","Lehenengoak norengana zoazen dio. Bigarrenak nora zoazen. Zu ikustera banoa, zuregana noa.","Zuregana noa. [Norengana] zoaz zu?",["Norekin","Norengandik"],"Esan eraikin baten izena eta han aurkituko duzun pertsona.","norengana -gana -rengana adlatiboa bizidunak"],
  ["partitiboa","A2","3.2.2",357,"Ez dago ogirik? Eta ogia?","Ogirik esatean, edozein ogiri buruz ari zara. Ogia esatean, solaskideak badaki zein ogi duzun gogoan.","Ez dago *ogirik*.","Ez dut *ogia* aurkitu.","Ezezkoa izan arren, bigarren esaldian ogi jakin bat bilatzen duzu. Partitiboa ez da ezezko guztietan nahitaezkoa.","Ez dago ogirik, eta ez dago [esnerik] ere. Erabili partitiboa.",["esnea","esneak"],"Galdetu dendan produktu bat baduten. Ondoren, galdetu produktu jakin baten prezioa.","partitiboa -(r)ik -rik -ik"],
  ["ohitura","A2","4.1.2",436,"Joan, joaten ala joango?","Atzoko ekintza amaitua, ohitura eta biharko asmoa bereiz ditzakezu aditzaren formarekin.","Atzo oinez *joan nintzen*.","Egunero oinez *joaten naiz*.","Bihar ere oinez joango naiz. Aditzaren formak eta denbora adierazten duen hitzak elkarri laguntzen diote.","Ohituraz ari naiz. Astelehenero igerilekura [joaten] naiz.",["joan","joango"],"Kontatu zer egin zenuen atzo, zer egiten duzun maiz eta zer egingo duzun bihar.","aspektua ohitura -tzen -ko geroaldia"],
  ["ari","A2","4.6.1",529,"Zer egiten ari zara?","Une honetan gertatzen ari dena adierazteko, lotu -tzen edo -ten amaierako forma eta ari izan.","Anek liburuak *irakurtzen ditu*.","Ane liburu bat *irakurtzen ari da*.","Ari da egiturarekin Ane erabili dugu. Ohitura adierazteko lehen esaldian, berriz, Anek eta ditu ageri dira.","Begira! Haurrak jolasten [ari dira].",["ari da","ari du"],"Begiratu leihotik eta kontatu zer gertatzen ari den.","ari izan aditz lokuzioa"],
  ["galdegaia","A2","5.2.2",662,"Zer erosi duzu? Non erosi duzu?","Galderako hitzaren lekuan jar dezakezu erantzun berria. Horrela, entzuleak badaki zer azpimarratzen ari zaren.","Zer erosi duzu? *Ogia* erosi dut.","Non erosi duzu? *Azokan* erosi dut.","Bi erantzunak laburtu daitezke. «Ogia» eta «Azokan» nahikoa izan daitezke elkarrizketan.","Non erosi duzu ogia? [Okindegian] erosi dut.",["Nik","Goizean"],"Erantzun galdera berri bati. «Noiz erosi duzu?»","galdegaia hitzen ordena"],
  ["konparatu","A2","2.7.3",309,"Handiagoa ala handiena?","Bi gauza alderatzeko, erabili baino eta -ago. Multzo bateko bat nabarmentzeko, erabili -ena.","Plaza hau bestea baino *handiagoa* da.","Hau da auzoko plazarik *handiena*.","Lehenengoan bi plaza alderatu ditugu. Bigarrenean auzoko plaza guztiak hartu ditugu kontuan.","Bi bide hauek alderatu ditut. Hau bestea baino [laburragoa] da.",["laburrena","laburra"],"Alderatu bi kale eta aukeratu herriko kalerik politena.","konparazioa konparatiboa superlatiboa -ago -ena"],
  ["ordena-denbora","A2","6.3.7.1",779,"Zer egin duzu lehenengo?","Baino lehen eta ondoren erabilita, argi utz dezakezu gertaeren hurrenkera.","Etxetik *irten baino lehen*, giltza hartu dut.","Giltza *hartu ondoren*, etxetik irten naiz.","Bi esaldietan giltza hartu duzu lehenengo. Esaldiko hurrenkera aldatu da. Lehen ekintza bera da bietan.","Lehenengo afaldu dut eta gero deitu dizut. Afaldu [ondoren] deitu dizut.",["baino lehen","aurretik"],"Kontatu goizeko bi ekintza bi ordenatan, esanahia aldatu gabe.","denborazkoak aurretik ostean baino lehen"],
  ["maiztasuna","A2","8.1.6",907,"Astean bitan ala bi astean behin?","Begiratu zer zenbatzen duzun. Astean bitan esatean, bi aldiz egiten duzu zerbait astero. Bi astean behin esatean, hamalau egunetik behin egiten duzu.","*Astean bitan* joaten naiz entsegura.","*Bi astean behin* egiten dugu bilera.","Jarri hitzordu bakoitza egutegian. Bi astean lau entsegu eta bilera bakarra izango dituzu.","Asteartero eta ostegunero entrenatzen naiz. Beraz, [astean bitan].",["bi astean behin","astean behin"],"Esan zenbat aldiz egiten dituzun bi jarduera.","maiztasuna noizero zenbatetan behin bitan"],
  ["helburua","A2","4.8.3.3",581,"Zertara joan zara?","Mugimenduaren helburua adierazteko, erabili -tzera edo -tera. Lekua eta helburua batera ere esan daitezke.","Okindegira ogia *erostera* joan naiz.","Okina ogia *egiten* ari da.","Zertara joan zara? Erostera. Zertan ari da okina? Egiten. Galderak laguntzen du forma aukeratzen.","Liburutegira liburu bat [itzultzera] joan naiz.",["itzultzen","itzulita"],"Esan zein tokitara joango zaren gero eta zertara.","aditz izena zertara -tzera -tera"],
  ["mugagabea","B1","3.1.4",332,"Hiru ikaslek ala hiru ikasleek?","Kopurua bakarrik ematean, hiru ikaslek esango dugu. Zein hiru diren badakigunean, hiru ikasleek ere erabil dezakegu.","Gaur *hiru ikaslek* eskatu dute hitza.","Atzoko *hiru ikasleek* berriro hitz egin dute.","Bi esaldietan hiru lagun dira. Bigarrenean, atzoko talde jakinari egiten diogu erreferentzia. Kopurua bera ez da nahikoa mugatasuna erabakitzeko.","Erabili mugagabea. [Zenbat ikaslek] eman dute izena?",["Zenbat ikasleek","Zenbat ikaslei"],"Asmatu bi esaldi. Lehenengoan talde bat aurkeztu eta bigarrenean talde bera aipatu.","mugagabea mugatua zenbatzaileak"],
  ["nongo","B1","3.2.14",398,"Nongoa ala norena?","Nongo galderak leku batekiko lotura eskatzen du. Noren galderak, hemen, jabea. Biak izenaren aurrean joan daitezke.","*Herriko* etxea da.","*Amonaren* etxea da.","Herriko etxea amonarena izan daiteke. Era berean, orain izena isildu dezakezu. «Nongoa? Herrikoa».","Noren bizikleta da? [Auzoko lagunarena].",["Gasteizkoa","Plazan"],"Aurkeztu zure herriko leku bat eta esan nork erabiltzen duen.","leku genitiboa nongo noren -ko"],
  ["nor-nori-nork","B1","4.2.2.1",465,"Diot, dizkiot ala diet?","Galdera bi egin. Zer eman dut? Nori eman diot? Objektuaren kopurua eta hartzaileen kopurua bereizita adierazten dira.","Aneri bi sarrera eman *dizkiot*.","Lagunei sarrera bat eman *diet*.","Aneri sarrera bat eman diot. Bi laguni bi sarrera eman dizkiet. Aldatu datu bakarra aldi bakoitzean eta entzun laguntzailea.","Nik Aneri bi argazki erakutsi [dizkiot].",["diet","diot"],"Kontatu zer opari egin diezun bi laguni. Aldatu lehenik objektu kopurua, eta gero hartzaileena.","nor nori nork aditz laguntzailea komunztadura"],
  ["osagarriak","B1","6.3.1",725,"Zer esan du? Zer galdetu du?","Berri bat emateko, erabili -(e)la. Galdera zehar-estilora ekartzeko, erabili -(e)n. Berdin has daitezke bi esaldiak.","Bihar etorriko *dela* esan du.","Bihar etorriko *den* galdetu du.","Lehenengo esaldian badugu baieztapen bat. Bigarrenean galdera dago oraindik. Ez da galdera-ikurrik behar kontakizunaren amaieran.","«Non dago June?» Non [dagoen] galdetu dit.",["dagoela","dago"],"Bihurtu baieztapen bat eta galdera bat beste norbaiti kontatzeko moduko esaldi.","osagarriak -(e)la zehar galderak"],
  ["erlatiboa","B1","6.3.6.1",766,"Zein liburu? Atzo erosi nuena","Izen bat zehazteko, jarri azalpena izenaren aurrean eta lotu aditza -(e)n bidez. Azken kasu-marka esaldi nagusiak eskatuko du.","Atzo erosi *nuen liburua* ona da.","Atzo erosi *nuen liburuak* hiru atal ditu.","«Atzo erosi nuen» ez da aldatu. Izenak, ordea, perpaus nagusiko eginkizunari dagokion marka hartzen du. Zer da ona? Liburua. Zerk ditu hiru atal? Liburuak.","Zuk gomendatu [didazun] filma ikusi dut. Jatorrizko esaldia «zuk filma gomendatu didazu» da.",["didazula","didazu"],"Gomendatu azkenaldian irakurri duzun liburu bat, izenburua esan gabe.","erlatibozko perpausak erlatiboa -(e)n"],
  ["denbora","B1","6.3.7.4",785,"Iristen naizenean ala iritsi naizenean?","Erantsi -(e)nean adizkiari une bat zehazteko. «Naiz» adizkitik «naizenean» sortzen da. Aditzaren formak eta testuinguruak argitzen dute ohitura den ala behin gertatutakoa.","Etxera *iristen naizenean*, zapatak kentzen ditut.","Gaur etxera *iritsi naizenean*, ez zegoen inor.","Lehen esaldian behin eta berriro gertatzen den zerbait dago. Bigarrenean, gaurko une jakin bat.","Ohitura bat da. Goizero lanera [iristen naizenean], leihoa irekitzen dut.",["iritsi nintzenean","iritsiko naizela"],"Azaldu lantokira iristen zarenean egin ohi duzuna eta gaur gertatutako zerbait.","denborazkoak -nean -(e)nean"],
  ["kausa","B1","6.3.4",749,"Zergatik? Zertarako?","Kausak gertatutakoa azaltzen du. Helburuak, berriz, lortu nahi dena. Leihotik sartzen den aireak lagunduko dizu aldea ikusten.","Leihoa ireki dut, gelan bero *egiten zuelako*.","Leihoa ireki dut, gela *freskatzeko*.","Bigarren esaldiak ez du esaten gela benetan freskatu denik. Nire asmoa zein zen adierazten du.","Zertarako hartu duzu aterkia? Ez [bustitzeko].",["busti naizelako","busti nintzenean"],"Azaldu erabaki beraren arrazoia eta helburua, bi esaldi bereizitan.","kausa helburua zergatik zertarako -lako -tzeko"],
  ["baldintza","B1","6.3.5",757,"Eta euria egiten badu?","Oraindik bete daitekeen baldintza batekin, lotu ba- laguntzaileari. Ondoren, esan zer egingo duzun egoera hori gertatuz gero.","Euria egiten *badu*, barruan jokatuko dugu.","Euririk *egiten ez badu*, kanpora aterako gara.","Ezezkoan ere ba- adizkiari itsasten zaio. Ez, ordea, bereiz doa. Ez badu da idazkera.","Etorri nahi [baduzu], abisatu gaur.",["ba duzu","baituzu"],"Idatzi bi plan biharko. Azaldu zer egingo duzun eguraldiaren arabera.","baldintza baldintzazkoak ba- badu"],
  ["iritzia","B1","2.6.7.1",277,"Nire ustez ala zure ustez?","Iritzi bat nori dagokion adierazita, entzuleak badaki nor den ideia horren jabe. Ohartu hiztunaren aldaketaz.","*Nire ustez*, goizegi da.","*Aneren ustez*, beranduegi da.","Lehenengoan hiztunak bere iritzia eman du. Bigarrenean Anerena jaso du. Ez dugu esan biak ados daudenik.","Aneren iritzia jaso nahi dut. [Aneren ustez], plana aldatu behar dugu.",["Nire ustez","Gure ustez"],"Kontatu zure iritzia eta lagun batena, nahastu gabe.","modalizatzaileak ustea iritzia"],
  ["bezain","B1","6.3.10",821,"Bezain ala adina?","Nolakoa den alderatzeko, bezain lotzen zaio ezaugarriari. Zenbat dagoen alderatzeko, adina erabil dezakezu.","Gaurko bidea atzokoa *bezain luzea* da.","Gaur atzo *adina kilometro* egin ditugu.","Luzea ezaugarria da. Kilometroak zenbatu egin ditugu. Bi esaldiek antzeko egoera deskribatzen dute bi bide desberdinetatik.","Gaurko saioa atzokoa [bezain] interesgarria izan da.",["adina","baino gehiago"],"Alderatu bi entrenamendu. Aipatu ezaugarri bat eta errepikapen kopurua.","konparazioa berdintasuna adina bezain"],
  ["bait","B1","6.3.4",749,"Zergatik ageri da baitu?","Baieztapen baten azalpena erants dezakezu bait- erabiliz. Aurrizkia adizkiari lotzen zaio eta hasierako soinua alda daiteke.","Ezin naiz joan, lana *baitut*.","Ezin da joan, lanean *baitago*.","Dut → baitut. Dago → baitago. Zergatik ezin den joan galdetuz gero, «lanean dagoelako» ere esan daiteke.","Berokiak hartu ditugu, hotz egiten [baitu].",["bait du","baidu"],"Eman ezin joateko arrazoi bat. Ondoren, bihurtu bi esaldi labur azalpen bakar.","bait- kausa baitu baita"],
  ["data","B1","8.3",929,"Maiatzak bost ala maiatzaren bostean?","Data solte bat eta noiz galderari erantzuten dion data bereizten ditugu. Esaldian denbora adierazteko, egunari kasu-marka erantsi.","Kartelaren goiburua. *Maiatzak 5*.","Bilera *maiatzaren 5ean* izango da.","Lehenengoa izenburua da. Bigarrenean, noiz elkartuko garen esaten dugu. Zenbakiari lotuta idazten da amaiera.","Kontzertua [maiatzaren 5ean] izango da.",["maiatzak 5ean","maiatzaren 5"],"Jarri data kartel baten goiburuan. Erabili gero data bera gonbidapen batean.","data datak orduak"],
  ["uste-eza","B2","6.3.1",725,"Ez dut uste etorriko denik","Ziurtzat jotzen ez duzun edukia adierazteko, ez dut uste egiturarekin -(e)nik oso erabilia da. Erreparatu ezezkoaren kokaguneari.","Uste dut *ez dela etorriko*.","Ez dut uste *etorriko denik*.","Lehenengoan uste baten edukia ezezkoa da. Bigarrenean ustea bera ukatzen da. Testuinguru batzuetan emaitza antzekoa da, baina ez dute beti indar bera.","Bete -(e)nik erabiliz. Ez dut uste giltza hemen [dagoenik].",["dagoela","dagoenez"],"Aldatu «Uste dut bilera laburra izango dela» esaldia, zalantza adierazteko.","osagarriak -nik -(e)nik -ela ez dut uste"],
  ["zehar","B2","6.3.2",735,"Galdetu dit ea joango naizen","Bai edo ez erantzuteko galdera zehar-estilora ekartzean, ea erabil dezakezu. Aditzaren -(e)n marka behar duzu adibide hauetan.","«Bihar etorriko zara?» → Ea etorriko *naizen* galdetu dit.","«Noiz etorriko zara?» → Noiz etorriko *naizen* galdetu dit.","Lehenengoan baiezkoa edo ezezkoa da kontua. Bigarrenean noiz jakin nahi da. Zuk erantzuten duzunez, pertsona ere aldatu da.","«Baduzu astirik?» Ea astirik [dudan] galdetu dit.",["dudala","dut"],"Kontatu bi galdera lagun bati. Batean, galdetzailea erabili. Bestean, ea.","zehar galderak ea -(e)n"],
  ["subjuntiboa","B2","6.3.3",743,"Ulertzeko ala uler dezaten?","Helburua adieraztean, aditz jokatuak argi utz dezake nork egingo duen bigarren ekintza. Irakurleak agerian jarriko ditugu hemen.","Oharra berrirakurri dut hobeto *ulertzeko*.","Oharra laburtu dut irakurleek hobeto *uler dezaten*.","Lehenengoan neuk ulertu nahi dut. Bigarrenean, irakurleek ulertzea nahi dut. Subjuntiboak helburua argitzen lagundu digu.","Atea zabaldu dut haurrak gelara [sar daitezen].",["sar nadin","sartu dira"],"Moldatu instrukzio bat beste norbaitek hobeto ulertzeko. Azaldu zer aldatu duzun eta zertarako.","subjuntiboa helburuzko perpausak -tzeko"],
  ["kontzesioa","B2","6.3.8",799,"Non jarri «nahiz eta» eta «arren»?","Oztopo bat egon daiteke eta, hala ere, ekintzak aurrera egin. Nahiz eta atal horren hasieran doa. Arren, amaieran.","*Nahiz eta euria egin*, entrenatu egin gara.","*Euria egin arren*, entrenatu egin gara.","Bi egituretan ondorio bera dugu. Aditza ere joka dezakegu. «Nahiz eta euria egin duen» eta «euria egin duen arren» dira beste bi aukera.","Aukeratu hasierako egitura. [Nahiz eta] nekatuta egon, oinez itzuli gara.",["Arren","Hala ere"],"Berridatzi «Euria ari zuen, baina kanpora atera ginen» bi eratara. Erabili lehenik «nahiz eta» eta gero «arren».","kontzesioa kontzesiboak nahiz eta arren"],
  ["hipotesia","B2","4.5.1",522,"Denbora banu, zer egingo nuke?","Baldintza gertakorra eta irudikatutakoa bereizten ditu aditzak. Aukera bera hurbilago edo urrunago aurkez dezakezu.","Astirik *badut*, joango naiz.","Astirik *banu*, joango nintzateke.","Lehenengoan aukera irekita uzten dut. Bigarrenean, irudikatzen ari naiz zer gertatuko litzatekeen. Nintzateke formak joan aditzarekin egiten du bat.","Nik astirik banu, liburu hori irakurriko [nuke].",["nintzateke","nuen"],"Azaldu zer aldatuko zenukeen zure auzoan, baliabide gehiago bazenitu.","baldintza alegiazkoa banintz balitz balu"],
  ["ezik","B2","6.3.5",757,"Ezean eta izan ezik","Lehenak baldintza negatiboa adieraz dezake. Bigarrenak multzotik kanpo uzten du zerbait edo norbait.","Garaiz *iritsi ezean*, kanpoan geratuko gara.","Denak iritsi dira, Ane *izan ezik*.","Lehenengoan «garaiz iristen ez bagara» esan dezakezu. Bigarrenean ez dago baldintzarik. Ane da salbuespena.","Salbuespen bakarra dago. Denda egunero dago zabalik, igandeetan [izan ezik].",["ezean","arren"],"Eman arau bat eta salbuespen bat. Gero, azaldu zer gertatuko den araua bete ezean.","baldintza ezean salbuespena izan ezik ekintza"],
  ["ekin","B2","4.7.2",548,"Zeri ekin? Zeri eutsi?","Ekin eta eutsi aditzekin, ekintzaren edo loturaren xedea NORI kasuan eman ohi da. Kasu hori gauzekin ere erabiltzen dugu.","*Lanari* ekin diogu.","*Erabakiari* eutsi diogu.","Lana hasi dugu esaten da, baina lanari ekin diogu. Aditza aldatzeak osagarriaren forma eta laguntzailea alda ditzake.","Udalak hasierako [asmoari] eutsi dio.",["asmoa","asmoaz"],"Erabili «ekin» aditza esaldi honetan. «Taldeak entrenamendua hasi du».","ekin eutsi aditz erregimena gobernua"],
  ["norengandik","B2","3.2.17",411,"Zuzendariarengandik ala zuzendaritzatik?","Pertsona jatorritzat hartzen dugunean, -gandik erabil dezakegu. Bulegoa edo erakundea jatorri gisa aurkeztean, -tik ere erabil dezakegu.","*Zuzendariarengandik* jaso dugu albistea.","*Zuzendaritzatik* iritsi da oharra.","Lehenengoan pertsona jakin bati egozten zaio albistea. Bigarrenean, erakundeko atal bati. Biak ez dira beti iturri bera.","Norengandik jaso duzu mezua? [Irakaslearengandik].",["Irakaslearengana","Irakasleari"],"Eman albiste baten berri bi aldiz. Lehenik pertsona bat aipatu eta gero erakunde bat.","norengandik bizidunak nondik ablatiboa"],
  ["galdegaia-b2","B2","5.2.3",663,"Zer nabarmendu nahi duzu?","Galdera berreskuratzeak argitzen du zer den informazio berria. Ahoz, doinuak ere laguntzen du. Hemen, nabarmendu nahi dugun osagaia aditzaren aurrean jarri dugu.","Nork ireki du atea? *Anek* ireki du atea.","Zer ireki du Anek? Anek *atea* ireki du.","Gertakaria ez da aldatu. Lehenengoan egilea da albistea. Bigarrenean, ireki den gauza. Testuingururik gabe ezin da ordena bakarra agindu.","Egilea azpimarratu nahi duzu. Nork deitu dizu? [Anek] deitu dit.",["Gaur","Etxetik"],"Idatzi hiru galdera eta erantzun hiruei datu berak erabilita. Aldatu galdegaia.","galdegaia mintzagaia hitz ordena"],
  ["beste","B2","7.2.3.1",872,"Aldiz eta hala ere","Bi egoera elkarren ondoan jartzeko, aldiz erabil dezakezu. Bigarrenak lehenengotik espero zen ondorioa hausten badu, hala ere egokia da.","Nik goizez egiten dut lan. Anek, *aldiz*, gauez.","Oso berandu zen. *Hala ere*, itxaron egin zigun.","Lehenengoan bi ordutegi alderatu ditugu. Bigarrenean, berandu izateak espero zitekeen jokabidea iradokitzen du. Hala ere horrek itxaropena hausten du.","Alderatu bi pertsona. Ni oinez joan naiz. Jon, [aldiz], autobusez.",["beraz","izan ere"],"Idatzi auzoko bi dendaren arteko aldea. Ondoren, gehitu espero ez zenuen datu bat.","aurkaritza lokailuak aldiz berriz hala ere ordea"],
  ["ordurako","B2","6.3.7.7",792,"Iritsi nintzenean ala iritsi nintzenerako?","Une bat seinalatzeko, -nean balia dezakezu. Une hori muga gisa hartu eta ordurako zer egina zegoen erakusteko, -nerako oso erabilgarria da.","Iritsi *nintzenean*, bilera hasi zen.","Iritsi *nintzenerako*, bilera hasita zegoen.","Lehen adibidean bi gertaerak une berean kokatu ditugu. Bigarrenean, bilera lehenago hasi da. Hasita zegoen egiturak ere argitzen du hori.","Erabili -nerako. Gu heldu [ginenerako], trena joana zen.",["ginenean","garela"],"Kontatu zer zegoen gertatuta geltokira heldu zinenerako.","-nerako denborazkoak muga noizko"],
  ["ondorioa","B2","7.2.4",879,"Zer dator «beraz» hitzaren ondoren?","Aurretik esandakoan oinarrituta ondorio bat aurkezteko erabiltzen dugu beraz. Izan ere erabiliz, aurreko baieztapena azal dezakegu.","Azken autobusa joan da. *Beraz*, oinez itzuliko gara.","Oinez itzuliko gara. *Izan ere*, azken autobusa joan da.","Gertaera bera dago bi esaldien atzean. Arrazoia eta ondorioa alderantzizko hurrenkeran azaldu ditugu.","Ondorioa atera. Tokirik ez dago. [Beraz], beste areto bat bilatuko dugu.",["Izan ere","Bestela"],"Eman aholku bat eta arrazoitu. Gero, jarri arrazoia aurretik eta atera ondorioa.","ondorioa lokailuak beraz izan ere hortaz"],
  ["kontzesioa-c1","C1","6.3.8",799,"Zer aldatzen du «nahiz eta» egiturak?","Bi ideia dituzu. Proiektua garestia da. Egin egingo dugu. Zein utziko diozu irakurleari gogoan? Jarri ideia hori perpaus nagusian.","Nahiz eta proiektua garestia izan, *egin egingo dugu*.","Nahiz eta proiektua egin, *garestia iruditzen zait*.","«Nahiz eta» bidez sartutako ideia onartzen dugu. Espero zitekeen ondorioa, ordea, ez da betetzen. Lehen esaldian prezioak ez du erabakia aldatu. Bigarrenean, erabakiak ez du prezioari buruzko iritzia aldatu. «Garestia den arren» ere erabil dezakezu lehen esaldiaren hasieran.","Erabakia nabarmendu nahi duzu. «Kostua handia den [arren], lanari ekingo diogu».",["bezala","bitartean"],"Idatzi auzoko proiektu bati buruzko bi titular. Batean, erabakia nabarmendu. Bestean, kostua.","kontzesioa nahiz eta arren kontzesiboak aurkaritza"],
  ["omen","C1","4.10.2",612,"Omen, ote ala bide?","Ez da gauza bera entzundakoa kontatzea, galdera bat egitea eta aztarnetatik ondorio bat ateratzea. Partikula txiki batek zure informazioaren jatorria erakuts dezake.","Aretoa bete *omen* da.","Atean ez dago inor. Amaitu *bide* da saioa.","Lehenengoan beste norbaitek esandakoa dakargu. Bigarrenean zantzuetatik abiatu gara. «Amaitu ote da?» esanez gero, zalantza galdera bihurtzen dugu.","Bestek esana dela adierazi. Antolatzaileak dimisioa eman [omen] du.",["ote","bide"],"Kontatu albiste bera zurrumurru gisa, galdera gisa eta arrazoitutako uste gisa.","omen ote bide partikula modalak modalizatzaileak"],
  ["aditz-erregimena","C1","4.7.3",550,"Lagundu diot ala lagundu dut?","Lagundu aditzaren ondoan bi eredu aurkituko dituzu. Aukeratzean, erreparatu erabilerari eta inguruko hizkerari. Eutsi aukeratutako ereduaren barruko komunztadurari.","*Aneri* lagundu diot.","*Ane* lagundu dut.","Lehen esaldiko Aneri formari diot dagokio. Bigarreneko Ane formari, dut. Hizkera edo tradizio bateko eredua ez da akatsa beste eredua ezagunagoa duzulako.","Osatu datiboa mantenduta. Nik bizilagunei lagundu [diet].",["ditut","diot"],"Aukeratu eredu bat. Aldatu pertsona bakarretik talde batera eta azaldu laguntzailearen aldaketa.","lagundu aditz erregimena datiboa kasu gobernua"],
  ["erlatibo-labur","C1","6.3.6.3",770,"Bidali dugun oharra ala bidalitako oharra?","Erlatibo jokatuak egilea edo denbora argitzeko baliabideak ematen dizkizu. Partizipio bidezko erlatiboak testua arindu dezake, datu horiek testuingurutik berreskuratzen badira.","Hau da atzo *bidali genuen* oharra.","Hau da atzo *bidalitako* oharra.","Atzo bi esaldietan dago. Bigarrenean, ordea, ez dakigu adizkiari begiratuta nork bidali zuen oharra. Ardurak bereizi behar badira, komeni da egilea zehaztea.","Erabili aditz jokatu gabea. «Batzordeak atzo [onartutako] araua indarrean dago».",["onartu zueneko","onartu duelako"],"Laburtu erlatibo bat eta egiaztatu egileari buruzko informazio garrantzitsurik galdu den.","erlatiboa jokatugabeak partizipioa -tako -riko"],
  ["baldintza-iragana","C1","4.5.1",522,"Jakin izan banu, zer egingo nukeen?","Iraganean bete ez zen baldintza irudikatzeko, kokatu bai aukera bai ondorioa iraganean. Horrela, gaurko hipotesiarekin duen aldea entzuten da.","Hori orain *baneki*, esango nizuke.","Hori atzo *jakin izan banu*, esango nizukeen.","Bigarren esaldian atzera begira ari gara. Ez genuen informazioa garaiz. Nizukeen formaren amaierak ere iraganera garamatza.","Atzokoaz ari gara. Garaiz abisatu izan bazenit, zurekin joango [nintzatekeen].",["nintzateke","naiz"],"Erantzun berandu iritsi den ohar bati. Bereizi atzo egin zenezakeena eta gaur egin dezakezuna.","baldintza iragana iraganekoa ondorioa baldintzazkoa"],
  ["zenbat-eta","C1","6.3.10.3",827,"Zenbat eta gehiago, orduan eta hobeto?","Bi neurri batera nola aldatzen diren erakusteko, lotu «zenbat eta» eta «orduan eta». Neurri bat handitzean bestea txikitu ere egin daiteke.","Zenbat eta gehiago entzun, *orduan eta errazago* ulertzen dut.","Zenbat eta azkarrago hitz egin, *orduan eta gutxiago* ulertzen dut.","Bi esaldietan bigarren atalak ematen du emaitza. Lehenengoan erraztasuna handitu da. Bigarrenean, ulermena murriztu.","Osatu korrelazioa. Zenbat eta adibide gehiago aztertu, [orduan eta] zalantza gutxiago ditut.",["nahiz eta","harik eta"],"Eman eguneroko bi aldaketaren berri. Adierazi lehenengoak gora egitean bigarrenak behera egiten duela.","konparazioa zenbat eta orduan eta"],
  ["noiztik","C1","8.1.5",906,"Bi urtez ala duela bi urte?","Iraupena, hasierako unea eta iraganeko une jakin bat bereizi. Esaldiak zer galderari erantzun behar dion erabaki lehenik.","*Bi urtez* aritu nintzen irratian.","*Duela bi urte* hasi nintzen irratian.","Lehenengoak zenbat denboraz galderari erantzuten dio. Bigarrenak noiz hasi nintzen dio. Jarduerak gaur ere badirau, «duela bi urtetik nabil irratian» esan dezakezu.","Noiz hasi zinen? [Duela hiru urte] hasi nintzen.",["Hiru urtez","Hiru urteren bururako"],"Kontatu bi lan-esperientzia. Bata amaitua izan dadila eta besteak oraindik iraun dezala.","noiztik iraupena denbora bi urtez"],
  ["ahal-neurri","C1","6.3.9.9",817,"Iritsi ahala eta ahal dugun neurrian","Ahala egiturak bi prozesuren garapena lotzen du. Neurrian egiturak, testuinguruaren arabera, muga edo proportzioa zehaztu dezake.","Ikasleak iritsi *ahala*, aulkiak bete ziren.","Ahal dugun *neurrian*, lagunduko dizugu.","Lehenengoan etorrerak eta aretoa betetzea batera garatu dira. Bigarrenean, noraino lagun dezakegun mugatzen dugu. Ez dugu laguntza osoa agindu.","Bi prozesuak batera doaz. Albisteak jaso [ahala], kronika eguneratzen joan gara.",["neurrian","arren"],"Kontatu nola osatu den kronika. Gero mugatu zein datu egiazta ditzakezun.","ahala heinean neurrian moduzkoak"],
  ["ere","C1","7.2.1.1",855,"«Ere» non jarri?","Ere partikula zein osagairi lotu zaion begiratuta, zer gehitzen ari zaren ulertuko du irakurleak. Kokapena aldatzeak aurretik zekiguna ere aldatzen du.","*Anek ere* txostena irakurri du.","Anek *txostena ere* irakurri du.","Lehenengoan beste irakurle bat zegoen. Bigarrenean Anek beste zerbait irakurri du lehenago. Pentsatu zer gertatu den aurretik. Beste norbaitek irakurri du txostena ala Anek beste zerbait irakurri du?","Ikerrek txostena irakurri du. [Anek ere] irakurri du.",["Ane ere","Aneri ere"],"Hasi «Taldeak proposamena onartu du» esalditik. Gehitu beste talde bat eta, gero, beste proposamen bat.","ere lokailuak emendioa"],
  ["kohesioa","C1","7.1.3",848,"Zeri egiten dio erreferentzia horrek?","Bi izen elkarren ondoan aipatu badituzu, erakuslea bakarrik gelditzea arriskutsua da. Erantsi izen labur bat irakurleak lotura berehala egin dezan.","Araua eta salbuespena eztabaidatu dituzte. *Hori* kenduko dute.","Araua eta salbuespena eztabaidatu dituzte. *Salbuespen hori* kenduko dute.","Lehen bertsioan bi hautagai daude. Bigarrenak errepikapen txiki baten truke zalantza kentzen du. Testuaren argitasunarentzat mesedegarria izan daiteke izena errepikatzea.","Plana eta eranskina aztertu dituzte. Eranskina bakarrik berridatziko dute. «[Eranskin hori] berridatziko dute».",["Plan hori","Biak"],"Bilatu zure idazlan bateko hori edo horrek bat. Esan zein izen ordezkatzen duen eta argitu behar den.","erreferentzia kohesioa anafora"],
  ["komak","C1","1.3.2",58,"Zergatik bi koma tartekiaren inguruan?","Tarteki batek haria une batez eteten du. Esaldiaren barruan sartuz gero, irakurleari erakutsi non hasten den eta non amaitzen den. Kendu tartekia egitura nagusia egiaztatzeko.","Taldeak *bihar* aurkeztuko du lana.","Taldeak, *nik dakidala*, bihar aurkeztuko du lana.","Bigarrenean bi komak tartekiak eragin ditu. Tartekia kenduta, taldeak eta aurkeztuko du lotuta geratzen dira, bien artean koma solte bat utzi gabe.","Aukeratu tartekia bi komaz mugatuta duen zatia. Taldeak[, nire ustez,] garaiz amaituko du.",[", nire ustez","nire ustez,"],"Sartu «dirudienez» esaldi baten erdian. Gero kendu eta egiaztatu oinarrizko esaldia.","koma puntuazioa tartekiak"],
  ["iruzkina","C1","7.3.4",893,"Nola mugatu baieztapen bat?","Zein datu dituzun eta datu horiek noraino iristen diren adieraz dezakezu hasierako esapide baten bidez. Muga hori bereziki garrantzitsua da ahozko bitartekotzan.","*Herritarrek* aldaketa nahi dute.","*Inkestan erantzun dutenen artean*, gehienek aldaketa nahi dute.","Bigarrenak talde jakin bati buruz hitz egiten du. Esan hori bakarrik lagina eta gehiengoa egiaztatu badituzu. Antolatzailearen iritzia bada, iturria ere aipatu.","Hogei bazkideri galdetu diegu eta hamabik baietz esan dute. [Galdetutakoen artean], gehienak alde daude.",["Herri osoan","Bazkide guztien artean"],"Eman datu horren berri irrati batean. Erantzun gero «Herri osoa alde dago?» galderari.","modalizatzaileak iturria bitartekotza"],
  ["aitzitik","C2","7.2.3.2",874,"Aitzitik ala hala ere?","Lehen esaldia ukatu eta haren kontrakoa baieztatu nahi baduzu, aitzitik egokia izan daiteke. Hala ere erabilita, lehen esanari eutsi eta haren aurkako itxaropena hausten duzu.","Neurriak ez du ilara laburtu. *Aitzitik*, luzatu egin du.","Neurriak ilara laburtu du. *Hala ere*, kexak ez dira baretu.","Bigarrenean bi datuak batera dira egia. Lehenengoan, laburtu eta luzatu aurrez aurre jarri ditugu. Aldatu lotura eta aztertu ea arrazoibideari eusten dion.","Aurreko hipotesiaren kontrakoa azpimarratu. «Ez da jaitsi. [Aitzitik], gora egin du».",["Hau da","Esate baterako"],"Idatzi bi esaldi kritika bati erantzuteko. Lehenengoan haren premisa onartu. Bigarrenean, premisa bera ukatu eta alderantzikatu.","aitzitik hala ere aurkaritza lokailuak"],
  ["erlatibo-azalpena","C2","6.3.6.4",771,"Zeinak eta bait-, zertarako?","Aurretik identifikatutako izen bati azalpen bat gehitzeko, zein izenordain erlatiboa erabil daiteke, besteak beste. Kasua mendeko esaldian duen eginkizunak ematen dio.","Lehendakaria, *zeinak* bilera deitu baitzuen, ez zen azaldu.","Lehendakaria, *zeinari* gonbita bidali baikenion, ez zen azaldu.","Nork deitu zuen bilera? Lehendakariak. Nori bidali genion gonbita? Lehendakariari. Irakurleak haria galtzeko arriskua badu, egin proba bi esaldi bereizirekin.","NORI behar duzu. «Idazlea, [zeinari] saria eman baitiote, oholtzara igo da».",["zeinak","zeina"],"Eman esaldi beraren bi bertsio. Bat hitzaurre literario baterako, bestea irratian behin bakarrik entzungo den albiste baterako.","zein zeina erlatibo klasikoa bait-"],
  ["kontzesio-askea","C2","6.3.8.8",804,"Gertatzen dena gertatzen dela","Errepikapenaren bidez aukera guztiak bil ditzakezu. Zalantzan dago zer gertatuko den, baina gertakari horrek ez du aldatuko bigarren zatiko erabakia.","*Gertatzen dena gertatzen dela*, hemen izango nauzu.","*Datorrena datorrela*, atea irekiko diogu.","Lehenengo esaldiak gertakari guztiak hartzen ditu. Bigarrenak, etor daitezkeen pertsonak. Aditzaren errepikapenak erritmoa ere ematen dio promesari.","Osatu egitura errepikatua. «Esaten dutena [esaten dutela], aurrera egingo dugu».",["esan zutenez","esaten duten"],"Idatzi promesa bat errepikapenarekin. Berridatzi administrazio-ohar baterako eta azaldu zer galdu duen erritmoak.","kontzesioa errepikapena kontzesiboak"],
  ["bihurkaria","C2","2.3.4",135,"Elkar ala nork bere burua?","Taldean jarduteak ez dakar beti elkarrekikotasuna. Ekintza pertsona batetik bestera doan edo bakoitzak bere buruari eragiten dion bereizi behar da.","Bi hautagaiek *elkar* aurkeztu dute.","Hautagai bakoitzak *bere burua* aurkeztu du.","Lehenengoan A-k B aurkeztu du eta B-k A. Bigarrenean A-k A eta B-k B. Hirugarren pertsona batek laburpena egitean, norabide hori gordetzea funtsezkoa da.","Batek besteari galdetu dio eta alderantziz. Bi kazetariek [elkarri] egin dizkiote galderak.",["elkar","beren burua"],"Kontatu bi pertsonaren arteko eztabaida. Erabili elkar, elkarri eta nork bere burua, ekintza bakoitzaren norabidea argi utzita.","bihurkariak elkarkariak elkar bere burua"],
  ["hika","C2","4.11.1",621,"Solaskidea aditzean, protagonistatzat hartu gabe","Hikako adizki alokutibo batean entzulearen arrastoa ager daiteke, nahiz eta kontatzen den ekintzan parte hartu ez. Lagun bati beste norbaiti buruz hitz egiten ari zara.","Zuka ari naiz. Miren etorri *da*.","Hitanoan, toka. Miren etorri *duk*.","Noka ari bagara, «Miren etorri dun» esan daiteke. Hiru esaldietan Miren bakarrik etorri da. Entzulearekiko tratua aldatu da. Solaskidearekin duzun harremana ere kontuan hartu.","Hautatu noka ari den hiztunaren forma alokutiboa. «Trena iritsi [dun]».",["duk","da"],"Azaldu hiru esaldi horiek hitanoa ezagutzen ez duen norbaiti. Bereizi nor etorri den eta nori ari zaion hiztuna.","hika toka noka hika alokutiboa hitanoa zuka"],
  ["ziurtasuna","C2","2.6.7.2",278,"Dirudienez, antza eta zalantzarik gabe","Iturri baten ziurtasun-maila gordetzea bitartekotzaren parte da. Zantzu bat aurkezteak ez dakar baieztapen kategoriko bat egitea. Aztertu horren eragina titular batean.","*Dirudienez*, bi taldeek akordioa lortu dute.","*Zalantzarik gabe*, akordioa erabakigarria izan da.","Lehen esaldiak zuhurtziaz aurkezten du albistea. Bigarrenak balorazio sendoa ematen du. Akordioa sinatu dela eta akordioa ona dela bi baieztapen desberdin dira.","Oraindik baieztatu gabe dago. [Antza], negoziazioak bukatu dira.",["Ezbairik gabe","Zalantzarik gabe"],"Eman iturri beraren berri bi modutan. Bereizi egiaztatutakoa, ondorioztatutakoa eta zure balorazioa.","ziurtasuna adberbio modalizatzaileak"],
  ["irismena","C2","5.2.4",666,"Ezezkoak zer hartzen du bere baitan?","Ezezkoaren inguruan denak, batzuk eta inor bezalako hitzak agertzen direnean, argitu zer ukatzen duzun. Testuinguruak eta doinuak laguntzen ez badute, berridatzi.","*Ez dira guztiak* etorri.","*Ez da inor* etorri.","Lehenengoak gutxienez norbait falta dela dio. Ez du zenbat etorri diren zehazten. Bigarrenak inor ere ez dela etorri dio. Akta batean datua baduzu, eman kopurua.","Zortzitik seik erantzun dute. Zein baieztapen da zuzena? [Ez dute guztiek erantzun].",["Ez du inork erantzun","Guztiek erantzun dute"],"Laburtu bozketaren emaitza. Idatzi zenbatek hartu duten parte eta zenbatek ez duten erantzun. Ez nahastu ezezko botoa eta isiltasuna.","ezezkoa irismena ukapena"],
  ["hain","C2","6.3.11.1",833,"Hain… non… eta eraginaren neurria","Ondorioa neurri baten erakusgarri bihur dezakezu. Hain horrek eskala irekitzen du. Non bidezko zatiak muturra non dagoen irudikatzen laguntzen du.","Aretoa *hain* zegoen isilik, non erlojua entzuten baitzen.","*Hainbeste* jende bildu zen, non plaza txiki geratu baitzen.","Lehenengoan isiltasunaren maila nabarmendu da. Bigarrenean, jende kopurua. Non horrek ez du leku bati buruzko galderarik egiten. Egitura honek baditu beste aldaera batzuk ere.","Kopurua azpimarratu. «[Hainbeste] eskabide jaso dira, non epea luzatu behar izan baitute».",["Hain","Oso"],"Egin albiste labur baten hasiera ondorioaren bidez. Kendu gero indargarriak eta alderatu bi bertsioen tonua.","hainbeste hain non ezen bait- ondorio perpausak"],
  ["elkarketa","C2","8.8.4",955,"Baso bat ur eta ur-baso bat","Hitz-ordenak zer izendatzen ari garen bereiz dezake. Kantitatea adierazteko, ontzia neurri bihurtzen da. Hitz elkartuak, berriz, objektu mota bat izenda dezake.","*Baso bat ur* ekarri diot, egarri zen eta.","*Ur-baso bat* erosi dut, zaharra hautsi zait eta.","Ezin dugu ziurtatu erosi dudan edalontziak urik duenik. Lehen esaldian ura da ekarritakoa, eta bigarrenean ontzia erosi dut. Antzera joka dezakete beste neurri batzuek ere.","Ontzia erosi nahi duzu, hutsik. «[Ur-baso bat] behar dut mahairako».",["Baso bat ur","Litro bat ur"],"Asmatu bi elkarrizketa, bat ostatuan eta bestea etxeko tresnen dendan. Erakutsi nola aldatzen den eskaera.","hitz elkartuak kantitatea zenbatasuna neurriak"],
  ["aposizioa","C2","2.5.4",213,"Koma batek nor identifikatzen du?","Aposizioak izen bati beste izendapen bat eransten dio. Irakurleak nor den lehendik jakin dezake edo bigarren zatia behar izan dezake pertsona bereizteko.","*Ane Etxeberria ikerlariak* aurkeztu du txostena.","*Ane Etxeberriak, taldeko ikerlariak,* aurkeztu du txostena.","Lehenengoan izenak eta lanbideak multzo bat osatu dute. Bigarrenean azalpena kenduta ere izenak bere kasu-marka darama. Komek azalpenaren mugak markatzen dituzte.","Itxi tartekia. «Mirenek, gure [auzokideak,] topatu du giltza».",["auzokidea,","auzokideari,"],"Aurkeztu hizlari bat bi aldiz. Lehenengoan entzuleek ez dute ezagutzen. Bigarrenean, lanbidea oroitarazi besterik ez duzu egin nahi.","aposizioa puntuazioa komak"],
  ["ahoskera","C2","1.1.4",41,"S, z eta x, hotsa eta esanahia","Euskara batu zainduan bereizten diren zenbait hots ez dira hizkera guztietan berdin ahoskatzen. Ahozko lekukotza bat idaztean, bereizi hiztunaren ahoskera eta idatziz aukeratutako hitza.","*Hesi* berria jarri dute baratzean.","Txakurra *hezi* dute.","Hesi hitzak itxitura adierazten du. Hezi aditza da bigarrenean. Bereizketa ahoskatu ez duen hiztun baten grabazioan, testuingurua da transkripzioa erabakitzeko gakoa. X letraren hotsa lantzeko, esan xake eta xume.","Baratzea inguratzeko [hesia] konpondu dute.",["hezia","heztea"],"Grabatu bi esaldiak eta entzun testurik gabe. Deskribatu entzundakoa eta azaldu zer erabaki hartu duzun transkripzioan.","ahoskera s z x fonetika"],
  ["estiloa","C2","7.3.6",896,"Nola hartu bestearen argudioa zurea lausotu gabe?","Aurretik esandakoa aitortu, zein puntutan zatozen bat zehaztu eta zure ondorioa mugatu. Lokailu bat hautatzea baino lehen erabaki zer onartuko duzun eta zer jarriko duzun auzitan.","*Egia da* epea luzatu dutela. Horrek ez du sarbidea berez bermatzen.","Epea luzatu dute. *Are gehiago*, aurrez aurreko laguntza ere eskainiko dute.","Lehenengoan aurkariaren datua onartu eta ondorioari muga jarri diogu. Bigarrenean beste arrazoi bat gehitu dugu. Bietatik zein hautatu, defendatu nahi duzun tesiak esango dizu.","Lehen ideia indartu nahi duzu. «Gastuak estali dituzte. [Are gehiago], soberakina ere badute».",["Aitzitik","Bestela"],"Prestatu 45 segundoko erantzuna. Laburtu solaskidearen argudiorik sendoena eta azaldu zein puntutan ez zatozen bat.","antolatzaileak argudioak lokailuak"]
 ],
 scenes:{
  "aurkeztu":["Topagunean",[["Nor zara?","Ni Oier *naiz*."],["Non zaude?","Ni sarreran *nago*."],["Nor da zure laguna?","Nire laguna Eider *da*."]]],
  "artikulua":["Okindegian",[["Ogi bakarra eskatu","Ogi *bat* nahi dut."],["Lehen eskatu duzun ogia aipatu","Hor dago *ogia*."],["Erakuslearekin seinalatu","Ogi *hau* nahi dut."]]],
  "erakusleak":["Argazkiak erakusten",[["Nire ondoan dago","Argazki *hau* polita da."],["Zure ondoan dago","Argazki *hori* polita da."],["Urruti dago, hango horman","Argazki *hura* polita da."]]],
  "nor-nork":["Irati geltokian",[["Nor iritsi da?","*Irati* iritsi da."],["Nork hartu du trena?","*Iratik* hartu du trena."],["Nor ikusi duzu?","*Irati* ikusi dut."]]],
  "non":["Motxilaren bila",[["Sukaldea","Motxila *sukaldean* dago."],["Gela txikia","Motxila *gela txikian* dago."],["Aulkiaren azpia","Motxila *aulkiaren azpian* dago."]]],
  "nora":["Igerilekua",[["Non zaude?","*Igerilekuan* nago."],["Nora zoaz?","*Igerilekura* noa."],["Nondik zatoz?","*Igerilekutik* nator."]]],
  "nondik":["Autobusez",[["Abiapuntua Bilbo da","*Bilbotik* abiatu gara."],["Abiapuntua Gasteiz da","*Gasteiztik* abiatu gara."],["Abiapuntua geltokia da","*Geltokitik* abiatu gara."]]],
  "gustatu":["Musika aukeratzen",[["Niri, abesti bat","Abesti hau gustatzen *zait*."],["Niri, bi abesti","Bi abesti hauek gustatzen *zaizkit*."],["Zuri, bi abesti","Bi abesti hauek gustatzen *zaizkizu*?"]]],
  "ordua":["Bazkaltzeko ordua",[["Erlojua. 13:00","*Ordu bata* da."],["Hitzordua. 13:00","*Ordu batean* bazkalduko dugu."],["Hitzordua. 14:00","*Ordu bietan* bazkalduko dugu."]]],
  "ezezkoa":["Goizeko berriak",[["Unai etorri da? Ezetz esan","Unai *ez da etorri*."],["Unaik deitu du? Ezetz esan","Unaik *ez du deitu*."],["Mezuak irakurri dituzu? Ezetz esan","*Ez ditut irakurri*."]]],
  "galdera":["Plazan",[["Pertsonaz galdetu","*Nor* dago plazan?"],["Gauzaz galdetu","*Zer* dago poltsan?"],["Lekuaz galdetu","*Non* dago plaza?"]]],
  "agurra":["Egun bat eskolan",[["Goizean, sartzean","*Egun on*, Maite!"],["Arratsaldean, iristean","*Arratsalde on*, Maite!"],["Bihar berriro elkartuko gara","*Bihar arte*, Maite!"]]],
  "nori":["Postal bera",[["Hartzailea lagun bat da","*Lagun bati* bidali diot postala."],["Hartzaileak nire lagunak dira","*Nire lagunei* bidali diet postala."],["Zu zara hartzailea","*Zuri* bidali dizut postala."]]],
  "noren":["Noren kontuak dira?",[["Jabea eta izena batera","Hori da *Iratiren bizikleta*."],["Bizikleta bat, izena isildu","Hori *Iratirena* da."],["Bi bizikleta, izena isildu","Bi horiek *Iratirenak* dira."]]],
  "norekin":["Zinemarako plana",[["Zu eta ni","*Zurekin* joango naiz."],["Nire bi lehengusuak eta ni","*Nire bi lehengusuekin* joango naiz."],["Ane eta ni","*Anerekin* joango naiz."]]],
  "bizidunak":["Kontsultan",[["Norengana joan zara?","*Erizainarengana* joan naiz."],["Nora joan zara?","*Osasun zentrora* joan naiz."],["Norekin hitz egin duzu?","*Erizainarekin* hitz egin dut."]]],
  "partitiboa":["Sarrerak leihatilan",[["Bat ere ez dago","Ez dago *sarrerarik*."],["Zure biak ez daude hemen","Zure *bi sarrerak* ez daude hemen."],["Galdetu ea bakarren bat dagoen","Ba al dago *sarrerarik*?"]]],
  "ohitura":["Gosaria",[["Atzokoa kontatu","Atzo fruta *jan nuen*."],["Egunerokoa azaldu","Goizero fruta *jaten dut*."],["Biharko plana eman","Bihar fruta *jango dut*."]]],
  "ari":["Gitarra eta Leire",[["Une honetan","Leire gitarra *jotzen ari da*."],["Larunbatero","Leirek gitarra *jotzen du*."],["Atzo, behin","Leirek gitarra *jo zuen*."]]],
  "galdegaia":["Bazkaria erosten",[["Zer erosi duzu?","*Arraina* erosi dut."],["Non erosi duzu?","*Merkatuan* erosi dut."],["Noiz erosi duzu?","*Gaur goizean* erosi dut."]]],
  "konparatu":["Bideak neurtzen",[["Luzera bera","Bide hau bestea *bezain luzea* da."],["Honek kilometro bat gehiago du","Bide hau bestea baino *luzeagoa* da."],["Honek ditu kilometro gehien","Hau da hiruretan *luzeena*."]]],
  "ordena-denbora":["Deia eta afaria",[["Lehenengo deia, gero afaria","Afaldu *baino lehen* deitu dizut."],["Lehenengo afaria, gero deia","Afaldu *ondoren* deitu dizut."],["Deia eta afaria batera","Afaltzen *ari nintzela* deitu didazu."]]],
  "maiztasuna":["Entrenamenduak",[["Asteazkenero","*Astean behin* entrenatzen naiz."],["Astelehen eta ostiral guztietan","*Astean bitan* entrenatzen naiz."],["Aste batean bai eta hurrengoan ez","*Bi astean behin* entrenatzen naiz."]]],
  "helburua":["Ikastaroan",[["Zertara joan zara?","Dantzan *ikastera* joan naiz."],["Zertan ari zara?","Dantzan *ikasten* ari naiz."],["Zer ikasi duzu?","*Dantzan* ikasi dut."]]],
  "mugagabea":["Hitz egiteko txanda",[["Kopurua galdetu","*Zenbat ikaslek* hitz egin dute?"],["Kopurua eman, taldea zehaztu gabe","*Lau ikaslek* hitz egin dute."],["Aurrez aipatutako laukotea adierazi","Mahaiko *lau ikasleek* hitz egin dute."]]],
  "nongo":["Itsasontziaren arrastoa",[["Portua zehaztu","*Getariako* ontzia da."],["Jabea zehaztu","*Osabaren* ontzia da."],["Jabea adierazi, ontzia hitza errepikatu gabe","Ontzia *osabarena* da."]]],
  "nor-nori-nork":["Gonbidapenak banatzen",[["Aneri gonbidapen bakarra eman","Aneri gonbidapen bat eman *diot*."],["Bi laguni gonbidapen bera erakutsi","Bi laguni gonbidapen bat erakutsi *diet*."],["Aneri, bi batera","Aneri bi gonbidapen eman *dizkiot*."]]],
  "osagarriak":["Atea irekita dago",[["Baieztapena jaso","Atea irekita *dagoela* esan du."],["Galdera jaso","Ea atea irekita *dagoen* galdetu du."],["Zalantza adierazi ez dakit erabiliz","Ez dakit atea irekita *dagoen*."]]],
  "erlatiboa":["Argazki bera hiru esalditan",[["Zer galdu da?","Atzo atera nuen *argazkia* galdu da."],["Zerk irabazi du saria?","Atzo atera nuen *argazkiak* irabazi du saria."],["Zeri begiratu diozu?","Atzo atera nuen *argazkiari* begiratu diot."]]],
  "denbora":["Trenetik jaitsita",[["Gaur behin gertatu da","Gaur trenetik *jaitsi naizenean*, euria ari zuen."],["Egunero gertatzen da","Trenetik *jaisten naizenean*, ogia erosten dut."],["Atzo gertatu zen","Atzo trenetik *jaitsi nintzenean*, deitu nizun."]]],
  "kausa":["Leihoak eta isiltasuna",[["Zergatia azaldu","Leihoa itxi dut, kalean zarata *zegoelako*."],["Helburua eman","Leihoa itxi dut, hobeto *entzuteko*."],["Unea zehaztu","Leihoa itxi dut saioa hasi *denean*."]]],
  "baldintza":["Bihar mendira",[["Baldintza baiezkoa","Eguraldi ona egiten *badu*, joango gara."],["Baldintza ezezkoa","Euririk egiten *ez badu*, joango gara."],["Euria ere ez da oztopo","Euria egin *arren*, joango gara."]]],
  "iritzia":["Noren iritzia jaso duzu?",[["Neurea","*Nire ustez*, berandu da."],["Taldearena, ni barne","*Gure ustez*, berandu da."],["Zurea, galdera batean","*Zure ustez*, berandu da?"]]],
  "bezain":["Bi lasterkari",[["Abiadura bera","Ane Jon *bezain azkar* doa."],["Kilometro kopuru bera","Anek Jonek *adina kilometro* egin ditu."],["Ane aurretik, haren abiadura handiagoa da","Ane Jon *baino azkarrago* doa."]]],
  "bait":["Kausa lotu",[["Ez naiz joan. Gaixorik nago.","Ez naiz joan, gaixorik *bainago*."],["Ez da joan. Nekatuta dago.","Ez da joan, nekatuta *baitago*."],["Ez gara joan. Berandu da.","Ez gara joan, berandu *baita*."]]],
  "data":["Udaleko iragarkia",[["Goiburua, hilabeteak -k duela","*Ekainak 12*. Auzo-batzarra."],["Noiz da batzarra?","*Ekainaren 12an* bilduko gara."],["Zein batzar aipatu duzu?","*Ekainaren 12ko* batzarra aipatu dut."]]],
  "uste-eza":["Esaldi bereko bi ezezko",[["Ustea baieztatu eta etorrera ukatu","Uste dut *ez dela etorriko*."],["Ustea ukatu, -(e)nik erabilita","Ez dut uste *etorriko denik*."],["Ezjakintasuna adierazi","Ez dakit *etorriko den*."]]],
  "zehar":["Norbaitek zuri galdetu dizu",[["«Lan egiten duzu?»","Ea lan egiten *dudan* galdetu dit."],["«Non egiten duzu lan?»","Non egiten *dudan* lan galdetu dit."],["«Non egiten zenuen lan?»","Non egiten *nuen* lan galdetu dit."]]],
  "subjuntiboa":["Zertarako errepikatu duzu?",[["Neuk ikasteko","Esaldia errepikatu dut buruz *ikasteko*."],["Zuk ikasteko, aditz jokatua erabiliz","Esaldia errepikatu dut zuk buruz *ikas dezazun*."],["Haiek ikasteko, aditz jokatua erabiliz","Esaldia errepikatu dut haiek buruz *ikas dezaten*."]]],
  "kontzesioa":["Hotza eta igerialdia",[["Jarri lotura hasieran, aditza jokatu gabe","*Nahiz eta hotz egin*, bainatu gara."],["Jarri lotura amaieran, aditza jokatu gabe","*Hotz egin arren*, bainatu gara."],["Jarri lotura amaieran, aditza jokatuta","*Hotz egiten duen arren*, bainatu gara."]]],
  "hipotesia":["Bidaia prestatzen",[["Benetako aukera","Dirua *badut*, joango naiz."],["Irudikatutako aukera, joan aditzarekin","Dirua *banu*, joango nintzateke."],["Irudikatutako aukera, erosi aditzarekin","Dirua banu, txartela *erosiko nuke*."]]],
  "ezik":["Izen-ematea",[["Baldintza ezean erabilita","Izena *eman ezean*, ezin zara sartu."],["Aipatu salbuespen bakarra","Denek eman dute izena, nik *izan ezik*."],["Eman lehen baldintza aditz jokatuarekin","Izena ematen *ez baduzu*, ezin zara sartu."]]],
  "ekin":["Bilera hasi da",[["Hasi aditz iragankorra erabili","*Bilera* hasi dugu."],["Ekin aditza erabili","*Bilerari* ekin diogu."],["Eutsi aditzarekin jarraipena adierazi","Aurreko *egitasmoari* eutsi diogu."]]],
  "norengandik":["Mezuaren ibilbidea",[["Iturria pertsona da","*Auzokidearengandik* jaso dut mezua."],["Iturria bulegoa da","*Bulegotik* bidali dute mezua."],["Hartzailea pertsona da","*Auzokideari* bidali diot mezua."]]],
  "galdegaia-b2":["Hitzaldiaren iragarpena",[["Nork egingo du?","*Junek* egingo du hitzaldia bihar."],["Noiz egingo du?","Junek *bihar* egingo du hitzaldia."],["Zer egingo du?","Junek bihar *hitzaldia* egingo du."]]],
  "beste":["Azken autobusaren zain",[["Bi aukera alderatu","Ni autobusez joango naiz. Zu, *aldiz*, trenez."],["Espero zenaren kontrakoa gertatu da","Berandu iritsi naiz. *Hala ere*, autobusa han zegoen."],["Aurreko baieztapena arrazoitu","Zortea izan dut. *Izan ere*, autobusak atzerapena zuen."]]],
  "ordurako":["Entseguaren hasiera",[["Bi gertaera aldi berean","Sartu *nintzenean*, entsegua hasi zen."],["Sartu baino lehen hasia zen","Sartu *nintzenerako*, entsegua hasia zen."],["Sartu eta gero hasi zen","Sartu *nintzenetik* bost minutura hasi zen entsegua."]]],
  "ondorioa":["Lokalaren edukiera",[["Ondorioa atera","Aretoa bete da. *Beraz*, sarrera itxiko dugu."],["Arrazoia eman","Sarrera itxi dugu. *Izan ere*, aretoa bete da."],["Baldintza bete ezean zer gertatuko den esan","Erosi sarrera gaur. *Bestela*, kanpoan geratuko zara."]]],
  "kontzesioa-c1":["Auzoko zubiaren titularra",[["Eraikitzeko erabakia nabarmendu","Kostua igo den arren, *zubia eraikiko dute*."],["Kostuaren igoera nabarmendu","Zubia eraikiko badute ere, *kostuak gora egin du*."],["Bi datuak maila berean eman","*Kostua igo da eta zubia eraikiko dute*."]]],
  "omen":["Trena geltokitik atera da",[["Leihatilan entzundakoa kontatu","Trena atera *omen* da."],["Zantzuetatik ondorioztatu","Nasa hutsik dago. Trena atera *bide* da."],["Zeure buruari galdetu","Trena atera *ote* da?"]]],
  "aditz-erregimena":["Taldeari laguntza eskaini",[["Hartzaile bakarra, datiboan","*Partaideari* lagundu diot."],["Hartzaile bat baino gehiago, datiboan","*Partaideei* lagundu diet."],["Hartzaile bat baino gehiago, absolutiboan","*Partaideak* lagundu ditut."]]],
  "erlatibo-labur":["Kronika laburtzeko hiru bide",[["Egilea adizkian utzi","Gaur *zabaldu dugun* albistea gezurtatu dute."],["Egilea kendu, partizipioa erabili","Gaur *zabaldutako* albistea gezurtatu dute."],["Egilea agerian utzi, partizipioa erabili","*Guk* gaur zabaldutako albistea gezurtatu dute."]]],
  "baldintza-iragana":["Deirik egin ez zen eguna",[["Orain aukera irekita dago","Deitzen *badidazu*, lagunduko dizut."],["Orain aukera irudikatzen ari naiz","Deituko *bazenit*, lagunduko nizuke."],["Atzoko aukera galduaz ari naiz","Atzo deitu *izan bazenit*, lagunduko nizukeen."]]],
  "zenbat-eta":["Aldagaiak batera mugitzen dira",[["Bi kopuruak gora","Zenbat eta eskaera gehiago jaso, *orduan eta langile gehiago* behar ditugu."],["Kopuru bat gora, bestea behera","Zenbat eta langile gehiago izan, *orduan eta ordu gutxiago* behar ditugu."],["Bigarren zatian neurria adierazi","Zenbat eta lehenago hasi, *orduan eta errazago* amaituko dugu garaiz."]]],
  "noiztik":["Irratian lanean",[["Hasiera kokatu","*Duela sei hilabete* hasi nintzen."],["Iraupen amaitua eman","*Sei hilabetez* aritu nintzen."],["Hasieratik gaur arteko tartea eman","*Duela sei hilabetetik* ari naiz."]]],
  "ahal-neurri":["Bileraren zuzeneko kontakizuna",[["Bi prozesu lotu","Botoak zenbatu *ahala*, emaitzak pantailan agertu dira."],["Konpromisoaren muga azaldu","Ahal dugun *neurrian*, datuak egiaztatuko ditugu."],["Azken unea muga gisa erabili","Emaitza jakin *arte*, hemen geratuko gara."]]],
  "ere":["Eguneko posta",[["Beste bidaltzaile bat gehitu","*Anek ere* mezua bidali du."],["Beste gauza bat gehitu","Anek *mezua ere* bidali du."],["Beste hartzaile bat gehitu","Anek *zuzendariari ere* bidali dio mezua."]]],
  "kohesioa":["Planoa eta aurrekontua jaso ditugu",[["Lehen elementua aipatu","*Lehenengoa* eguneratu behar dugu, kale bat falta zaio eta."],["Bigarrena izenez berreskuratu","*Aurrekontu hori* eguneratu behar dugu, prezioak igo dira eta."],["Biak batera bildu","*Bi dokumentuak* helaraziko dizkizugu."]]],
  "komak":["Erabakia ostiralean jakinaraziko dute",[["Tartekia esaldiaren hasieran","*Nik dakidala,* ostiralean jakinaraziko dute erabakia."],["Tartekia esaldiaren barruan","Erabakia*, nik dakidala,* ostiralean jakinaraziko dute."],["Tartekia esaldiaren amaieran","Ostiralean jakinaraziko dute erabakia*, nik dakidala*."]]],
  "iruzkina":["80 kide, 30 erantzun eta aldeko 21 boto",[["Lagina izendatu","*Erantzun dutenen artean*, gehienak alde daude."],["Kopuru zehatza eman","*Hogeita bat kidek* alde bozkatu dute."],["Zer ez dakigun argitu","*Berrogeita hamar kideren* iritzia falta zaigu."]]],
  "aitzitik":["Zer egin du prezioak?",[["Lehen ideia gezurtatu eta aurkakoa eman","Prezioa ez da jaitsi. *Aitzitik*, igo egin da."],["Lehen datua onartu eta ustekabeko beste bat eman","Prezioa jaitsi da. *Hala ere*, salmentak ez dira igo."],["Lehen datua zehaztu","Prezioa jaitsi da. *Zehazki*, hamar euro merkeagoa da orain."]]],
  "erlatibo-azalpena":["Kazetariari buruzko tartekia",[["Kazetaria da elkarrizketaren egilea","Kazetaria, *zeinak* elkarrizketa egin baitzuen, itzuli da."],["Kazetaria da mezuaren hartzailea","Kazetaria, *zeinari* mezua bidali baitiogu, itzuli da."],["Kazetaria da gure solaskidea","Kazetaria, *zeinarekin* hitz egin baitugu, itzuli da."]]],
  "kontzesio-askea":["Erabakiari eutsi",[["Nork hitz egiten duen gorabehera","*Mintzatzen dena mintzatzen dela*, entzungo dugu."],["Zer esaten duten gorabehera","*Esaten dutena esaten dutela*, ez dugu amore emango."],["Non bizi garen gorabehera","*Bizi garen tokian bizi garela*, ohiturari eutsiko diogu."]]],
  "bihurkaria":["Bi itzultzaile",[["Batak bestea kritikatu du","Bi itzultzaileek *elkar* kritikatu dute."],["Bakoitzak bere jokabidea kritikatu du","Bakoitzak *bere burua* kritikatu du."],["Batak besteari aholkua eskatu dio","Itzultzaileek *elkarri* eskatu diote aholkua."]]],
  "hika":["Leihoa zabaldu da",[["Forma neutroa","Leihoa zabaldu *da*."],["Solaskidearekin toka","Leihoa zabaldu *duk*."],["Solaskidearekin noka","Leihoa zabaldu *dun*."]]],
  "ziurtasuna":["Ikerketaren lehen emaitzak",[["Zantzuetan oinarritutako irakurketa","*Dirudienez*, aldaketak eragina izan du."],["Iturria izendatu","*Ikertzaileen arabera*, aldaketak eragina izan du."],["Erabateko ziurtasuna adierazi","*Zalantzarik gabe*, aldaketak eragina izan du."]]],
  "irismena":["Hamar gonbidatu",[["Ez da bakar bat ere azaldu","*Ez da inor* azaldu."],["Bi falta dira","*Zortzi* azaldu dira."],["Ez da inor falta","*Denak* azaldu dira."]]],
  "hain":["Ondorioa indartzen",[["Ezaugarriaren maila nabarmendu","*Hain* zen luzea ilara, non kaleraino heltzen baitzen."],["Jende kopurua nabarmendu","*Hainbeste* lagun etorri ziren, non bigarren saioa antolatu behar izan baikenuen."],["Egiteko modua nabarmendu","*Hain azkar* hitz egin zuen, non inork ez baitzion ulertu."]]],
  "elkarketa":["Kafetegian",[["Edatekoa eskatu eta neurria eman","*Katilukada bat esne* ekarri didate."],["Ontzi mota izendatu","*Kafe-kikara bat* erosi dut."],["Ontziaren edukia zehaztu","*Kikara bat kafe* edan dut."]]],
  "aposizioa":["Zuzendaria aurkeztean",[["Multzo bakarra, NORK","*Maialen Arrieta zuzendariak* ireki du saioa."],["Azalpena tartean, NORK","*Maialen Arrietak, zuzendariak,* ireki du saioa."],["Azalpena tartean, NORI","*Maialen Arrietari, zuzendariari,* eman diote hitza."]]],
  "ahoskera":["Zer idatzi behar du transkribatzaileak?",[["Zarata aipatu dute","Haizearen *hotsa* grabatu dugu."],["Tenperatura aipatu dute","Gaueko *hotza* sumatu dugu."],["Ahots apala aipatu dute","*Xuxurlaka* esan dit sekretua."]]],
  "estiloa":["Epea luzatzeari buruzko iritzia",[["Onarpena eta muga","*Egia da* denbora irabazi dugula. Arazoak, ordea, bere horretan dirau."],["Argudioa indartu","Epea luzatu dute. *Are gehiago*, laguntza eskainiko dute."],["Ondorio praktikoa atera","Epea luzatu dute. *Horrenbestez*, badugu eskabidea zuzentzeko astia."]]]
 },
 references:{
 "GB-adi-01": [
  "A2",
  "4.8.3",
  576
 ],
 "GB-adi-02": [
  "B1",
  "4.8.3.1",
  578
 ],
 "GB-adi-03": [
  "B1",
  "4.8.3.2",
  579
 ],
 "GB-adi-04": [
  "B1",
  "4.8.3.4",
  582
 ],
 "GB-adi-05": [
  "B2",
  "4.8.3.3",
  581
 ],
 "GB-adi-06": [
  "B2",
  "4.8.3.6",
  583
 ],
 "GB-adi-07": [
  "B1",
  "4.8.3.7",
  583
 ],
 "GB-adi-08": [
  "B2",
  "4.8.3.2",
  579
 ],
 "GB-adi-09": [
  "B2",
  "4.8.3.10",
  584
 ],
 "GB-adi-10": [
  "B2",
  "4.8.3.5",
  583
 ],
 "GB-osa-01": [
  "B1",
  "6.3.1",
  725
 ],
 "GB-osa-02": [
  "B1",
  "6.3.2",
  735
 ],
 "GB-osa-03": [
  "B2",
  "6.3.2",
  735
 ],
 "GB-osa-04": [
  "B2",
  "6.3.1",
  725
 ],
 "GB-osa-05": [
  "C1",
  "6.3.1",
  725
 ],
 "GB-osa-06": [
  "B1",
  "4.8.3",
  576
 ],
 "GB-osa-07": [
  "B2",
  "4.8.3.4",
  582
 ],
 "GB-osa-08": [
  "B2",
  "4.8.3.2",
  579
 ],
 "GB-osa-09": [
  "C1",
  "4.2.3",
  474
 ],
 "GB-osa-10": [
  "C1",
  "6.3.1",
  725
 ],
 "GB-ize-01": [
  "A1",
  "2.5.2",
  194
 ],
 "GB-ize-02": [
  "A1",
  "2.4.1.1",
  138
 ],
 "GB-ize-03": [
  "A1",
  "2.4.1.1",
  138
 ],
 "GB-ize-04": [
  "A2",
  "2.4.2.1",
  153
 ],
 "GB-ize-05": [
  "A1",
  "2.4.1.2",
  148
 ],
 "GB-ize-06": [
  "A2",
  "2.5.3.1",
  197
 ],
 "GB-ize-07": [
  "A2",
  "2.5.3.2",
  197
 ],
 "GB-ize-08": [
  "A2",
  "3.1.2",
  330
 ],
 "GB-ize-09": [
  "B2",
  "3.1.10",
  347
 ],
 "GB-ize-10": [
  "B2",
  "2.1.1",
  101
 ],
 "HB06-erl-01": [
  "B1",
  "6.3.6.1",
  766
 ],
 "HB06-erl-02": [
  "B1",
  "6.3.6.1",
  766
 ],
 "HB06-erl-03": [
  "B1",
  "6.3.6.1",
  766
 ],
 "HB06-erl-04": [
  "B2",
  "6.3.6",
  765
 ],
 "HB06-erl-05": [
  "B2",
  "6.3.6.5",
  773
 ],
 "HB06-den-01": [
  "B1",
  "6.3.7.4",
  785
 ],
 "HB06-den-02": [
  "A2",
  "6.3.7.1",
  779
 ],
 "HB06-den-03": [
  "A2",
  "6.3.7.2",
  781
 ],
 "HB06-den-04": [
  "A2",
  "6.3.7.9",
  794
 ],
 "HB06-den-05": [
  "B1",
  "6.3.7.4",
  785
 ],
 "HB06-den-06": [
  "B1",
  "6.3.7.3",
  783
 ],
 "HB06-kau-01": [
  "A2",
  "6.3.4",
  749
 ],
 "HB06-kau-02": [
  "B2",
  "6.3.4",
  749
 ],
 "HB06-kau-03": [
  "C1",
  "6.3.4",
  749
 ],
 "HB06-kau-04": [
  "B1",
  "6.3.4",
  749
 ],
 "HB06-kau-05": [
  "B1",
  "6.3.4",
  749
 ],
 "HB06-hel-01": [
  "A2",
  "6.3.3",
  743
 ],
 "HB06-hel-02": [
  "B1",
  "6.3.3",
  743
 ],
 "HB06-hel-03": [
  "B2",
  "6.3.3",
  743
 ],
 "HB06-hel-04": [
  "C1",
  "4.2.3",
  474
 ],
 "HB06-hel-05": [
  "B2",
  "4.8.3.4",
  582
 ],
 "HB06-bal-01": [
  "B1",
  "6.3.5",
  757
 ],
 "HB06-bal-02": [
  "B1",
  "6.3.5",
  757
 ],
 "HB06-bal-03": [
  "B1",
  "6.3.5",
  757
 ],
 "HB06-bal-04": [
  "B2",
  "6.3.5",
  757
 ],
 "HB06-bal-05": [
  "B2",
  "4.5.1",
  522
 ],
 "HB06-bal-06": [
  "C1",
  "4.5.1",
  522
 ],
 "HB07-kon-1": [
  "B2",
  "6.3.8",
  799
 ],
 "HB07-kon-2": [
  "B2",
  "6.3.8",
  799
 ],
 "HB07-kon-3": [
  "B2",
  "6.3.8",
  799
 ],
 "HB07-kon-4": [
  "B2",
  "6.3.8",
  799
 ],
 "HB07-kon-5": [
  "C1",
  "6.3.8",
  799
 ],
 "HB07-kon-6": [
  "C1",
  "6.3.8",
  799
 ],
 "HB07-kop-1": [
  "A2",
  "6.3.10",
  821
 ],
 "HB07-kop-2": [
  "B1",
  "6.3.10",
  821
 ],
 "HB07-kop-3": [
  "B1",
  "6.3.10",
  821
 ],
 "HB07-kop-4": [
  "A2",
  "2.7.3",
  309
 ],
 "HB07-kop-5": [
  "A2",
  "6.3.9",
  809
 ],
 "HB07-kop-6": [
  "B1",
  "2.7.3",
  309
 ],
 "HB07-kop-7": [
  "C1",
  "6.3.10.3",
  827
 ],
 "HB07-ond-1": [
  "C1",
  "6.3.11.1",
  833
 ],
 "HB07-ond-2": [
  "C1",
  "6.3.11.1",
  833
 ],
 "HB07-ond-3": [
  "B1",
  "7.2.4",
  879
 ],
 "HB07-ond-4": [
  "B1",
  "7.2.4",
  879
 ],
 "HB07-ond-5": [
  "B2",
  "6.3.11",
  831
 ],
 "HB07-err-1": [
  "A1",
  "4.1.1",
  433
 ],
 "HB07-err-2": [
  "A1",
  "4.1.1",
  433
 ],
 "HB07-err-3": [
  "A2",
  "4.2.2.1",
  465
 ],
 "HB07-err-4": [
  "A1",
  "4.2.2.1",
  465
 ],
 "HB07-err-5": [
  "B2",
  "4.7.3",
  550
 ],
 "HB07-err-6": [
  "B2",
  "4.7.2",
  548
 ],
 "HB07-err-7": [
  "B2",
  "4.7.5",
  555
 ],
 "HB07-err-8": [
  "C1",
  "4.6.1",
  529
 ],
 "HB07-mod-1": [
  "A2",
  "4.6.1",
  529
 ],
 "HB07-mod-2": [
  "A2",
  "4.6.1",
  529
 ],
 "HB07-mod-3": [
  "A2",
  "4.6.1",
  529
 ],
 "HB07-mod-4": [
  "A1",
  "4.6.1",
  529
 ],
 "HB07-mod-5": [
  "A2",
  "4.6.1",
  529
 ],
 "HB07-mod-6": [
  "B1",
  "4.10.2",
  612
 ],
 "HB07-mod-7": [
  "B1",
  "4.6.1",
  529
 ],
 "HB07-mod-8": [
  "B2",
  "4.2.4",
  482
 ],
 "HB08-pos-01": [
  "B1",
  "2.6.6.3",
  272
 ],
 "HB08-pos-02": [
  "B1",
  "2.6.6.2",
  262
 ],
 "HB08-pos-03": [
  "B2",
  "2.6.6.2",
  262
 ],
 "HB08-pos-04": [
  "B1",
  "2.6.6.2",
  262
 ],
 "HB08-pos-05": [
  "B1",
  "2.6.6.2",
  262
 ],
 "HB08-pos-06": [
  "A1",
  "2.6.6.2",
  262
 ],
 "HB08-pos-07": [
  "A2",
  "2.6.6",
  259
 ],
 "HB08-pos-08": [
  "B1",
  "2.6.6.3",
  272
 ],
 "HB08-pos-09": [
  "B1",
  "2.6.6.2",
  262
 ],
 "HB08-jos-01": [
  "A2",
  "5.2",
  657
 ],
 "HB08-jos-02": [
  "B1",
  "5.2.3",
  663
 ],
 "HB08-jos-03": [
  "B1",
  "5.2.3",
  663
 ],
 "HB08-jos-04": [
  "C1",
  "5.2.1",
  657
 ],
 "HB08-jos-05": [
  "A2",
  "5.2.4",
  666
 ],
 "HB08-jos-06": [
  "A1",
  "5.1.1",
  635
 ],
 "HB08-jos-07": [
  "A1",
  "5.1.1",
  635
 ],
 "HB08-jos-08": [
  "C1",
  "5.2.8",
  673
 ],
 "HB08-lok-01": [
  "A1",
  "6.2.2",
  697
 ],
 "HB08-lok-02": [
  "A2",
  "6.2.3",
  709
 ],
 "HB08-lok-03": [
  "A1",
  "6.2.4",
  717
 ],
 "HB08-lok-04": [
  "B2",
  "6.2.4",
  717
 ],
 "HB08-lok-05": [
  "B1",
  "7.2.1",
  855
 ],
 "HB08-lok-06": [
  "B1",
  "7.2.3",
  871
 ],
 "HB08-lok-07": [
  "B2",
  "7.3",
  889
 ],
 "HB08-lok-08": [
  "B1",
  "7.3",
  889
 ],
 "HB08-lok-09": [
  "B1",
  "7.3.1",
  890
 ],
 "HB08-lok-10": [
  "B2",
  "7.3.1",
  890
 ],
 "HB08-ort-01": [
  "A1",
  "1.3.2",
  58
 ],
 "HB08-ort-02": [
  "A2",
  "1.3.2",
  58
 ],
 "HB08-ort-03": [
  "A2",
  "1.3.2",
  58
 ],
 "HB08-ort-04": [
  "B1",
  "1.3.2",
  58
 ],
 "HB08-ort-05": [
  "A1",
  "1.3.2",
  58
 ],
 "HB08-ort-06": [
  "B2",
  "1.3.2",
  58
 ],
 "HB08-ort-07": [
  "A1",
  "1.3.1",
  55
 ],
 "HB08-ort-08": [
  "A1",
  "1.3.1",
  55
 ],
 "HB08-ort-09": [
  "B1",
  "4.10.1",
  609
 ],
 "HB08-ort-10": [
  "B1",
  "4.10.1",
  609
 ]
}
});
