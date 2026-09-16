/**
 * /api/grimaldi-bets — same WNBA replica feed as /api/wnba-picks.
 * Reads Ai Grimaldi Bets replica only. Never Airtable.
 */
export { onRequest } from "./wnba-picks.js";
