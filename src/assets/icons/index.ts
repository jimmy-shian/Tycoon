export type { PixelIconDef, PixelPalette } from "../../components/ui/PixelIcon";

import type { PixelIconDef } from "../../components/ui/PixelIcon";

const WOOD_DARK = "#8b5a2b";
const WOOD = "#c08a4a";
const WOOD_LIGHT = "#e0b878";
const METAL = "#9aa6b2";
const METAL_DARK = "#5a6470";
const METAL_LIGHT = "#d4dce4";
const GOLD = "#f2c14e";
const GOLD_DARK = "#c8941f";
const GOLD_LIGHT = "#fce7a0";
const WHITE = "#eaf3ec";
const GREEN = "#7bd88f";
const GREEN_DARK = "#4cc46a";
const RED = "#e57373";
const CRATE = "#b5763c";
const CRATE_DARK = "#7a4a24";
const CRATE_LIGHT = "#d29860";
const INFO = "#6fb3e0";
const INFO_DARK = "#4a85b0";
const WARN = "#f2c14e";
const WARN_DARK = "#c8941f";
const RED_DARK = "#b54848";

export const ICONS = {
  workerHarvest: {
    palette: { B: WOOD_DARK, W: WOOD, L: WOOD_LIGHT, M: METAL, D: METAL_DARK, S: METAL_LIGHT },
    grid: [
      "................",
      "................",
      "............LLL.",
      "...........LSWL.",
      "..........LSSSL.",
      "..........LSSS..",
      "..........LSSS..",
      "..........SSSS..",
      "....BBB...SSS...",
      "...BWWWB..SSS...",
      "..BWWWWWB.SS....",
      "..BWWWWWWWB.....",
      "..BWWWWWWWB.....",
      "...BWWWWWB......",
      "....BBBBB.......",
      "................",
    ],
  } satisfies PixelIconDef,

  workerProcess: {
    palette: { B: WOOD_DARK, W: WOOD, L: WOOD_LIGHT, M: METAL, D: METAL_DARK, S: METAL_LIGHT },
    grid: [
      "................",
      "....SSSSSS......",
      "...SMMMMMMS.....",
      "...SMDMMMMS.....",
      "...SMMMMMS......",
      "....SSSSSS......",
      "................",
      "...............M",
      "....BWWWWWWWB..M",
      "...BWWWWWWWWWB.M",
      "..DSWWWWWWWWWB..",
      ".DSSWWWWWWWWWB..",
      "..DDWWWWWWWWWB..",
      "...BBWWWWWWWBB..",
      ".....BBBBBBB....",
      "................",
    ],
  } satisfies PixelIconDef,

  workerSell: {
    palette: { G: GOLD, D: GOLD_DARK, L: GOLD_LIGHT, W: WHITE, B: WOOD_DARK, M: METAL_DARK },
    grid: [
      "................",
      "................",
      ".....B......B...",
      "....BBB....BBB..",
      "...BLLBBBBBBLLB.",
      "..BLGGGGGGGGGGLB",
      "..BGGGGGGGGGGGGD",
      "..BGGGGGGGGGGGGD",
      "..BGGGGGGGGGGGGD",
      "..BLGGGGGGGGGGLB",
      "...BLLGGGGGGGLB.",
      ".....BLLLLLLB...",
      ".....BWWWWWWB...",
      ".....BWWWWWWB...",
      ".....BWWWWWWB...",
      ".....BBBBBBBB...",
    ],
  } satisfies PixelIconDef,

  workerCrate: {
    palette: { C: CRATE, D: CRATE_DARK, L: CRATE_LIGHT, B: WOOD_DARK, W: WOOD },
    grid: [
      "................",
      ".DDDDDDDDDDDDDD.",
      ".DCCCCCCCCCCCCD.",
      ".DCDCDCDCDCDCDD.",
      ".DCCCCCCCCCCCCD.",
      ".DCCCCCCCCCCCCD.",
      ".DDCDDDDDDDDCDD.",
      ".DCDLLLLLLLLCCD.",
      ".DCLLLLLLLLLLCD.",
      ".DCLLLLLLLLLLCD.",
      ".DDCDDDDDDDDCDD.",
      ".DCDLLLLLLLLCCD.",
      ".DCLLLLLLLLLLCD.",
      ".DCLLLLLLLLLLCD.",
      ".DDDDDDDDDDDDDD.",
      "................",
    ],
  } satisfies PixelIconDef,

  modalUpgrade: {
    palette: { B: WOOD_DARK, W: WOOD, L: WOOD_LIGHT, M: METAL, D: METAL_DARK, S: METAL_LIGHT, G: GREEN, A: GREEN_DARK },
    grid: [
      "................",
      ".....BBBBBB.....",
      "....BWWWWWWB....",
      "...BWWWWWWWWB...",
      "...BWWWWWWWWB...",
      "...BWWWWWWWWB...",
      "....BWWWWWWB....",
      ".....BBBBBB.....",
      "........GG......",
      ".......GGGG.....",
      "......GGGGGG....",
      ".....GGGGGGGG...",
      "....GGGGGGGGGG..",
      "...AA........AA.",
      "................",
      "................",
    ],
  } satisfies PixelIconDef,

  modalMachine: {
    palette: { M: METAL, D: METAL_DARK, S: METAL_LIGHT, B: WOOD_DARK, W: WOOD },
    grid: [
      "................",
      "....SSSSSSSS....",
      "...SMMMMMMMMS...",
      "..SMDDSDDSDMMS..",
      "..SMDSSDDSSDMS..",
      "..SMDDSDDSDMMS..",
      "..SMMMMMMMMS....",
      "...SSSSSSSS.....",
      "...BWWWWWWB.....",
      "...BWWWWWWB.....",
      "....BBBBBB......",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
  } satisfies PixelIconDef,

  modalMap: {
    palette: { D: WOOD_DARK, W: WOOD, L: WOOD_LIGHT, G: GREEN, A: GREEN_DARK, B: INFO, I: INFO_DARK },
    grid: [
      "................",
      ".DDDDDDDDDDDDDD.",
      ".DGGGGBBBBAGGGD.",
      ".DGAGBBIIBAGGGD.",
      ".DGAGBIIIBAGGGD.",
      ".DGGGGBBBBAGGGD.",
      ".DGGGGGGGGGGGGD.",
      ".DAGGGGGGGGGGAD.",
      ".DAGGGGGGGGGGAD.",
      ".DAGGGGGGGGGGAD.",
      ".DGGGGGGGGGGGGD.",
      ".DGAGGGGGGGAGGD.",
      ".DGAGGGGGGGAGGD.",
      ".DGGGGGGGGGGGGD.",
      ".DDDDDDDDDDDDDD.",
      "................",
    ],
  } satisfies PixelIconDef,

  toastSuccess: {
    palette: { G: GREEN, D: GREEN_DARK, W: WHITE, B: METAL_DARK },
    grid: [
      "................",
      "................",
      ".......BBBB.....",
      "......BBWWBB....",
      ".......BWWB.....",
      "........BB......",
      "...BBB..BWBB....",
      "..BBWWB.BWWBBB..",
      ".BWWWWWBWWWWBBB.",
      ".BWWWWWWWWWWWBB.",
      "..BWWWWWWWWWBB..",
      "...BBWWWWWBBB...",
      "......BBBBB.....",
      "................",
      "................",
      "................",
    ],
  } satisfies PixelIconDef,

  toastWarn: {
    palette: { C: WARN, D: WARN_DARK, W: WHITE, B: WOOD_DARK },
    grid: [
      "................",
      "................",
      ".......BB.......",
      ".......BB.......",
      "......BCCB......",
      ".....BCCCCB.....",
      "....BCWWWWCB....",
      "...BCWWBBDWWCB..",
      "...BCWWBBDWWCB..",
      "....BCWWWWCB....",
      ".....BCCCCB.....",
      "......BCCB......",
      "......BCCB......",
      "....BBCCBB......",
      ".....BBBBBB.....",
      "................",
    ],
  } satisfies PixelIconDef,

  toastError: {
    palette: { R: RED, D: RED_DARK, W: WHITE, B: METAL_DARK },
    grid: [
      "................",
      "................",
      ".....BBBBBB.....",
      "....BRRRRRRB....",
      "...BRRWWWWRRB...",
      "..BRRWWWWWWRRB..",
      "..BRWWBBBBWWRB..",
      "..BRWB.BB.BWRB..",
      "..BRWB.BB.BWRB..",
      "..BRWWBBBBWWRB..",
      "..BRRWWWWWWRRB..",
      "...BRRWWWWRRB...",
      "....BRRRRRRB....",
      ".....BBBBBB.....",
      "................",
      "................",
    ],
  } satisfies PixelIconDef,

  toastInfo: {
    palette: { B: INFO, D: INFO_DARK, W: WHITE, K: METAL_DARK },
    grid: [
      "................",
      "................",
      "......KKKKK.....",
      ".....KBBBBBK....",
      ".....KBWWBWK....",
      ".....KBBKBBK....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KBBBK.....",
      "......KKKKK.....",
      "................",
      "................",
    ],
  } satisfies PixelIconDef,

  resMoney: {
    palette: { G: GOLD, D: GOLD_DARK, L: GOLD_LIGHT, W: WHITE },
    grid: [
      "................",
      "....DD......DD..",
      "...DGGD....DGGD.",
      "..DGGGGDDDDGGGGD",
      ".DGGGGGGGGGGGGGD",
      ".DGWWGGGGGGGWWGD",
      ".DGWGGGGGGGGGWGD",
      ".DGGGGGGGGGGGGGD",
      ".DGGGGGGGGGGGGGD",
      ".DGWGGGGGGGGGWGD",
      ".DGWWGGGGGGGWWGD",
      ".DGGGGGGGGGGGGGD",
      "..DGGGGGGGGGGGGD",
      "...DGGGGGGGGGGD.",
      "....DDGGGGGGDD..",
      "......DDDDDD....",
    ],
  } satisfies PixelIconDef,

  resWood: {
    palette: { D: WOOD_DARK, B: WOOD, L: WOOD_LIGHT },
    grid: [
      "................",
      "......BBBB......",
      "....BBLLLLBB....",
      "...BLDDLLDDBB...",
      "..BLDDDLLLDDDB..",
      "..BDDDDLLLDDDB..",
      ".BDDLLLLLLDDDBB.",
      ".BDLLLLBBLLLLDB.",
      ".BDLLBBBBBBLLLB.",
      ".BDLLLLBBLLLLDB.",
      ".BDDLLLLLLLDDDB.",
      "..BDDLLLLLLDDB..",
      "..BDDDDLLLDDDB..",
      "...BLDDLLDDBB...",
      "....BBLLLLBB....",
      "......BBBB......",
    ],
  } satisfies PixelIconDef,

  resPlank: {
    palette: { D: WOOD_DARK, B: WOOD, L: WOOD_LIGHT },
    grid: [
      "................",
      "................",
      ".DDDDDDDDDDDDDD.",
      ".DBBBBBBBBBBBBD.",
      ".DBLLLLLLLLLLBD.",
      ".DDDDDDDDDDDDDD.",
      ".DBBBBBBBBBBBBD.",
      ".DBLLLLLLLLLLBD.",
      ".DDDDDDDDDDDDDD.",
      ".DBBBBBBBBBBBBD.",
      ".DBLLLLLLLLLLBD.",
      ".DDDDDDDDDDDDDD.",
      ".DBBBBBBBBBBBBD.",
      ".DBLLLLLLLLLLBD.",
      ".DDDDDDDDDDDDDD.",
      "................",
    ],
  } satisfies PixelIconDef,

  resCrate: {
    palette: { D: CRATE_DARK, C: CRATE, L: CRATE_LIGHT, B: WOOD_DARK },
    grid: [
      "................",
      ".DDDDDDDDDDDDDD.",
      ".DCCCCCCCCCCCCD.",
      ".DCDCCCCCCCCDLD.",
      ".DCCCCCCCCCCCCD.",
      ".DCLLLLLLLLLCCD.",
      ".DCLLLLLLLLLLCD.",
      ".DCLLLLLLLLLLCD.",
      ".DCCCCDDDDCCCCD.",
      ".DCLLLCCCCCLLCD.",
      ".DCLLCCCCCCCLLD.",
      ".DCLCCCCCCCCCLD.",
      ".DCCCCCCCCCCCCD.",
      ".DCCCCCCCCCCCCD.",
      ".DDDDDDDDDDDDDD.",
      "................",
    ],
  } satisfies PixelIconDef,
} as const;

export type IconKey = keyof typeof ICONS;

export type ResourceIconKey = "resMoney" | "resWood" | "resPlank" | "resCrate";

export const RESOURCE_ICON_MAP: Record<ResourceIconKey, IconKey> = {
  resMoney: "resMoney",
  resWood: "resWood",
  resPlank: "resPlank",
  resCrate: "resCrate",
};
