/**
 * Constantes de reglas de Candela Obscura.
 * Todos los valores numéricos salen del Core Rulebook (se indica la página).
 */
export const SYSTEM_ID = "candela-obscura";
export const SOCKET = `system.${SYSTEM_ID}`;

export const CANDELA = {};

/** Impulsos (Drives), p. 8 y 48. */
CANDELA.drives = {
  nerve: { label: "CANDELA.Drive.nerve", actions: ["move", "strike", "control"] },
  cunning: { label: "CANDELA.Drive.cunning", actions: ["sway", "read", "hide"] },
  intuition: { label: "CANDELA.Drive.intuition", actions: ["survey", "focus", "sense"] }
};

/** Acciones, p. 50-51. */
CANDELA.actions = {
  move: { drive: "nerve", label: "CANDELA.Action.move", hint: "CANDELA.ActionHint.move" },
  strike: { drive: "nerve", label: "CANDELA.Action.strike", hint: "CANDELA.ActionHint.strike" },
  control: { drive: "nerve", label: "CANDELA.Action.control", hint: "CANDELA.ActionHint.control" },
  sway: { drive: "cunning", label: "CANDELA.Action.sway", hint: "CANDELA.ActionHint.sway" },
  read: { drive: "cunning", label: "CANDELA.Action.read", hint: "CANDELA.ActionHint.read" },
  hide: { drive: "cunning", label: "CANDELA.Action.hide", hint: "CANDELA.ActionHint.hide" },
  survey: { drive: "intuition", label: "CANDELA.Action.survey", hint: "CANDELA.ActionHint.survey" },
  focus: { drive: "intuition", label: "CANDELA.Action.focus", hint: "CANDELA.ActionHint.focus" },
  sense: { drive: "intuition", label: "CANDELA.Action.sense", hint: "CANDELA.ActionHint.sense" }
};

/** Marcas, p. 14. */
CANDELA.marks = {
  body: { label: "CANDELA.Mark.body", hint: "CANDELA.MarkHint.body" },
  brain: { label: "CANDELA.Mark.brain", hint: "CANDELA.MarkHint.brain" },
  bleed: { label: "CANDELA.Mark.bleed", hint: "CANDELA.MarkHint.bleed" }
};

/** Límites numéricos. */
CANDELA.limits = {
  maxDice: 6, // Regla del seis, p. 11
  actionMax: 3, // p. 8
  driveMax: 9, // p. 8
  marksMax: 3, // p. 14
  fatalScar: 4, // «fourth and fatal scar», p. 74
  gearSlots: 3, // p. 14 y 52
  resourceMax: 9, // casillas de la hoja de círculo, p. 41
  staminaDice: 3, // Stamina Training, p. 41
  resourcesPerDowntime: 2, // p. 41 y 45
  creation: {
    actionCap: 2, // p. 25
    freeActionPoints: 3, // p. 25
    freeDrivePoints: 6, // p. 26
    driveCap: 6 // p. 26
  }
};

/** Registro de Iluminación, p. 54-55 (24 casillas con hitos en la 7, 14 y 21 según la ilustración de la p. 55). */
CANDELA.illumination = {
  max: 24,
  milestones: [7, 14, 21],
  perQuestion: 1,
  someKeys: 2,
  allKeys: 4
};

/** Resultados de la tirada de acción, p. 10. */
CANDELA.outcomes = {
  fail: "CANDELA.Outcome.fail",
  mixed: "CANDELA.Outcome.mixed",
  full: "CANDELA.Outcome.full",
  crit: "CANDELA.Outcome.crit"
};

/** Cuentas atrás, p. 166: reducción según el resultado. */
CANDELA.countdown = {
  completion: { crit: 3, full: 2, mixed: 1, fail: 0 },
  consequence: { crit: 0, full: 0, mixed: 1, fail: 2 }
};

/** Roles, p. 19-24. */
CANDELA.roles = {
  face: { label: "CANDELA.Role.face", original: "Face", page: 20, specialties: ["journalist", "magician"] },
  muscle: { label: "CANDELA.Role.muscle", original: "Muscle", page: 21, specialties: ["explorer", "soldier"] },
  scholar: { label: "CANDELA.Role.scholar", original: "Scholar", page: 22, specialties: ["doctor", "professor"] },
  slink: { label: "CANDELA.Role.slink", original: "Slink", page: 23, specialties: ["criminal", "detective"] },
  weird: { label: "CANDELA.Role.weird", original: "Weird", page: 24, specialties: ["medium", "occultist"] }
};

/**
 * Especialidades: puntuaciones iniciales de acción (p. 25), impulsos (p. 26),
 * acción dorada (p. 26) y Claves de Iluminación (p. 54).
 */
CANDELA.specialties = {
  journalist: {
    role: "face", original: "Journalist", label: "CANDELA.Specialty.journalist",
    actions: { read: 1, survey: 2, focus: 1, sense: 1 },
    drives: { cunning: 3 }, gilded: "survey"
  },
  magician: {
    role: "face", original: "Magician", label: "CANDELA.Specialty.magician",
    actions: { sway: 2, read: 1, hide: 1, focus: 1 },
    drives: { cunning: 1, intuition: 2 }, gilded: "sway"
  },
  explorer: {
    role: "muscle", original: "Explorer", label: "CANDELA.Specialty.explorer",
    actions: { move: 1, strike: 2, survey: 1, focus: 1 },
    drives: { nerve: 3 }, gilded: "move"
  },
  soldier: {
    role: "muscle", original: "Soldier", label: "CANDELA.Specialty.soldier",
    actions: { move: 2, strike: 2, control: 1 },
    drives: { nerve: 1, intuition: 2 }, gilded: "strike"
  },
  doctor: {
    role: "scholar", original: "Doctor", label: "CANDELA.Specialty.doctor",
    actions: { control: 1, read: 1, survey: 1, focus: 2 },
    drives: { intuition: 3 }, gilded: "read"
  },
  professor: {
    role: "scholar", original: "Professor", label: "CANDELA.Specialty.professor",
    actions: { sway: 1, survey: 2, focus: 2 },
    drives: { cunning: 2, intuition: 1 }, gilded: "focus"
  },
  criminal: {
    role: "slink", original: "Criminal", label: "CANDELA.Specialty.criminal",
    actions: { control: 1, hide: 2, survey: 1, focus: 1 },
    drives: { nerve: 1, cunning: 2 }, gilded: "hide"
  },
  detective: {
    role: "slink", original: "Detective", label: "CANDELA.Specialty.detective",
    actions: { control: 1, hide: 1, survey: 2, focus: 1 },
    drives: { nerve: 2, cunning: 1 }, gilded: "control"
  },
  medium: {
    role: "weird", original: "Medium", label: "CANDELA.Specialty.medium",
    actions: { read: 2, survey: 1, sense: 2 },
    drives: { cunning: 1, intuition: 2 }, gilded: "sense"
  },
  occultist: {
    role: "weird", original: "Occultist", label: "CANDELA.Specialty.occultist",
    actions: { control: 1, read: 1, focus: 1, sense: 2 },
    drives: { intuition: 3 }, gilded: "focus"
  }
};

/** Tipos de relación (p. 34-37). Las preguntas concretas están en el libro. */
CANDELA.relationships = {
  bully: 34, champion: 34, confidant: 34, coworker: 34,
  enemy: 35, family: 35, lover: 35, mentor: 35,
  muse: 36, oldFriend: 36, rival: 36, sibling: 36,
  soulmate: 37, stranger: 37, ward: 37
};

/** Recursos del círculo, p. 41. */
CANDELA.resources = {
  stitch: { label: "CANDELA.Resource.stitch", hint: "CANDELA.ResourceHint.stitch", icon: "fa-solid fa-kit-medical" },
  refresh: { label: "CANDELA.Resource.refresh", hint: "CANDELA.ResourceHint.refresh", icon: "fa-solid fa-mug-hot" },
  train: { label: "CANDELA.Resource.train", hint: "CANDELA.ResourceHint.train", icon: "fa-solid fa-dumbbell" }
};

CANDELA.abilityCategories = {
  role: "CANDELA.Ability.Category.role",
  specialty: "CANDELA.Ability.Category.specialty",
  circle: "CANDELA.Ability.Category.circle"
};

CANDELA.usePeriods = {
  "": "CANDELA.Uses.none",
  assignment: "CANDELA.Uses.assignment",
  session: "CANDELA.Uses.session",
  campaign: "CANDELA.Uses.campaign"
};

CANDELA.gearCategories = {
  candela: "CANDELA.Gear.Category.candela",
  specialty: "CANDELA.Gear.Category.specialty",
  circle: "CANDELA.Gear.Category.circle",
  additional: "CANDELA.Gear.Category.additional",
  special: "CANDELA.Gear.Category.special",
  artifact: "CANDELA.Gear.Category.artifact"
};

CANDELA.npcKinds = {
  npc: "CANDELA.Npc.Kind.npc",
  lightkeeper: "CANDELA.Npc.Kind.lightkeeper",
  phenomenon: "CANDELA.Npc.Kind.phenomenon"
};

/** Opciones de avance del investigador, p. 55. */
CANDELA.advancement = ["action", "drives", "ability", "gild"];
