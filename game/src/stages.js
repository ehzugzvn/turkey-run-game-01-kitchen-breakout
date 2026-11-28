// stages.js — FarmyardToKitchen progression: three stages with distinct palettes
// and rising speed/density, then the woods. The stage is a pure function of the
// distance run, so replays and screenshots agree.
import { STAGES, ESCAPE_DISTANCE_M } from './config.js';

/** The stage for a distance in metres (0..600). */
export function stageFor(distanceM) {
  for (const stage of STAGES) {
    if (distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

/** 0..1 progress through the current stage, for the progress bar. */
export function stageProgress(distanceM, stage) {
  const span = stage.toM - stage.fromM;
  return Math.min(1, Math.max(0, (distanceM - stage.fromM) / span));
}

/** True once the turkey has run the full 600 m and reached the woods. */
export function hasEscaped(distanceM) {
  return distanceM >= ESCAPE_DISTANCE_M;
}

/** Metres left to the woods, rounded down, never below zero. */
export function metresToWoods(distanceM) {
  return Math.max(0, Math.ceil(ESCAPE_DISTANCE_M - distanceM));
}

/** A short stage banner line, e.g. "STAGE 2 — BARN". */
export function stageLabel(stage) {
  return stage.label;
}

/** How many stages the escape runs through. */
export function totalStages() {
  return STAGES.length;
}
