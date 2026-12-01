import type { Problem } from "../types";
import { W00_W01 } from "./w00_w01_arrays.ts";
import { W02_W06 } from "./w02_w06.ts";
import { W07_W11 } from "./w07_w11.ts";
import { W12_W15 } from "./w12_w15.ts";
import { W16_W18 } from "./w16_w18.ts";
import { RACE } from "../race.ts";

export const PROBLEMS: Problem[] = [...W00_W01, ...W02_W06, ...W07_W11, ...W12_W15, ...W16_W18]
  .map((p) => ({ ...p, ...(RACE[p.id] ?? {}) }))
  .sort((a, b) => a.order - b.order);

export const problemById: Record<string, Problem> = Object.fromEntries(PROBLEMS.map((p) => [p.id, p]));
