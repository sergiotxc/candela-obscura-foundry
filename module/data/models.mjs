import { CANDELA } from "../config.mjs";

const f = foundry.data.fields;
const int = (initial = 0, min = 0, max = undefined) =>
  new f.NumberField({ required: true, nullable: false, integer: true, initial, min, max });
const str = (initial = "") => new f.StringField({ required: true, blank: true, initial });
const bool = (initial = false) => new f.BooleanField({ initial });

/* -------------------------------------------- */
/*  Investigador                                */
/* -------------------------------------------- */

export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const drive = () => new f.SchemaField({
      value: int(0, 0, CANDELA.limits.driveMax),
      max: int(0, 0, CANDELA.limits.driveMax),
      resistance: int(0, 0, 3)
    });
    const action = () => new f.SchemaField({
      value: int(0, 0, CANDELA.limits.actionMax),
      gilded: bool()
    });
    const mark = () => new f.SchemaField({ value: int(0, 0, CANDELA.limits.marksMax) });
    const schemaOf = (keys, factory) => new f.SchemaField(Object.fromEntries(keys.map(k => [k, factory()])));

    return {
      pronouns: str(),
      role: str(),
      specialty: str(),
      catalyst: str(),
      question: str(),
      style: str(),
      notes: new f.HTMLField({ required: true, blank: true }),
      drives: schemaOf(Object.keys(CANDELA.drives), drive),
      actions: schemaOf(Object.keys(CANDELA.actions), action),
      marks: schemaOf(Object.keys(CANDELA.marks), mark),
      incapacitated: bool(),
      scars: new f.ArrayField(new f.SchemaField({
        name: str(),
        type: str("body"),
        description: str(),
        from: str(),
        to: str(),
        healing: int(0, 0)
      })),
      relationships: new f.ArrayField(new f.SchemaField({
        name: str(),
        type: str(),
        question: str()
      })),
      keys: new f.ArrayField(new f.SchemaField({
        text: str(),
        done: bool()
      })),
      gearBonus: int(0, 0),
      trainDice: int(0, 0),
      created: bool()
    };
  }

  /** @override */
  prepareDerivedData() {
    for (const drive of Object.values(this.drives)) {
      // 1 resistencia por cada 3 puntos de impulso máximo (p. 13).
      drive.resistanceMax = Math.floor(drive.max / 3);
    }
    for (const mark of Object.values(this.marks)) mark.max = CANDELA.limits.marksMax;
    this.gearSlots = CANDELA.limits.gearSlots + this.gearBonus;
    this.fatal = this.scars.length >= CANDELA.limits.fatalScar;
  }
}

/* -------------------------------------------- */
/*  Círculo                                     */
/* -------------------------------------------- */

export class CircleData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const resource = () => new f.SchemaField({
      value: int(0, 0, CANDELA.limits.resourceMax),
      max: int(0, 0, CANDELA.limits.resourceMax)
    });
    return {
      chapterHouse: str(),
      lightkeeper: str(),
      history: str(),
      notes: new f.HTMLField({ required: true, blank: true }),
      members: new f.ArrayField(new f.StringField({ required: true, blank: false })),
      illumination: new f.SchemaField({ value: int(0, 0, CANDELA.illumination.max) }),
      resources: new f.SchemaField({ stitch: resource(), refresh: resource(), train: resource() }),
      staminaDice: int(0, 0, CANDELA.limits.staminaDice),
      lastRun: bool()
    };
  }

  /** @override */
  prepareDerivedData() {
    this.illumination.max = CANDELA.illumination.max;
  }
}

/* -------------------------------------------- */
/*  PNJ / Farero / Fenómeno                     */
/* -------------------------------------------- */

export class NpcData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      kind: str("npc"),
      pronouns: str(),
      occupation: str(),
      style: str(),
      question: str(),
      scars: str(),
      harm: new f.SchemaField({ body: str(), brain: str(), bleed: str() }),
      notes: new f.HTMLField({ required: true, blank: true })
    };
  }
}

/* -------------------------------------------- */
/*  Objetos                                     */
/* -------------------------------------------- */

export class AbilityData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      category: str("specialty"),
      source: str(),
      original: str(),
      page: int(0, 0),
      description: new f.HTMLField({ required: true, blank: true }),
      uses: new f.SchemaField({ value: int(0, 0), max: int(0, 0), per: str() })
    };
  }
}

export class GearData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      category: str("additional"),
      original: str(),
      page: int(0, 0),
      effect: str(),
      description: new f.HTMLField({ required: true, blank: true }),
      marked: bool(),
      free: bool(),
      holder: str(),
      uses: new f.SchemaField({ value: int(0, 0), max: int(0, 0) })
    };
  }
}
