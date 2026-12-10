import { LevelId, LevelMeta, PriorityKey } from "../types";

export const LEVEL_ORDER: LevelId[] = ["ls1", "ls2", "ls3"];

export const PERIOD_INFO: Record<
  1 | 2 | 3 | 4,
  { id: 1 | 2 | 3 | 4; name: string; short: string; months: string; focusText: string }
> = {
  1: {
    id: 1,
    name: "Periode 1 (sept-nov)",
    short: "Periode 1",
    months: "sept-nov",
    focusText: "Focus op gekleed uitvoeren: onderdelen 1 t/m 5",
  },
  2: {
    id: 2,
    name: "Periode 2 (dec-jan)",
    short: "Periode 2",
    months: "dec-jan",
    focusText: "Focus op zwemkleding: onderdelen 6 t/m 9",
  },
  3: {
    id: 3,
    name: "Periode 3 (feb-mrt)",
    short: "Periode 3",
    months: "feb-mrt",
    focusText: "Focus op zwemkleding: onderdelen 10 t/m 13",
  },
  4: {
    id: 4,
    name: "Periode 4 (apr-mei)",
    short: "Periode 4",
    months: "apr-mei",
    focusText: "Examentraining, theorie & herhaling van alle onderdelen",
  },
};

export const PRIORITY_META: Record<
  PriorityKey,
  { id: PriorityKey; label: string; shortLabel: string; weight: number }
> = {
  minst: { id: "minst", label: "Minst belangrijk", shortLabel: "Minst", weight: 1 },
  belangrijk: { id: "belangrijk", label: "Belangrijk", shortLabel: "Belangrijk", weight: 2 },
  meest: { id: "meest", label: "Meest belangrijk", shortLabel: "Meest", weight: 3 },
};

export const PRIORITY_ORDER: PriorityKey[] = ["minst", "belangrijk", "meest"];

export const EXTRA_CONDITIE_OPTIONS = [
  {
    id: "reddingssprint",
    title: "1. Reddingssprint",
    text: "25 m borstcrawl\nDirect 25 m rugslag\n30 sec rust\n6 tot 10 herhalingen\n\nDoel: conditie en herstelvermogen.",
  },
  {
    id: "pop-ophaal",
    title: "2. Pop-ophaal oefening",
    text: "Zwem 25 m.\nDuik naar de bodem en pak een pop of duikobject.\nVervoer deze 25 m terug.\n1 minuut rust.\n\n4 tot 6 herhalingen.",
  },
  {
    id: "lifeguard-shuttle",
    title: "3. Lifeguard Shuttle",
    text: "12,5 m sprint\nTikken op de kant\n12,5 m terug\nTikken\n25 m sprint\n\n5 rondes achter elkaar.\n\nVergelijkbaar met een alarmering aan de badrand.",
  },
  {
    id: "abc-circuit",
    title: "4. ABC-circuit",
    text: "3 rondes:\n\n50 m borstcrawl\n25 m schoolslag\n25 m hoofd-boven-water zwemmen\n15 sec watertrappelen",
  },
  {
    id: "vervoersestafette",
    title: "5. Vervoersestafette",
    text: "In tweetallen:\n\nZwemmer A vervoert slachtoffer 25 m.\nWisselen.\nZwemmer B vervoert slachtoffer 25 m.\n\n3 tot 5 rondes.",
  },
  {
    id: "duikconditie",
    title: "6. Duikconditie",
    text: "25 m zwemmen.\n1 duikobject ophalen.\n25 m zwemmen.\n2 duikobjecten ophalen.\n25 m zwemmen.\n3 duikobjecten ophalen.\n\nSteeds zwaarder door vermoeidheid.",
  },
  {
    id: "5-minuten-continu",
    title: "7. 5 minuten continu",
    text: "Laat cursisten gedurende 5 minuten zonder stoppen zwemmen:\n\nVrije slag.\nElke minuut wisselen van slag.\nLaatste minuut hoofd-boven-water.",
  },
  {
    id: "reddingscircuit",
    title: "8. Reddingscircuit",
    text: "1 minuut per onderdeel:\n\nHoofd-boven-water zwemmen.\nWatertrappelen met armen omhoog.\nSleepgreep met partner.\nOnderwater zwemmen.\nRust.\n\n3 rondes.",
  },
  {
    id: "conditionele-redding",
    title: "9. Conditionele redding",
    text: "Scenario:\n\nStart vanaf de kant.\nSprint 25 m.\nOpduiken naar een pop op 2 m diepte.\nPop vervoeren 25 m.\nUit het water halen.",
  },
];

export const EINDSPEL_OPTIONS = [
  {
    id: "schat-van-de-reddingsbrigade",
    title: "1. Schat van de Reddingsbrigade",
    text: "Materiaal: duikringen of pittenzakjes.\n\nVerdeel de groep in 2 teams.\nLeg 20 voorwerpen op de bodem verspreid door het bad.\nOp signaal mag steeds één zwemmer vertrekken.\nNa het ophalen van een voorwerp tikt hij de volgende aan.\n\nExtra uitdaging:\n\nSommige voorwerpen liggen diep.\nBonuspunten voor rode voorwerpen.",
  },
  {
    id: "poppenroof",
    title: "2. Poppenroof",
    text: "Materiaal: 1 of 2 reddingspoppen.\n\nTwee teams aan tegenovergestelde zijden.\nDe pop ligt in het midden.\nOp nummer oproepen (1 tegen 1, 2 tegen 2, enz.).\nWie de pop naar de eigen kant sleept, scoort.\n\nLeuk omdat er snelheid én vervoerstechniek in zit.",
  },
  {
    id: "reddingsestafette",
    title: "3. Reddingsestafette",
    text: "Per team:\n\n25 m zwemmen.\nDuikobject ophalen.\n25 m vervoeren van een pop.\n25 m zwemmen met een reddingsboei.\n\nEerste team klaar wint.",
  },
  {
    id: "waterpolo-reddingsbal",
    title: "4. Waterpolo met Reddingsbal",
    text: "Kleine veldjes maken.\nAlleen hoofd-boven-water zwemmen.\nGeen onderduiken van tegenstanders.\nKorte wedstrijdjes van 3-5 minuten.\n\nGoed voor conditie en teamwork.",
  },
  {
    id: "haai-en-redders",
    title: "5. Haai en Redders",
    text: "Eén deelnemer is de haai.\nDe anderen zwemmen rond.\nWord je getikt, dan speel je bewusteloos slachtoffer.\nEen redder moet je naar de kant slepen.\nDaarna mogen jullie weer meedoen.\n\nVeel actie en beweging.",
  },
  {
    id: "onderwater-bingo",
    title: "6. Onderwater Bingo",
    text: 'Maak vooraf een lijst:\n\nRode ring\nGele ring\nGrote ring\nKleine ring\nRing uit diep gedeelte\n\nWie als eerste zijn "bingo-kaart" compleet heeft, wint.',
  },
  {
    id: "survival-race",
    title: "7. Survival Race",
    text: "Parcours met:\n\n25 m sprint.\nOnder een lijn door duiken.\nPop ophalen.\n25 m vervoeren.\nOver de kant klimmen.\n\nOp tijd of als estafette tegen elkaar.",
  },
  {
    id: "commandospel",
    title: "8. Commandospel",
    text: 'Een soort "Simon Says" in het water.\n\nVoorbeelden:\n\n"10 seconden watertrappelen!"\n"3 keer duiken!"\n"Hoofd-boven-water zwemmen!"\n"Reddingsgreep maken!"\n\nWie een fout maakt krijgt een opdracht zoals 5 borstcrawlslagen.',
  },
  {
    id: "vlaggenroof-in-het-water",
    title: "9. Vlaggenroof in het Water",
    text: "Teams aan beide kanten.\nZwemmers proberen een drijvende pion of bal te pakken uit het vak van de tegenstander.\nAangetikt = terug naar eigen helft.\n\nAltijd fanatiek bij tieners.",
  },
  {
    id: "grote-lifesaver-challenge",
    title: "10. De Grote Lifesaver Challenge",
    text: "Perfect als laatste les:\n\nTeams verdienen punten voor:\n\nSnelste 50 m.\nDiepste duik.\nSnelste popvervoer.\nLangste watertrappel (max. 2 min).\nTheorievraag.\n\nZo krijgt iedereen kans om punten te halen, niet alleen de snelste zwemmers.",
  },
];

export const EXAM_SUBITEMS_BY_LEVEL: Record<LevelId, Record<number, string[]>> = {
  ls1: {
    1: ["Dubbele polsgreep", "Achterwaartse omklemming", "Voorwaartse omklemming"],
    2: [
      "Reddingsmiddel (keuze uit 3 brigade-middelen)",
      "Pseudo-drenkeling op 10m vanuit bassinrand",
      "Adequate alarmering",
      "Op de kant brengen d.m.v. een voetje",
    ],
    3: ["Kopsprong te water vanaf startblok / rand", "50m schoolslag", "50m borstcrawl", "50m zeemansslag", "50m rugcrawl"],
    4: ["25m in de kopgreep", "25m in de schoudergreep"],
    5: [
      "Te water gaan met een compact jump",
      "25m wrikken op de rug richting de voeten",
      "10 seconden watertrappen",
      "25m wrikken op de rug richting het hoofd",
    ],
    6: [
      "Kopsprong vanaf verhoogde bassinrand / startblok",
      "Minimaal 20m onderwater zwemmen",
      "Baan uitzwemmen in schoolslag (ogen boven water)",
    ],
    7: [
      "Kopsprong vanaf bassinrand",
      "Min. 2 borstslagen & 1 rugslag (≥25m per slag)",
      "Totaal min. 200m binnen 5 min 30 sec",
    ],
    8: ["Vingerkramp (op de kant)", "Kuitkramp (op de kant)", "Bovenbeenkramp (op de kant)"],
    9: ["Vanaf bassinrand met zwemvliezen te water", "50m borstcrawl binnen 40 seconden"],
    10: [
      "Kruispeiling vanaf de kant met helper",
      "Schredesprong & zwemmen in lijn van kruispeiling",
      "Geblindeerde bril opzetten & zoeken (1,5m–3m)",
      "Pop omhoog (zeemansgreep) & bril afzetten",
    ],
    11: [
      "Achterwaartse omklemming -> 10m okselgreep",
      "Direct 10m zeemansgreep",
      "Voorwaartse omklemming -> 20m vrije greep",
      "Dubbele polsgreep -> 10m houdgreep",
      "Met geoefende zwemmer 10m triangelgreep",
    ],
    12: [
      "Hulpmiddel naar keuze van reddingsbrigade",
      "Pseudo-drenkeling op 12,5m vanuit bassinrand",
      "Adequate alarmering",
      "Op de kant brengen d.m.v. een voetje",
    ],
    13: [
      "Voorzichtig te water & benaderen (± 1,5m)",
      "Body Hug uitvoeren",
      "Draaien naar rug & vasthouden tot seintje",
    ],
  },
  ls2: {
    1: [
      "Dubbele polsgreep (3 situaties)",
      "Achterwaartse omklemming (3 situaties)",
      "Voorwaartse omklemming (3 situaties)",
    ],
    2: [
      "Hulpmiddel (keuze uit 3 brigade-middelen)",
      "Pseudo-drenkeling op 10m vanuit bassinrand",
      "Adequate alarmering",
      "Op de kant brengen d.m.v. een voetje",
    ],
    3: ["Kopsprong te water", "50m schoolslag", "50m polocrawl", "50m zeemansslag", "50m rugcrawl", "25m borstcrawl"],
    4: ["10m okselgreep", "10m kopgreep", "10m polsgreep", "10m schoudergreep", "10m zeemansgreep"],
    5: ["Van kledingstuk een drijfmiddel maken", "30 seconden blijven drijven in 'HELP'-houding"],
    6: ["Kopsprong vanaf verhoogde rand / startblok", "Direct 25m onderwater zwemmen"],
    7: [
      "Schredesprong vanaf bassinrand",
      "Min. 3 borstslagen & 2 rugslagen (≥25m per slag)",
      "Minimaal 225m binnen 6 min 15 sec",
    ],
    8: [
      "Kruispeiling op drenkeling met kramp",
      "Veilig te water & naar de kant helpen",
      "Op kant voordoen & laten nadoen",
      "Drenkeling veilig op de kant brengen",
    ],
    9: ["Vanaf bassinrand met zwemvliezen te water", "50m borstcrawl binnen 40 seconden"],
    10: [
      "Adequate alarmering (2 redders)",
      "Gebied 5m x 2,5m systematisch afzoeken (pop)",
      "Pop boven brengen & loslaten na toestemming",
    ],
    11: [
      "Compact jump -> achterw. omklemming + 10m oksel",
      "Direct 10m zeemansgreep",
      "Voorwaartse omklemming -> 20m vrije greep",
      "Dubbele polsgreep -> 10m houdgreep",
      "Met geoefende zwemmer 10m triangelgreep",
    ],
    12: [
      "Natte redding met lijnredding (2 redders)",
      "Pseudo-drenkeling op 12,5m vanuit bassinrand",
      "Adequate alarmering",
      "Op de kant brengen d.m.v. een voetje",
    ],
    13: [
      "Voorzichtig te water & benaderen (± 1,5m)",
      "Body Hug uitvoeren",
      "Draaien naar rug & vasthouden tot seintje",
    ],
  },
  ls3: {
    1: [
      "Dubbele polsgreep (3 situaties)",
      "Achterwaartse omklemming (3 situaties)",
      "Voorwaartse omklemming (3 situaties)",
    ],
    2: [
      "Natte redding met zwemvliezen & reddingsmiddel",
      "Drenkeling kalmeren / vertellen wat er gaat gebeuren",
      "Op ca. 20m (drenkeling mag niet verplaatsen)",
      "Adequate alarmering & op de kant met voetje",
    ],
    3: ["Kopsprong te water", "50m schoolslag", "50m polocrawl", "50m rugcrawl", "50m zeemansslag", "50m borstcrawl"],
    4: ["Met zwemvliezen 50m in de triangelgreep", "Direct 50m in niet-omschreven vervoersgreep"],
    5: ["Van kledingstuk een drijfmiddel maken", "30 seconden blijven drijven in 'HELP'-houding"],
    6: ["Compact jump vanaf verhoogde rand / startblok", "Direct 25m onderwater zwemmen"],
    7: [
      "Schredesprong vanaf bassinrand",
      "Min. 3 borstslagen & 2 rugslagen (≥25m per slag)",
      "Minimaal 250m binnen maximaal 7 minuten",
    ],
    8: [
      "Kruispeiling op drenkeling met kramp",
      "Voorzichtig te water & naar de kant helpen",
      "Op kant voordoen & laten nadoen",
      "Drenkeling veilig op de kant brengen",
    ],
    9: ["Vanaf bassinrand met zwemvliezen te water", "75m borstcrawl binnen 1 minuut"],
    10: [
      "Adequate alarmering (2 redders)",
      "Gebied 5m x 2,5m afzoeken (zwevend voorwerp 1,5–3m)",
      "Voorwerp boven brengen & loslaten na toestemming",
    ],
    11: [
      "Voorzichtig te water -> achterw. omklemming + 10m oksel",
      "Direct 10m polsgreep",
      "Voorwaartse omklemming -> 20m vrije greep",
      "Dubbele polsgreep -> 10m houdgreep",
      "Direct 10m zeemansgreep",
    ],
    12: [
      "Natte redding met lijnredding (2 redders)",
      "Pseudo-drenkeling op 25m vanuit bassinrand",
      "Adequate alarmering",
      "Op de kant brengen d.m.v. een voetje",
    ],
    13: ["Handelingen controle bewustzijn & ademhaling (kant)", "Afsluiten met het tonen van de kinlift"],
  },
};

export const LEVEL_META: Record<LevelId, LevelMeta> = {
  ls1: {
    id: "ls1",
    name: "Lifesaver 1",
    shortName: "LS1",
    entryRequirement: "Geen verplichte vooropleiding; aandacht voor conditie en zwemvaardigheid.",
    theoryTitle: "1.1 Theorie (schriftelijk)",
    theoryRequirement:
      "20 tekst- en fotovragen over Handleiding Life Saver hoofdstuk 1 t/m 7. Maximaal 4 fouten toegestaan voor een voldoende.",
    defaultWarmup: [
      "Kopsprong vanaf startblok",
      "50 meter schoolslag",
      "50 meter borstcrawl",
      "50 meter zeemansslag",
      "50 meter rugcrawl",
    ],
    parts: [
      {
        id: 1,
        name: "Bevrijdingsgrepen",
        attire: "Gekleed (1.2)",
        period: 1,
        protocol:
          "In diep water achtereenvolgens de 3 situaties (1: Defensief benaderen, 2: Net vastgepakt / snelle bevrijding, 3: Stevig vastgepakt / technische bevrijding) tonen voor: A. Dubbele polsgreep, B. Achterwaartse omklemming, C. Voorwaartse omklemming.",
        mainDrill:
          "Alle 3 situaties (defensief benaderen, net vastgepakt, stevig vastgepakt) gekleed uitvoeren bij dubbele polsgreep, achterwaartse omklemming en voorwaartse omklemming.",
        subdeel: {
          techniektraining: "Afweerhouding (situatie 1) en snelle vs. technische bevrijding (situatie 2 en 3).",
          zelfredding: "Gekleed kalm blijven bij onverwacht vastgrijpen en direct afstand nemen.",
          watertrappen: "Krachtig watertrappen omhoog in kleding voor contacthoogte.",
          wrikken: "Snel achterwaarts wrikken na bevrijding.",
          zwemtechnieken: "Omschakelen van benaderingszwemmen naar defensieve controle.",
        },
        oefenvorm: {
          casus: "Paniekerige drenkeling grijpt redder vast in diep water; toon situatie 1, 2 en 3.",
          estafette: "2x25m gekleed benaderen, bevrijding tonen en veilig terugzwemmen.",
          samenwerking: "Tweetallen wisselen rollen en beoordelen alle drie de grepen op techniek.",
          wedstrijd: "Zuiverheidsronde: strakke uitvoering van de 3 situaties per greep.",
        },
      },
      {
        id: 2,
        name: "Uitvoeren van een redding (droog)",
        attire: "Gekleed (1.2)",
        period: 1,
        protocol:
          "Pseudo-ongeval met twee redders in samenwerking: droge redding met een reddingsmiddel (official kiest uit 3 door de brigade beschikbaar gestelde middelen). Pseudo-drenkeling op 10m van bassinrand. Adequate alarmering en op de kant brengen d.m.v. een voetje.",
        mainDrill:
          "Samenwerking met twee redders vanaf de kant: alarmeren, kiezen/werpershouding bij de 3 brigade-reddingsmiddelen, drenkeling op 10m bereiken en op de kant brengen met een voetje.",
        subdeel: {
          techniektraining: "Stabiele werphouding met laag zwaartepunt en voetje geven aan de badrand.",
          zelfredding: "Zelf veilig op de kant blijven en voorkomen dat je het water in getrokken wordt.",
          watertrappen: "Drenkeling op 10m blijft rustig boven tot het reddingsmiddel aankomt.",
          wrikken: "Positie houden op 10m voor het aanpakken van het reddingsmiddel.",
          zwemtechnieken: "Gecontroleerd naar de kant laten trekken in rugligging.",
        },
        oefenvorm: {
          casus: "Pseudo-ongeval op 10m: voer als tweetal een droge redding uit met alarmering en voetje.",
          estafette: "Wisselend werpen met 3 beschikbare reddingsmiddelen (werplijn, klos, stok/ring).",
          samenwerking: "Rollenverdeling: alarmeerder/werper en achtervang/kantopname met voetje.",
          wedstrijd: "Doelwerpen op 10 meter afstand met tijds- en nauwkeurigheidsscore.",
        },
      },
      {
        id: 3,
        name: "Afstand zwemmen (gekleed)",
        attire: "Gekleed (1.2)",
        period: 1,
        protocol:
          "A. Kopsprong vanaf startblok of verhoogde bassinrand, direct gevolgd door: B. 50m schoolslag, C. 50m borstcrawl, D. 50m zeemansslag, E. 50m rugcrawl (totaal 200m gekleed).",
        mainDrill:
          "Doorlopende geklede serie van 200m vanaf startblok/verhoogde rand: kopsprong + 50m schoolslag + 50m borstcrawl + 50m zeemansslag + 50m rugcrawl zonder onderbreking.",
        subdeel: {
          techniektraining: "Kopsprong vanaf startblok met geklede stroomlijn en nette keerpunten.",
          zelfredding: "Ademhaling en slagfrequentie doseren met natte kleding.",
          watertrappen: "Overgang na aankomst of tijdens slagenwissel zonder wandsteun.",
          wrikken: "Ontspannen sculling tijdens het glijden in kleding.",
          zwemtechnieken: "Strakke uitvoering van schoolslag, borstcrawl, zeemansslag en rugcrawl.",
        },
        oefenvorm: {
          casus: "Simulatie lange aanloop in kleding zonder wandrust tussen de 4 slagen.",
          estafette: "4x50m geklede wisselslagestafette per viertal.",
          samenwerking: "Tempo-aangever zwemt vooruit, rest volgt in gelijke slagcadans.",
          wedstrijd: "Tijdregistratie over 200m gekleed wisselzwemmen.",
        },
      },
      {
        id: 4,
        name: "Vervoeren van een slachtoffer (gekleed)",
        attire: "Gekleed (1.2)",
        period: 1,
        protocol:
          "Pseudo-drenkeling opeenvolgend 50m gekleed vervoeren: A. 25m in de kopgreep, direct gevolgd door B. 25m in de schoudergreep.",
        mainDrill:
          "Opeenvolgende wissel op het 25m-keerpunt/midden: eerste 25m in de kopgreep, direct overpakken naar 25m in de schoudergreep in kleding.",
        subdeel: {
          techniektraining: "Vloeiende greepwissel na 25m zonder dat hoofd van drenkeling onder water zakt.",
          zelfredding: "Eigen heupen hoog houden ondanks zware natte kleding.",
          watertrappen: "Drenkeling stabiel ondersteunen tijdens overpakken van kopgreep naar schoudergreep.",
          wrikken: "Corrigerend wrikken bij koersafwijking.",
          zwemtechnieken: "Krachtige, ritmische zeemansbeenslag onder het vervoeren.",
        },
        oefenvorm: {
          casus: "Gekleed vervoer over 50m waarbij op 25m wordt gewisseld van kopgreep naar schoudergreep.",
          estafette: "2x50m geklede vervoersestafette in tweetallen.",
          samenwerking: "Feedback op vrije ademweg, armpositie en rustige greepwissel.",
          wedstrijd: "Stabiliteitstest: hoofd van drenkeling blijft constant vrij van golfslag.",
        },
      },
      {
        id: 5,
        name: "Zelfredding (gekleed)",
        attire: "Gekleed (1.2)",
        period: 1,
        protocol:
          "A. Te water gaan met een compact jump, B. 25m wrikken op de rug richting de voeten, C. 10 seconden watertrappen, D. 25m wrikken op de rug richting het hoofd.",
        mainDrill:
          "Volledige geklede zelfreddingsreeks: compact jump te water -> 25m voetwaarts wrikken -> 10 sec watertrappen -> 25m hoofdwaarts wrikken.",
        subdeel: {
          techniektraining: "Compact jump met gekruiste armen, neus/kin beschermd en benen gebogen.",
          zelfredding: "Gekleed energie besparen en direct oriënteren na compact jump.",
          watertrappen: "Exact 10 seconden rustig maar stabiel watertrappen halverwege de wrikbaan.",
          wrikken: "25m wrikken richting voeten én 25m wrikken richting hoofd op rechte lijn.",
          zwemtechnieken: "Rustige beenondersteuning indien nodig zonder spatten.",
        },
        oefenvorm: {
          casus: "Te water vallen van verhoging (compact jump) en gecontroleerd verplaatsen via wrikken.",
          estafette: "Estafette: compact jump, 12,5m voetwaarts wrikken, 10s watertrappen, 12,5m hoofdwaarts.",
          samenwerking: "Partner telt 10s watertrappen hardop af en let op rechte wriklijn.",
          wedstrijd: "Precisiewrikken tussen twee lijnen zonder de baanlijn te raken.",
        },
      },
      {
        id: 6,
        name: "Onderwater zwemmen",
        attire: "Zwemkleding (1.3)",
        period: 2,
        protocol:
          "A. Vanaf verhoogde bassinrand of startblok met een kopsprong te water, B. onmiddellijk gevolgd door minimaal 20m onderwater zwemmen, C. de baan uitzwemmen in de schoolslag met ogen boven water.",
        mainDrill:
          "Kopsprong vanaf startblok/verhoogde rand -> minimaal 20m aaneengesloten onderwater zwemmen -> rustig bovenkomen en baan uitzwemmen in schoolslag met ogen boven water.",
        subdeel: {
          techniektraining: "Diepte-instelling bij kopsprong en maximale glijfase na elke onderwaterslag.",
          zelfredding: "Kalm blijven tijdens de laatste meters en gecontroleerd bovenkomen.",
          watertrappen: "Direct overzicht houden na bovenkomen.",
          wrikken: "Handen gebruiken voor dieptecontrole onder water.",
          zwemtechnieken: "Lange schoolslag onder water en vloeiende overgang naar schoolslag hoofd-boven.",
        },
        oefenvorm: {
          casus: "Snelle benadering onder water naar 20m-lijn en direct zicht op drenkeling houden bij uitzwemmen.",
          estafette: "Onderwater-estafette met afgeloste tik na uitzwemmen van de 25m-baan.",
          samenwerking: "Veiligheidsobservator op de kant/lijn volgt elke onderwaterzwemmer.",
          wedstrijd: "Zo min mogelijk onderwaterslagen gebruiken om de 20m-markering te passeren.",
        },
      },
      {
        id: 7,
        name: "Afstand zwemmen (zwemkleding)",
        attire: "Zwemkleding (1.3)",
        period: 2,
        protocol:
          "Kopsprong vanaf bassinrand, direct max. 5 min 30 sec zwemmen verdeeld over min. 2 borstslagen en 1 rugslag naar keuze. Elke slag min. 25m opeenvolgend. Totaal minimaal 200m binnen 5:30.",
        mainDrill:
          "200m binnen 5 min 30 sec na kopsprong, opgebouwd uit minimaal 2 borstslagen en 1 rugslag (elke slag minstens 25m aaneengesloten).",
        subdeel: {
          techniektraining: "Tempo-opbouw voor 5:30 en efficiënte keerpunten per slag.",
          zelfredding: "Tempo indelen om verzuring te voorkomen.",
          watertrappen: "Kort actief herstel indien gewenst zonder tijdsverlies.",
          wrikken: "Ontspannen schakelen naar de gekozen rugslag.",
          zwemtechnieken: "Combinatie van bijv. 100m schoolslag, 50m borstcrawl en 50m rugcrawl/zeemansslag.",
        },
        oefenvorm: {
          casus: "Simulatie examentest: klok loopt mee vanaf kopsprong tot 200m binnen 5:30.",
          estafette: "Ploegentest 4x200m waarbij elke zwemmer eigen slagencombinatie kiest.",
          samenwerking: "Tijdwaarnemer aan de kant geeft elke 50m tussentijd door.",
          wedstrijd: "Proefmeting: ruim onder 5:30 finishen met correcte slagenverdeling.",
        },
      },
      {
        id: 8,
        name: "Verhelpen van kramp",
        attire: "Zwemkleding (1.3)",
        period: 2,
        protocol:
          "Het op de kant uitvoeren van maatregelen tegen kramp bij jezelf met betrekking tot: A. Vingerkramp, B. Kuitkramp, C. Bovenbeenkramp.",
        mainDrill:
          "Op de kant systematisch demonstreren en toelichten van zelfhulp bij: A. Vingerkramp, B. Kuitkramp en C. Bovenbeenkramp (rekken, ontspannen en voorzichtig masseren).",
        subdeel: {
          techniektraining: "Juiste rekrichting per spiergroep zonder rukken.",
          zelfredding: "Kalmte bewaren en direct herkennen welke spier verkrampt is.",
          watertrappen: "In het water oefenen hoe je rustig naar de kant drijft bij beginnende kramp.",
          wrikken: "Met vrije ledematen rustig naar de kant wrikken.",
          zwemtechnieken: "Aangepast zwemmen zonder belasting van de verkrampte spier.",
        },
        oefenvorm: {
          casus: "Instructeur roept een van de 3 krampvormen; kandidaat toont direct juiste handeling op de kant.",
          estafette: "25m zwemmen, uitstappen en op de kant vinger-, kuit- of bovenbeenkramp verhelpen.",
          samenwerking: "Tweetallen controleren elkaar op juiste uitvoering (tenen naar scheen, bovenbeen strekken/buigen).",
          wedstrijd: "Snelle kennistest op de kant met 3 krampkaarten.",
        },
      },
      {
        id: 9,
        name: "Zwemmen met zwemvliezen",
        attire: "Zwemkleding (1.3)",
        period: 2,
        protocol:
          "Vanaf de bassinrand met zwemvliezen aan te water gaan en vervolgens 50m borstcrawl zwemmen met zwemvliezen binnen 40 seconden.",
        mainDrill:
          "Veilig te water gaan vanaf de bassinrand met zwemvliezen aan (achterwaarts of schredesprong volgens afspraak) en 50m borstcrawl voluit binnen de limiet van 40 seconden.",
        subdeel: {
          techniektraining: "Diepe, gestrekte crawlbeenslag vanuit de heup met zwemvliezen.",
          zelfredding: "Vliezen veilig aan- en uittrekken aan de rand zonder balansverlies.",
          watertrappen: "Verticaal blijven drijven met zwemvliezen aan.",
          wrikken: "Keren bij de 25m-wand met zwemvliezen.",
          zwemtechnieken: "50m borstcrawl op snelheid met optimale arminzet en ademhaling.",
        },
        oefenvorm: {
          casus: "Snelle inzet op 50m vanaf bassinrand met tijdslimiet van 40 seconden.",
          estafette: "4x50m zwemvliezen-sprintestafette.",
          samenwerking: "Partner klokt exacte tijd en geeft signaal op het 25m-keerpunt.",
          wedstrijd: "Officieel 50m zwemvliezen tijdproef (< 40 sec).",
        },
      },
      {
        id: 10,
        name: "Zoeken naar slachtoffer",
        attire: "Zwemkleding (1.3)",
        period: 3,
        protocol:
          "A. Kruispeiling vanaf de kant met helper op zichtbare drenkeling (vervangen door gezonken reddingspop), B. Schredesprong te water en zwemmen in lijn van kruispeiling, C. Ter plaatse geblindeerde bril opzetten en veilig zoeken (diepte 1,5m–3m), D. Pop omhoog halen (zeemansgreep), bril afzetten, loslaten op aanwijzing official.",
        mainDrill:
          "Volledige zoekprocedure: kruispeiling met persoon op de kant -> schredesprong -> in rechte lijn zwemmen -> geblindeerde bril opzetten -> pop opduiken (1,5–3m diep) -> zeemansgreep boven -> bril af en pas loslaten na seintje.",
        subdeel: {
          techniektraining: "Schredesprong met blik strak op referentiepunt van de kruispeiling.",
          zelfredding: "Geblindeerde bril rustig opzetten tijdens watertrappen zonder oriëntatieverlies.",
          watertrappen: "Positie houden op de peilplek terwijl bril wordt opgezet.",
          wrikken: "Systematisch tastend zoeken langs de bodem met veilige handhouding.",
          zwemtechnieken: "Hoekduik op diepte en krachtige beeninzet bij omhoog brengen pop in zeemansgreep.",
        },
        oefenvorm: {
          casus: "Volledig examen-scenario met kruispeiling, helper op de kant, geblindeerde bril en pop (1,5–3m).",
          estafette: "Oriëntatie-oefening: zwemmen op aanwijzing van vaste kantpeiler.",
          samenwerking: "Tweetal oefent duidelijke aanwijzingen en handgebaren bij kruispeiling.",
          wedstrijd: "Nauwkeurigheidstest: hoe dicht bij de pop kom je puur op de kruispeiling?",
        },
      },
      {
        id: 11,
        name: "Vervoeren van slachtoffer (zwemkleding)",
        attire: "Zwemkleding (1.3)",
        period: 3,
        protocol:
          "Voorzichtig te water, borstslag naar pseudo-drenkeling, stevig laten vastpakken + bevrijdingsgrepen tonen + vervoeren: A. Achterwaartse omklemming -> 10m okselgreep, B. Direct 10m zeemansgreep, C. Voorwaartse omklemming -> 20m vrije greep (niet uit handleiding), D. Dubbele polsgreep -> 10m houdgreep, E. Met geoefende zwemmer 10m triangelgreep.",
        mainDrill:
          "Combinatie van voorzichtig te water gaan, benaderen in borstslag, stevige bevrijdingen (A t/m D) direct gekoppeld aan de verplichte vervoersgrepen (10m oksel, 10m zeemans, 20m niet-handleiding greep, 10m houdgreep) plus 10m triangelgreep.",
        subdeel: {
          techniektraining: "Vloeiende overgang van technische bevrijding direct naar de gevraagde vervoersgreep.",
          zelfredding: "Energieverdeling over totaal 60m vervoer inclusief 20m eigen vervoersgreep.",
          watertrappen: "Stabiel oppakken bij wissel van achterwaartse naar voorwaartse greep.",
          wrikken: "Controle houden bij eenzijdige en tweezijdige grepen (triangelgreep).",
          zwemtechnieken: "Benaderen in borstslag, vervoeren in zeemansslag en rugbeenslag.",
        },
        oefenvorm: {
          casus: "Doorlopend parcours met alle vijf combinaties A t/m E met wisselende pseudo-drenkelingen.",
          estafette: "Estafette per tweetal waarbij vooraf wordt afgesproken welke eigen vervoersgreep (C) wordt gebruikt.",
          samenwerking: "Geoefende zwemmer fungeert als partner voor de 10m triangelgreep (E).",
          wedstrijd: "Creativiteits- en veiligheidscheck op de 20m vrije vervoersgreep (niet uit handleiding).",
        },
      },
      {
        id: 12,
        name: "Uitvoeren van een redding (nat)",
        attire: "Zwemkleding (1.3)",
        period: 3,
        protocol:
          "Pseudo-ongeval met twee redders in samenwerking: natte redding met een hulpmiddel naar keuze van de reddingsbrigade. Pseudo-drenkeling op 12,5m vanuit bassinrand. Adequate alarmering en op de kant brengen d.m.v. een voetje.",
        mainDrill:
          "Tweeredders-actie in zwemkleding: alarmeren -> met brigade-reddingsmiddel te water -> pseudo-drenkeling op 12,5m benaderen en veiligstellen -> samen terugbrengen en op de kant brengen met een voetje.",
        subdeel: {
          techniektraining: "Hulpmiddel tussen redder en drenkeling plaatsen + kantopname met voetje.",
          zelfredding: "Veilige afstand bewaren vóór overgave van het hulpmiddel.",
          watertrappen: "Communiceren en geruststellen op 12,5m afstand.",
          wrikken: "Draaien bij de rand om goed voor het voetje te positioneren.",
          zwemtechnieken: "Snelle benadering met drijfmiddel (hoofd boven water) en krachtig vervoer terug.",
        },
        oefenvorm: {
          casus: "Volledig pseudo-ongeval op 12,5m met twee redders, alarmering en reddingsboei/torpedoboei.",
          estafette: "Teamredding over 12,5m met snelle wissel van redder en kantondersteuner.",
          samenwerking: "Afspraken maken vooraf: wie alarmeert, wie gaat te water, wie geeft voetje.",
          wedstrijd: "Tijdmeting van alarmering tot beide voeten van drenkeling veilig op de kant staan.",
        },
      },
      {
        id: 13,
        name: "Speciale vaardigheden (Body Hug)",
        attire: "Zwemkleding (1.3)",
        period: 3,
        protocol:
          "A. Voorzichtig te water gaan en zwemmen naar bewusteloze (op buik liggende) pseudo-drenkeling op ± 1,5m van de kant, B. Body Hug uitvoeren, C. Drenkeling draaien naar rug en vasthouden tot official aangeeft dat hij losgelaten mag worden.",
        mainDrill:
          "Geruisloos en voorzichtig te water -> zachte benadering zonder golfslag (± 1,5m) -> Body Hug aanleggen -> gecontroleerd draaien om lengte-as -> stabiel vasthouden tot seintje official.",
        subdeel: {
          techniektraining: "Arm- en rompfixatie van de Body Hug met optimale nek/rug-ondersteuning.",
          zelfredding: "Eigen drijfvermogen beheersen zonder plotselinge bewegingen.",
          watertrappen: "Zachte beenbeweging om op juiste diepte te blijven bij het draaien.",
          wrikken: "Rustig stabiliseren tijdens het omrollen van buik naar rug.",
          zwemtechnieken: "Voorzichtig te water glijden en golfvrije schoolslag over 1,5m.",
        },
        oefenvorm: {
          casus: "Bewusteloze zwemmer ligt op buik op 1,5m van de kant: voer volledige Body Hug uit.",
          estafette: "Precisie-oefening per tweetal in rustige baan zonder golfslag.",
          samenwerking: "Feedback van slachtoffer: voelde de draai vloeiend en zonder schokken?",
          wedstrijd: "Stabiliteitsbeoordeling: 15 sec bewegingsloos vasthouden na draai.",
        },
      },
    ],
  },
  ls2: {
    id: "ls2",
    name: "Lifesaver 2",
    shortName: "LS2",
    entryRequirement: "Instroomeis: Geldige verklaring eerste hulp (Examenreglement Lifesaving art. 4.12).",
    theoryTitle: "2.1 Theorie (mondeling)",
    theoryRequirement:
      "Mondelinge beheersing van handelingen bij het redden van drenkelingen uit open water. Omvat Handleiding Life Saver hoofdstuk 1 t/m 7.",
    defaultWarmup: [
      "Kopsprong vanaf startblok of verhoogde bassinrand",
      "50 meter schoolslag",
      "50 meter polocrawl",
      "50 meter zeemansslag",
      "50 meter rugcrawl",
      "25 meter borstcrawl",
    ],
    parts: [
      {
        id: 1,
        name: "Bevrijdingsgrepen",
        attire: "Gekleed (2.2)",
        period: 1,
        protocol:
          "In diep water achtereenvolgens de 3 situaties (1: Defensief benaderen, 2: Net vastgepakt / snelle bevrijding, 3: Stevig vastgepakt / technische bevrijding) tonen voor: A. Dubbele polsgreep, B. Achterwaartse omklemming, C. Voorwaartse omklemming.",
        mainDrill:
          "Aanscherping op tempo en controle in kleding: alle 3 situaties (defensief, net vastgepakt, stevig vastgepakt) voor dubbele polsgreep, achterwaartse omklemming en voorwaartse omklemming.",
        subdeel: {
          techniektraining: "Explosieve doch gecontroleerde bevrijding uit stevige grepen in open-water scenario's.",
          zelfredding: "Gekleed overzicht bewaren na losmaken en afstand creëren.",
          watertrappen: "Hoog watertrappen in natte kleding zonder krachtverlies.",
          wrikken: "Snel achterwaarts wegwrikken met directe visuele controle.",
          zwemtechnieken: "Omslag van polocrawl-benadering naar defensieve houding.",
        },
        oefenvorm: {
          casus: "Open-water scenario in kleding: drenkeling probeert redder vast te grijpen bij benadering.",
          estafette: "2x25m gekleed polocrawl benaderen en direct bevrijdingsgreep toepassen.",
          samenwerking: "Tweetallen testen onverwachte grepen (A, B of C op teken instructeur).",
          wedstrijd: "Zuiverheidstoets op alle drie situaties met snelle omschakeling.",
        },
      },
      {
        id: 2,
        name: "Uitvoeren van een redding (droog)",
        attire: "Gekleed (2.2)",
        period: 1,
        protocol:
          "Pseudo-ongeval met twee redders in samenwerking: droge redding met een hulpmiddel (official kiest uit 3 door brigade beschikbaar gestelde hulpmiddelen). Pseudo-drenkeling op 10m van bassinrand. Adequate alarmering en op de kant brengen d.m.v. een voetje.",
        mainDrill:
          "Tweeredders droge redding op 10m in kleding: snelle alarmering, keuze uit 3 brigade-hulpmiddelen, effectief binnenhalen en gecontroleerd op de kant brengen met een voetje.",
        subdeel: {
          techniektraining: "Doelgericht werpen over 10m en stabiel voetje geven in samenwerking.",
          zelfredding: "Veilige eigen positie op de kant en communicatie richting slachtoffer.",
          watertrappen: "Drenkeling op 10m drijft energiezuinig tot hulpmiddel binnen bereik is.",
          wrikken: "Kort bijsturen om hulpmiddel gecontroleerd vast te grijpen.",
          zwemtechnieken: "Rustige rugligging tijdens het naar de kant trekken.",
        },
        oefenvorm: {
          casus: "Pseudo-ongeval op 10m met verrassingskeuze uit 3 reddingsmiddelen + alarmering.",
          estafette: "Snelle inzet met werplijn, reddingsklos en reddingsstok.",
          samenwerking: "Heldere taakverdeling tussen redder 1 (alarmering/worp) en redder 2 (zekering/voetje).",
          wedstrijd: "Precisie- en tijdrace: binnen 35 sec drenkeling op 10m veilig op de kant.",
        },
      },
      {
        id: 3,
        name: "Afstand zwemmen (gekleed)",
        attire: "Gekleed (2.2)",
        period: 1,
        protocol:
          "A. Kopsprong vanaf startblok of verhoogde bassinrand, direct gevolgd door: B. 50m schoolslag, C. 50m polocrawl, D. 50m zeemansslag, E. 50m rugcrawl, F. 25m borstcrawl (totaal 225m gekleed).",
        mainDrill:
          "Doorlopende geklede reeks van 225m na kopsprong: 50m schoolslag -> 50m polocrawl -> 50m zeemansslag -> 50m rugcrawl -> 25m borstcrawl.",
        subdeel: {
          techniektraining: "Overgang van polocrawl (hoofd hoog) naar zeemansslag en afsluitende 25m borstcrawl.",
          zelfredding: "Uithoudingsvermogen in natte kleding over 225m bewaken.",
          watertrappen: "Kort stabiliseren indien nodig zonder muurcontact.",
          wrikken: "Efficiënte handdruk bij rug- en zeemansslag.",
          zwemtechnieken: "Alle 5 gevraagde slagen (schoolslag, polocrawl, zeemansslag, rugcrawl, borstcrawl) zuiver zwemmen.",
        },
        oefenvorm: {
          casus: "Geklede duurproef 225m met wisselende oriëntatie-eisen (polocrawl met zicht vooruit).",
          estafette: "Ploegenestafette over de exacte LS2-slagenreeks.",
          samenwerking: "Zwemmen in lijnformatie met wisselende kopzwemmer per 50m.",
          wedstrijd: "Tijdproef 225m gekleed met aandacht voor strakke afsluitende 25m borstcrawl.",
        },
      },
      {
        id: 4,
        name: "Vervoeren van een slachtoffer (gekleed)",
        attire: "Gekleed (2.2)",
        period: 1,
        protocol:
          "Pseudo-drenkeling opeenvolgend 50m gekleed vervoeren in 5 grepen van elk 10 meter: A. 10m okselgreep, B. 10m kopgreep, C. 10m polsgreep, D. 10m schoudergreep, E. 10m zeemansgreep.",
        mainDrill:
          "Vloeiende serie van 5x10m vervoeren in kleding (okselgreep -> kopgreep -> polsgreep -> schoudergreep -> zeemansgreep) zonder de ademweg in gevaar te brengen.",
        subdeel: {
          techniektraining: "Razendsnel en veilig omwisselen van greep elke 10 meter.",
          zelfredding: "Eigen ademhaling en heuphoogte bewaken tijdens snelle wissels.",
          watertrappen: "Steun houden bij wissel tussen enkelzijdige (pols) en tweezijdige grepen.",
          wrikken: "Corrigeren met vrije arm tijdens oksel- en polsgreep.",
          zwemtechnieken: "Krachtige zeemansbeenslag doorlopend over alle 50 meters.",
        },
        oefenvorm: {
          casus: "50m vervoer door druk water met om de 10m verplichte wissel naar een andere greep.",
          estafette: "Estafette over 25m bad waarbij elke 10m op fluitsignaal wordt gewisseld.",
          samenwerking: "Kantbegeleider roept de 10m-markeringen en controleert volgorde A t/m E.",
          wedstrijd: "Vloeiendheidsproef: wie wisselt alle 5 grepen zonder dat drenkeling zakt?",
        },
      },
      {
        id: 5,
        name: "Zelfredding (HELP-houding)",
        attire: "Gekleed (2.2)",
        period: 1,
        protocol:
          "In het water, waar niet kan worden gestaan en los van kant of lijn, van één van de kledingstukken een drijfmiddel maken en hierop 30 seconden blijven drijven in een 'HELP'-houding.",
        mainDrill:
          "In diep water los van kant/lijn kledingstuk uittrekken (broek of shirt), vullen met lucht (drijfmiddel maken) en 30 seconden stabiel blijven drijven in de HELP-houding.",
        subdeel: {
          techniektraining: "Snel uittrekken van broek/jas in diep water, knopen en lucht inslaan.",
          zelfredding: "HELP-houding (benen opgetrokken, armen strak om drijfmiddel) 30 sec volhouden.",
          watertrappen: "Stabiel watertrappen tijdens het klaarmaken van het kledingdrijfmiddel.",
          wrikken: "Lichte wrikcorrectie als het drijfmiddel wegrolt.",
          zwemtechnieken: "Energiebesparend handelen onder water bij uittrekken schoenen/broek.",
        },
        oefenvorm: {
          casus: "Langdurig te water in koud open water: maak drijfmiddel van kleding en neem 30s HELP-houding aan.",
          estafette: "Wie heeft het snelst en strakst een bruikbaar drijfmiddel gevuld met lucht?",
          samenwerking: "Na 30s HELP-houding aansluiten tot een gezamenlijke huddle-kring.",
          wedstrijd: "30-seconden drijftest volledig los van kant en drijflijn.",
        },
      },
      {
        id: 6,
        name: "Onderwater zwemmen (25m)",
        attire: "Zwemkleding (2.3)",
        period: 2,
        protocol:
          "A. Vanaf de verhoogde bassinrand of startblok met een kopsprong te water gaan, B. onmiddellijk gevolgd door 25 meter onderwater zwemmen.",
        mainDrill:
          "Vanaf startblok of verhoogde rand met een strakke kopsprong te water en direct de volledige 25 meter aaneengesloten onderwater zwemmen.",
        subdeel: {
          techniektraining: "Optimale kopsprong-hoek om direct in het ideale glijspoor op 1m diepte te komen.",
          zelfredding: "Rustige hartslag en ontspannen spieren voor 25m apneu.",
          watertrappen: "Gecontroleerd uithijgen en oriënteren bij aantikken van de 25m-wand.",
          wrikken: "Stabiele armtrekking onder water met lange glijpauze.",
          zwemtechnieken: "Krachtige onderwaterschoolslag met maximale uitdrijf per slag.",
        },
        oefenvorm: {
          casus: "Overbruggen van volle badlengte (25m) onder water voor snelle onderwaterbenadering.",
          estafette: "Opbouwtraining: 15m -> 20m -> 25m onder water met ruime rustpauzes.",
          samenwerking: "Verplichte 1-op-1 veiligheidsobservator langs de badrand bij elke duik.",
          wedstrijd: "Aantal slagen tellen over 25m onder water (efficiëntie-uitdaging).",
        },
      },
      {
        id: 7,
        name: "Afstand zwemmen (225m)",
        attire: "Zwemkleding (2.3)",
        period: 2,
        protocol:
          "Vanaf bassinrand met schredesprong te water, direct max. 6 min 15 sec zwemmen verdeeld over min. 3 borstslagen en 2 rugslagen naar keuze. Elke slag min. 25m opeenvolgend. Totaal minimaal 225 meter.",
        mainDrill:
          "Schredesprong te water -> minimaal 225m zwemmen binnen 6 min 15 sec, verdeeld over min. 3 verschillende borstslagen en 2 verschillende rugslagen (elke slag min. 25m).",
        subdeel: {
          techniektraining: "Schredesprong met hoofd boven water en strakke slagenindeling over 225m.",
          zelfredding: "Tempo verdelen over 5 verschillende slagblokken.",
          watertrappen: "Kort omschakelen op keerpunten zonder tijdverlies.",
          wrikken: "Overgang tussen diverse rugslagen (rugcrawl, enkelvoudige/dubbele rugslag).",
          zwemtechnieken: "Minimaal 3 borstslagen (bijv. schoolslag, borstcrawl, polocrawl/zeemansslag) + 2 rugslagen.",
        },
        oefenvorm: {
          casus: "Proefopdracht met eigen slagschema vooraf opgeschreven en getest tegen 6:15 limiet.",
          estafette: "Teamzwemmen 225m waarbij alle 5 gekozen slagen hardop worden benoemd.",
          samenwerking: "Kantpartner controleert of elke slag minimaal 25m wordt volgehouden.",
          wedstrijd: "Tussentijd-wedstrijd op constante splits over 225m.",
        },
      },
      {
        id: 8,
        name: "Verhelpen van kramp (drenkeling)",
        attire: "Zwemkleding (2.3)",
        period: 2,
        protocol:
          "A. Kruispeiling op drenkeling met kramp in het water (keuze official), B. Veilig te water, benaderen en veilig naar kant helpen, C. Op de kant voordoen hoe kramp op te lossen (drenkeling laten nadoen), D. Drenkeling veilig op de kant brengen.",
        mainDrill:
          "Complete kramp-assistentie: kruispeiling uitvoeren -> veilig te water -> drenkeling met kramp naar de kant helpen -> op de kant oplossing voordoen en laten nadoen -> drenkeling veilig op de kant brengen.",
        subdeel: {
          techniektraining: "Kruispeiling aanwijzen en rustig begeleiden van verkrampt slachtoffer.",
          zelfredding: "Instructie geven zodat slachtoffer zelf leert handelen.",
          watertrappen: "Slachtoffer in het water ondersteunen bij eerste verlichting aan de rand.",
          wrikken: "Stabiel houden van slachtoffer tegen de rand tijdens instructie.",
          zwemtechnieken: "Ondersteunend vervoer zonder het verkrampte been/arm extra te belasten.",
        },
        oefenvorm: {
          casus: "Official kiest type kramp bij slachtoffer in diep water; voer volledige keten A t/m D uit.",
          estafette: "Wisseloefening tussen kuit-, bovenbeen- en vingerkramp als slachtoffercasus.",
          samenwerking: "Duidelijk coachen: voordoen op de kant en controleren of slachtoffer het goed nadoet.",
          wedstrijd: "Rollenspel met beoordeling op rust, communicatie en veilige kantopname.",
        },
      },
      {
        id: 9,
        name: "Zwemmen met zwemvliezen",
        attire: "Zwemkleding (2.3)",
        period: 2,
        protocol:
          "Vanaf de bassinrand met zwemvliezen aan te water gaan en vervolgens 50m borstcrawl met zwemvliezen binnen 40 seconden.",
        mainDrill:
          "Met zwemvliezen vanaf bassinrand te water gaan en krachtig 50m borstcrawl sprinten onder de 40 seconden.",
        subdeel: {
          techniektraining: "Krachtige, gestrekte slag vanuit de heup en scherp keermoment.",
          zelfredding: "Veilige tewaterlating met vliezen aan (voorkom omslaan of kant stoten).",
          watertrappen: "Hoog op de vliezen drijven voor startsignaal.",
          wrikken: "Snel draaien aan het 25m-keerpunt.",
          zwemtechnieken: "Maximale voortstuwing in borstcrawl met gestrekte armen en vlotte ademhaling.",
        },
        oefenvorm: {
          casus: "Spoedbenadering in open water met zwemvliezen binnen 40 sec tijdslimiet.",
          estafette: "4x50m zwemvliezen-sprint met start vanaf de bassinrand.",
          samenwerking: "Tijdwaarnemer klokt en analyseert keerpuntwinst.",
          wedstrijd: "Tijdmeting 50m borstcrawl met zwemvliezen (< 40 sec).",
        },
      },
      {
        id: 10,
        name: "Zoeken naar slachtoffer (5 x 2,5m)",
        attire: "Zwemkleding (2.3)",
        period: 3,
        protocol:
          "A. Pseudo-ongeval met twee redders: natte redding waarbij gebied van 5m x 2,5m systematisch wordt afgezocht naar gevulde reddingspop (afgesloten doppen), B. Pop boven water brengen en na toestemming official weer laten zakken, C. Adequate alarmering.",
        mainDrill:
          "Tweeredders zoekactie: adequate alarmering -> afgebakend zoekgebied van 5m lang bij 2,5m breed systematisch afzoeken naar gevulde reddingspop -> pop samen/onderling bovenbrengen -> pas na toestemming official loslaten.",
        subdeel: {
          techniektraining: "Gecoördineerd afzoeken van een 5m x 2,5m vak in zoekslagen/duiken.",
          zelfredding: "Onderwaterveiligheid in tweetallen: elkaar niet hinderen bij opstijgen.",
          watertrappen: "Afstemmen en ademhalen tussen opeenvolgende zoekduiken.",
          wrikken: "Systeemvast afzoeken van de bodem zonder stroken over te slaan.",
          zwemtechnieken: "Herhaalde hoekduiken en pop omhoog brengen met stevige greep.",
        },
        oefenvorm: {
          casus: "Volledig pseudo-ongeval in afgezet 5m x 2,5m vak met gevulde reddingspop en alarmering.",
          estafette: "Zoekpatronen trainen op snelheid en volledigheid (geen blinde vlekken in vak).",
          samenwerking: "Taakverdeling tussen twee redders: overlappende zoekbanen en communicatie boven water.",
          wedstrijd: "Welk tweetal vindt de pop in het 5x2,5m vak met de strakste systematiek?",
        },
      },
      {
        id: 11,
        name: "Vervoeren van slachtoffer (compact jump)",
        attire: "Zwemkleding (2.3)",
        period: 3,
        protocol:
          "Compact jump vanaf bassinrand, borstslag naar pseudo-drenkeling, stevig laten vastpakken + bevrijdingsgrepen + vervoeren: A. Achterwaartse omklemming -> 10m okselgreep, B. Direct 10m zeemansgreep, C. Voorwaartse omklemming -> 20m vrije greep (niet uit handleiding), D. Dubbele polsgreep -> 10m houdgreep, E. Met geoefende zwemmer 10m triangelgreep.",
        mainDrill:
          "Start met compact jump te water -> borstslag -> alle 4 stevige bevrijdingen gekoppeld aan de gevraagde vervoersgrepen (10m oksel, 10m zeemans, 20m vrije vervoersgreep niet uit handleiding, 10m houdgreep) en 10m triangelgreep.",
        subdeel: {
          techniektraining: "Compact jump met direct visueel herstel richting pseudo-drenkeling.",
          zelfredding: "Conditiebehoud over de totale reeks na een compact jump.",
          watertrappen: "Duidelijk verschil tussen technische bevrijding en controle voor vervoer.",
          wrikken: "Stabiele lichaamshouding tijdens de 20m eigen vervoersgreep en triangelgreep.",
          zwemtechnieken: "Krachtige benaderingsborstslag en efficiënte vervoersslagen.",
        },
        oefenvorm: {
          casus: "Doorlopend parcours vanaf compact jump t/m 10m triangelgreep.",
          estafette: "Tweetallen werken de volledige keten A t/m E af met wisselende rollen.",
          samenwerking: "Afstemmen van de triangelgreep met een geoefende partner.",
          wedstrijd: "Evaluatie van de 20m alternatieve vervoersgreep op ergonomie en veiligheid.",
        },
      },
      {
        id: 12,
        name: "Uitvoeren van een redding (lijnredding)",
        attire: "Zwemkleding (2.3)",
        period: 3,
        protocol:
          "Pseudo-ongeval met twee redders in samenwerking: natte redding met behulp van een lijnredding. Pseudo-drenkeling op 12,5m vanuit bassinrand. Adequate alarmering en op de kant brengen d.m.v. een voetje.",
        mainDrill:
          "Tweeredders lijnredding: alarmeren -> redder met reddingslijn/gordel te water naar 12,5m -> contact maken en veiligstellen -> lijnredder op kant haalt beiden binnen -> op de kant brengen met een voetje.",
        subdeel: {
          techniektraining: "Lijnbeheer zonder knopen/verstrikt raken, juiste greep aan de drenkeling en voetje geven.",
          zelfredding: "Voorkomen dat de lijn om benen of hals van redder/drenkeling slaat.",
          watertrappen: "Signalen geven naar kanthelper (stop / binnenhalen) op 12,5m.",
          wrikken: "Stabiel keren en achterwaarts mee laten halen op de lijn.",
          zwemtechnieken: "Krachtige benadering met lijnweerstand (borstcrawl/polocrawl).",
        },
        oefenvorm: {
          casus: "Volledige lijnredding op 12,5m met twee redders, heldere arm-/fluitcommando's en voetje.",
          estafette: "Lijnredding-estafette waarbij werper/lijnbeheerder en zwemmer wisselen.",
          samenwerking: "Duidelijke communicatie tussen zwemmende redder en lijnbeheerder op de kant.",
          wedstrijd: "Tijdproef van alarmering en lijnuitgifte tot volledige kantopname met voetje.",
        },
      },
      {
        id: 13,
        name: "Speciale vaardigheden (Body Hug)",
        attire: "Zwemkleding (2.3)",
        period: 3,
        protocol:
          "A. Voorzichtig te water gaan en zwemmen naar bewusteloze (op buik liggende) pseudo-drenkeling op ± 1,5m van de kant, B. Body Hug uitvoeren, C. Drenkeling draaien naar rug en vasthouden tot official aangeeft dat hij losgelaten mag worden.",
        mainDrill:
          "Voorzichtig te water gaan -> golfvrije benadering over ± 1,5m -> nauwkeurige Body Hug aanleggen -> bewusteloze drenkeling vloeiend naar rug draaien en fixeren tot toestemming official.",
        subdeel: {
          techniektraining: "Hoofd-, nek- en rompstabilisatie tijdens het omrollen vanuit buikligging.",
          zelfredding: "Volledige lichaamsbeheersing en kalme ademhaling.",
          watertrappen: "Minimale, gelijkmatige beenbeweging bij het draaien.",
          wrikken: "Micro-correcties om de drenkeling horizontaal te houden.",
          zwemtechnieken: "Rustig glijdend te water en behoedzaam naderen.",
        },
        oefenvorm: {
          casus: "Mogelijk wervelletsel bij bewusteloze op 1,5m van de kant: voer Body Hug exact uit.",
          estafette: "Stilte- en precisie-oefening: draai het slachtoffer met minimale rimpeling.",
          samenwerking: "Slachtoffer geeft directe feedback op nekcomfort tijdens de draai.",
          wedstrijd: "Kwaliteitstoets met focus op ademweg vrijhouden en geduld tot seintje.",
        },
      },
    ],
  },
  ls3: {
    id: "ls3",
    name: "Lifesaver 3",
    shortName: "LS3",
    maxTheoryChapter: 8,
    entryRequirement: "Instroomeis: Geldige verklaring eerste hulp (art. 4.12) + diploma Lifesaver 2.",
    theoryTitle: "3.1 Theorie (mondeling)",
    theoryRequirement:
      "Mondelinge beheersing van handelingen bij het redden van drenkelingen uit open water. Omvat Handleiding Life Saver hoofdstuk 1 t/m 8.",
    defaultWarmup: [
      "Kopsprong vanaf startblok of verhoogde bassinrand",
      "50 meter schoolslag",
      "50 meter polocrawl",
      "50 meter rugcrawl",
      "50 meter zeemansslag",
      "50 meter borstcrawl",
    ],
    parts: [
      {
        id: 1,
        name: "Bevrijdingsgrepen",
        attire: "Gekleed (3.2)",
        period: 1,
        protocol:
          "In diep water achtereenvolgens de 3 situaties (1: Defensief benaderen, 2: Net vastgepakt / snelle bevrijding, 3: Stevig vastgepakt / technische bevrijding) tonen voor: A. Dubbele polsgreep, B. Achterwaartse omklemming, C. Voorwaartse omklemming.",
        mainDrill:
          "Gekleed op examenniveau alle 3 situaties uitvoeren bij dubbele polsgreep, achterwaartse omklemming en voorwaartse omklemming met directe omschakeling.",
        subdeel: {
          techniektraining: "Snelle en technische bevrijdingen zonder energieverlies in kleding.",
          zelfredding: "Direct afstand nemen en spraakcontact herstellen na bevrijding.",
          watertrappen: "Krachtig watertrappen in natte kleding tijdens onverwacht contact.",
          wrikken: "Snel achterwaarts wegwrikken uit gevaarzone.",
          zwemtechnieken: "Benaderen in polocrawl met scherp zicht op drenkeling.",
        },
        oefenvorm: {
          casus: "Open-water stress-scenario in kleding met wisselende omklemmingen.",
          estafette: "2x25m benaderen, bevrijdingsgreep naar keuze instructeur en terug.",
          samenwerking: "Tweetallen variëren met weerstandsniveau in situatie 1, 2 en 3.",
          wedstrijd: "Zuiverheidsbeoordeling op snelheid en technische controle.",
        },
      },
      {
        id: 2,
        name: "Uitvoeren van een redding (nat met zwemvliezen)",
        attire: "Gekleed (3.2)",
        period: 1,
        protocol:
          "Natte redding met zwemvliezen en een reddingsmiddel. Pseudo-drenkeling kalmeren/geruststellen/vertellen wat er gaat gebeuren op ca. 20m afstand. Reddingsmiddel moet vastgepakt kunnen worden zonder dat drenkeling zich verplaatst. Adequate alarmering en op kant brengen via voetje.",
        mainDrill:
          "Gekleed met zwemvliezen en reddingsmiddel: alarmeren -> 20m benaderen -> drenkeling kalmeren/instrueren -> reddingsmiddel aanreiken op plek (drenkeling verplaatst zich niet) -> aan de kant brengen met een voetje.",
        subdeel: {
          techniektraining: "Gekleed zwemmen met zwemvliezen en nauwkeurig stoppen bij drenkeling op 20m.",
          zelfredding: "Reddingsmiddel tussen jezelf en drenkeling houden en rustig communiceren.",
          watertrappen: "Stabiel watertrappen met vliezen tijdens geruststellen van drenkeling.",
          wrikken: "Keren bij de kant en voorbereiden op het voetje.",
          zwemtechnieken: "Krachtige borstcrawl/polocrawl met zwemvliezen in kleding.",
        },
        oefenvorm: {
          casus: "Pseudo-drenkeling op 20m mag niet verplaatsen: breng reddingsmiddel exact binnen handbereik.",
          estafette: "20m natte redding met vliezen en wisselen van redder/slachtoffer.",
          samenwerking: "Kanthelper verzorgt alarmering en ondersteunt bij het voetje.",
          wedstrijd: "Communicatie- en nauwkeurigheidsproef op 20 meter afstand.",
        },
      },
      {
        id: 3,
        name: "Afstand zwemmen (250m gekleed)",
        attire: "Gekleed (3.2)",
        period: 1,
        protocol:
          "A. Kopsprong vanaf startblok of verhoogde bassinrand, direct gevolgd door: B. 50m schoolslag, C. 50m polocrawl, D. 50m rugcrawl, E. 50m zeemansslag, F. 50m borstcrawl (totaal 250m gekleed).",
        mainDrill:
          "Doorlopende geklede serie van 250m na kopsprong: 50m schoolslag -> 50m polocrawl -> 50m rugcrawl -> 50m zeemansslag -> 50m borstcrawl.",
        subdeel: {
          techniektraining: "Kopsprong in kleding gevolgd door vloeiende keerpunten op elke 50m.",
          zelfredding: "Tempo en ademhaling verdelen over de volle 250m in natte kleding.",
          watertrappen: "Constante voortgang zonder rust aan de kant.",
          wrikken: "Optimale handligging tijdens rugcrawl en zeemansslag.",
          zwemtechnieken: "Alle 5 verplichte slagen van 50m technisch zuiver in kleding.",
        },
        oefenvorm: {
          casus: "Volledige geklede duurproef 250m met wissel van oriëntatieslag naar sprintafsluiting.",
          estafette: "Ploegenestafette 5x50m gekleed volgens exacte LS3-slagvolgorde.",
          samenwerking: "Tempogroepjes zwemmen gelijk op in 250m-serie.",
          wedstrijd: "Tijdmeting 250m gekleed met constante tussentijden.",
        },
      },
      {
        id: 4,
        name: "Vervoeren van een slachtoffer (100m zwemvliezen)",
        attire: "Gekleed (3.2)",
        period: 1,
        protocol:
          "Met zwemvliezen aan gekleed 50 meter vervoeren in de triangelgreep, direct gevolgd door 50 meter vervoeren in een niet in de handleiding Life Saver omschreven vervoersgreep (totaal 100m).",
        mainDrill:
          "In kleding met zwemvliezen aan: 50m triangelgreep zonder onderbreking gevolgd door 50m alternatieve vervoersgreep (niet omschreven in handleiding Life Saver).",
        subdeel: {
          techniektraining: "Stabiele triangelgreep met krachtige beenslag op vliezen + vloeiende wissel op 50m.",
          zelfredding: "Voorkomen van kramp in kuiten door gestrekte vliesbeenslag over 100m.",
          watertrappen: "Drenkeling veilig vasthouden tijdens omschakeling naar alternatieve greep.",
          wrikken: "Balans bewaren bij eigen vervoersgreep over 50m.",
          zwemtechnieken: "Ritmische rugbeenslag met zwemvliezen in kleding.",
        },
        oefenvorm: {
          casus: "100m gekleed vervoer met zwemvliezen: test eigen alternatieve vervoersgreep op ergonomie.",
          estafette: "Tweetallen zwemmen 2x50m en evalueren stabiliteit van de vrije greep.",
          samenwerking: "Geoefend slachtoffer let op ademweg en schouderondersteuning.",
          wedstrijd: "100m-duurproef met zo gelijkmatig mogelijk tempo.",
        },
      },
      {
        id: 5,
        name: "Zelfredding (HELP-houding)",
        attire: "Gekleed (3.2)",
        period: 1,
        protocol:
          "In het water, waar niet kan worden gestaan en los van kant of lijn, van één van de kledingstukken een drijfmiddel maken en hierop 30 seconden blijven drijven in een 'HELP'-houding.",
        mainDrill:
          "Los van kant/lijn in diep water kledingstuk omvormen tot drijfmiddel en 30 seconden stabiel blijven drijven in de HELP-houding.",
        subdeel: {
          techniektraining: "Snel en efficiënt lucht vangen in broek of bovenkleding.",
          zelfredding: "HELP-houding 30 seconden volhouden met minimale warmte-uitstraling.",
          watertrappen: "Rustig watertrappen tijdens het klaarmaken van het kledingstuk.",
          wrikken: "Kleine handcorrecties als kleding langzaam lucht verliest.",
          zwemtechnieken: "Gecontroleerd drijven en ademhalen.",
        },
        oefenvorm: {
          casus: "Onverwacht langdurig te water: maak zelf drijfmiddel en houd 30s HELP-houding vol.",
          estafette: "Snelheidstest kledingdrijfmiddel maken gevolgd door 30s stil drijven.",
          samenwerking: "Groepscirkel (huddle) vormen na individuele 30s HELP-houding.",
          wedstrijd: "30-seconden drijfproef zonder contact met kant of drijflijn.",
        },
      },
      {
        id: 6,
        name: "Onderwater zwemmen (compact jump + 25m)",
        attire: "Zwemkleding (3.3)",
        period: 2,
        protocol:
          "A. Vanaf de verhoogde bassinrand of startblok met een compact jump te water gaan, B. onmiddellijk gevolgd door 25 meter onderwater zwemmen.",
        mainDrill:
          "Vanaf verhoogde bassinrand/startblok met compact jump te water -> direct zonder boven te komen 25 meter onderwater zwemmen.",
        subdeel: {
          techniektraining: "Compact jump met directe voorwaartse kanteling onder water richting zwembaan.",
          zelfredding: "Rustige hartslag en beheerste ademinhouding na compact jump.",
          watertrappen: "Veilig bovenkomen en direct uitademen bij 25m-wand.",
          wrikken: "Dieptecontrole op 1–1,5m na de compact jump.",
          zwemtechnieken: "Krachtige onderwaterschoolslag met maximale glijfase over volle 25m.",
        },
        oefenvorm: {
          casus: "Snelle inzet vanaf verhoging met compact jump en onderwaternadering van 25m.",
          estafette: "Opbouwtraining met focus op de overgang van verticale compact jump naar horizontale duik.",
          samenwerking: "Verplichte veiligheidsobservator volgt elke zwemmer langs de kant.",
          wedstrijd: "Slagen tellen over 25m na compact jump.",
        },
      },
      {
        id: 7,
        name: "Afstand zwemmen (250m in 7 min)",
        attire: "Zwemkleding (3.3)",
        period: 2,
        protocol:
          "Vanaf bassinrand met schredesprong te water, direct maximaal 7 minuten zwemmen verdeeld over min. 3 borstslagen en 2 rugslagen naar keuze. Elke slag min. 25m opeenvolgend. Totaal minimaal 250 meter.",
        mainDrill:
          "Schredesprong vanaf bassinrand -> minimaal 250m zwemmen binnen maximaal 7 minuten, verdeeld over min. 3 borstslagen en 2 rugslagen (min. 25m per slag).",
        subdeel: {
          techniektraining: "Schredesprong en vloeiende wissels tussen 5 verschillende slagen.",
          zelfredding: "Strakke tempoverdeling over 250m binnen 7:00 limiet.",
          watertrappen: "Direct aanzetten in volgende slag bij keerpunt.",
          wrikken: "Technisch zuivere overgang tussen de 2 gekozen rugslagen.",
          zwemtechnieken: "Min. 3 borstslagen (schoolslag, borstcrawl, polocrawl/zeemansslag) + 2 rugslagen.",
        },
        oefenvorm: {
          casus: "Examenproef 250m binnen 7 minuten met eigen gekozen slagvolgorde.",
          estafette: "Teamzwemmen 250m waarbij elke 25/50m de slagsoort zichtbaar wisselt.",
          samenwerking: "Kantpartner klokt splits per 50m en controleert minimumafstand per slag.",
          wedstrijd: "Proefexamen onder 6:30 met 5 verschillende slagen.",
        },
      },
      {
        id: 8,
        name: "Verhelpen van kramp (voorzichtig te water)",
        attire: "Zwemkleding (3.3)",
        period: 2,
        protocol:
          "A. Kruispeiling op drenkeling met kramp in water (keuze official), B. Voorzichtig te water, benaderen en veilig naar kant helpen, C. Op de kant voordoen hoe kramp op te lossen (drenkeling laten nadoen), D. Drenkeling veilig op de kant brengen.",
        mainDrill:
          "Kruispeiling uitvoeren -> voorzichtig te water -> drenkeling met kramp kalm naar kant begeleiden -> op de kant krampverlichting voordoen en laten nadoen -> veilig op de kant brengen.",
        subdeel: {
          techniektraining: "Kruispeiling bepalen + voorzichtig (golfvrij) te water gaan.",
          zelfredding: "Rust uitstralen en slachtoffer duidelijk coachen bij krampherstel.",
          watertrappen: "Stabiel ondersteunen bij aankomst aan de bassinrand.",
          wrikken: "Drenkeling tegen de rand positioneren tijdens demonstratie.",
          zwemtechnieken: "Voorzichtig benaderen en ondersteunend meezwemmen naar kant.",
        },
        oefenvorm: {
          casus: "Official wijst krampvorm aan (vinger/kuit/bovenbeen): voer keten A t/m D foutloos uit.",
          estafette: "Rollenspel in tweetallen met wisselende kramplocaties in diep bad.",
          samenwerking: "Duidelijk stapsgewijs voordoen op de kant en uitvoering controleren.",
          wedstrijd: "Beoordeling op communicatie, rust en veiligheid bij kantopname.",
        },
      },
      {
        id: 9,
        name: "Zwemmen met zwemvliezen (75m in 1 min)",
        attire: "Zwemkleding (3.3)",
        period: 2,
        protocol:
          "Vanaf de bassinrand met zwemvliezen aan te water gaan en vervolgens 75 meter borstcrawl met zwemvliezen binnen 1 minuut.",
        mainDrill:
          "Vanaf bassinrand met zwemvliezen te water gaan en 75m borstcrawl voluit sprinten binnen 60 seconden (inclusief 2 keerpunten in 25m-bad).",
        subdeel: {
          techniektraining: "Scherpe keerpunten met zwemvliezen en diepe, ritmische heupbeenslag.",
          zelfredding: "Tempo verdelen over 75m zodat laatste 25m niet inzakt.",
          watertrappen: "Hoge startpositie bij de bassinrand met vliezen aan.",
          wrikken: "Snel draaien en afzetten bij 25m en 50m.",
          zwemtechnieken: "Krachtige, gestroomlijnde 75m borstcrawl met minimale ademvertraging.",
        },
        oefenvorm: {
          casus: "Lange spoedbenadering van 75m binnen 1 minuut vanaf bassinrand.",
          estafette: "4x75m zwemvliezen-estafette met start vanaf rand.",
          samenwerking: "Partner klokt tussentijden op 25m, 50m en 75m.",
          wedstrijd: "Officiële 75m tijdtest (< 60 seconden).",
        },
      },
      {
        id: 10,
        name: "Zoeken naar slachtoffer (zwevend voorwerp)",
        attire: "Zwemkleding (3.3)",
        period: 3,
        protocol:
          "A. Pseudo-ongeval met 2 redders: natte redding, gebied van 5m x 2,5m systematisch afzoeken naar een zwevend voorwerp op 1,5m – 3m diepte, B. Zwevend voorwerp boven water brengen en na toestemming official weer laten zakken, C. Adequate alarmering.",
        mainDrill:
          "Tweeredders zoekopdracht: alarmeren -> vak van 5m x 2,5m systematisch driedimensionaal afzoeken (1,5–3m diepte) naar zwevend voorwerp -> bovenbrengen -> na seintje official terug laten zakken.",
        subdeel: {
          techniektraining: "Driedimensionaal zoekpatroon in een 5m x 2,5m vak (niet alleen bodem maar 1,5–3m dieptelaag).",
          zelfredding: "Veiligheid en zichtcontact met buddy behouden bij zwevend zoeken.",
          watertrappen: "Aflossen en oriënteren op sectorlijnen boven water.",
          wrikken: "Op specifieke diepte (1,5–3m) blijven zweven tijdens het afzoeken.",
          zwemtechnieken: "Gecontroleerde hoekduiken en rustig opstijgen met voorwerp.",
        },
        oefenvorm: {
          casus: "Zoekopdracht met zwevend object op variabele diepte (1,5–3m) in 5x2,5m vak.",
          estafette: "Zoekbanen trekken in tweetallen over alle dieptelagen.",
          samenwerking: "Strakke buddy-afspraken en alarmering voorafgaand aan het zoeken.",
          wedstrijd: "Snelheids- en systematiekproef in afgebakend 5x2,5m zoekvak.",
        },
      },
      {
        id: 11,
        name: "Vervoeren van slachtoffer (bevrijding + 60m)",
        attire: "Zwemkleding (3.3)",
        period: 3,
        protocol:
          "A. Voorzichtig te water, borstslag naar pseudo-drenkeling, stevig laten vastpakken + bevrijdingen + vervoeren: B. Achterwaartse omklemming -> 10m okselgreep, C. Direct 10m polsgreep, D. Voorwaartse omklemming -> 20m vrije greep (niet uit handleiding), E. Dubbele polsgreep -> 10m houdgreep, F. Direct 10m zeemansgreep.",
        mainDrill:
          "Voorzichtig te water -> borstslag -> stevig laten vastpakken -> bevrijdings- en vervoersketen B t/m F foutloos afwerken (10m oksel -> 10m pols -> 20m eigen greep -> 10m houd -> 10m zeemans).",
        subdeel: {
          techniektraining: "Directe overgang tussen de verschillende bevrijdings- en vervoersgrepen zonder onderbreking.",
          zelfredding: "Tempo en ademhaling bewaren tijdens 60m onafgebroken vervoer en grepen.",
          watertrappen: "Stabiel oppakken tussen opeenvolgende vervoersgrepen.",
          wrikken: "Ondersteunend wrikken met vrije arm bij enkelzijdige polsgreep (C).",
          zwemtechnieken: "Vloeiend wisselen tussen zeemansslag en rugslag tijdens B t/m F.",
        },
        oefenvorm: {
          casus: "Doorlopende examenketen B t/m F met aandacht voor exacte volgorde en afstanden.",
          estafette: "Tweetallen wisselen rol redder/drenkeling na volledige 60m-reeks.",
          samenwerking: "Feedback op veiligheid van eigen 20m vervoersgreep (D) en vrije ademweg.",
          wedstrijd: "Foutloze uitvoering zonder volgordefouten of pauze aan de kant.",
        },
      },
      {
        id: 12,
        name: "Uitvoeren van een redding (lijnredding 25m)",
        attire: "Zwemkleding (3.3)",
        period: 3,
        protocol:
          "Pseudo-ongeval met 2 redders in samenwerking: natte redding met behulp van een lijnredding. Pseudo-drenkeling bevindt zich op 25 meter vanuit de bassinrand. Op de kant brengen d.m.v. een voetje en adequate alarmering.",
        mainDrill:
          "Tweeredders lijnredding over volle 25m: alarmeren -> zwemmer met lijn naar 25m -> drenkeling veiligstellen -> kanthelper haalt 25m gecontroleerd binnen -> kantopname met een voetje.",
        subdeel: {
          techniektraining: "Lijnuitgifte over volle 25m zonder knopen en gecontroleerd inhalen + voetje.",
          zelfredding: "Lijn vrij houden van benen bij draaien op 25m afstand.",
          watertrappen: "Duidelijke arm- en geluidssignalen over 25m afstand naar kantredder.",
          wrikken: "Stabiele ligging achterwaarts terwijl lijn wordt ingehaald.",
          zwemtechnieken: "Snelle benadering over 25m met lijnweerstand (polocrawl/borstcrawl).",
        },
        oefenvorm: {
          casus: "Volledige 25m lijnredding met twee redders, alarmering en voetje bij aankomst.",
          estafette: "Wisseloefening lijnbeheerder op de kant en lijnzwemmer over 25m.",
          samenwerking: "Communicatie-oefening over lange afstand (25m) met duidelijke tekens.",
          wedstrijd: "Tijdmeting complete 25m lijnredding tot drenkeling op de kant staat.",
        },
      },
      {
        id: 13,
        name: "Speciale vaardigheden (bewustzijn, ademhaling & kinlift)",
        attire: "Zwemkleding (3.3)",
        period: 3,
        protocol:
          "Op de kant tonen van de handelingen ter controle van het bewustzijn en de ademhaling, afsluiten met het tonen van de kinlift.",
        mainDrill:
          "Op de kant systematisch oefenen van: bewustzijnscontrole (aanspreken en schouders voorzichtig prikkelen) -> luchtweg openen met kinlift -> ademhaling controleren (kijken, luisteren, voelen max. 10 sec) -> afsluiten met correcte kinlift.",
        subdeel: {
          techniektraining: "Zuivere uitvoering van hoofd-kanteling en kinlift zonder druk op weke delen onder kin.",
          zelfredding: "Veilige eigen werkhouding naast het slachtoffer op de kant.",
          watertrappen: "Optioneel vooraf: slachtoffer veilig uit het water op de kant leggen.",
          wrikken: "Rustige positionering van schouders en nek na kantopname.",
          zwemtechnieken: "Korte aanloop naar de kant gevolgd door directe hulpverlening.",
        },
        oefenvorm: {
          casus: "Drenkeling ligt na redding op de kant: voer volledige controle bewustzijn, ademhaling en kinlift uit.",
          estafette: "Combinatie: 25m zwemmen, uitstappen en direct bewustzijn/ademhaling/kinlift tonen.",
          samenwerking: "Tweetallen wisselen rollen en controleren handpositie bij de kinlift.",
          wedstrijd: "Protocolcheck: alle stappen in juiste volgorde binnen 15 seconden.",
        },
      },
    ],
  },
};
