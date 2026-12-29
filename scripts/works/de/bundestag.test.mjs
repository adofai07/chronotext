// Tests for the Bundestag Plenarprotokolle reader, scripts/works/de/_bundestag.mjs.
//
// Nothing here touches the network: the sitting is a small one shaped as the retro-digitised XML of the 6th period
// is (the table of contents, a page head with its page number and the running head under it, an agenda item read
// out over three lines, a word broken across the page, interjections over two lines, a footnote and its call, a
// label with the note on the applause, the closing note and the Anlagen after it), and the ZIP is built here and
// served by a fake fetch into a temporary folder.

import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { joinWrapped, midLineLabels, parseProtocol, sessionTurns, sessionXml, speakerLabel, spokenPart } from "./_bundestag.mjs";

const tmp = mkdtempSync(join(tmpdir(), "de-bundestag-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const TEXT = `Deutscher Bundestag
183. Sitzung
Inhalt:
Dr. Barzel (CDU/CSU) . . 10697 A
Deutscher Bundestag — 6. Wahlperiode — 183. Sitzung. Bonn, Donnerstag, den 27. April 1972\t10697
183. Sitzung
Bonn, den 27. April 1972
Stenographischer Bericht
Beginn: 10.00 Uhr
Präsident von Hassel: Die Sitzung ist eröffnet. Ich rufe Punkt III der Tagesordnung auf:
Beratung des Antrags der Fraktion der CDU/
CSU nach Artikel 67 des Grundgesetzes
— Drucksache VI/3380 —
Das Wort hat der Abgeordnete Dr. Barzel.
Dr. Barzel (CDU/CSU): Herr Präsident! Meine Damen und Herren! Wir haben den Antrag *) gestellt, weil die Regierung keine Mehr-
10698\tDeutscher Bundestag — 6. Wahlperiode — 183. Sitzung. Bonn, Donnerstag, den 27. April 1972
Dr. Barzel
heit mehr hat.
(Beifall bei der CDU/CSU. — Zuruf von der SPD: Abwarten! — Abg. Wehner: Das
werden wir sehen!)
— Warten wir es ab.
*) Siehe Anlage 2.
Brandt, Bundeskanzler (von den Regierungsparteien mit Beifall begrüßt): Herr Präsident! Die Freundschafts-
und Nachbarschaftspflege bleibt.
(Heiterkeit)
(Schluß der Sitzung: 20.46 Uhr.)
Anlage 1
Liste der entschuldigten Abgeordneten`;

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE DOKUMENT SYSTEM "BUNDESTAGSDOKUMENTE.dtd">
<DOKUMENT>
  <WAHLPERIODE>6</WAHLPERIODE>
  <DOKUMENTART>PLENARPROTOKOLL</DOKUMENTART>
  <NR>06/183</NR>
  <DATUM>27.04.1972</DATUM>
  <TITEL>Plenarprotokoll vom 27.04.1972</TITEL>
  <TEXT>${TEXT.replaceAll("&", "&amp;")}</TEXT>
</DOKUMENT>`;

describe("parseProtocol and spokenPart", () => {
  it("reads the header and the text, and cuts the spoken part from the opening to the closing note", () => {
    const protocol = parseProtocol(XML);
    expect(protocol).toMatchObject({ period: 6, number: 183, date: "27.04.1972", title: "Plenarprotokoll vom 27.04.1972" });
    const spoken = spokenPart(protocol.text);
    expect(spoken.startsWith("Beginn: 10.00 Uhr\nPräsident von Hassel:")).toBe(true);
    expect(spoken.endsWith("(Schluß der Sitzung: 20.46 Uhr.)")).toBe(true);
  });

  it("throws when the opening or the closing note is missing", () => {
    expect(() => spokenPart("Inhalt:\nDr. Barzel")).toThrow(/no opening line/);
    expect(() => spokenPart("Beginn: 9.00 Uhr\nText")).toThrow(/no "\(Schluß der Sitzung …\)"/);
  });
});

describe("sessionTurns", () => {
  const { opening, turns, dropped } = sessionTurns(spokenPart(parseProtocol(XML).text));

  it("opens each turn with its speaker's label as printed", () => {
    expect(opening).toEqual([{ kind: "speech", text: "Beginn: 10.00 Uhr" }]);
    expect(turns.map((t) => [t.speaker, t.name])).toEqual([
      ["Präsident von Hassel", "von Hassel"],
      ["Dr. Barzel (CDU/CSU)", "Dr. Barzel"],
      ["Brandt, Bundeskanzler (von den Regierungsparteien mit Beifall begrüßt)", "Brandt"],
    ]);
  });

  it("joins the print's lines, keeps an agenda item apart and puts each interjection in a paragraph of its own", () => {
    expect(turns[0].paragraphs).toEqual([
      { kind: "speech", text: "Die Sitzung ist eröffnet. Ich rufe Punkt III der Tagesordnung auf:" },
      { kind: "speech", text: "Beratung des Antrags der Fraktion der CDU/CSU nach Artikel 67 des Grundgesetzes — Drucksache VI/3380 —" },
      { kind: "speech", text: "Das Wort hat der Abgeordnete Dr. Barzel." },
    ]);
    expect(turns[1].paragraphs).toEqual([
      { kind: "speech", text: "Herr Präsident! Meine Damen und Herren! Wir haben den Antrag gestellt, weil die Regierung keine Mehrheit mehr hat." },
      { kind: "note", text: "(Beifall bei der CDU/CSU. — Zuruf von der SPD: Abwarten! — Abg. Wehner: Das werden wir sehen!)" },
      { kind: "speech", text: "— Warten wir es ab." },
    ]);
    expect(turns[2].paragraphs).toEqual([
      { kind: "speech", text: "Herr Präsident! Die Freundschafts- und Nachbarschaftspflege bleibt." },
      { kind: "note", text: "(Heiterkeit)" },
      { kind: "note", text: "(Schluß der Sitzung: 20.46 Uhr.)" },
    ]);
  });

  it("lists the page head, the running head and the footnote it left out", () => {
    expect(dropped).toEqual([
      { kind: "page-head", text: "10698 Deutscher Bundestag — 6. Wahlperiode — 183. Sitzung. Bonn, Donnerstag, den 27. April 1972" },
      { kind: "running-head", text: "Dr. Barzel" },
      { kind: "footnote", text: "*) Siehe Anlage 2." },
    ]);
  });

  it("throws, naming them, on notes whose closing bracket the OCR lost", () => {
    const lost = ["Präsident von Hassel: Bitte.", "(Zuruf von der KPD.", ...Array.from({ length: 9 }, (_, i) => `Weiter im Text ${i}.`), "(Schluß der Sitzung: 18 Uhr.)"].join("\n");
    expect(() => sessionTurns(lost)).toThrow(/1 note\(s\) whose closing bracket is lost .*"\(Zuruf von der KPD\."/);
  });
});

describe("speakerLabel", () => {
  it("reads the labels the record prints", () => {
    const labels = [
      "Präsident Dr. Köhler: Meine Damen und Herren!",
      "Vizepräsidentin Frau Renger: Das Wort hat",
      "Dr. h. c. Kiesinger (CDU/CSU) : Herr Präsident!",
      "Dr. Schröder (Düsseldorf) (CDU/CSU): Herr Präsident!",
      "Haar, Parlamentarischer Staatssekretär beim Bundesminister für Verkehr und für das Post- und Fernmeldewesen: Herr Kollege",
      "Frau Dr. Schwarzhaupt (CDU/CSU), Berichterstatterin: Herr Präsident!",
      "Dr. Gregor Gysi (PDS/Linke Liste): Frau Präsidentin!",
      "Joachim Graf von Schönburg-Glauchau (CDU/ CSU): Herr Präsident!",
      "Dr.-Ing. Dietmar Kansy (CDU/CSU): Frau Präsidentin!",
      "Ministerpräsident Lafontaine (Saarland): Herr Präsident!",
      "Schütz, Regierender Bürgermeister von Berlin: Herr Präsident!",
      "Ahlers, Staatssekretär, Chef des Presse- und Informationsamtes der Bundesregierung: Herr Präsident!",
    ].map((line) => speakerLabel(line)?.label ?? null);
    expect(labels).toEqual([
      "Präsident Dr. Köhler",
      "Vizepräsidentin Frau Renger",
      "Dr. h. c. Kiesinger (CDU/CSU)",
      "Dr. Schröder (Düsseldorf) (CDU/CSU)",
      "Haar, Parlamentarischer Staatssekretär beim Bundesminister für Verkehr und für das Post- und Fernmeldewesen",
      "Frau Dr. Schwarzhaupt (CDU/CSU), Berichterstatterin",
      "Dr. Gregor Gysi (PDS/Linke Liste)",
      "Joachim Graf von Schönburg-Glauchau (CDU/ CSU)",
      "Dr.-Ing. Dietmar Kansy (CDU/CSU)",
      "Ministerpräsident Lafontaine (Saarland)",
      "Schütz, Regierender Bürgermeister von Berlin",
      "Ahlers, Staatssekretär, Chef des Presse- und Informationsamtes der Bundesregierung",
    ]);
    expect(speakerLabel("Dr. Schiller, Bundesminister für Wirtschaft und Finanzen: Ja.")).toMatchObject({ name: "Dr. Schiller", surname: "Schiller", rest: "Ja." });
  });

  it("refuses sentences that happen to hold a colon", () => {
    for (const line of ["Der Bundestag wolle beschließen:", "Betr.: Bericht der Bundesregierung", "Berichterstatter: Abgeordneter Hörmann", "Liebe Kolleginnen, das ist: so", "Aber bitte, Herr Bundeskanzler, machen Sie sich klar: so", "Anlage 1: Liste"]) {
      expect(speakerLabel(line)).toBeNull();
    }
  });

  it("refuses a line of speech whose words before a comma look like a name, an office or an address following", () => {
    // Sitting 1/6 (21 September 1949): Schumacher addresses the House, and von Brentano quotes the Chancellor. Neither
    // opens a turn: an office after the comma must come first, and a deputy is no office.
    const lines = [
      "Nun, verehrte Abgeordnete: Das ist in kurzen Zügen gegenüber dem Programm der Regierung das Programm der Opposition.",
      "Die Feststellung, die ich eben traf, wird Ihnen zeigen — ich wiederhole es —, daß uns die Lösung der sozialen Frage im Wege der Zusammenarbeit wirklich am Herzen liegt, daß sie auch für uns das ist, was der Bundeskanzler sagte: der Leitstern unserer Arbeit.",
      // Made up: five words of a name before the office are a sentence's, not a label's.
      "Ich Sage Ihnen Herrn Kollegen Schmidt, Bundesminister der Finanzen: so nicht.",
    ];
    expect(lines.map((line) => speakerLabel(line))).toEqual([null, null, null]);
  });
});

describe("joinWrapped and midLineLabels", () => {
  it("joins a wrapped line, a broken word, a hyphen before a capital or und, and starts a paragraph after a sentence", () => {
    expect(joinWrapped("Viele wurden", "Opfer der Diktatur.", "Mehr als 100 Abgeordnete fanden den Tod, starben an den Folgen der Haft. Viele wurden")).toBe("Viele wurden Opfer der Diktatur.");
    expect(joinWrapped("ob Berlin deut-", "sche Hauptstadt")).toBe("ob Berlin deutsche Hauptstadt");
    expect(joinWrapped("der CDU/CSU-", "Fraktion")).toBe("der CDU/CSU-Fraktion");
    expect(joinWrapped("Freundschafts-", "und Nachbarschaftspflege")).toBe("Freundschafts- und Nachbarschaftspflege");
    expect(joinWrapped("Das ist gut.", "Wir gehen.")).toBeNull();
    expect(joinWrapped("Das sagte Dr.", "Barzel gestern")).toBe("Das sagte Dr. Barzel gestern");
    expect(joinWrapped("Abgeordneter Baier", "Nach der Reihenfolge")).toBeNull();
  });

  it("finds labels the OCR ran into the line before, but not inside a line's own label", () => {
    expect(midLineLabels("Dr. Schmid (SPD): Ich nehme die Wahl an. Präsident Dr. Köhler: Danke schön!\nDr. h. c. Kiesinger (CDU/CSU): Herr Präsident!")).toEqual([
      { line: "Dr. Schmid (SPD): Ich nehme die Wahl an. Präsident Dr. Köhler: Danke schön!", label: "Präsident Dr. Köhler" },
    ]);
  });
});

/** A ZIP holding one stored file, as the Bundestag packs a period's sittings (one file each). */
function zipOf(name, content) {
  const data = Buffer.from(content);
  const nameBytes = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBytes.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + nameBytes.length, 12);
  end.writeUInt32LE(local.length + nameBytes.length + data.length, 16);
  return Buffer.concat([local, nameBytes, data, central, nameBytes, end]);
}

describe("sessionXml", () => {
  const zip = zipOf("06183.xml", XML);
  const sha = (data) => createHash("sha256").update(data).digest("hex");
  const zips = { 6: { url: "https://bundestag.example/pp06.zip", file: "pp06.zip", bytes: zip.length, sha256: sha(zip) } };
  const sessions = { "6/183": { file: "06183.xml", date: "27.04.1972", sha256: sha(XML) } };
  const calls = [];
  const fetchImpl = async (url, { headers }) => (calls.push([url, headers["User-Agent"]]), new Response(zip, { status: 200 }));

  it("downloads a period's ZIP once and reads a sitting from it, checking both", async () => {
    const options = { cacheDir: join(tmp, "ok"), fetchImpl, zips, sessions };
    expect(await sessionXml("6/183", options)).toBe(XML);
    expect(await sessionXml("6/183", options)).toBe(XML);
    expect(calls).toEqual([["https://bundestag.example/pp06.zip", "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)"]]);
  });

  it("refuses an unknown sitting, a changed ZIP and a changed sitting", async () => {
    await expect(sessionXml("6/999", { zips, sessions })).rejects.toThrow(/no sitting 6\/999/);
    await expect(sessionXml("6/183", { cacheDir: join(tmp, "zip"), fetchImpl, zips: { 6: { ...zips[6], sha256: "0".repeat(64) } }, sessions })).rejects.toThrow(/pp06\.zip has SHA-256/);
    await expect(sessionXml("6/183", { cacheDir: join(tmp, "ok"), fetchImpl, zips, sessions: { "6/183": { ...sessions["6/183"], sha256: "0".repeat(64) } } })).rejects.toThrow(/06183\.xml has SHA-256/);
  });
});
