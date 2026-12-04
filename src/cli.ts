#!/usr/bin/env bun
/**
 * The `bun-plugin-sinwan` binary — project-wide reactive prop analyzer (sinwan-compiler's
 * `runAnalyzeCli`). Named after the package so it never clashes with
 * sinwan-compiler's `sinwan` binary.
 *
 * Usage:
 *   bunx bun-plugin-sinwan analyze [root] [outFile]
 *
 * Writes `.sinwan/reactive-props.json` by default.
 */

import { runAnalyzeCli } from "sinwan-compiler";

runAnalyzeCli();
