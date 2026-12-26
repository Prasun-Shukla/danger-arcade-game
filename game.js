(() => {
'use strict';
const RED_CONTROLLER = Object.freeze({
AI: 'ai', LOCAL_2P: 'local2p', });
const AI_DIFFICULTIES = Object.freeze({
chill: Object.freeze({
id: 'chill', label: 'CHILL', reactionInterval: 0.16, dangerBufferMult: 1.32, minSafeClearanceMult: 1.16, offenseWeight: 0.48, selfAvoidWeight: 0.45, wallAvoidWeight: 0.72, turnGain: 0.85, aimNoise: 0.15, lookAheadSteps: 4,
weaponAggression: 0.55, }), arcade: Object.freeze({
id: 'arcade', label: 'ARCADE', reactionInterval: 0.09, dangerBufferMult: 1.0, minSafeClearanceMult: 1.0, offenseWeight: 1.1, selfAvoidWeight: 0.75, wallAvoidWeight: 0.85, turnGain: 1.0, aimNoise: 0.05, lookAheadSteps: 5,
weaponAggression: 0.85, }), lethal: Object.freeze({
id: 'lethal', label: 'LETHAL', reactionInterval: 0.04, dangerBufferMult: 0.86, minSafeClearanceMult: 0.88, offenseWeight: 1.6, selfAvoidWeight: 0.9, wallAvoidWeight: 0.92, turnGain: 1.0, aimNoise: 0.015, lookAheadSteps: 6,
weaponAggression: 1.0, }), });
const ROCKET_VARIANTS = Object.freeze(['arrow', 'triple']);
const POWERUP_META = Object.freeze({
shield: Object.freeze({
label: 'SHIELD', kind: 'passive', shape: 'circle', color: '#00e5ff', rgb: '0, 229, 255', }), turbo: Object.freeze({
label: 'TURBO', kind: 'passive', shape: 'circle', color: '#ffb703', rgb: '255, 183, 3', }), rocket: Object.freeze({
label: 'ROCKET', kind: 'active', shape: 'hexagon', color: '#e879f9', rgb: '232, 121, 249', }), bomb: Object.freeze({
label: 'BOMB', kind: 'active', shape: 'diamond', color: '#ff2a55', rgb: '255, 42, 85', }), });
const CONFIG = Object.freeze({
BACKGROUND_COLOR: '#07090f', MAX_DT: 0.05, MAX_DPR: 3, ROUND_DURATION: 90, MATCH: Object.freeze({
targetScore: 3, maxRounds: 5, overtimeWindow: 15, overtimeDangerMaxRatio: 0.68, overtimeExpandRateMult: 2.3, }), STORAGE: Object.freeze({
bestStreakKey: 'danger_best_streak_vs_ai', mutedKey: 'danger_sfx_muted', lobbyMusicEnabledKey: 'danger_lobby_music_enabled', lobbyMusicVolumeKey: 'danger_lobby_music_volume', playerNameKey: 'danger_player_name',
selectedMapKey: 'danger_selected_map', profileStatsKey: 'danger_profile_stats', friendsListKey: 'danger_friends_list', coinsKey: 'danger_coins', unlockedKartsKey: 'danger_unlocked_karts', equippedKartKey: 'danger_equipped_kart', }),
REWARDS: Object.freeze({
roundWinCoins: 20, matchWinBonusCoins: 100, matchCompleteCoins: 25, }), LOBBY: Object.freeze({
splashDuration: 6.8, splashFadeDuration: 0.6, defaultPlayerName: 'XYZ', maxPlayerNameLength: 14, }), CONTROLS: Object.freeze({
redMode: RED_CONTROLLER.AI, defaultDifficulty: 'arcade', }), INTRO: Object.freeze({
bannerDuration: 1.0, stepDuration: 0.7, countdownSteps: Object.freeze(['3', '2', '1']), goFlashDuration: 0.35, }), COLLISION: Object.freeze({
gracePeriod: 0.8, hitboxScale: 0.85, trailCutGraceDuration: 0.25, }), FINISH: Object.freeze({
slowMoDuration: 0.5, normalFinishDuration: 0.28, slowMoTimeScale: 0.3, slowMoZoom: 1.24, celebrationDuration: 10.0, matchCelebrationZoom: 1.58, tieCelebrationZoom: 1.3, }), EVENTS: Object.freeze({
interval: 18.0, duration: 5.0, overdriveSpeedMult: 1.2, surgeBonusSpawns: 3, }), NEAR_MISS: Object.freeze({
bandRatio: 0.026, minBand: 13, maxBand: 22, boostDuration: 0.4, boostMultiplier: 1.28, cooldown: 2.0, }), POWERUPS: Object.freeze({
initialSpawnDelay: 1.3, spawnDelayMin: 1.6, spawnDelayMax: 2.8, maxActive: 5, orbTTL: 14.0, orbBlinkWindow: 2.5, types: Object.freeze(['shield', 'turbo', 'rocket', 'bomb']), radiusRatioOfCarWidth: 0.62, minRadius: 17, maxRadius: 28,
turboDuration: 2.5, turboSpeedMultiplier: 1.5, shieldDuration: 3.5, shieldInvulnDuration: 0.22, dangerHazardImmunityDuration: 0.5, deflectFxCooldown: 0.16, slotFullCooldown: 1.0, minPickupSpacing: 120, wallClearanceMin: 66,
wallClearanceMax: 80, pillarClearanceMin: 66, pillarClearanceMax: 80, spawnMaxAttempts: 16, }), WEAPONS: Object.freeze({
arrowSpeedMult: 2.45, tripleSpeedMult: 1.95, tripleSpreadRad: (18 * Math.PI) / 180, rocketMaxTTL: 4.2, rocketRadius: 6, bombGraceDuration: 1.5, bombTTL: 10.0, bombFastPulseWindow: 2.0, bombRadiusRatio: 0.065, bombMinRadius: 32,
bombMaxRadius: 49, bombMaxAmmo: 1, }), EFFECTS: Object.freeze({
blastParticleCount: 84, shakeDecayRate: 8.5, dangerShakeStrength: 20, crossShakeStrength: 7, shieldShakeStrength: 10, wallShakeStrength: 2.2, rocketImpactShake: 4.5, scorchTTL: 7.0, actionFeedTTL: 1.5, actionFeedMax: 4, }),
GRID: Object.freeze({
minorSize: 44, majorEvery: 4, driftSpeedX: 11, driftSpeedY: 7, minorStroke: 'rgba(34, 96, 154, 0.15)', majorStroke: 'rgba(0, 229, 255, 0.09)', nodeColor: 'rgba(0, 229, 255, 0.24)', }), ARENA: Object.freeze({
edgePaddingRatio: 0.028, minEdgePadding: 14, maxEdgePadding: 34, hudClearance: 12, wallGlowOuter: 'rgba(0, 229, 255, 0.22)', wallGlowMid: 'rgba(0, 229, 255, 0.45)', wallCore: '#9ff7ff', cornerBracket: '#00e5ff', boostPadDuration: 0.8,
boostPadMultiplier: 1.38, boostPadCooldown: 3.0, nearWallWarnRatio: 0.14, nearWallWarnMin: 56, nearWallWarnMax: 104, }), DANGER_BOX: Object.freeze({
startRatio: 0.16, maxRatio: 0.48, expandDuration: 30, minStartPx: 52, borderRatio: 0.105, minBorderPx: 8, maxBorderPx: 22, stripeWidth: 14, stripeSpeed: 24, basePulseSpeed: 2.3, activePulseBoost: 1.5, warningIntervalMax: 1.5,
warningIntervalMin: 0.85, warningRingLifetime: 1.15, }), CAR: Object.freeze({
speedRatio: 0.34, minSpeed: 155, maxSpeed: 295, lengthRatio: 0.094, minLength: 50, maxLength: 82, widthRatio: 0.55, maxTurnRate: 3.9, steerResponse: 18, driftGrip: 12.5, bankResponse: 14, driftThresholdRatio: 0.44,
minTrailSegmentDist: 6, maxTrailLength: 90, activeTrailLength: 90, skipSpawnSegments: 4, wallBounceMinRatio: 0.32, trailOuterWidth: 12.5, trailMidOuterWidth: 7.2, trailMidInnerWidth: 4.1, trailCoreWidth: 2.0, }), });
const CAR_PALETTES = Object.freeze({
blue: Object.freeze({
id: 'blue', label: 'BLUE', neon: '#00e5ff', neonRgb: '0, 229, 255', hullDark: '#0b253d', hullLight: '#15517a', trim: '#72f3ff', headlight: '#e8feff', trailCore: '#e2fdff', trailMidInner: 'rgba(0, 229, 255, 0.72)',
trailMidOuter: 'rgba(0, 229, 255, 0.30)', trailOuter: 'rgba(0, 229, 255, 0.11)', thrusterCore: '#ffffff', thrusterGlow: '#00e5ff', }), red: Object.freeze({
id: 'red', label: 'RED', neon: '#ff2a55', neonRgb: '255, 42, 85', hullDark: '#380b19', hullLight: '#73142e', trim: '#ff708e', headlight: '#fff0f3', trailCore: '#ffe2e8', trailMidInner: 'rgba(255, 42, 85, 0.72)',
trailMidOuter: 'rgba(255, 42, 85, 0.30)', trailOuter: 'rgba(255, 42, 85, 0.12)', thrusterCore: '#fff6f0', thrusterGlow: '#ff2a55', }), });
const KART_ORDER = Object.freeze(['default', 'viper', 'apex', 'phantom', 'nova',]);
const KART_CATALOG = Object.freeze({
default: Object.freeze({ id: 'default', name: 'Pulse MK1', price: 0, tag: 'STREET RACER • CENTER THRUSTER', accent: '#00e5ff', secondary: '#72f3ff' }),
viper: Object.freeze({ id: 'viper', name: 'Cyber Viper', price: 1200, tag: 'DELTA WEDGE • V-BLADE BURNERS', accent: '#00f0ff', secondary: '#a855f7' }),
apex: Object.freeze({ id: 'apex', name: 'Apex Interceptor', price: 2800, tag: 'SOLAR F1 • DUAL TURBO CONES', accent: '#ffb703', secondary: '#6ef7ff' }),
phantom: Object.freeze({ id: 'phantom', name: 'Phantom Hex', price: 5500, tag: 'STEALTH HEX • TRI-VECTOR JETS', accent: '#ff2ec4', secondary: '#4f46e5' }),
nova: Object.freeze({ id: 'nova', name: 'Nova Titan', price: 10000, tag: 'DREADNOUGHT • QUAD AFTERBURNERS', accent: '#ff2a55', secondary: '#ffd166' }),
});
const KART_LIVERIES = Object.freeze({
default: Object.freeze({ p: '#00e5ff', pRgb: '0,229,255', s: '#72f3ff', sRgb: '114,243,255', hD: '#081f38', hM: '#134974', hL: '#287eb0', gl: '#072a46', hHex: 0x104368, sHex: 0x72f3ff, pHex: 0x00e5ff, m: 0.72, r: 0.28 }),
viper: Object.freeze({ p: '#00f0ff', pRgb: '0,240,255', s: '#a855f7', sRgb: '168,85,247', hD: '#0a1632', hM: '#1d2556', hL: '#2d3f7c', gl: '#1c1242', hHex: 0x18214a, sHex: 0xa855f7, pHex: 0x00f0ff, m: 0.78, r: 0.24 }),
apex: Object.freeze({ p: '#ffb703', pRgb: '255,183,3', s: '#6ef7ff', sRgb: '110,247,255', hD: '#241806', hM: '#6e4909', hL: '#b88214', gl: '#0d2e38', hHex: 0x8f5f0c, sHex: 0x6ef7ff, pHex: 0xffb703, m: 0.84, r: 0.2 }),
phantom: Object.freeze({ p: '#ff2ec4', pRgb: '255,46,196', s: '#4f46e5', sRgb: '79,70,229', hD: '#0c071b', hM: '#221346', hL: '#3d226e', gl: '#2e0b2e', hHex: 0x1c1038, sHex: 0x4f46e5, pHex: 0xff2ec4, m: 0.86, r: 0.22 }),
nova: Object.freeze({ p: '#ff2a55', pRgb: '255,42,85', s: '#ffd166', sRgb: '255,209,102', hD: '#2a0712', hM: '#691326', hL: '#a6263d', gl: '#3b1c06', hHex: 0x5c1122, sHex: 0xffd166, pHex: 0xff2a55, m: 0.8, r: 0.25 }),
});
function getKartLivery(kartId) { return KART_LIVERIES[kartId] || KART_LIVERIES.default; }
const MAP_ORDER = Object.freeze(['neon_grid', 'pinball_alley', 'split_arena', 'speedway_oval', 'four_rooms',]);
const MAPS = Object.freeze({
neon_grid: Object.freeze({
id: 'neon_grid', name: 'NEON GRID', tag: 'CIRCUIT TRACE • PILLARS & BOOSTS', dangerShape: 'rect', accentLabel: 'CYAN / BLUE', accent: '#00e5ff', accentRgb: '0, 229, 255', accentSecondary: '#3b82f6', accentSecondaryRgb: '59, 130, 246',
floorBgTop: '#060c18', floorBgBot: '#040710', gridMinor: 'rgba(59, 130, 246, 0.14)', gridMajor: 'rgba(0, 229, 255, 0.11)', gridNode: 'rgba(0, 229, 255, 0.28)', wallCore: '#a5f8ff', wallGlowMid: 'rgba(0, 229, 255, 0.48)',
wallGlowOuter: 'rgba(59, 130, 246, 0.24)', cornerBracket: '#00e5ff', barrierFill: '#0a182d', barrierStroke: '#00e5ff', barrierInner: 'rgba(59, 130, 246, 0.56)', }), pinball_alley: Object.freeze({
id: 'pinball_alley', name: 'PINBALL ALLEY', tag: 'TARGET ARCS • BUMPERS & RAILS', dangerShape: 'octagon', accentLabel: 'MAGENTA / INDIGO', accent: '#ff3fd1', accentRgb: '255, 63, 209', accentSecondary: '#818cf8',
accentSecondaryRgb: '129, 140, 248', floorBgTop: '#0a061b', floorBgBot: '#05040f', gridMinor: 'rgba(99, 102, 241, 0.16)', gridMajor: 'rgba(255, 63, 209, 0.12)', gridNode: 'rgba(129, 140, 248, 0.26)', wallCore: '#ffd6fb',
wallGlowMid: 'rgba(255, 63, 209, 0.48)', wallGlowOuter: 'rgba(99, 102, 241, 0.26)', cornerBracket: '#818cf8', barrierFill: '#1a0b2c', barrierStroke: '#ff3fd1', barrierInner: 'rgba(129, 140, 248, 0.62)', }), split_arena: Object.freeze({
id: 'split_arena', name: 'SPLIT ARENA', tag: 'DUAL LANES • 3-GAP BARRIERS', dangerShape: 'split-pill', accentLabel: 'AMBER / TEAL', accent: '#ff9f1c', accentRgb: '255, 159, 28', accentSecondary: '#14b8a6',
accentSecondaryRgb: '20, 184, 166', floorBgTop: '#090b11', floorBgBot: '#05080c', gridMinor: 'rgba(20, 184, 166, 0.16)', gridMajor: 'rgba(255, 159, 28, 0.13)', gridNode: 'rgba(20, 184, 166, 0.28)', wallCore: '#ffe6b5',
wallGlowMid: 'rgba(255, 159, 28, 0.46)', wallGlowOuter: 'rgba(20, 184, 166, 0.26)', cornerBracket: '#14b8a6', barrierFill: '#111a23', barrierStroke: '#ff9f1c', barrierInner: 'rgba(20, 184, 166, 0.62)', }), speedway_oval: Object.freeze({
id: 'speedway_oval', name: 'SPEEDWAY OVAL', tag: 'BANKED CONTOURS • APEX GUIDES', dangerShape: 'stadium', accentLabel: 'EMERALD / LIME', accent: '#10b981', accentRgb: '16, 185, 129', accentSecondary: '#a3e635',
accentSecondaryRgb: '163, 230, 53', floorBgTop: '#05100c', floorBgBot: '#040908', gridMinor: 'rgba(16, 185, 129, 0.15)', gridMajor: 'rgba(163, 230, 53, 0.12)', gridNode: 'rgba(163, 230, 53, 0.26)', wallCore: '#d9f99d',
wallGlowMid: 'rgba(16, 185, 129, 0.48)', wallGlowOuter: 'rgba(163, 230, 53, 0.24)', cornerBracket: '#a3e635', barrierFill: '#081f18', barrierStroke: '#10b981', barrierInner: 'rgba(163, 230, 53, 0.58)', }), four_rooms: Object.freeze({
id: 'four_rooms', name: 'FOUR ROOMS', tag: 'TACTICAL TILES • CROSS CHAMBERS', dangerShape: 'hexagon', accentLabel: 'GOLD / CRIMSON', accent: '#fbbf24', accentRgb: '251, 191, 36', accentSecondary: '#ef4444',
accentSecondaryRgb: '239, 68, 68', floorBgTop: '#0c080b', floorBgBot: '#060508', gridMinor: 'rgba(239, 68, 68, 0.15)', gridMajor: 'rgba(251, 191, 36, 0.12)', gridNode: 'rgba(251, 191, 36, 0.26)', wallCore: '#fef08a',
wallGlowMid: 'rgba(251, 191, 36, 0.46)', wallGlowOuter: 'rgba(239, 68, 68, 0.24)', cornerBracket: '#ef4444', barrierFill: '#1d1015', barrierStroke: '#fbbf24', barrierInner: 'rgba(239, 68, 68, 0.62)', }), });
function makeAngledPillar(cx, cy, angle, halfLen, radius, color, secondaryColor) {
const cos = Math.cos(angle);
const sin = Math.sin(angle);
return {
x: cx, y: cy, ax: cx - cos * halfLen, ay: cy - sin * halfLen, bx: cx + cos * halfLen, by: cy + sin * halfLen, halfLen, radius, angle, flash: 0, pulse: Math.random() * Math.PI * 2, color, secondaryColor, };
}
function computeMapLayout(mapId, bounds, startDangerSize = 0) {
const id = MAPS[mapId] ? mapId : 'neon_grid';
const theme = MAPS[id];
const { left, top, right, bottom, width, height, centerX, centerY, minDim } = bounds;
const s = clamp(minDim / 670, 0.14, 1.4);
const maxDangerHalf = minDim * CONFIG.DANGER_BOX.maxRatio * 0.5;
const startDangerHalf = (startDangerSize > 0 ? startDangerSize : minDim * CONFIG.DANGER_BOX.startRatio) * 0.5;
const boostPads = [];
const pillars = [];
const angledPillars = [];
const barriers = [];
let ovalTrack = null;
let blueSpawn = {
x: (left + (centerX - startDangerHalf)) * 0.5, y: centerY, angle: -Math.PI / 2, };
let redSpawn = {
x: (centerX + startDangerHalf + right) * 0.5, y: centerY, angle: Math.PI / 2, };
const padR = clamp(minDim * 0.044, 18 * s, 29 * s);
if (id === 'pinball_alley') {
const cxOff = clamp(width * 0.24, maxDangerHalf + 54 * s, Math.max(maxDangerHalf + 54 * s, width * 0.33));
const cyUp = clamp(height * 0.19, 44 * s, height * 0.25);
const cyLow = clamp(height * 0.375, maxDangerHalf + 62 * s, height * 0.39);
const pHalfLen = clamp(minDim * 0.062, 24 * s, 42 * s);
const pRad = clamp(minDim * 0.02, 10 * s, 14 * s);
angledPillars.push(makeAngledPillar(centerX - cxOff, centerY - cyUp, -0.62, pHalfLen, pRad, theme.accent, theme.accentSecondary
), makeAngledPillar(centerX + cxOff, centerY - cyUp, 0.62, pHalfLen, pRad, theme.accent, theme.accentSecondary
), makeAngledPillar(centerX, centerY + cyLow, 0.08, pHalfLen, pRad * 0.92, theme.accentSecondary, theme.accent));
const bxOff = clamp(width * 0.074, 40 * s, 70 * s);
const byOff = clamp(height * 0.125, 42 * s, 68 * s);
const bumperR = clamp(minDim * 0.036, 15 * s, 24 * s);
pillars.push({
x: left + bxOff, y: top + byOff, radius: bumperR, flash: 0, pulse: 0, color: theme.accent, coreColor: theme.accentSecondary, isBumper: true, }, {
x: right - bxOff, y: top + byOff, radius: bumperR, flash: 0, pulse: 1.6, color: theme.accent, coreColor: theme.accentSecondary, isBumper: true, }, {
x: left + bxOff, y: bottom - byOff, radius: bumperR, flash: 0, pulse: 3.1, color: theme.accentSecondary, coreColor: theme.accent, isBumper: true, }, {
x: right - bxOff, y: bottom - byOff, radius: bumperR, flash: 0, pulse: 4.7, color: theme.accentSecondary, coreColor: theme.accent, isBumper: true,
});
const topPadX = clamp(width * 0.11, 56 * s, 114 * s);
const topPadY = clamp(height * 0.125, 46 * s, 72 * s);
const lowPadX = clamp(width * 0.21, 96 * s, 208 * s);
const lowPadY = clamp(height * 0.155, 54 * s, 92 * s);
boostPads.push({ x: centerX - topPadX, y: top + topPadY, radius: padR, angle: 0.56, flash: 0, phase: 0 }, {
x: centerX + topPadX, y: top + topPadY, radius: padR, angle: Math.PI - 0.56, flash: 0, phase: 1.5, }, { x: left + lowPadX, y: bottom - lowPadY, radius: padR, angle: -0.58, flash: 0, phase: 3.0 }, {
x: right - lowPadX, y: bottom - lowPadY, radius: padR, angle: -Math.PI + 0.58, flash: 0, phase: 4.5,
});
} else if (id === 'split_arena') {
const barThick = clamp(minDim * 0.032, 14 * s, 22 * s);
const leftWingW = centerX - maxDangerHalf - left;
const rightWingW = right - (centerX + maxDangerHalf);
const makeWingBar = (wingStart, wingSpan) => {
let outerGap = clamp(wingSpan * 0.26, 76 * s, 120 * s);
let innerGap = clamp(wingSpan * 0.26, 78 * s, 116 * s);
let barW = wingSpan - outerGap - innerGap;
if (barW < 46 * s) {
const shrink = Math.max(0, 46 * s - barW);
outerGap = Math.max(54 * s, outerGap - shrink * 0.5);
innerGap = Math.max(54 * s, innerGap - shrink * 0.5);
barW = Math.max(36 * s, wingSpan - outerGap - innerGap);
}
return { outerGap, innerGap, barW, startX: wingStart };
};
const leftSpec = makeWingBar(left, leftWingW);
const rightSpec = makeWingBar(centerX + maxDangerHalf, rightWingW);
barriers.push({
x: leftSpec.startX + leftSpec.outerGap, y: centerY - barThick * 0.5, w: leftSpec.barW, h: barThick, cornerR: Math.min(8 * s, barThick * 0.45), flash: 0, color: theme.barrierStroke, fill: theme.barrierFill,
innerColor: theme.barrierInner, }, {
x: rightSpec.startX + rightSpec.innerGap, y: centerY - barThick * 0.5, w: rightSpec.barW, h: barThick, cornerR: Math.min(8 * s, barThick * 0.45), flash: 0, color: theme.barrierStroke, fill: theme.barrierFill,
innerColor: theme.barrierInner,
});
const leftChamberX = leftSpec.startX + leftSpec.outerGap + leftSpec.barW * 0.5;
const rightChamberX = rightSpec.startX + rightSpec.innerGap + rightSpec.barW * 0.5;
const laneOffY = clamp(height * 0.25, 82 * s, 148 * s);
blueSpawn = { x: leftChamberX, y: centerY - laneOffY, angle: 0 };
redSpawn = { x: rightChamberX, y: centerY + laneOffY, angle: Math.PI };
const topCenterY = top + clamp(height * 0.11, 40 * s, 64 * s);
const bottomCenterY = bottom - clamp(height * 0.11, 40 * s, 64 * s);
boostPads.push({ x: centerX, y: topCenterY, radius: padR, angle: 0, flash: 0, phase: 0 }, { x: centerX, y: bottomCenterY, radius: padR, angle: Math.PI, flash: 0, phase: 1.5 },
{ x: leftChamberX, y: centerY + laneOffY, radius: padR, angle: 0, flash: 0, phase: 3.1 }, {
x: rightChamberX, y: centerY - laneOffY, radius: padR, angle: Math.PI, flash: 0, phase: 4.6,
});
} else if (id === 'speedway_oval') {
const outerRx = width * 0.455;
const outerRy = height * 0.445;
const innerRx = Math.min(outerRx - 64 * s, Math.max(maxDangerHalf + 34 * s, width * 0.22));
const innerRy = Math.min(outerRy - 58 * s, Math.max(maxDangerHalf + 18 * s, height * 0.285));
ovalTrack = {
cx: centerX, cy: centerY, outerRx, outerRy, innerRx, innerRy, midRx: (outerRx + innerRx) * 0.5, midRy: (outerRy + innerRy) * 0.5, accent: theme.accent, accentSecondary: theme.accentSecondary, };
const topOuterY = top + clamp(height * 0.115, 40 * s, 68 * s);
const sideOuterX = clamp(width * 0.082, 42 * s, 82 * s);
boostPads.push({ x: centerX, y: topOuterY, radius: padR, angle: 0, flash: 0, phase: 0 }, { x: centerX, y: bottom - (topOuterY - top), radius: padR, angle: Math.PI, flash: 0, phase: 1.5 },
{ x: left + sideOuterX, y: centerY, radius: padR, angle: -Math.PI / 2, flash: 0, phase: 3.0 }, { x: right - sideOuterX, y: centerY, radius: padR, angle: Math.PI / 2, flash: 0, phase: 4.5 });
const spawnOff = clamp(width * 0.295, maxDangerHalf + 54 * s, Math.max(maxDangerHalf + 54 * s, width * 0.34));
blueSpawn = { x: centerX - spawnOff, y: centerY, angle: -Math.PI / 2 };
redSpawn = { x: centerX + spawnOff, y: centerY, angle: Math.PI / 2 };
} else if (id === 'four_rooms') {
const barThick = clamp(minDim * 0.032, 14 * s, 22 * s);
const cornerR = Math.min(8 * s, barThick * 0.45);
const leftWingW = centerX - maxDangerHalf - left;
const rightWingW = right - (centerX + maxDangerHalf);
const makeArmH = (wingStart, wingSpan) => {
let outerGap = clamp(wingSpan * 0.25, 76 * s, 118 * s);
let innerGap = clamp(wingSpan * 0.26, 78 * s, 114 * s);
let armW = wingSpan - outerGap - innerGap;
if (armW < 44 * s) {
const shrink = Math.max(0, 44 * s - armW);
outerGap = Math.max(54 * s, outerGap - shrink * 0.5);
innerGap = Math.max(54 * s, innerGap - shrink * 0.5);
armW = Math.max(36 * s, wingSpan - outerGap - innerGap);
}
return { outerGap, innerGap, armW, wingStart };
};
const wArm = makeArmH(left, leftWingW);
const eArm = makeArmH(centerX + maxDangerHalf, rightWingW);
const topSpan = centerY - maxDangerHalf - top;
const wallInset = clamp(minDim * 0.022, 10 * s, 18 * s);
const doorwayV = Math.max(76 * s, topSpan * 0.54);
const vArmH = Math.max(32 * s, topSpan - wallInset - doorwayV);
barriers.push({
x: wArm.wingStart + wArm.outerGap, y: centerY - barThick * 0.5, w: wArm.armW, h: barThick, cornerR, flash: 0, color: theme.barrierStroke, fill: theme.barrierFill, innerColor: theme.barrierInner, }, {
x: eArm.wingStart + eArm.innerGap, y: centerY - barThick * 0.5, w: eArm.armW, h: barThick, cornerR, flash: 0, color: theme.barrierStroke, fill: theme.barrierFill, innerColor: theme.barrierInner, }, {
x: centerX - barThick * 0.5, y: top + wallInset, w: barThick, h: vArmH, cornerR, flash: 0, color: theme.accentSecondary, fill: theme.barrierFill, innerColor: theme.barrierStroke, }, {
x: centerX - barThick * 0.5, y: bottom - wallInset - vArmH, w: barThick, h: vArmH, cornerR, flash: 0, color: theme.accentSecondary, fill: theme.barrierFill, innerColor: theme.barrierStroke,
});
const rPadX = clamp(width * 0.19, 86 * s, 178 * s);
const rPadY = clamp(height * 0.165, 56 * s, 96 * s);
boostPads.push({ x: centerX - rPadX, y: top + rPadY, radius: padR, angle: 0.48, flash: 0, phase: 0 }, {
x: centerX + rPadX, y: top + rPadY, radius: padR, angle: Math.PI - 0.48, flash: 0, phase: 1.5, }, { x: centerX - rPadX, y: bottom - rPadY, radius: padR, angle: -0.48, flash: 0, phase: 3.1 }, {
x: centerX + rPadX, y: bottom - rPadY, radius: padR, angle: -Math.PI + 0.48, flash: 0, phase: 4.6,
});
const spawnRoomX = clamp(width * 0.15, 72 * s, 152 * s);
const spawnRoomY = clamp(height * 0.25, 82 * s, 148 * s);
blueSpawn = { x: left + spawnRoomX, y: top + spawnRoomY, angle: 0.18 };
redSpawn = { x: right - spawnRoomX, y: bottom - spawnRoomY, angle: -Math.PI + 0.18 };
} else {
const padXOff = clamp(width * 0.145, 72 * s, 168 * s);
const padYOff = clamp(height * 0.185, 64 * s, 134 * s);
boostPads.push({ x: left + padXOff, y: top + padYOff, radius: padR, angle: 0.28, flash: 0, phase: 0 }, {
x: right - padXOff, y: top + padYOff, radius: padR, angle: Math.PI - 0.28, flash: 0, phase: 1.5, }, { x: left + padXOff, y: bottom - padYOff, radius: padR, angle: -0.28, flash: 0, phase: 3.1 }, {
x: right - padXOff, y: bottom - padYOff, radius: padR, angle: -Math.PI + 0.28, flash: 0, phase: 4.6,
});
const pillarOffset = clamp(width * 0.088, 44 * s, 88 * s);
const pillarR = clamp(minDim * 0.036, 16 * s, 24 * s);
pillars.push({ x: left + pillarOffset, y: centerY, radius: pillarR, flash: 0, pulse: 0 }, { x: right - pillarOffset, y: centerY, radius: pillarR, flash: 0, pulse: Math.PI });
}
return {
id, theme, boostPads, pillars, angledPillars, barriers, ovalTrack, spawns: { blue: blueSpawn, red: redSpawn }, };
}
function drawDangerFloorGlow(ctx, shape, cx, cy, size, theme, pulse = 0.5, growthProgress = 0, critical = 0
) {
if (size <= 1) return;
const isWide = shape === 'stadium' || shape === 'split-pill';
const glowR = Math.max(size * 1.45, size * (0.95 + growthProgress * 0.45));
const coreAlpha = 0.15 + growthProgress * 0.08 + pulse * 0.05 + critical * 0.06;
const accentRgb = (theme && theme.accentRgb) || '0, 229, 255';
ctx.save();
ctx.translate(cx, cy);
if (isWide) { ctx.scale(1.18, 0.9); }
const grad = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, glowR);
    grad.addColorStop(0, `rgba(255, 62, 36, ${(coreAlpha * 1.15).toFixed(3)})`);
    grad.addColorStop(0.42, `rgba(255, 136, 20, ${(coreAlpha * 0.55).toFixed(3)})`);
    grad.addColorStop(0.75, `rgba(${accentRgb}, ${(coreAlpha * 0.28).toFixed(3)})`);
grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(0, 0, glowR, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
function drawMapFloorSurface(ctx, mapId, bounds, opts = {}) {
const id = MAPS[mapId] ? mapId : 'neon_grid';
const theme = MAPS[id];
const { left, top, right, bottom, width, height, centerX, centerY, minDim } = bounds;
const isMini = Boolean(opts.isMini);
const time = opts.time || 0;
const lwScale = isMini ? clamp(minDim / 180, 0.55, 1.05) : clamp(minDim / 640, 0.85, 1.25);
ctx.save();
const bgGrad = ctx.createRadialGradient(centerX, centerY, minDim * 0.05, centerX, centerY, Math.max(width, height) * 0.72);
bgGrad.addColorStop(0, theme.floorBgTop || '#070c16');
bgGrad.addColorStop(1, theme.floorBgBot || '#04070e');
ctx.fillStyle = bgGrad;
ctx.fillRect(left, top, width, height);
if (id === 'neon_grid') {
      const primary = `rgba(${theme.accentRgb}, ${isMini ? 0.2 : 0.16})`;
      const secondary = `rgba(${theme.accentSecondaryRgb}, ${isMini ? 0.19 : 0.14})`;
      const nodeGlow = `rgba(${theme.accentRgb}, ${isMini ? 0.34 : 0.26})`;
if (!isMini) {
const pitch = clamp(minDim * 0.075, 36, 56);
        ctx.strokeStyle = `rgba(${theme.accentSecondaryRgb}, 0.045)`;
ctx.lineWidth = 0.8;
ctx.beginPath();
for (let x = left + ((centerX - left) % pitch); x < right; x += pitch) {
ctx.moveTo(x, top);
ctx.lineTo(x, bottom);
}
for (let y = top + ((centerY - top) % pitch); y < bottom; y += pitch) {
ctx.moveTo(left, y);
ctx.lineTo(right, y);
}
ctx.stroke();
}
const nodes = [];
const traceBus = (sx, sy, points, color) => {
ctx.strokeStyle = color;
ctx.lineWidth = 1.25 * lwScale;
ctx.beginPath();
ctx.moveTo(sx, sy);
for (const [px, py] of points) {
ctx.lineTo(px, py);
}
ctx.stroke();
const endPt = points[points.length - 1];
if (endPt) nodes.push(endPt);
};
for (const sx of [-1, 1]) {
for (const sy of [-1, 1]) {
const x0 = centerX + sx * width * 0.08;
const y0 = centerY + sy * height * 0.12;
traceBus(left + (sx < 0 ? width * 0.04 : width * 0.96), centerY + sy * height * 0.28, [[centerX + sx * width * 0.34, centerY + sy * height * 0.28], [centerX + sx * width * 0.26, centerY + sy * height * 0.16],
[x0 + sx * width * 0.06, y0],], primary);
traceBus(centerX + sx * width * 0.14, top + (sy < 0 ? height * 0.04 : height * 0.96), [[centerX + sx * width * 0.14, centerY + sy * height * 0.32], [centerX + sx * width * 0.23, centerY + sy * height * 0.22],
[centerX + sx * width * 0.23, centerY + sy * height * 0.08],], secondary);
traceBus(left + (sx < 0 ? width * 0.02 : width * 0.98), centerY + sy * height * 0.1, [[centerX + sx * width * 0.4, centerY + sy * height * 0.1], [centerX + sx * width * 0.35, centerY + sy * height * 0.04],], secondary);
}
}
const nodeR = isMini ? 1.5 : 3.2;
const pulseAlpha = isMini ? 0.3 : 0.2 + 0.12 * (0.5 + 0.5 * Math.sin(time * 2.2));
for (const [nx, ny] of nodes) {
        ctx.fillStyle = `rgba(${theme.accentRgb}, ${(pulseAlpha * 0.35).toFixed(3)})`;
ctx.beginPath();
ctx.arc(nx, ny, nodeR * 2.2, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = nodeGlow;
ctx.lineWidth = 1.1 * lwScale;
ctx.beginPath();
ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
ctx.stroke();
ctx.fillStyle = theme.wallCore;
ctx.globalAlpha = 0.45;
ctx.beginPath();
ctx.arc(nx, ny, nodeR * 0.42, 0, Math.PI * 2);
ctx.fill();
ctx.globalAlpha = 1;
}
} else if (id === 'pinball_alley') {
      const magStr = `rgba(${theme.accentRgb}, ${isMini ? 0.22 : 0.16})`;
      const indStr = `rgba(${theme.accentSecondaryRgb}, ${isMini ? 0.24 : 0.18})`;
const wash = ctx.createRadialGradient(centerX, centerY, minDim * 0.06, centerX, centerY, minDim * 0.52);
wash.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
wash.addColorStop(1, 'rgba(7, 5, 18, 0)');
ctx.fillStyle = wash;
ctx.fillRect(left, top, width, height);
const radii = [minDim * 0.2, minDim * 0.32, minDim * 0.45, minDim * 0.6];
radii.forEach((r, idx) => {
ctx.strokeStyle = idx % 2 === 0 ? magStr : indStr;
ctx.lineWidth = (idx === 1 ? 1.5 : 1.05) * lwScale;
if (idx === 2) ctx.setLineDash([8 * lwScale, 6 * lwScale]);
for (const offset of [-Math.PI * 0.34, Math.PI * 0.66]) {
ctx.beginPath();
ctx.arc(centerX, centerY, r, offset, offset + Math.PI * 0.68);
ctx.stroke();
}
ctx.setLineDash([]); });
const railPairs = [[left + width * 0.06, top + height * 0.36, left + width * 0.31, top + height * 0.07], [right - width * 0.06, top + height * 0.36, right - width * 0.31, top + height * 0.07],
[left + width * 0.08, bottom - height * 0.34, left + width * 0.34, bottom - height * 0.07], [right - width * 0.08, bottom - height * 0.34, right - width * 0.34, bottom - height * 0.07],];
for (const [x1, y1, x2, y2] of railPairs) {
const dx = x2 - x1;
const dy = y2 - y1;
const len = Math.hypot(dx, dy) || 1;
const px = (-dy / len) * (4.5 * lwScale);
const py = (dx / len) * (4.5 * lwScale);
ctx.strokeStyle = indStr;
ctx.lineWidth = 1.15 * lwScale;
ctx.beginPath();
ctx.moveTo(x1 - px, y1 - py);
ctx.lineTo(x2 - px, y2 - py);
ctx.stroke();
ctx.strokeStyle = magStr;
ctx.beginPath();
ctx.moveTo(x1 + px, y1 + py);
ctx.lineTo(x2 + px, y2 + py);
ctx.stroke();
}
} else if (id === 'split_arena') {
      const ambStr = `rgba(${theme.accentRgb}, ${isMini ? 0.24 : 0.18})`;
      const tealStr = `rgba(${theme.accentSecondaryRgb}, ${isMini ? 0.24 : 0.18})`;
const topWash = ctx.createLinearGradient(left, top, left, centerY);
topWash.addColorStop(0, 'rgba(255, 159, 28, 0.065)');
topWash.addColorStop(1, 'rgba(255, 159, 28, 0)');
ctx.fillStyle = topWash;
ctx.fillRect(left, top, width, height * 0.5);
const botWash = ctx.createLinearGradient(left, centerY, left, bottom);
botWash.addColorStop(0, 'rgba(20, 184, 166, 0)');
botWash.addColorStop(1, 'rgba(20, 184, 166, 0.065)');
ctx.fillStyle = botWash;
ctx.fillRect(left, centerY, width, height * 0.5);
const railGap = clamp(minDim * 0.022, 3, 14);
ctx.lineWidth = 1.15 * lwScale;
ctx.strokeStyle = ambStr;
ctx.beginPath();
ctx.moveTo(left + width * 0.05, centerY - railGap);
ctx.lineTo(right - width * 0.05, centerY - railGap);
ctx.stroke();
ctx.strokeStyle = tealStr;
ctx.beginPath();
ctx.moveTo(left + width * 0.05, centerY + railGap);
ctx.lineTo(right - width * 0.05, centerY + railGap);
ctx.stroke();
      ctx.strokeStyle = `rgba(${theme.accentSecondaryRgb}, 0.12)`;
ctx.setLineDash([7 * lwScale, 8 * lwScale]);
ctx.beginPath();
ctx.moveTo(centerX, top + height * 0.06);
ctx.lineTo(centerX, bottom - height * 0.06);
ctx.stroke();
ctx.setLineDash([]);
const chevH = clamp(minDim * 0.04, 3.5, 18);
const chevW = chevH * 0.72;
const laneScroll = isMini ? 0 : ((time * 24) % (width * 0.18));
const drawLaneChevrons = (yPos, dirX, color) => {
ctx.strokeStyle = color;
ctx.lineWidth = 1.65 * lwScale;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
const stepX = width * 0.18;
for (let bx = left + width * 0.14; bx <= right - width * 0.1; bx += stepX) {
const cx = bx + (dirX > 0 ? laneScroll : -laneScroll);
if (cx < left + width * 0.08 || cx > right - width * 0.08) continue;
ctx.beginPath();
ctx.moveTo(cx - dirX * chevW, yPos - chevH);
ctx.lineTo(cx + dirX * chevW, yPos);
ctx.lineTo(cx - dirX * chevW, yPos + chevH);
ctx.stroke();
}
};
drawLaneChevrons(centerY - height * 0.25, 1, ambStr);
drawLaneChevrons(centerY + height * 0.25, -1, tealStr);
} else if (id === 'speedway_oval') {
      const emStr = `rgba(${theme.accentRgb}, ${isMini ? 0.22 : 0.16})`;
      const limeStr = `rgba(${theme.accentSecondaryRgb}, ${isMini ? 0.28 : 0.22})`;
const ov = opts.ovalTrack;
if (ov) {
for (const tFrac of [0.22, 0.5, 0.78]) {
const rx = lerp(ov.innerRx, ov.outerRx, tFrac);
const ry = lerp(ov.innerRy, ov.outerRy, tFrac);
ctx.strokeStyle = tFrac === 0.5 ? limeStr : emStr;
ctx.lineWidth = (tFrac === 0.5 ? 1.45 : 0.95) * lwScale;
if (tFrac === 0.5) {
ctx.setLineDash([8 * lwScale, 8 * lwScale]);
if (!isMini) ctx.lineDashOffset = -time * 22;
}
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, rx, ry, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.setLineDash([]);
ctx.lineDashOffset = 0;
}
        ctx.strokeStyle = `rgba(${theme.accentRgb}, ${isMini ? 0.15 : 0.11})`;
ctx.lineWidth = 1.0 * lwScale;
const ribAngles = [-0.85 * Math.PI, -0.72 * Math.PI, -0.28 * Math.PI, -0.15 * Math.PI, 0.15 * Math.PI, 0.28 * Math.PI, 0.72 * Math.PI, 0.85 * Math.PI,];
for (const a of ribAngles) {
const ca = Math.cos(a);
const sa = Math.sin(a);
ctx.beginPath();
ctx.moveTo(ov.cx + ca * ov.innerRx, ov.cy + sa * ov.innerRy);
ctx.lineTo(ov.cx + ca * ov.outerRx, ov.cy + sa * ov.outerRy);
ctx.stroke();
}
} else {
for (const f of [0.26, 0.36, 0.45]) {
ctx.strokeStyle = f === 0.36 ? limeStr : emStr;
ctx.lineWidth = 1.2 * lwScale;
ctx.beginPath();
ctx.ellipse(centerX, centerY, width * f, height * f, 0, 0, Math.PI * 2);
ctx.stroke();
}
}
} else if (id === 'four_rooms') {
      const goldGroove = `rgba(${theme.accentRgb}, ${isMini ? 0.16 : 0.12})`;
      const crimReticle = `rgba(${theme.accentSecondaryRgb}, ${isMini ? 0.28 : 0.2})`;
      const goldReticle = `rgba(${theme.accentRgb}, ${isMini ? 0.26 : 0.2})`;
const tileSize = clamp(minDim * 0.135, isMini ? 11 : 48, 84);
const startX = centerX - Math.ceil((centerX - left) / tileSize) * tileSize;
const startY = centerY - Math.ceil((centerY - top) / tileSize) * tileSize;
const inset = clamp(tileSize * 0.08, 1.1, 4.5);
for (let tx = startX; tx < right; tx += tileSize) {
for (let ty = startY; ty < bottom; ty += tileSize) {
const ix = tx + inset;
const iy = ty + inset;
const iw = tileSize - inset * 2;
const ih = tileSize - inset * 2;
if (iw <= 4 || ih <= 4) continue;
ctx.fillStyle = 'rgba(3, 2, 5, 0.32)';
ctx.fillRect(ix, iy, iw, ih);
ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)';
ctx.lineWidth = 1.0 * lwScale;
ctx.beginPath();
ctx.moveTo(ix, iy + ih);
ctx.lineTo(ix, iy);
ctx.lineTo(ix + iw, iy);
ctx.stroke();
ctx.strokeStyle = goldGroove;
ctx.beginPath();
ctx.moveTo(ix + iw, iy);
ctx.lineTo(ix + iw, iy + ih);
ctx.lineTo(ix, iy + ih);
ctx.stroke();
}
}
const brLen = clamp(minDim * 0.028, 3, 14);
const roomSpanX = width * 0.26;
const roomSpanY = height * 0.26;
for (const sx of [-1, 1]) {
for (const sy of [-1, 1]) {
const rx = centerX + sx * roomSpanX;
const ry = centerY + sy * roomSpanY;
ctx.strokeStyle = crimReticle;
ctx.lineWidth = 1.2 * lwScale;
ctx.beginPath();
ctx.moveTo(rx - brLen * 0.85, ry);
ctx.lineTo(rx + brLen * 0.85, ry);
ctx.moveTo(rx, ry - brLen * 0.85);
ctx.lineTo(rx, ry + brLen * 0.85);
ctx.stroke();
const bOffX = clamp(width * 0.1, 12, 76);
const bOffY = clamp(height * 0.1, 10, 56);
ctx.strokeStyle = goldReticle;
ctx.beginPath();
for (const bx of [-1, 1]) {
for (const by of [-1, 1]) {
const cxB = rx + bx * bOffX;
const cyB = ry + by * bOffY;
ctx.moveTo(cxB - bx * brLen, cyB);
ctx.lineTo(cxB, cyB);
ctx.lineTo(cxB, cyB - by * brLen);
}
}
ctx.stroke();
}
}
}
ctx.restore();
}
function renderMapMiniPreview(canvas, mapId) {
if (!canvas) return;
const theme = MAPS[mapId] || MAPS.neon_grid;
const cssW = canvas.clientWidth || Number(canvas.getAttribute('width')) || 196;
const cssH = canvas.clientHeight || Number(canvas.getAttribute('height')) || 110;
const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
const targetW = Math.round(cssW * dpr);
const targetH = Math.round(cssH * dpr);
if (canvas.width !== targetW || canvas.height !== targetH) {
canvas.width = targetW;
canvas.height = targetH;
}
const ctx = canvas.getContext('2d');
if (!ctx) return;
ctx.save();
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.fillStyle = '#05070c';
ctx.fillRect(0, 0, cssW, cssH);
const pad = 7;
const bounds = {
left: pad, top: pad, right: cssW - pad, bottom: cssH - pad, width: cssW - pad * 2, height: cssH - pad * 2, centerX: cssW * 0.5, centerY: cssH * 0.5, minDim: Math.min(cssW - pad * 2, cssH - pad * 2), };
const dangerSize = bounds.minDim * 0.23;
const layout = computeMapLayout(mapId, bounds, dangerSize);
ctx.save();
traceRoundedRect(ctx, bounds.left, bounds.top, bounds.width, bounds.height, 4);
ctx.clip();
drawMapFloorSurface(ctx, mapId, bounds, {
time: 0, ovalTrack: layout.ovalTrack, isMini: true, });
if (layout.ovalTrack) {
const ov = layout.ovalTrack;
ctx.save();
      ctx.strokeStyle = `rgba(${theme.accentRgb}, 0.44)`;
ctx.lineWidth = 1.4;
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.outerRx, ov.outerRy, 0, 0, Math.PI * 2);
ctx.stroke();
      ctx.strokeStyle = `rgba(${theme.accentRgb}, 0.34)`;
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.innerRx, ov.innerRy, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
drawDangerFloorGlow(ctx, theme.dangerShape || 'rect', bounds.centerX, bounds.centerY, dangerSize, theme, 0.55, 0, 0);
const minRad = Math.hypot(bounds.width, bounds.height) * 0.56;
const miniVig = ctx.createRadialGradient(bounds.centerX, bounds.centerY, minRad * 0.38, bounds.centerX, bounds.centerY, minRad);
miniVig.addColorStop(0, 'rgba(5, 7, 12, 0)');
miniVig.addColorStop(1, 'rgba(3, 4, 8, 0.46)');
ctx.fillStyle = miniVig;
ctx.fillRect(bounds.left, bounds.top, bounds.width, bounds.height);
ctx.restore();
traceRoundedRect(ctx, bounds.left, bounds.top, bounds.width, bounds.height, 4);
ctx.strokeStyle = theme.wallGlowMid;
ctx.lineWidth = 2.6;
ctx.stroke();
ctx.strokeStyle = theme.wallCore;
ctx.lineWidth = 1;
ctx.stroke();
for (const bp of layout.boostPads) {
ctx.save();
ctx.translate(bp.x, bp.y);
ctx.rotate(bp.angle);
const r = Math.max(3.5, bp.radius);
ctx.fillStyle = 'rgba(56, 248, 176, 0.28)';
ctx.strokeStyle = '#38f8b0';
ctx.lineWidth = 1;
ctx.fillRect(-r * 0.9, -r * 0.65, r * 1.8, r * 1.3);
ctx.strokeRect(-r * 0.9, -r * 0.65, r * 1.8, r * 1.3);
ctx.restore();
}
for (const b of layout.barriers) {
traceRoundedRect(ctx, b.x + 1.5, b.y + 2, b.w, b.h, b.cornerR || 2);
ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
ctx.fill();
traceRoundedRect(ctx, b.x, b.y, b.w, b.h, b.cornerR || 2);
ctx.fillStyle = b.fill;
ctx.fill();
ctx.strokeStyle = b.color;
ctx.lineWidth = 1.4;
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
ctx.lineWidth = 0.7;
ctx.beginPath();
ctx.moveTo(b.x + 2, b.y + 1);
ctx.lineTo(b.x + b.w - 2, b.y + 1);
ctx.stroke();
}
for (const p of layout.pillars) {
const pr = Math.max(3, p.radius);
ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
ctx.beginPath();
ctx.arc(p.x + 1.5, p.y + 2, pr, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#0e1628';
ctx.strokeStyle = p.color || theme.accent;
ctx.lineWidth = 1.4;
ctx.beginPath();
ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
ctx.lineWidth = 0.8;
ctx.beginPath();
ctx.arc(p.x, p.y, pr * 0.84, -Math.PI * 0.85, -Math.PI * 0.15);
ctx.stroke();
}
for (const ap of layout.angledPillars) {
ctx.save();
ctx.lineCap = 'round';
ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
ctx.lineWidth = Math.max(3.6, ap.radius * 1.8);
ctx.beginPath();
ctx.moveTo(ap.ax + 1.5, ap.ay + 2);
ctx.lineTo(ap.bx + 1.5, ap.by + 2);
ctx.stroke();
ctx.strokeStyle = ap.color;
ctx.lineWidth = Math.max(3.6, ap.radius * 1.8);
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay);
ctx.lineTo(ap.bx, ap.by);
ctx.stroke();
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay);
ctx.lineTo(ap.bx, ap.by);
ctx.stroke();
ctx.restore();
}
drawDangerShape(ctx, theme.dangerShape || 'rect', { cx: bounds.centerX, cy: bounds.centerY, size: dangerSize }, {
pulse: 0.55, critical: 0, isActive: false, stripeOffset: 0, stripeWidth: Math.max(2.0, dangerSize * 0.13), showStripes: dangerSize >= 18, showLabel: false, strokeWidth: Math.max(1.25, dangerSize * 0.065), glowBlur: 8,
});
for (const [spawn, c] of [[layout.spawns.blue, '#00e5ff'], [layout.spawns.red, '#ff2a55'],]) {
ctx.fillStyle = c;
ctx.beginPath();
ctx.arc(spawn.x, spawn.y, 2.8, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}
function clamp(value, min, max) {
return Math.min(Math.max(value, min), max);
}
function lerp(start, end, t) {
return start + (end - start) * t;
}
function randRange(min, max) {
return min + Math.random() * (max - min);
}
function normalizeAngle(angle) {
let a = angle;
while (a > Math.PI) a -= Math.PI * 2;
while (a < -Math.PI) a += Math.PI * 2;
return a;
}
function lerpAngleExp(current, target, rate, dt) {
const diff = normalizeAngle(target - current);
const blend = 1 - Math.exp(-rate * dt);
return normalizeAngle(current + diff * blend);
}
function formatTime(seconds) {
const whole = Math.max(0, Math.ceil(seconds));
const mins = Math.floor(whole / 60);
const secs = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
function readStorageString(key, fallback = '') {
try {
const value = window.localStorage.getItem(key);
return value !== null ? value : fallback;
} catch (_) {
return fallback;
}
}
function writeStorageString(key, value) {
try {
window.localStorage.setItem(key, String(value));
} catch (_) {
}
}
function readStorageJson(key, fallback) {
try {
const raw = window.localStorage.getItem(key);
if (raw === null) return fallback;
const parsed = JSON.parse(raw);
return parsed !== null && parsed !== undefined ? parsed : fallback;
} catch (_) {
return fallback;
}
}
function writeStorageJson(key, value) {
try {
window.localStorage.setItem(key, JSON.stringify(value));
} catch (_) {
}
}
function hasStorageKey(key) {
try {
return window.localStorage.getItem(key) !== null;
} catch (_) {
return false;
}
}
function generateCustomRoomCode() {
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let suffix = '';
for (let i = 0; i < 3; i++) {
suffix += chars[Math.floor(Math.random() * chars.length)];
}
    return `DNG-${suffix}`;
}
function validateCustomRoomCode(raw) {
const cleaned = String(raw || '')
.trim()
.toUpperCase()
.replace(/[^A-Z0-9-]/g, '');
const alphaNum = cleaned.replace(/-/g, '');
if (!alphaNum) {
return {
valid: false, code: '', error: 'Enter a room code to join (e.g. DNG-48K).', };
}
if (alphaNum.length < 5 || alphaNum.length > 8) {
return {
valid: false, code: '', error: 'Room code must be 5–8 characters (e.g. DNG-48K).', };
}
const formatted = alphaNum.startsWith('DNG') && alphaNum.length === 6
        ? `DNG-${alphaNum.slice(3)}`
: cleaned;
return { valid: true, code: formatted, error: '' };
}
function resolveKartPalette(teamColor) {
if (teamColor && typeof teamColor === 'object' && teamColor.neon) { return teamColor; }
if (teamColor === 'red' || teamColor === '#ff2a55') { return CAR_PALETTES.red; }
if (typeof teamColor === 'string' && teamColor !== 'blue' && teamColor !== '#00e5ff') {
return {
...CAR_PALETTES.blue, neon: teamColor, trim: teamColor, thrusterGlow: teamColor, };
}
return CAR_PALETTES.blue;
}
function drawKartWheel(ctx, cx, cy, wLen, wThick, angle, accentColor, neonRgb, isHot = false, hubMode = 'standard') {
ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
if (isHot || hubMode === 'hub') { ctx.shadowColor = accentColor; ctx.shadowBlur = hubMode === 'hub' ? 10 : 12; }
const tg = ctx.createLinearGradient(0, -wThick * 0.5, 0, wThick * 0.5);
tg.addColorStop(0, '#1c2434'); tg.addColorStop(0.5, '#070a12'); tg.addColorStop(1, '#161d2b');
traceRoundedRect(ctx, -wLen * 0.5, -wThick * 0.5, wLen, wThick, hubMode === 'hub' ? 3 : 2.2);
ctx.fillStyle = tg; ctx.fill();
ctx.strokeStyle = isHot || hubMode === 'hub' ? accentColor : 'rgba(176,208,240,.42)';
ctx.lineWidth = isHot || hubMode === 'hub' ? 1.45 : 1.05; ctx.stroke(); ctx.shadowBlur = 0;
// Faint tread ridges
ctx.strokeStyle = 'rgba(255,255,255,.11)'; ctx.lineWidth = 0.8; ctx.beginPath();
for (let i = -2; i <= 2; i++) { const rx = i * wLen * 0.16; ctx.moveTo(rx, -wThick * 0.44); ctx.lineTo(rx, wThick * 0.44); }
ctx.stroke();
if (hubMode === 'hub') {
const hR = Math.min(wLen, wThick) * 0.35;
ctx.fillStyle = '#0c1322'; ctx.strokeStyle = accentColor; ctx.lineWidth = 1.4;
ctx.beginPath(); ctx.arc(0, 0, hR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
// Glowing inner brake caliper arc
ctx.strokeStyle = 'rgba(255,140,40,.85)'; ctx.lineWidth = 1.2;
ctx.beginPath(); ctx.arc(0, 0, hR * 0.68, -0.9, 0.9); ctx.stroke();
ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, Math.max(1.2, hR * 0.34), 0, Math.PI * 2); ctx.fill();
} else {
ctx.fillStyle = isHot ? accentColor : `rgba(${neonRgb},.58)`;
ctx.fillRect(-wLen * 0.28, -wThick * 0.15, wLen * 0.56, wThick * 0.3);
ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.7;
ctx.strokeRect(-wLen * 0.28, -wThick * 0.15, wLen * 0.56, wThick * 0.3);
}
ctx.restore();
}
function drawKartHeadlightBeams(ctx, palette, halfL, halfW, scale = 1, beamStrength = 0.22) {
const beamLen = halfL * 2.55 * scale;
const startX = halfL * 0.86;
const offsets = [-halfW * 0.5, halfW * 0.5];
ctx.save();
for (const offsetY of offsets) {
const grad = ctx.createLinearGradient(startX, offsetY, startX + beamLen, offsetY);
      grad.addColorStop(0, `rgba(${palette.neonRgb}, ${beamStrength.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${palette.neonRgb}, ${(beamStrength * 0.28).toFixed(3)})`);
grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.moveTo(startX, offsetY - halfW * 0.12);
ctx.lineTo(startX + beamLen, offsetY - halfW * 0.72);
ctx.lineTo(startX + beamLen, offsetY + halfW * 0.72);
ctx.lineTo(startX, offsetY + halfW * 0.12);
ctx.closePath();
ctx.fill();
}
ctx.restore();
}
function drawKartThrusters(ctx, kartId, palette, halfL, halfW, pulse, isActive, isTurbo, thrusterPhase, liv = null) {
const mult = isTurbo ? 1.65 : isActive ? 0.94 : 0.44;
const flameLen = halfL * mult * pulse;
const gCol = isTurbo ? '#ffb703' : (liv ? liv.p : palette.thrusterGlow);
const gRgb = isTurbo ? '255,183,3' : (liv ? liv.pRgb : palette.neonRgb);
const sCol = isTurbo ? '#fff2b2' : (liv ? liv.s : palette.trim);
const sRgb = isTurbo ? '255,242,178' : (liv ? liv.sRgb : palette.neonRgb);
const flame = (sx, sy, len, wh, tilt = 0, c = gCol, rgb = gRgb) => {
ctx.save(); ctx.translate(sx, sy); if (tilt) ctx.rotate(tilt);
const gr = ctx.createLinearGradient(0, 0, -len, 0);
gr.addColorStop(0, '#fff'); gr.addColorStop(0.28, c); gr.addColorStop(0.7, `rgba(${rgb},.42)`); gr.addColorStop(1, `rgba(${rgb},0)`);
ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -wh); ctx.lineTo(-len, 0); ctx.lineTo(0, wh); ctx.closePath(); ctx.fill(); ctx.restore();
};
ctx.save();
if (isTurbo) { ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 14; }
if (kartId === 'viper') {
flame(-halfL * 0.88, -halfW * 0.34, flameLen * 1.18, halfW * 0.16, -0.22, sCol, sRgb);
flame(-halfL * 0.88, halfW * 0.34, flameLen * 1.18, halfW * 0.16, 0.22, sCol, sRgb);
flame(-halfL * 0.88, -halfW * 0.34, flameLen * 0.72, halfW * 0.08, -0.22, gCol, gRgb);
flame(-halfL * 0.88, halfW * 0.34, flameLen * 0.72, halfW * 0.08, 0.22, gCol, gRgb);
} else if (kartId === 'apex') {
flame(-halfL * 0.96, -halfW * 0.24, flameLen * 1.2, halfW * 0.14, 0, gCol, gRgb);
flame(-halfL * 0.96, halfW * 0.24, flameLen * 1.2, halfW * 0.14, 0, gCol, gRgb);
flame(-halfL * 0.96, -halfW * 0.24, flameLen * 0.68, halfW * 0.065, 0, sCol, sRgb);
flame(-halfL * 0.96, halfW * 0.24, flameLen * 0.68, halfW * 0.065, 0, sCol, sRgb);
} else if (kartId === 'phantom') {
const tx = -halfL * 0.88;
flame(tx, 0, flameLen * 1.02, halfW * 0.24, 0, gCol, gRgb);
flame(tx, -halfW * 0.32, flameLen * 0.68, halfW * 0.11, -0.28, sCol, sRgb);
flame(tx, halfW * 0.32, flameLen * 0.68, halfW * 0.11, 0.28, sCol, sRgb);
ctx.strokeStyle = gCol; ctx.shadowColor = gCol; ctx.shadowBlur = 9; ctx.lineWidth = 1.4;
for (let i = 0; i < 3; i++) {
const wt = (thrusterPhase * 0.38 + i * 0.33) % 1, wx = tx - wt * flameLen * 0.96, wy = halfW * lerp(0.16, 0.42, wt);
ctx.globalAlpha = (1 - wt) * 0.85; ctx.beginPath(); ctx.moveTo(wx + 3, -wy); ctx.lineTo(wx - 4, 0); ctx.lineTo(wx + 3, wy); ctx.stroke();
}
ctx.globalAlpha = 1;
} else if (kartId === 'nova') {
for (const [sy, ln, wh, c, r] of [[-0.58, 0.82, 0.12, sCol, sRgb], [0.58, 0.82, 0.12, sCol, sRgb], [-0.28, 1.18, 0.17, gCol, gRgb], [0.28, 1.18, 0.17, gCol, gRgb]]) {
flame(-halfL * 0.94, sy * halfW, flameLen * ln, halfW * wh, sy * 0.08, c, r);
}
ctx.strokeStyle = sCol; ctx.shadowColor = sCol; ctx.shadowBlur = 9; ctx.lineWidth = 1.25;
for (const sd of [-1, 1]) {
ctx.beginPath(); ctx.moveTo(-halfL * 0.94, sd * halfW * 0.32);
ctx.quadraticCurveTo(-halfL * 0.94 - flameLen * 0.56, sd * halfW * 0.5, -halfL * 0.94 - flameLen * 1.05, sd * halfW * 0.18); ctx.stroke();
}
} else {
flame(-halfL * 0.94, 0, flameLen * 1.08, halfW * 0.22, 0, gCol, gRgb);
flame(-halfL * 0.94, 0, flameLen * 0.56, halfW * 0.1, 0, '#e8feff', '232,254,255');
}
ctx.restore();
}
function drawKart(ctx, kartId, teamColor, opts = {}) {
const id = KART_CATALOG[kartId] ? kartId : 'default', liv = getKartLivery(id), isShow = Boolean(opts.showcase);
const basePal = resolveKartPalette(teamColor);
const pal = isShow ? { ...basePal, neon: liv.p, neonRgb: liv.pRgb, trim: liv.s, hullDark: liv.hD, hullLight: liv.hL, thrusterGlow: liv.p } : basePal;
const sec = liv.s, secRgb = liv.sRgb, sc = opts.scale !== undefined ? opts.scale : 1;
const L = opts.length !== undefined ? opts.length : 74 * sc, W = opts.width !== undefined ? opts.width : 41 * sc;
const hL = L * 0.5, hW = W * 0.5, x = opts.x || 0, y = opts.y || 0, angle = opts.angle || 0;
const bank = opts.bankAngle || 0, bAbs = Math.abs(bank), fwA = opts.frontWheelAngle || 0;
const tp = opts.thrusterPhase || 0, pulse = 0.82 + 0.18 * Math.sin(tp);
const isActive = opts.isActive !== false, isTurbo = Boolean(opts.isTurbo), showBeams = opts.showBeams !== false;
const wAcc = isTurbo ? '#ffb703' : pal.neon, edge = isTurbo ? '#ffd166' : pal.neon, glow = isTurbo ? '#ffb703' : (isShow ? liv.p : pal.neon);
const tilt = clamp(opts.previewTilt || 0, -0.85, 0.85), tAbs = Math.abs(tilt), tSq = tAbs > 0.001 ? 1 - tAbs * 0.28 : 1;
const sY = (opts.shadowOffsetY !== undefined ? opts.shadowOffsetY : 5) + tilt * 6.5 * sc, sX = 2 + tilt * 2.5 * sc;
const lift = -tilt * 4.5 * sc, rSX = tAbs > 0.001 ? lift * Math.sin(angle) : 0, rSY = tAbs > 0.001 ? lift * Math.cos(angle) : 0;
ctx.save(); ctx.translate(x + sX, y + sY); if (tSq !== 1) ctx.scale(1, tSq); ctx.rotate(angle);
const sh = ctx.createRadialGradient(0, 0, hW * 0.16, 0, 0, hL * 1.24);
sh.addColorStop(0, 'rgba(0,0,0,.76)'); sh.addColorStop(0.58, 'rgba(0,0,0,.36)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(0, 0, hL * 1.24, hW * 1.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
ctx.save(); ctx.translate(x, y); if (tSq !== 1) ctx.scale(1, tSq); ctx.rotate(angle);
const ug = ctx.createRadialGradient(0, 0, hW * 0.14, 0, 0, hL * 1.24);
ug.addColorStop(0, isTurbo ? 'rgba(255,183,3,.36)' : `rgba(${pal.neonRgb},${isActive ? 0.28 : 0.18})`);
ug.addColorStop(0.55, `rgba(${secRgb},${isShow ? 0.15 : 0.06})`); ug.addColorStop(1, 'rgba(7,9,15,0)');
ctx.fillStyle = ug; ctx.beginPath(); ctx.ellipse(0, 0, hL * 1.24, hW * 1.5, 0, 0, Math.PI * 2); ctx.fill();
if (showBeams) drawKartHeadlightBeams(ctx, pal, hL, hW, 1, isActive ? 0.24 : 0.17);
drawKartThrusters(ctx, id, pal, hL, hW, pulse, isActive, isTurbo, tp, isShow ? liv : { ...liv, p: pal.neon, pRgb: pal.neonRgb });
ctx.scale(1, 1 - bAbs * 0.14);
const hot = bAbs > 0.4 && isActive;
// Metallic + dark carbon multi-stop bevel gradient
const bG = ctx.createLinearGradient(-hL, -hW, hL * 0.6, hW);
bG.addColorStop(0, liv.hD); bG.addColorStop(0.28, isShow ? liv.hM : pal.hullDark);
bG.addColorStop(0.52, isShow ? liv.hL : pal.hullLight); bG.addColorStop(0.76, isShow ? liv.hM : pal.hullDark); bG.addColorStop(1, '#060a14');
const glass = (cb, tx = 0, ty = 0) => {
ctx.save(); ctx.translate(rSX + tx, rSY + ty); ctx.beginPath(); cb(); ctx.closePath();
const gg = ctx.createLinearGradient(-hL * 0.35, -hW * 0.35, hL * 0.45, hW * 0.35);
gg.addColorStop(0, '#040812'); gg.addColorStop(0.45, liv.gl); gg.addColorStop(0.72, '#071324'); gg.addColorStop(1, '#03060d');
ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = isShow ? sec : pal.trim; ctx.lineWidth = 1.25; ctx.stroke();
ctx.clip();
// Subtle interior HUD glow
const hg = ctx.createRadialGradient(hL * 0.1, 0, 1, hL * 0.1, 0, W * 0.28);
hg.addColorStop(0, `rgba(${liv.pRgb},.42)`); hg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = hg; ctx.fillRect(-hL, -hW, L, W);
// Sharp diagonal glass specular streaks
ctx.fillStyle = 'rgba(255,255,255,.56)'; ctx.beginPath(); ctx.moveTo(-hL * 0.08, -hW * 0.46); ctx.lineTo(hL * 0.14, -hW * 0.46); ctx.lineTo(-hL * 0.12, hW * 0.46); ctx.lineTo(-hL * 0.28, hW * 0.46); ctx.closePath(); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.beginPath(); ctx.moveTo(hL * 0.2, -hW * 0.46); ctx.lineTo(hL * 0.27, -hW * 0.46); ctx.lineTo(hL * 0.02, hW * 0.46); ctx.lineTo(-hL * 0.04, hW * 0.46); ctx.closePath(); ctx.fill();
ctx.restore();
};
const bevelTop = () => { ctx.strokeStyle = 'rgba(255,255,255,.32)'; ctx.lineWidth = 0.9; };
if (id === 'viper') {
drawKartWheel(ctx, -hL * 0.48, -hW * 0.8, L * 0.24, W * 0.24, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, -hL * 0.48, hW * 0.8, L * 0.24, W * 0.24, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, hL * 0.36, -hW * 0.68, L * 0.2, W * 0.2, fwA, sec, secRgb, false);
drawKartWheel(ctx, hL * 0.36, hW * 0.68, L * 0.2, W * 0.2, fwA, sec, secRgb, false);
ctx.fillStyle = '#11162a'; ctx.strokeStyle = sec; ctx.lineWidth = 1.1;
for (const s of [-1, 1]) { ctx.save(); ctx.translate(-hL * 0.84, s * hW * 0.33); ctx.rotate(s * 0.2); ctx.fillRect(-L * 0.08, -W * 0.075, L * 0.13, W * 0.15); ctx.strokeRect(-L * 0.08, -W * 0.075, L * 0.13, W * 0.15); ctx.restore(); }
// Layered delta winglets
for (const s of [-1, 1]) {
ctx.fillStyle = '#131634'; ctx.strokeStyle = sec; ctx.lineWidth = 1.25;
ctx.beginPath(); ctx.moveTo(hL * 0.56, s * hW * 0.32); ctx.lineTo(hL * 0.88, s * hW * 0.86); ctx.lineTo(hL * 0.3, s * hW * 0.64); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = liv.p; ctx.beginPath(); ctx.moveTo(hL * 0.72, s * hW * 0.7); ctx.lineTo(hL * 0.86, s * hW * 0.84); ctx.lineTo(hL * 0.58, s * hW * 0.72); ctx.closePath(); ctx.fill();
}
ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = isTurbo ? 22 : isActive ? 16 : 10;
ctx.beginPath(); ctx.moveTo(hL * 1.15, 0); ctx.lineTo(hL * 0.46, -hW * 0.46); ctx.lineTo(-hL * 0.1, -hW * 0.68); ctx.lineTo(-hL * 0.88, -hW * 1.08); ctx.lineTo(-hL * 0.96, -hW * 0.78); ctx.lineTo(-hL * 0.64, -hW * 0.44); ctx.lineTo(-hL * 0.86, -hW * 0.22); ctx.lineTo(-hL * 0.74, 0); ctx.lineTo(-hL * 0.86, hW * 0.22); ctx.lineTo(-hL * 0.64, hW * 0.44); ctx.lineTo(-hL * 0.96, hW * 0.78); ctx.lineTo(-hL * 0.88, hW * 1.08); ctx.lineTo(-hL * 0.1, hW * 0.68); ctx.lineTo(hL * 0.46, hW * 0.46); ctx.closePath();
ctx.fillStyle = bG; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2.0; ctx.stroke(); ctx.restore();
// Racing stripe decals + sawtooth intake louvers
ctx.fillStyle = `rgba(${secRgb},.72)`; ctx.fillRect(-hL * 0.52, -W * 0.045, L * 0.72, W * 0.09);
ctx.fillStyle = `rgba(${liv.pRgb},.85)`; ctx.fillRect(-hL * 0.52, -W * 0.015, L * 0.72, W * 0.03);
for (const s of [-1, 1]) {
ctx.fillStyle = '#050814'; ctx.beginPath(); ctx.moveTo(hL * 0.14, s * hW * 0.36); ctx.lineTo(-hL * 0.4, s * hW * 0.56); ctx.lineTo(-hL * 0.3, s * hW * 0.74); ctx.lineTo(hL * 0.1, s * hW * 0.52); ctx.closePath(); ctx.fill();
ctx.strokeStyle = liv.p; ctx.lineWidth = 1.05; ctx.beginPath();
for (let k = 0; k < 3; k++) { const lx = hL * (0.04 - k * 0.12); ctx.moveTo(lx, s * hW * (0.44 + k * 0.05)); ctx.lineTo(lx - L * 0.06, s * hW * (0.58 + k * 0.05)); }
ctx.stroke();
}
bevelTop(); ctx.beginPath(); ctx.moveTo(hL * 1.06, 0); ctx.lineTo(hL * 0.44, -hW * 0.42); ctx.lineTo(-hL * 0.46, -hW * 0.74); ctx.stroke();
glass(() => { ctx.moveTo(hL * 0.56, 0); ctx.lineTo(hL * 0.04, -hW * 0.3); ctx.lineTo(-hL * 0.48, -hW * 0.18); ctx.lineTo(-hL * 0.56, 0); ctx.lineTo(-hL * 0.48, hW * 0.18); ctx.lineTo(hL * 0.04, hW * 0.3); }, 0, bank * hW * 0.12);
ctx.fillStyle = '#e8feff'; ctx.shadowColor = edge; ctx.shadowBlur = 9;
for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hL * 0.94, s * hW * 0.13); ctx.lineTo(hL * 0.66, s * hW * 0.33); ctx.lineTo(hL * 0.62, s * hW * 0.22); ctx.closePath(); ctx.fill(); } ctx.shadowBlur = 0;
} else if (id === 'apex') {
// Exposed metallic suspension struts + glowing joint pins
ctx.strokeStyle = '#b4c2d4'; ctx.lineWidth = Math.max(1.5, W * 0.06); ctx.beginPath();
for (const [x1, y1, x2, y2] of [[0.48, -0.22, 0.42, -0.9], [0.48, 0.22, 0.42, 0.9], [-0.5, -0.34, -0.52, -0.94], [-0.5, 0.34, -0.52, 0.94], [0.22, -0.28, 0.42, -0.9], [0.22, 0.28, 0.42, 0.9]]) { ctx.moveTo(hL * x1, hW * y1); ctx.lineTo(hL * x2, hW * y2); }
ctx.stroke();
drawKartWheel(ctx, -hL * 0.52, -hW * 0.94, L * 0.27, W * 0.3, 0, wAcc, pal.neonRgb, hot, 'hub');
drawKartWheel(ctx, -hL * 0.52, hW * 0.94, L * 0.27, W * 0.3, 0, wAcc, pal.neonRgb, hot, 'hub');
drawKartWheel(ctx, hL * 0.42, -hW * 0.9, L * 0.24, W * 0.26, fwA, sec, secRgb, false, 'hub');
drawKartWheel(ctx, hL * 0.42, hW * 0.9, L * 0.24, W * 0.26, fwA, sec, secRgb, false, 'hub');
// Heat-tinted dual turbo exhaust nozzles
for (const ey of [-hW * 0.24, hW * 0.24]) {
const ng = ctx.createLinearGradient(-hL * 0.98, ey, -hL * 0.84, ey);
ng.addColorStop(0, '#6ef7ff'); ng.addColorStop(0.5, '#ffb703'); ng.addColorStop(1, '#1d2638');
ctx.fillStyle = ng; ctx.fillRect(-hL * 0.98, ey - W * 0.068, L * 0.14, W * 0.136);
ctx.strokeStyle = sec; ctx.lineWidth = 1; ctx.strokeRect(-hL * 0.98, ey - W * 0.068, L * 0.14, W * 0.136);
}
ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = isTurbo ? 22 : isActive ? 16 : 10;
ctx.beginPath(); ctx.moveTo(hL * 1.07, -hW * 0.11); ctx.lineTo(hL * 0.72, -hW * 0.22); ctx.lineTo(hL * 0.24, -hW * 0.3); ctx.lineTo(hL * 0.14, -hW * 0.62); ctx.lineTo(-hL * 0.38, -hW * 0.58); ctx.lineTo(-hL * 0.58, -hW * 0.36); ctx.lineTo(-hL * 0.86, -hW * 0.34); ctx.lineTo(-hL * 0.86, hW * 0.34); ctx.lineTo(-hL * 0.58, hW * 0.36); ctx.lineTo(-hL * 0.38, hW * 0.58); ctx.lineTo(hL * 0.14, hW * 0.62); ctx.lineTo(hL * 0.24, hW * 0.3); ctx.lineTo(hL * 0.72, hW * 0.22); ctx.lineTo(hL * 1.07, hW * 0.11); ctx.closePath();
ctx.fillStyle = bG; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.95; ctx.stroke(); ctx.restore();
ctx.fillStyle = sec; ctx.fillRect(-hL * 0.56, -W * 0.036, L * 0.72, W * 0.072);
bevelTop(); ctx.beginPath(); ctx.moveTo(hL * 0.98, -hW * 0.08); ctx.lineTo(hL * 0.14, -hW * 0.58); ctx.lineTo(-hL * 0.44, -hW * 0.54); ctx.stroke();
// Clean gold-amber multi-element front wing & rear spoiler (zero path leak)
const cw = (x0, y0, w0, h0) => {
ctx.save(); traceRoundedRect(ctx, x0, y0, w0, h0, 2); ctx.clip();
ctx.strokeStyle = 'rgba(255,255,255,.075)'; ctx.lineWidth = 0.7; ctx.beginPath();
for (let d = -h0; d < w0 + h0; d += 5) { ctx.moveTo(x0 + d, y0); ctx.lineTo(x0 + d - h0 * 0.45, y0 + h0); }
ctx.stroke(); ctx.restore();
};
const fwG = ctx.createLinearGradient(hL * 0.75, -hW * 0.97, hL * 0.9, hW * 0.97);
fwG.addColorStop(0, '#1e2636'); fwG.addColorStop(0.5, '#0b0f18'); fwG.addColorStop(1, '#1a2232');
ctx.fillStyle = fwG; ctx.strokeStyle = liv.p; ctx.lineWidth = 1.25;
traceRoundedRect(ctx, hL * 0.75, -hW * 0.97, L * 0.15, W * 0.97, 2); ctx.fill(); ctx.stroke(); cw(hL * 0.75, -hW * 0.97, L * 0.15, W * 0.97);
ctx.fillStyle = sec; ctx.fillRect(hL * 0.8, -hW * 0.94, L * 0.045, W * 0.94);
ctx.fillStyle = liv.p; ctx.fillRect(hL * 0.74, -hW * 0.99, L * 0.17, W * 0.07); ctx.fillRect(hL * 0.74, hW * 0.92, L * 0.17, W * 0.07);
ctx.fillStyle = fwG; ctx.strokeStyle = sec; ctx.lineWidth = 1.25;
traceRoundedRect(ctx, -hL * 0.98, -hW * 0.97, L * 0.12, W * 0.97, 2); ctx.fill(); ctx.stroke(); cw(-hL * 0.98, -hW * 0.97, L * 0.12, W * 0.97);
ctx.fillStyle = liv.hL; ctx.strokeStyle = liv.p; traceRoundedRect(ctx, -hL * 0.82, -hW * 0.86, L * 0.085, W * 0.86, 1.5); ctx.fill(); ctx.stroke();
glass(() => { ctx.ellipse(-hL * 0.05, 0, hL * 0.28, hW * 0.24, 0, 0, Math.PI * 2); }, 0, bank * hW * 0.1);
ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-hL * 0.04 + rSX, bank * hW * 0.1 + rSY, W * 0.1, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#fff'; ctx.shadowColor = sec; ctx.shadowBlur = 9;
ctx.fillRect(hL * 0.86, -hW * 0.72, L * 0.07, W * 0.16); ctx.fillRect(hL * 0.86, hW * 0.4, L * 0.07, W * 0.16); ctx.shadowBlur = 0;
} else if (id === 'phantom') {
drawKartWheel(ctx, -hL * 0.46, -hW * 0.84, L * 0.24, W * 0.24, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, -hL * 0.46, hW * 0.84, L * 0.24, W * 0.24, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, hL * 0.4, -hW * 0.78, L * 0.21, W * 0.22, fwA, sec, secRgb, false);
drawKartWheel(ctx, hL * 0.4, hW * 0.78, L * 0.21, W * 0.22, fwA, sec, secRgb, false);
ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = isTurbo ? 22 : isActive ? 17 : 10;
ctx.beginPath(); ctx.moveTo(hL * 1.03, 0); ctx.lineTo(hL * 0.64, -hW * 0.78); ctx.lineTo(hL * 0.08, -hW * 0.94); ctx.lineTo(-hL * 0.56, -hW * 0.9); ctx.lineTo(-hL * 0.92, -hW * 0.54); ctx.lineTo(-hL * 0.82, 0); ctx.lineTo(-hL * 0.92, hW * 0.54); ctx.lineTo(-hL * 0.56, hW * 0.9); ctx.lineTo(hL * 0.08, hW * 0.94); ctx.lineTo(hL * 0.64, hW * 0.78); ctx.closePath();
ctx.fillStyle = bG; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2.05; ctx.stroke(); ctx.restore();
// Chamfered stealth armor bevels + holographic hex shimmer
ctx.strokeStyle = `rgba(${secRgb},.68)`; ctx.lineWidth = 1.25;
ctx.beginPath(); ctx.moveTo(hL * 0.76, 0); ctx.lineTo(hL * 0.26, -hW * 0.58); ctx.lineTo(-hL * 0.6, -hW * 0.58); ctx.moveTo(hL * 0.76, 0); ctx.lineTo(hL * 0.26, hW * 0.58); ctx.lineTo(-hL * 0.6, hW * 0.58); ctx.moveTo(-hL * 0.16, -hW * 0.86); ctx.lineTo(-hL * 0.34, 0); ctx.lineTo(-hL * 0.16, hW * 0.86); ctx.stroke();
const shA = 0.12 + 0.1 * Math.sin(tp * 0.9);
ctx.strokeStyle = `rgba(${liv.pRgb},${shA.toFixed(2)})`; ctx.lineWidth = 0.9;
for (let k = -1; k <= 1; k++) { const sx = -hL * 0.04 + k * L * 0.16; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; i ? ctx.lineTo(sx + Math.cos(a) * W * 0.14, Math.sin(a) * W * 0.14) : ctx.moveTo(sx + Math.cos(a) * W * 0.14, Math.sin(a) * W * 0.14); } ctx.closePath(); ctx.stroke(); }
bevelTop(); ctx.beginPath(); ctx.moveTo(hL * 0.94, 0); ctx.lineTo(hL * 0.58, -hW * 0.7); ctx.lineTo(hL * 0.08, -hW * 0.86); ctx.stroke();
glass(() => { ctx.moveTo(hL * 0.6, 0); ctx.lineTo(hL * 0.2, -hW * 0.34); ctx.lineTo(hL * 0.02, 0); ctx.lineTo(hL * 0.2, hW * 0.34); }, 0, bank * hW * 0.1);
// Recessed glowing hexagonal spine vents
const hR = W * 0.23, cP = 0.72 + 0.28 * Math.sin(tp * 0.7);
ctx.save(); ctx.translate(-hL * 0.3 + rSX, bank * hW * 0.1 + rSY);
ctx.shadowColor = liv.p; ctx.shadowBlur = 13 * cP; ctx.fillStyle = '#0c0618'; ctx.strokeStyle = liv.p; ctx.lineWidth = 1.6;
ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; i ? ctx.lineTo(Math.cos(a) * hR, Math.sin(a) * hR) : ctx.moveTo(Math.cos(a) * hR, Math.sin(a) * hR); } ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = `rgba(255,255,255,${cP.toFixed(2)})`; ctx.beginPath(); ctx.arc(0, 0, hR * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
for (const vx of [-0.58, -0.74]) { ctx.fillStyle = liv.p; ctx.globalAlpha = 0.65 * cP; ctx.fillRect(hL * vx, -W * 0.09, L * 0.04, W * 0.18); } ctx.globalAlpha = 1;
ctx.fillStyle = '#ffe8fb'; ctx.shadowColor = liv.p; ctx.shadowBlur = 10;
for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hL * 0.92, s * hW * 0.12); ctx.lineTo(hL * 0.68, s * hW * 0.56); ctx.lineTo(hL * 0.58, s * hW * 0.44); ctx.closePath(); ctx.fill(); } ctx.shadowBlur = 0;
} else if (id === 'nova') {
drawKartWheel(ctx, -hL * 0.52, -hW * 0.96, L * 0.28, W * 0.3, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, -hL * 0.52, hW * 0.96, L * 0.28, W * 0.3, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, hL * 0.42, -hW * 0.92, L * 0.24, W * 0.26, fwA, sec, secRgb, false);
drawKartWheel(ctx, hL * 0.42, hW * 0.92, L * 0.24, W * 0.26, fwA, sec, secRgb, false);
ctx.fillStyle = '#200a14'; ctx.strokeStyle = sec; ctx.lineWidth = 1.15;
for (const ey of [-0.58, -0.28, 0.28, 0.58]) { ctx.fillRect(-hL * 0.98, ey * hW - W * 0.075, L * 0.15, W * 0.15); ctx.strokeRect(-hL * 0.98, ey * hW - W * 0.075, L * 0.15, W * 0.15); }
ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = isTurbo ? 24 : isActive ? 19 : 11;
ctx.beginPath(); ctx.moveTo(hL * 1.1, -hW * 0.56); ctx.lineTo(hL * 0.66, -hW * 0.32); ctx.lineTo(hL * 0.66, -hW * 0.12); ctx.lineTo(hL * 0.54, 0); ctx.lineTo(hL * 0.66, hW * 0.12); ctx.lineTo(hL * 0.66, hW * 0.32); ctx.lineTo(hL * 1.1, hW * 0.56); ctx.lineTo(hL * 0.88, hW * 0.86); ctx.lineTo(hL * 0.22, hW * 0.96); ctx.lineTo(-hL * 0.46, hW * 0.96); ctx.lineTo(-hL * 0.9, hW * 0.76); ctx.lineTo(-hL * 0.78, 0); ctx.lineTo(-hL * 0.9, -hW * 0.76); ctx.lineTo(-hL * 0.46, -hW * 0.96); ctx.lineTo(hL * 0.22, -hW * 0.96); ctx.lineTo(hL * 0.88, -hW * 0.86); ctx.closePath();
ctx.fillStyle = bG; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2.15; ctx.stroke(); ctx.restore();
// Heavy bolted gunmetal side-pods & molten gold bevel strips
for (const s of [-1, 1]) {
ctx.fillStyle = '#1b1d28'; ctx.strokeStyle = sec; ctx.lineWidth = 1.2;
ctx.fillRect(-hL * 0.52, s > 0 ? hW * 0.68 : -hW * 0.89, L * 0.52, W * 0.105);
ctx.strokeRect(-hL * 0.52, s > 0 ? hW * 0.68 : -hW * 0.89, L * 0.52, W * 0.105);
ctx.fillStyle = '#ffe8a3';
for (let bi = 0; bi < 4; bi++) { ctx.beginPath(); ctx.arc(-hL * 0.44 + bi * L * 0.125, s * hW * 0.78, 1.1, 0, Math.PI * 2); ctx.fill(); }
}
bevelTop(); ctx.beginPath(); ctx.moveTo(hL * 0.82, -hW * 0.76); ctx.lineTo(-hL * 0.46, -hW * 0.84); ctx.stroke();
// Multi-ring spinning fusion reactor core + inner sparks
const cP = 0.72 + 0.28 * Math.sin(tp * 0.78);
ctx.save(); ctx.translate(-hL * 0.04 + rSX, bank * hW * 0.08 + rSY);
ctx.strokeStyle = sec; ctx.shadowColor = sec; ctx.shadowBlur = 13 * cP; ctx.lineWidth = 2.1;
ctx.beginPath(); ctx.ellipse(0, 0, L * 0.21, W * 0.37, 0, 0, Math.PI * 2); ctx.stroke();
ctx.save(); ctx.rotate(-tp * 0.4); ctx.strokeStyle = liv.p; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
ctx.beginPath(); ctx.ellipse(0, 0, L * 0.15, W * 0.27, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
ctx.fillStyle = '#12050d'; ctx.beginPath(); ctx.ellipse(hL * 0.02, 0, L * 0.11, W * 0.2, 0, 0, Math.PI * 2); ctx.fill();
for (let k = 0; k < 4; k++) { const a = tp * 0.9 + k * 1.571; ctx.fillStyle = '#fff6cc'; ctx.beginPath(); ctx.arc(Math.cos(a) * L * 0.175, Math.sin(a) * W * 0.31, 1.7, 0, Math.PI * 2); ctx.fill(); }
ctx.fillStyle = `rgba(255,255,255,${cP.toFixed(2)})`; ctx.beginPath(); ctx.arc(0, 0, W * 0.085, 0, Math.PI * 2); ctx.fill(); ctx.restore();
// Soft tapered plasma glow blending into crimson-gold prongs
for (const s of [-1, 1]) {
const px = hL * 0.97, py = s * hW * 0.59, gr = W * 0.18;
const pg = ctx.createRadialGradient(px, py, 0.5, px, py, gr);
pg.addColorStop(0, 'rgba(255,244,200,.72)'); pg.addColorStop(0.35, 'rgba(255,209,102,.42)'); pg.addColorStop(0.7, 'rgba(255,42,85,.18)'); pg.addColorStop(1, 'rgba(255,42,85,0)');
ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, gr, 0, Math.PI * 2); ctx.fill();
const tg = ctx.createLinearGradient(px + L * 0.07, py, px - L * 0.14, py);
tg.addColorStop(0, 'rgba(255,248,214,.85)'); tg.addColorStop(0.45, 'rgba(255,209,102,.52)'); tg.addColorStop(1, 'rgba(255,42,85,0)');
ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(px + L * 0.075, py); ctx.lineTo(px - L * 0.06, py - W * 0.045); ctx.lineTo(px - L * 0.14, py); ctx.lineTo(px - L * 0.06, py + W * 0.045); ctx.closePath(); ctx.fill();
}
} else {
drawKartWheel(ctx, -hL * 0.52, -hW * 0.9, L * 0.25, W * 0.28, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, -hL * 0.52, hW * 0.9, L * 0.25, W * 0.28, 0, wAcc, pal.neonRgb, hot);
drawKartWheel(ctx, hL * 0.46, -hW * 0.84, L * 0.22, W * 0.24, fwA, wAcc, pal.neonRgb, false);
drawKartWheel(ctx, hL * 0.46, hW * 0.84, L * 0.22, W * 0.24, fwA, wAcc, pal.neonRgb, false);
ctx.fillStyle = '#182438'; ctx.strokeStyle = isTurbo ? '#ffb703' : pal.trim; ctx.lineWidth = 1.25;
traceRoundedRect(ctx, -hL * 0.98, -W * 0.14, L * 0.16, W * 0.28, 3); ctx.fill(); ctx.stroke();
ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = isTurbo ? 22 : isActive ? 16 : 10;
ctx.beginPath(); ctx.moveTo(hL * 0.72, -hW * 0.7); ctx.quadraticCurveTo(hL * 1.16, -hW * 0.42, hL * 1.02, 0); ctx.quadraticCurveTo(hL * 1.16, hW * 0.42, hL * 0.72, hW * 0.7); ctx.lineTo(hL * 0.22, hW * 0.82); ctx.lineTo(-hL * 0.18, hW * 0.78); ctx.lineTo(-hL * 0.68, hW * 0.88); ctx.lineTo(-hL * 0.9, hW * 0.68); ctx.lineTo(-hL * 0.84, 0); ctx.lineTo(-hL * 0.9, -hW * 0.68); ctx.lineTo(-hL * 0.68, -hW * 0.88); ctx.lineTo(-hL * 0.18, -hW * 0.78); ctx.lineTo(hL * 0.22, -hW * 0.82); ctx.closePath();
ctx.fillStyle = bG; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2.0; ctx.stroke(); ctx.restore();
// Nose air vents, panel seams, riveted side-skirts & twin micro brake lights
ctx.fillStyle = '#060c18'; ctx.fillRect(hL * 0.56, -W * 0.13, L * 0.1, W * 0.08); ctx.fillRect(hL * 0.56, W * 0.05, L * 0.1, W * 0.08);
ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(hL * 0.74, 0); ctx.lineTo(-hL * 0.78, 0); ctx.moveTo(hL * 0.18, -hW * 0.76); ctx.lineTo(hL * 0.18, hW * 0.76); ctx.stroke();
ctx.fillStyle = 'rgba(255,255,255,.5)';
for (const s of [-1, 1]) { for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.arc(-hL * 0.38 + r * L * 0.18, s * hW * 0.7, 0.9, 0, Math.PI * 2); ctx.fill(); } }
ctx.fillStyle = liv.hD; ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.3; traceRoundedRect(ctx, -hL * 0.93, -hW * 0.88, L * 0.13, W * 0.88, 2); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#ff4d6d'; ctx.fillRect(-hL * 0.94, -hW * 0.62, L * 0.04, W * 0.12); ctx.fillRect(-hL * 0.94, hW * 0.5, L * 0.04, W * 0.12);
bevelTop(); ctx.beginPath(); ctx.moveTo(hL * 0.7, -hW * 0.64); ctx.lineTo(-hL * 0.58, -hW * 0.74); ctx.stroke();
ctx.lineWidth = 1.5;
ctx.strokeStyle = `rgba(${pal.neonRgb},${clamp(0.65 - bank * 0.35, 0.35, 1).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(hL * 0.36, -hW * 0.62); ctx.lineTo(-hL * 0.52, -hW * 0.68); ctx.stroke();
ctx.strokeStyle = `rgba(${pal.neonRgb},${clamp(0.65 + bank * 0.35, 0.35, 1).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(hL * 0.36, hW * 0.62); ctx.lineTo(-hL * 0.52, hW * 0.68); ctx.stroke();
glass(() => { ctx.moveTo(hL * 0.44, 0); ctx.quadraticCurveTo(hL * 0.14, -hW * 0.4, -hL * 0.38, -hW * 0.3); ctx.lineTo(-hL * 0.46, 0); ctx.lineTo(-hL * 0.38, hW * 0.3); ctx.quadraticCurveTo(hL * 0.14, hW * 0.4, hL * 0.44, 0); }, 0, bank * hW * 0.14);
ctx.fillStyle = pal.headlight; ctx.shadowColor = pal.headlight; ctx.shadowBlur = 9;
ctx.fillRect(hL * 0.78, -hW * 0.57, L * 0.12, W * 0.14); ctx.fillRect(hL * 0.78, hW * 0.43, L * 0.12, W * 0.14); ctx.shadowBlur = 0;
}
ctx.restore();
}
function renderGarageKartPreviewCanvas(canvas, kartId, stateOrTime, phaseOffset = 0) {
if (!canvas) return;
const cssW = canvas.clientWidth || Number(canvas.getAttribute('width')) || 240, cssH = canvas.clientHeight || Number(canvas.getAttribute('height')) || 132;
if (cssW <= 0 || cssH <= 0) return;
const dpr = clamp(window.devicePixelRatio || 1, 1, 2), tw = Math.round(cssW * dpr), th = Math.round(cssH * dpr);
if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
const ctx = canvas.getContext('2d'); if (!ctx) return;
const timeSec = typeof stateOrTime === 'object' && stateOrTime !== null ? stateOrTime.timeSec || 0 : Number(stateOrTime) || 0;
const meta = KART_CATALOG[kartId] || KART_CATALOG.default, liv = getKartLivery(meta.id);
const tierPower = meta.id === 'nova' ? 1.0 : meta.id === 'phantom' ? 0.85 : meta.id === 'apex' ? 0.65 : meta.id === 'viper' ? 0.48 : 0.32;
const pPulse = 0.85 + 0.15 * Math.sin(timeSec * 3.1 + phaseOffset);
ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cssW, cssH);
const cx = cssW * 0.5, cy = cssH * 0.52, sc = clamp(cssW / 240, 0.65, 1.35);
ctx.strokeStyle = `rgba(${liv.pRgb},${(0.06 + tierPower * 0.05).toFixed(2)})`; ctx.lineWidth = 1;
const step = 22 * sc, drift = (timeSec * 18) % step;
ctx.beginPath(); for (let x = -drift; x < cssW + step; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, cssH); } for (let y = cy % step; y < cssH; y += step) { ctx.moveTo(0, y); ctx.lineTo(cssW, y); } ctx.stroke();
const h1 = ctx.createRadialGradient(cx - 18 * sc, cy, 4, cx - 18 * sc, cy, 98 * sc);
h1.addColorStop(0, `rgba(${liv.pRgb},${(0.24 + tierPower * 0.16) * pPulse})`); h1.addColorStop(1, 'rgba(5,8,17,0)');
ctx.fillStyle = h1; ctx.fillRect(0, 0, cssW, cssH);
const h2 = ctx.createRadialGradient(cx + 26 * sc, cy, 4, cx + 26 * sc, cy, 92 * sc);
h2.addColorStop(0, `rgba(${liv.sRgb},${(0.18 + tierPower * 0.14) * pPulse})`); h2.addColorStop(1, 'rgba(5,8,17,0)');
ctx.fillStyle = h2; ctx.fillRect(0, 0, cssW, cssH);
if (meta.id === 'phantom' || meta.id === 'nova') {
ctx.save(); ctx.translate(cx, cy + 4 * sc); ctx.scale(1, 0.44); ctx.rotate(timeSec * (meta.id === 'nova' ? 0.55 : -0.45));
ctx.strokeStyle = `rgba(${liv.sRgb},${0.32 * pPulse})`; ctx.lineWidth = 1.4; ctx.setLineDash(meta.id === 'nova' ? [14 * sc, 9 * sc] : [7 * sc, 7 * sc]);
ctx.beginPath(); ctx.arc(0, 0, 68 * sc, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}
const bob = Math.sin(timeSec * 2.5 + phaseOffset) * 3.2 * sc, yaw = Math.sin(timeSec * 1.15 + phaseOffset) * 0.22 - 0.1, steer = Math.cos(timeSec * 1.15 + phaseOffset) * 0.24;
drawKart(ctx, meta.id, liv.p, { x: cx + 4 * sc, y: cy + bob, angle: yaw, scale: sc * 1.34, bankAngle: steer * 0.35, frontWheelAngle: steer * 0.3, thrusterPhase: timeSec * 14 + phaseOffset, isActive: true, isTurbo: false, showBeams: true, shadowOffsetY: 6 * sc, showcase: true });
ctx.restore();
}
function renderLobbyVsShowcaseCanvas(canvas, timeSec, blueKartId = 'default', redKartId = 'default') {
if (!canvas) return;
try {
const cssW = canvas.clientWidth || Number(canvas.getAttribute('width')) || 520;
const cssH = canvas.clientHeight || Number(canvas.getAttribute('height')) || 245;
if (cssW <= 0 || cssH <= 0) return;
const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
const tw = Math.round(cssW * dpr), th = Math.round(cssH * dpr);
if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
const ctx = canvas.getContext('2d');
if (!ctx) return;
const hexRgb = (h, fb) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return fb; const n = parseInt(m[1], 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
const p1Meta = KART_CATALOG[blueKartId] || KART_CATALOG.default, p1Liv = getKartLivery(p1Meta.id);
const p1A = p1Liv.p, p1R = p1Liv.pRgb, p1S = p1Liv.s, p1SR = p1Liv.sRgb;
const p2A = '#ff2a55', p2R = '255,42,85';
const cx = cssW * 0.5, sc = clamp(Math.min(cssW / 520, cssH / 245), 0.52, 1.3);
const hy = cssH * 0.25, py = cssH * 0.72, vsY = cssH * 0.48;
const offX = Math.min(cssW * 0.266, 134 * sc), lx = cx - offX, rx = cx + offX;
const pedR = 70 * sc, pedSq = 0.29, ks = sc * 1.34;
const bobL = Math.sin(timeSec * 2.5) * 2.1 * sc, bobR = Math.sin(timeSec * 2.5 + Math.PI) * 2.1 * sc;
ctx.save();
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, cssW, cssH);
const bg = ctx.createLinearGradient(0, 0, 0, cssH);
bg.addColorStop(0, 'rgba(6,11,24,.96)'); bg.addColorStop(0.28, 'rgba(10,17,34,.9)'); bg.addColorStop(1, 'rgba(4,7,15,.98)');
ctx.fillStyle = bg; ctx.fillRect(0, 0, cssW, cssH);
for (const [gx, rgb, a] of [[lx, p1R, 0.2], [rx, p2R, 0.19]]) {
const wg = ctx.createRadialGradient(gx, py - 18 * sc, 6, gx, py - 18 * sc, 150 * sc);
wg.addColorStop(0, `rgba(${rgb},${a})`); wg.addColorStop(1, `rgba(${rgb},0)`);
ctx.fillStyle = wg; ctx.fillRect(0, 0, cssW, cssH);
}
ctx.strokeStyle = 'rgba(130,178,232,.08)'; ctx.lineWidth = 1; ctx.beginPath();
for (let i = -5; i <= 5; i++) { ctx.moveTo(cx + i * 24 * sc, hy); ctx.lineTo(cx + i * 74 * sc, cssH); }
for (let r = 0; r <= 4; r++) { const t = r / 4, gy = hy + (cssH - hy) * (t * t * 0.85 + t * 0.15); ctx.moveTo(0, gy); ctx.lineTo(cssW, gy); }
ctx.stroke();
const hl = ctx.createLinearGradient(0, hy, cssW, hy);
hl.addColorStop(0, `rgba(${p1R},0)`); hl.addColorStop(0.3, `rgba(${p1R},.32)`); hl.addColorStop(0.5, 'rgba(255,255,255,.2)'); hl.addColorStop(0.7, `rgba(${p2R},.32)`); hl.addColorStop(1, `rgba(${p2R},0)`);
ctx.strokeStyle = hl; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(cssW, hy); ctx.stroke();
const drawPed = (x, acc, rgb, dir) => {
ctx.save(); ctx.translate(x, py + 6 * sc); ctx.scale(1, pedSq);
ctx.fillStyle = 'rgba(2,4,10,.86)'; ctx.beginPath(); ctx.arc(0, 0, pedR * 1.03, 0, Math.PI * 2); ctx.fill();
ctx.strokeStyle = `rgba(${rgb},.24)`; ctx.lineWidth = 1.5 * sc; ctx.stroke(); ctx.restore();
ctx.save(); ctx.translate(x, py); ctx.scale(1, pedSq);
const dk = ctx.createRadialGradient(0, 0, pedR * 0.1, 0, 0, pedR * 1.08);
dk.addColorStop(0, `rgba(${rgb},.22)`); dk.addColorStop(0.68, 'rgba(9,16,30,.9)'); dk.addColorStop(1, 'rgba(4,8,18,.95)');
ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(0, 0, pedR, 0, Math.PI * 2); ctx.fill();
ctx.strokeStyle = acc; ctx.shadowColor = acc; ctx.shadowBlur = 9; ctx.lineWidth = 2 * sc;
ctx.beginPath(); ctx.arc(0, 0, pedR, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
ctx.rotate(timeSec * 0.35 * dir);
ctx.strokeStyle = `rgba(${rgb},.42)`; ctx.lineWidth = 1.2 * sc; ctx.setLineDash([12 * sc, 9 * sc]);
ctx.beginPath(); ctx.arc(0, 0, pedR * 0.8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
ctx.restore();
};
drawPed(lx, p1A, p1R, 1); drawPed(rx, p2A, p2R, -1);
const ringR = 34 * sc;
ctx.save(); ctx.translate(cx, vsY);
for (const [ox, rgb] of [[-12 * sc, p1R], [12 * sc, p2R]]) {
const ag = ctx.createRadialGradient(ox, 0, 2, ox, 0, ringR * 1.65);
ag.addColorStop(0, `rgba(${rgb},.3)`); ag.addColorStop(1, `rgba(${rgb},0)`);
ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, 0, ringR * 1.65, 0, Math.PI * 2); ctx.fill();
}
ctx.save(); ctx.rotate(-timeSec * 0.85);
ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.2 * sc; ctx.setLineDash([5 * sc, 6 * sc]);
ctx.beginPath(); ctx.arc(0, 0, ringR * 0.8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
ctx.save(); ctx.rotate(timeSec * 1.15); ctx.lineCap = 'round'; ctx.lineWidth = 2.8 * sc;
ctx.strokeStyle = p1A; ctx.shadowColor = p1A; ctx.shadowBlur = 12;
ctx.beginPath(); ctx.arc(0, 0, ringR, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
ctx.strokeStyle = p2A; ctx.shadowColor = p2A;
ctx.beginPath(); ctx.arc(0, 0, ringR, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke();
ctx.restore();
ctx.strokeStyle = `rgba(${p1R},.24)`; ctx.lineWidth = 1.2 * sc;
ctx.beginPath(); ctx.arc(0, 0, ringR * 1.38, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
ctx.strokeStyle = `rgba(${p2R},.24)`;
ctx.beginPath(); ctx.arc(0, 0, ringR * 1.38, -Math.PI * 0.28, Math.PI * 0.28); ctx.stroke();
for (let i = 0; i < 8; i++) {
const ph = (timeSec * (0.9 + (i % 3) * 0.35) + i * 0.37) % 1;
const ang = (i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5) + Math.sin(timeSec * 2 + i * 2.1) * 0.55;
const rad = ringR * (0.85 + ph * 0.75);
ctx.fillStyle = i % 2 === 0 ? `rgba(${p1R},${(1 - ph) * 0.75})` : `rgba(${p2R},${(1 - ph) * 0.75})`;
ctx.beginPath(); ctx.arc(Math.cos(ang) * rad, Math.sin(ang) * rad, (1.1 + (1 - ph) * 1.1) * sc, 0, Math.PI * 2); ctx.fill();
}
const vc = ctx.createRadialGradient(0, 0, 2, 0, 0, ringR * 0.85);
vc.addColorStop(0, 'rgba(255,255,255,.18)'); vc.addColorStop(0.6, 'rgba(9,16,32,.86)'); vc.addColorStop(1, 'rgba(9,16,32,0)');
ctx.fillStyle = vc; ctx.beginPath(); ctx.arc(0, 0, ringR * 0.85, 0, Math.PI * 2); ctx.fill();
ctx.restore();
const drawWheel = (wx, wy, rxw, ryw, acc, rgb) => {
ctx.save(); ctx.translate(wx, wy);
ctx.fillStyle = '#070c14'; ctx.strokeStyle = 'rgba(180,205,235,.22)'; ctx.lineWidth = 1;
ctx.beginPath(); ctx.ellipse(0, 0, rxw, ryw, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#121c2c'; ctx.strokeStyle = acc; ctx.lineWidth = 1.25;
ctx.beginPath(); ctx.ellipse(0.4, 0, rxw * 0.58, ryw * 0.58, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
ctx.fillStyle = `rgba(${rgb},.65)`; ctx.beginPath(); ctx.arc(0.4, 0, rxw * 0.22, 0, Math.PI * 2); ctx.fill();
ctx.restore();
};
const drawHeroKart = (kx, ky, dir, id, acc, rgb, hDark, hMid, hLight, bob, ph) => {
const flicker = 0.86 + 0.14 * Math.sin(timeSec * 19 + ph);
ctx.save(); ctx.translate(kx, ky + bob); ctx.scale(dir * ks, ks);
ctx.save(); ctx.translate(2, 16.5 - bob / ks * 0.45);
const cs = ctx.createRadialGradient(0, 0, 5, 0, 0, 58);
cs.addColorStop(0, 'rgba(0,0,0,.8)'); cs.addColorStop(0.55, 'rgba(0,0,0,.44)'); cs.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = cs; ctx.scale(1, 0.26); ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
ctx.save(); ctx.translate(0, 22 - bob / ks * 0.5); ctx.scale(1, -0.28); ctx.globalAlpha = 0.16;
ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(-42, -6); ctx.lineTo(44, -2); ctx.lineTo(48, 8); ctx.lineTo(-42, 11); ctx.closePath(); ctx.fill(); ctx.restore();
ctx.rotate(0.11);
const drawPlume = (tx, ty, len, w) => {
const L = len * flicker;
const g1 = ctx.createLinearGradient(tx, ty, tx - L, ty - 6);
g1.addColorStop(0, `rgba(${rgb},.42)`); g1.addColorStop(0.5, `rgba(${rgb},.15)`); g1.addColorStop(1, `rgba(${rgb},0)`);
ctx.fillStyle = g1; ctx.beginPath(); ctx.moveTo(tx, ty - w); ctx.lineTo(tx - L, ty - 6); ctx.lineTo(tx, ty + w); ctx.closePath(); ctx.fill();
const g2 = ctx.createLinearGradient(tx, ty, tx - L * 0.62, ty - 3.5);
g2.addColorStop(0, 'rgba(255,255,255,.94)'); g2.addColorStop(0.32, `rgba(${rgb},.88)`); g2.addColorStop(1, `rgba(${rgb},0)`);
ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(tx, ty - w * 0.36); ctx.lineTo(tx - L * 0.62, ty - 3.5); ctx.lineTo(tx, ty + w * 0.36); ctx.closePath(); ctx.fill();
};
drawPlume(-43, -4, 72, 7.5); drawPlume(-42, 5, 92, 9.5);
drawWheel(-26, -15, 10.5, 6.2, acc, rgb); drawWheel(21, -11, 8.8, 5, acc, rgb);
ctx.fillStyle = '#090e1a'; ctx.strokeStyle = `rgba(${rgb},.55)`; ctx.lineWidth = 1;
for (const [nx, ny, nr] of [[-42, -4, 4], [-41, 5, 5]]) { ctx.beginPath(); ctx.ellipse(nx, ny, nr * 0.6, nr, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
const wH = id === 'apex' ? -27 : id === 'viper' ? -24 : -22;
ctx.fillStyle = hDark; ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
ctx.beginPath(); ctx.moveTo(-39, -9); ctx.lineTo(-47, wH); ctx.lineTo(-27, wH + 2); ctx.lineTo(-24, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
if (id === 'apex') { ctx.beginPath(); ctx.moveTo(-45, wH + 5); ctx.lineTo(-25, wH + 6); ctx.stroke(); }
ctx.fillStyle = '#060a14'; ctx.beginPath(); ctx.moveTo(-41, 11); ctx.lineTo(44, 11); ctx.lineTo(48, 5); ctx.lineTo(-42, 5); ctx.closePath(); ctx.fill();
const noseX = id === 'viper' ? 56 : id === 'apex' ? 54 : id === 'nova' ? 49 : 51;
const bodyG = ctx.createLinearGradient(0, -17, 0, 12);
bodyG.addColorStop(0, hLight); bodyG.addColorStop(0.45, hMid); bodyG.addColorStop(1, hDark);
ctx.fillStyle = bodyG; ctx.beginPath(); ctx.moveTo(-42, 6); ctx.lineTo(-40, -10); ctx.lineTo(-18, -16);
ctx.lineTo(id === 'phantom' ? 10 : 12, id === 'nova' ? -13 : -12);
ctx.lineTo(noseX - 10, -2); ctx.lineTo(noseX, 4); ctx.lineTo(noseX - 8, 9); ctx.lineTo(-40, 10); ctx.closePath(); ctx.fill();
const topG = ctx.createLinearGradient(-32, -16, noseX, 1);
topG.addColorStop(0, `rgba(${rgb},.24)`); topG.addColorStop(0.45, 'rgba(255,255,255,.1)'); topG.addColorStop(1, `rgba(${rgb},.16)`);
ctx.fillStyle = topG; ctx.beginPath(); ctx.moveTo(-38, -9); ctx.lineTo(-17, -15); ctx.lineTo(12, -11); ctx.lineTo(noseX - 9, -2); ctx.lineTo(noseX - 2, 2); ctx.lineTo(-34, -2); ctx.closePath(); ctx.fill();
if (id === 'nova') { ctx.fillStyle = hMid; ctx.strokeStyle = acc; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(30, 5); ctx.lineTo(54, 10); ctx.lineTo(43, 12); ctx.lineTo(24, 9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
else if (id === 'apex') { ctx.fillStyle = hDark; ctx.strokeStyle = acc; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(34, 8); ctx.lineTo(57, 8); ctx.lineTo(53, 12); ctx.lineTo(31, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); }
ctx.fillStyle = '#050811'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-2, -1); ctx.lineTo(4, 6); ctx.lineTo(-19, 7); ctx.closePath(); ctx.fill();
ctx.strokeStyle = `rgba(${rgb},.78)`; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-19, 3.2); ctx.lineTo(0, 2.8); ctx.stroke();
ctx.strokeStyle = `rgba(${rgb},.42)`; ctx.lineWidth = 1.4;
ctx.beginPath(); ctx.arc(-24, 12, 13.5, Math.PI * 1.08, Math.PI * 1.88); ctx.stroke();
ctx.beginPath(); ctx.arc(24, 11, 11.2, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
ctx.save();
const cpG = ctx.createLinearGradient(-16, -18, 16, -2);
cpG.addColorStop(0, '#091526'); cpG.addColorStop(0.55, `rgba(${rgb},.42)`); cpG.addColorStop(1, '#040a14');
ctx.fillStyle = cpG; ctx.strokeStyle = acc; ctx.lineWidth = 1.25; ctx.beginPath();
if (id === 'phantom') { ctx.moveTo(-16, -8); ctx.lineTo(-4, -18); ctx.lineTo(13, -15); ctx.lineTo(22, -5); ctx.lineTo(-12, -3); }
else { ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-4, -22, 14, -14); ctx.quadraticCurveTo(22, -10, 20, -4); ctx.quadraticCurveTo(2, -1, -16, -8); }
ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.clip();
ctx.fillStyle = 'rgba(255,255,255,.52)'; ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(5, -20); ctx.lineTo(-6, 0); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(11, -20); ctx.lineTo(1, 0); ctx.lineTo(-1, 0); ctx.closePath(); ctx.fill();
ctx.restore();
if (id === 'phantom' || id === 'nova') { ctx.fillStyle = '#fff'; ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(-20, -6, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
ctx.strokeStyle = acc; ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.lineWidth = 1.45;
ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(-18, -16); ctx.lineTo(12, -12); ctx.lineTo(noseX - 10, -2); ctx.lineTo(noseX, 4); ctx.stroke();
ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = 0.85;
ctx.beginPath(); ctx.moveTo(-18, -15.5); ctx.lineTo(12, -11.5); ctx.lineTo(noseX - 10, -2); ctx.stroke();
ctx.fillStyle = '#fff'; ctx.shadowColor = acc; ctx.shadowBlur = 9;
ctx.beginPath(); ctx.moveTo(noseX - 14, 1); ctx.lineTo(noseX - 2, 3.2); ctx.lineTo(noseX - 5, 5.2); ctx.lineTo(noseX - 15, 3.2); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
drawWheel(-24, 12.5, 11.5, 6.8, acc, rgb); drawWheel(24, 11.5, 9.6, 5.6, acc, rgb);
ctx.restore();
};
drawHeroKart(lx, py - 15 * sc, 1, blueKartId, p1A, p1R, p1Liv.hD, p1Liv.hM, p1Liv.hL, bobL, 0);
drawHeroKart(rx, py - 15 * sc, -1, redKartId, p2A, p2R, '#2c0814', '#63132b', '#a6264b', bobR, 2.2);
ctx.save(); ctx.translate(cx, vsY);
const ps = 1 + 0.045 * Math.sin(timeSec * 4.2); ctx.scale(ps, ps);
ctx.font = `900 ${Math.round(27 * sc)}px Orbitron, Bahnschrift, "Segoe UI", sans-serif`;
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.shadowColor = p1A; ctx.shadowBlur = 14; ctx.fillStyle = p1A; ctx.fillText('VS', -1.8 * sc, 0);
ctx.shadowColor = p2A; ctx.fillStyle = p2A; ctx.fillText('VS', 1.8 * sc, 0);
ctx.shadowColor = '#fff'; ctx.shadowBlur = 9; ctx.fillStyle = '#fff'; ctx.fillText('VS', 0, 0);
ctx.restore();
ctx.restore();
} catch (_) {}
}
function drawDriver3D(ctx, opts = {}) {
const x = opts.x || 0, y = opts.y || 0, z = opts.z || 0, sc = opts.scale || 1;
const team = opts.team === 'red' ? 'red' : 'blue';
const pose = opts.pose || 'idle', ph = opts.phase || 0, dir = opts.facing >= 0 ? 1 : -1;
const rimSide = opts.rimSide || 0;
const isBlue = team === 'blue';
const suitDark = isBlue ? '#072244' : '#3a0715';
const suitMid = isBlue ? '#114d90' : '#8c1130';
const suitLight = isBlue ? '#2b82d4' : '#d6284e';
const accent = isBlue ? '#00e5ff' : '#ffd166';
const visorCol = isBlue ? '#00e5ff' : '#ff2a55';
const helmBase = isBlue ? '#0f2340' : '#30101c';
const helmHi = isBlue ? '#2d68a8' : '#9c2d45';
const bob = pose === 'walk' ? Math.abs(Math.sin(ph * 2)) * 2.2 : pose === 'celebrate' ? Math.abs(Math.sin(ph * 2.2)) * 3.0 : Math.sin(ph) * 0.8;
const crouch = pose === 'crouch' ? 5.5 : 0;
const stride = pose === 'walk' ? Math.sin(ph * 2) : 0;
const armSwing = pose === 'walk' ? Math.sin(ph * 2) * 0.65 : 0;
const sScale = clamp(1 - z * 0.012, 0.55, 1.0);
ctx.save(); ctx.translate(x, y);
// Grounded contact shadow + directional cast shadow
ctx.save(); ctx.translate(0, 17 * sc);
const castX = (rimSide ? -rimSide * 6.5 : 5.5) * sc;
ctx.fillStyle = 'rgba(0,0,0,0.34)';
ctx.beginPath(); ctx.ellipse(castX, 2.2 * sc, (11 + z * 0.14) * sc * sScale, 4.2 * sc * sScale, rimSide * -0.14, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(0,0,0,0.62)';
ctx.beginPath(); ctx.ellipse(0, 0, 9.5 * sc * sScale, 3.8 * sc * sScale, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
ctx.translate(0, -(z + bob) * sc + crouch * 0.45 * sc); ctx.scale(sc * dir, sc);
const drawLeg = (lx, sw, front) => {
const kneeY = 9.5 + crouch * 0.25, footX = lx + sw * 4.2, footY = 16.5 - Math.max(0, Math.abs(sw) * 2.4) + crouch * 0.1;
const lg = ctx.createLinearGradient(lx - 3, 4, lx + 3, footY);
lg.addColorStop(0, suitDark); lg.addColorStop(0.55, front ? suitMid : suitDark); lg.addColorStop(1, '#0c101a');
ctx.strokeStyle = lg; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(lx, 5 + crouch * 0.2); ctx.lineTo(lx + sw * 1.8, kneeY); ctx.lineTo(footX, footY - 1.5); ctx.stroke();
// Knee joint cap
ctx.fillStyle = front ? accent : 'rgba(255,255,255,0.22)';
ctx.beginPath(); ctx.arc(lx + sw * 1.8, kneeY, 1.9, 0, Math.PI * 2); ctx.fill();
// Sculpted boot
ctx.fillStyle = '#111622'; ctx.strokeStyle = front ? accent : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.0;
traceRoundedRect(ctx, footX - 2.6, footY - 2.2, 6.4, 3.4, 1.4); ctx.fill(); ctx.stroke();
};
const drawArm = (sx, sy, mode, isFront) => {
let ex = sx + (isFront ? 4.5 : -3.8), ey = sy + 5.8, hx = ex + (isFront ? 1.5 : -1.2), hy = ey + 5.2;
if (mode === 'walk') {
const sw = isFront ? -armSwing : armSwing;
ex = sx + sw * 4.2; ey = sy + 5.2; hx = sx + sw * 7.8; hy = sy + 9.4 - Math.abs(sw) * 1.8;
} else if (mode === 'handshake' && isFront) {
const reach = clamp(opts.reach !== undefined ? opts.reach : 1, 0, 1);
ex = sx + 5.5 * reach; ey = sy + 3.2 - reach * 1.4; hx = sx + 12.2 * reach; hy = sy + 2.2 - reach * 2.2;
} else if (mode === 'crouch') {
ex = sx + (isFront ? 5.5 : -3); ey = sy + 4.2; hx = sx + (isFront ? 8.2 : -4.2); hy = sy + 7.4;
} else if (mode === 'celebrate' && isFront) {
const wave = Math.sin(ph * 5.2) * 2.8;
ex = sx + 4.8; ey = sy - 5.2; hx = sx + 6.8 + wave; hy = sy - 14.5 + Math.abs(wave) * 0.4;
}
ctx.strokeStyle = isFront ? suitLight : suitDark; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
// Shoulder & elbow joint caps
ctx.fillStyle = isFront ? accent : 'rgba(255,255,255,0.28)';
ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,0.45)';
ctx.beginPath(); ctx.arc(ex, ey, 1.35, 0, Math.PI * 2); ctx.fill();
// Gloved hand
ctx.fillStyle = isFront ? '#e6f2ff' : '#94a3b8'; ctx.strokeStyle = accent; ctx.lineWidth = 0.9;
ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
};
// Back leg & back arm
drawLeg(-3.2, -stride, false);
drawArm(-6.6, -2.5 + crouch * 0.35, pose, false);
// Sculpted torso armor plate with team livery & white center stripe
const tTop = -5.5 + crouch * 0.45;
const torsoG = ctx.createLinearGradient(-9, tTop, 9, 8.5);
torsoG.addColorStop(0, suitLight); torsoG.addColorStop(0.5, suitMid); torsoG.addColorStop(1, suitDark);
ctx.fillStyle = torsoG; ctx.strokeStyle = rimSide !== 0 ? accent : 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1.25;
ctx.beginPath();
ctx.moveTo(-8.6, tTop + 1.5); ctx.lineTo(-6.2, tTop - 1.2); ctx.lineTo(6.2, tTop - 1.2); ctx.lineTo(8.6, tTop + 1.5);
ctx.lineTo(6.6, 8.2); ctx.lineTo(-6.6, 8.2); ctx.closePath(); ctx.fill(); ctx.stroke();
// White center racing stripe + chest armor highlight
ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(-1.55, tTop - 0.5, 3.1, 13.0 - crouch * 0.35);
ctx.fillStyle = accent; ctx.fillRect(-5.6, tTop + 1.6, 2.8, 1.8); ctx.fillRect(2.8, tTop + 1.6, 2.8, 1.8);
// Belt + recessed underside shadow
ctx.fillStyle = '#090e1a'; ctx.fillRect(-6.8, 5.2, 13.6, 3.0);
ctx.fillStyle = accent; ctx.fillRect(-2.1, 5.6, 4.2, 2.2);
// Front leg & front arm
drawLeg(3.2, stride, true);
drawArm(6.6, -2.5 + crouch * 0.35, pose, true);
// Neck collar + 3D shaded racing helmet shell
const hy = -12.6 + crouch * 0.55;
ctx.fillStyle = '#0b101d'; ctx.fillRect(-4.2, hy + 5.6, 8.4, 2.8);
const hG = ctx.createRadialGradient(-2.6, hy - 3.2, 1.2, 0, hy, 9.2);
hG.addColorStop(0, '#ffffff'); hG.addColorStop(0.24, helmHi); hG.addColorStop(0.75, helmBase); hG.addColorStop(1, '#04070e');
ctx.fillStyle = hG; ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
ctx.beginPath(); ctx.arc(0, hy, 8.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
// Recessed cheek/jaw guards + helmet crest stripe
ctx.fillStyle = suitDark; ctx.beginPath(); ctx.moveTo(-7.2, hy + 2.4); ctx.lineTo(-4.0, hy + 6.4); ctx.lineTo(4.0, hy + 6.4); ctx.lineTo(7.2, hy + 2.4); ctx.lineTo(5.2, hy + 1.2); ctx.lineTo(-5.2, hy + 1.2); ctx.closePath(); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-1.1, hy - 8.2, 2.2, 4.4);
// Curved dark tinted visor with sharp diagonal specular glare
ctx.save(); ctx.beginPath(); ctx.ellipse(1.1, hy - 0.3, 6.2, 3.2, 0, 0, Math.PI * 2); ctx.closePath();
const vg = ctx.createLinearGradient(-4, hy - 3.5, 6, hy + 3);
vg.addColorStop(0, '#040812'); vg.addColorStop(0.55, visorCol); vg.addColorStop(1, '#050b16');
ctx.fillStyle = vg; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8; ctx.stroke();
ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.78)';
ctx.beginPath(); ctx.moveTo(-2.5, hy - 4); ctx.lineTo(0.8, hy - 4); ctx.lineTo(-1.8, hy + 4); ctx.lineTo(-4.2, hy + 4); ctx.closePath(); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,0.34)';
ctx.beginPath(); ctx.moveTo(2.4, hy - 4); ctx.lineTo(3.6, hy - 4); ctx.lineTo(1.2, hy + 4); ctx.lineTo(0.2, hy + 4); ctx.closePath(); ctx.fill();
ctx.restore();
// Spotlight rim-light edge
if (rimSide !== 0) {
ctx.strokeStyle = `rgba(255,255,255,0.52)`; ctx.lineWidth = 1.1;
ctx.beginPath(); ctx.arc(0, hy, 8.6, rimSide > 0 ? -0.9 : Math.PI - 0.7, rimSide > 0 ? 0.7 : Math.PI + 0.9); ctx.stroke();
}
ctx.restore();
}
function drawReferee3D(ctx, opts = {}) {
const x = opts.x || 0, y = opts.y || 0, sc = opts.scale || 1;
const ph = opts.phase || 0, sig = clamp(opts.signal || 0, 0, 1);
const bob = Math.sin(ph * 1.4) * 0.7;
ctx.save(); ctx.translate(x, y);
// Grounded contact + directional cast shadow
ctx.save(); ctx.translate(0, 18 * sc);
ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(5 * sc, 2 * sc, 11.5 * sc, 4.2 * sc, -0.1, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.ellipse(0, 0, 10 * sc, 3.8 * sc, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
ctx.translate(0, -bob * sc); ctx.scale(sc, sc);
// Legs & dark boots
for (const lx of [-3.4, 3.4]) {
ctx.strokeStyle = '#151b26'; ctx.lineWidth = 5.2; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(lx, 6); ctx.lineTo(lx, 15.5); ctx.stroke();
ctx.fillStyle = '#0a0d14'; ctx.strokeStyle = 'rgba(255,183,3,0.45)'; ctx.lineWidth = 0.9;
traceRoundedRect(ctx, lx - 2.8, 14.5, 6.2, 3.3, 1.3); ctx.fill(); ctx.stroke();
}
// High-contrast striped / amber official jacket
ctx.fillStyle = '#182030'; ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 1.3;
ctx.beginPath(); ctx.moveTo(-9, -4.5); ctx.lineTo(-6.5, -7); ctx.lineTo(6.5, -7); ctx.lineTo(9, -4.5); ctx.lineTo(7, 8.5); ctx.lineTo(-7, 8.5); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(245,248,255,0.92)';
for (let sx = -6.5; sx <= 6.5; sx += 4.2) ctx.fillRect(sx, -7.5, 1.8, 16);
ctx.restore();
// Amber collar, belt & whistle lanyard
ctx.fillStyle = '#ffb703'; ctx.fillRect(-5.8, -7, 11.6, 2.2); ctx.fillRect(-7.2, 5.2, 14.4, 2.6);
ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-2.5, -5.5); ctx.lineTo(0, 1.5); ctx.lineTo(2.5, -5.5); ctx.stroke();
ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(0, 1.6, 1.6, 0, Math.PI * 2); ctx.fill();
// Left resting arm
ctx.strokeStyle = '#1e2736'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(-7.2, -3.5); ctx.lineTo(-10.2, 2.2); ctx.lineTo(-8.8, 7.2); ctx.stroke();
ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(-8.8, 7.4, 2.2, 0, Math.PI * 2); ctx.fill();
// Right start-signal arm + glowing amber baton
const ex = lerp(9.4, 10.2, sig), ey = lerp(1.5, -7.5, sig), hx = lerp(8.5, 12.2, sig), hy = lerp(6.8, -17.5, sig);
ctx.strokeStyle = '#243044'; ctx.lineWidth = 4.5;
ctx.beginPath(); ctx.moveTo(7.2, -3.5); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(7.2, -3.5, 2.1, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(hx, hy, 2.2, 0, Math.PI * 2); ctx.fill();
if (sig > 0.25) {
ctx.save(); ctx.strokeStyle = '#ffd166'; ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 10 * sig; ctx.lineWidth = 2.6;
ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 2.5 * sig, hy - 10 * sig); ctx.stroke(); ctx.restore();
}
// 3D Head & Official Cap
const hyHead = -13.2;
const hg = ctx.createRadialGradient(-2, hyHead - 1, 1, 0, hyHead, 7.4);
hg.addColorStop(0, '#f3d0b5'); hg.addColorStop(1, '#9c6e50');
ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, hyHead, 6.4, 0, Math.PI * 2); ctx.fill();
// Shaded sunglasses/visor
ctx.fillStyle = '#090e18'; ctx.fillRect(-4.6, hyHead - 1.5, 9.2, 2.6);
// 3D Cap crown + amber trim + brim
ctx.fillStyle = '#111622'; ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 1.1;
ctx.beginPath(); ctx.arc(0, hyHead - 2.6, 6.8, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#070a12'; ctx.beginPath(); ctx.ellipse(0, hyHead - 2.6, 8.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-2, hyHead - 5.8, 2.8, 1.0, -0.2, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
function segmentIntersection(p1x, p1y, p2x, p2y, q1x, q1y, q2x, q2y) {
const dx1 = p2x - p1x;
const dy1 = p2y - p1y;
const dx2 = q2x - q1x;
const dy2 = q2y - q1y;
const len1Sq = dx1 * dx1 + dy1 * dy1;
const len2Sq = dx2 * dx2 + dy2 * dy2;
if (len1Sq < 1e-8 || len2Sq < 1e-8) return null;
const denom = dx1 * dy2 - dy1 * dx2;
if (Math.abs(denom) > 1e-8) {
const rx = q1x - p1x;
const ry = q1y - p1y;
const t = (rx * dy2 - ry * dx2) / denom;
const u = (rx * dy1 - ry * dx1) / denom;
if (t >= -1e-5 && t <= 1 + 1e-5 && u >= -1e-5 && u <= 1 + 1e-5) {
const tc = clamp(t, 0, 1);
return {
x: p1x + tc * dx1, y: p1y + tc * dy1, t: tc, };
}
return null;
}
const cross = Math.abs((q1x - p1x) * dy1 - (q1y - p1y) * dx1);
const perpDist = cross / Math.sqrt(len1Sq);
if (perpDist > 1.25) return null;
const tA = ((q1x - p1x) * dx1 + (q1y - p1y) * dy1) / len1Sq;
const tB = ((q2x - p1x) * dx1 + (q2y - p1y) * dy1) / len1Sq;
const tMin = Math.max(0, Math.min(tA, tB));
const tMax = Math.min(1, Math.max(tA, tB));
if (tMin <= tMax) {
return {
x: p1x + tMin * dx1, y: p1y + tMin * dy1, t: tMin, };
}
return null;
}
function checkCircleAABB(cx, cy, radius, left, top, right, bottom) {
const closestX = clamp(cx, left, right);
const closestY = clamp(cy, top, bottom);
const dx = cx - closestX;
const dy = cy - closestY;
if (dx * dx + dy * dy <= radius * radius) { return { x: closestX, y: closestY }; }
return null;
}
function rayAABBIntersection(ox, oy, dx, dy, left, top, right, bottom, maxDist) {
let tMin = 0;
let tMax = maxDist;
if (Math.abs(dx) < 1e-8) {
if (ox < left || ox > right) return null;
} else {
const invX = 1 / dx;
let tx1 = (left - ox) * invX;
let tx2 = (right - ox) * invX;
if (tx1 > tx2) {
const tmp = tx1;
tx1 = tx2;
tx2 = tmp;
}
tMin = Math.max(tMin, tx1);
tMax = Math.min(tMax, tx2);
if (tMin > tMax) return null;
}
if (Math.abs(dy) < 1e-8) {
if (oy < top || oy > bottom) return null;
} else {
const invY = 1 / dy;
let ty1 = (top - oy) * invY;
let ty2 = (bottom - oy) * invY;
if (ty1 > ty2) {
const tmp = ty1;
ty1 = ty2;
ty2 = tmp;
}
tMin = Math.max(tMin, ty1);
tMax = Math.min(tMax, ty2);
if (tMin > tMax) return null;
}
if (tMin >= 0 && tMin <= maxDist) { return tMin; }
return null;
}
function pointToAABBDistance(px, py, left, top, right, bottom) {
const closestX = clamp(px, left, right);
const closestY = clamp(py, top, bottom);
return {
dist: Math.hypot(px - closestX, py - closestY), closestX, closestY, };
}
function rayCircleIntersection(ox, oy, dx, dy, cx, cy, radius, maxDist) {
const fx = ox - cx;
const fy = oy - cy;
const b = 2 * (fx * dx + fy * dy);
const c = fx * fx + fy * fy - radius * radius;
const disc = b * b - 4 * c;
if (disc < 0) return null;
const sqrtDisc = Math.sqrt(disc);
const t1 = (-b - sqrtDisc) * 0.5;
if (t1 >= 0 && t1 <= maxDist) return t1;
const t2 = (-b + sqrtDisc) * 0.5;
if (t2 >= 0 && t2 <= maxDist) return t2;
return null;
}
function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
const abx = bx - ax;
const aby = by - ay;
const lenSq = abx * abx + aby * aby;
if (lenSq < 1e-8) {
const dx = px - ax;
const dy = py - ay;
return dx * dx + dy * dy;
}
const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
const projX = ax + t * abx;
const projY = ay + t * aby;
const dx = px - projX;
const dy = py - projY;
return dx * dx + dy * dy;
}
function traceRoundedRect(ctx, x, y, width, height, radius) {
const r = clamp(radius, 0, Math.min(width, height) * 0.5);
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.lineTo(x + width - r, y);
ctx.quadraticCurveTo(x + width, y, x + width, y + r);
ctx.lineTo(x + width, y + height - r);
ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
ctx.lineTo(x + r, y + height);
ctx.quadraticCurveTo(x, y + height, x, y + height - r);
ctx.lineTo(x, y + r);
ctx.quadraticCurveTo(x, y, x + r, y);
ctx.closePath();
}
function addHorizontalCapsuleSubpath(ctx, cx, cy, segHalf, radius) {
const r = Math.max(1, radius);
if (segHalf <= 0.5) {
ctx.moveTo(cx + r, cy);
ctx.arc(cx, cy, r, 0, Math.PI * 2);
ctx.closePath();
return;
}
const leftX = cx - segHalf;
const rightX = cx + segHalf;
ctx.moveTo(leftX, cy - r);
ctx.lineTo(rightX, cy - r);
ctx.arc(rightX, cy, r, -Math.PI / 2, Math.PI / 2);
ctx.lineTo(leftX, cy + r);
ctx.arc(leftX, cy, r, Math.PI / 2, (Math.PI * 3) / 2);
ctx.closePath();
}
function getDangerShapeParts(shape, cx, cy, size, expand = 0) {
const s = Math.max(6, size);
const h = s * 0.5;
const kind = shape || 'rect';
if (kind === 'octagon') {
const he = Math.max(3, h + expand);
const ce = clamp(he * 0.58578644, 1.5, he * 0.88);
return {
kind: 'poly', shape: 'octagon', pts: [{ x: cx + he - ce, y: cy - he }, { x: cx + he, y: cy - he + ce }, { x: cx + he, y: cy + he - ce }, { x: cx + he - ce, y: cy + he }, { x: cx - he + ce, y: cy + he }, { x: cx - he, y: cy + he - ce },
{ x: cx - he, y: cy - he + ce }, { x: cx - he + ce, y: cy - he },], outerHalfW: he, outerHalfH: he, labelWidth: (he - ce) * 2 + ce * 0.55, labelHeight: he * 2, };
}
if (kind === 'diamond') {
const he = Math.max(3, h * 1.06 + expand * 1.41421356);
return {
kind: 'poly', shape: 'diamond', pts: [{ x: cx, y: cy - he }, { x: cx + he, y: cy }, { x: cx, y: cy + he }, { x: cx - he, y: cy },], outerHalfW: he, outerHalfH: he, labelWidth: he * 1.05, labelHeight: he * 1.05, };
}
if (kind === 'hexagon') {
const apothem = Math.max(3, h * 0.94 + expand);
const r = apothem / 0.8660254;
const pts = [];
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3;
pts.push({
x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, });
}
return {
kind: 'poly', shape: 'hexagon', pts, outerHalfW: r, outerHalfH: apothem, labelWidth: r * 1.42, labelHeight: apothem * 2, };
}
if (kind === 'stadium') {
const baseHalfW = h * 1.1;
const baseR = s * 0.33;
const segHalf = Math.max(0, baseHalfW - baseR);
const r = Math.max(0.9, baseR + expand);
return {
kind: 'stadium', shape: 'stadium', ax: cx - segHalf, ay: cy, bx: cx + segHalf, by: cy, segHalf, capR: r, outerHalfW: segHalf + r, outerHalfH: r, labelWidth: (segHalf + r * 0.72) * 2, labelHeight: r * 2, };
}
if (kind === 'split-pill') {
const baseHalfW = h * 1.04;
const baseR = s * 0.18;
const segHalf = Math.max(0, baseHalfW - baseR);
const offY = s * 0.305;
const r = Math.max(0.8, baseR + expand);
return {
kind: 'split-pill', shape: 'split-pill', segHalf, capR: r, offY, pills: [{ ax: cx - segHalf, ay: cy - offY, bx: cx + segHalf, by: cy - offY, capR: r }, { ax: cx - segHalf, ay: cy + offY, bx: cx + segHalf, by: cy + offY, capR: r },],
outerHalfW: segHalf + r, outerHalfH: offY + r, labelWidth: (segHalf + r * 0.65) * 2, labelHeight: r * 2, };
}
const he = Math.max(3, h + expand);
const radius = clamp(s * 0.06, 2.5, 13) + (expand > 0 ? expand * 0.3 : expand * 0.35);
const r = clamp(radius, 1.5, he);
return {
kind: 'rect', shape: 'rect', left: cx - he, top: cy - he, right: cx + he, bottom: cy + he, width: he * 2, height: he * 2, radius: r, outerHalfW: he, outerHalfH: he, labelWidth: he * 2, labelHeight: he * 2, };
}
function traceDangerShapePath(ctx, shape, cx, cy, size, expand = 0) {
const parts = getDangerShapeParts(shape, cx, cy, size, expand);
if (parts.kind === 'rect') {
traceRoundedRect(ctx, parts.left, parts.top, parts.width, parts.height, parts.radius);
return parts;
}
ctx.beginPath();
if (parts.kind === 'poly') {
const pts = parts.pts;
ctx.moveTo(pts[0].x, pts[0].y);
for (let i = 1; i < pts.length; i++) {
ctx.lineTo(pts[i].x, pts[i].y);
}
ctx.closePath();
} else if (parts.kind === 'stadium') {
addHorizontalCapsuleSubpath(ctx, cx, cy, parts.segHalf, parts.capR);
} else if (parts.kind === 'split-pill') {
for (const pill of parts.pills) {
addHorizontalCapsuleSubpath(ctx, cx, pill.ay, parts.segHalf, parts.capR);
}
}
return parts;
}
function drawDangerShape(ctx, shape, bounds, style = {}) {
const cx = bounds.cx !== undefined
? bounds.cx
: bounds.centerX !== undefined
? bounds.centerX
: (bounds.x || 0) + (bounds.width || 0) * 0.5;
const cy = bounds.cy !== undefined
? bounds.cy
: bounds.centerY !== undefined
? bounds.centerY
: (bounds.y || 0) + (bounds.height || 0) * 0.5;
const size = bounds.size !== undefined ? bounds.size : Math.min(bounds.width || 0, bounds.height || 0);
if (size <= 1) return;
const kind = shape || 'rect';
const pulse = style.pulse !== undefined ? style.pulse : 0.5;
const critical = style.critical !== undefined ? style.critical : 0;
const isActive = Boolean(style.isActive);
const growthProgress = style.growthProgress !== undefined ? style.growthProgress : 0;
const stripeOffset = style.stripeOffset || 0;
const stripeW = style.stripeWidth || CONFIG.DANGER_BOX.stripeWidth;
const showStripes = style.showStripes !== false;
const showLabel = style.showLabel !== false && size >= 40;
const warningRings = style.warningRings;
const strokeW = style.strokeWidth !== undefined ? style.strokeWidth : 2;
const borderW = style.borderWidth !== undefined
? style.borderWidth
: kind === 'split-pill'
? clamp(size * 0.068, 0.75, 14)
: clamp(size * CONFIG.DANGER_BOX.borderRatio, 1.1, CONFIG.DANGER_BOX.maxBorderPx);
if (warningRings && warningRings.length > 0) {
ctx.save();
for (const ring of warningRings) {
const easeOut = 1 - Math.pow(1 - ring.progress, 2);
const expandPx = easeOut * Math.max(24, size * 0.22);
const alpha = (1 - ring.progress) * 0.55;
traceDangerShapePath(ctx, kind, cx, cy, size, expandPx);
        ctx.strokeStyle = `rgba(255, ${Math.round(lerp(150, 52, ring.progress))}, 28, ${alpha.toFixed(3)})`;
ctx.lineWidth = lerp(2.6, 1.0, ring.progress);
ctx.stroke();
}
ctx.restore();
}
ctx.save();
    const glowColor = `rgb(255, ${Math.round(lerp(42, 159, pulse))}, ${Math.round(lerp(60, 28, pulse))})`;
const activeBoost = isActive ? 1.25 : 0.85;
const glowBlur = style.glowBlur !== undefined
? style.glowBlur
: (20 + pulse * 18 + growthProgress * 12 + critical * 14) * activeBoost;
if (kind === 'split-pill') {
const splitSpec = getDangerShapeParts('split-pill', cx, cy, size, 0);
const slitSpan = splitSpec.outerHalfW * 0.72;
ctx.save();
const slitGrad = ctx.createLinearGradient(cx - slitSpan, cy, cx + slitSpan, cy);
slitGrad.addColorStop(0, 'rgba(255, 62, 36, 0)');
      slitGrad.addColorStop(0.5, `rgba(255, ${Math.round(lerp(72, 168, pulse))}, 38, ${(0.42 + pulse * 0.28).toFixed(3)})`);
slitGrad.addColorStop(1, 'rgba(255, 62, 36, 0)');
ctx.strokeStyle = slitGrad;
ctx.lineWidth = Math.max(1.5, size * 0.025);
ctx.beginPath();
ctx.moveTo(cx - slitSpan, cy);
ctx.lineTo(cx + slitSpan, cy);
ctx.stroke();
ctx.restore();
}
ctx.save();
ctx.shadowColor = glowColor;
ctx.shadowBlur = glowBlur;
const outerParts = traceDangerShapePath(ctx, kind, cx, cy, size, 0);
    ctx.fillStyle = `rgba(255, 59, 48, ${(0.16 + critical * 0.08 * pulse).toFixed(3)})`;
ctx.fill();
ctx.restore();
traceDangerShapePath(ctx, kind, cx, cy, size, strokeW * 0.9);
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(56, 152, pulse))}, 28, ${(0.24 + pulse * 0.24 + critical * 0.2).toFixed(3)})`;
ctx.lineWidth = strokeW * 1.9 + critical * 2.2;
ctx.stroke();
ctx.save();
traceDangerShapePath(ctx, kind, cx, cy, size, 0);
ctx.clip();
const clipHalfW = outerParts.outerHalfW + 4;
const clipHalfH = outerParts.outerHalfH + 4;
ctx.fillStyle = '#0d0f17';
ctx.fillRect(cx - clipHalfW, cy - clipHalfH, clipHalfW * 2, clipHalfH * 2);
if (showStripes) {
const period = stripeW * 2;
const diagSpan = Math.max(clipHalfW, clipHalfH) * 2.2;
ctx.save();
ctx.translate(cx, cy);
ctx.rotate(-Math.PI / 4);
const rCol = Math.round(lerp(245, 255, pulse));
const gCol = Math.round(lerp(148, 190, pulse));
      ctx.fillStyle = `rgb(${rCol}, ${gCol}, 18)`;
const start = -diagSpan - period + (stripeOffset % period);
for (let pos = start; pos < diagSpan + period; pos += period) {
ctx.fillRect(pos, -diagSpan, stripeW, diagSpan * 2);
}
ctx.restore();
}
ctx.restore();
const insetParts = traceDangerShapePath(ctx, kind, cx, cy, size, -borderW);
const coreRad = Math.max(insetParts.outerHalfW, insetParts.outerHalfH) * 1.1;
const coreGradient = ctx.createRadialGradient(cx, cy, coreRad * 0.08, cx, cy, coreRad);
    coreGradient.addColorStop(0, `rgba(${Math.round(lerp(28, 56, pulse))}, 11, 16, 0.98)`);
coreGradient.addColorStop(1, '#090b12');
ctx.fillStyle = coreGradient;
ctx.fill();
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(72, 164, pulse))}, 34, ${(0.65 + pulse * 0.25).toFixed(3)})`;
ctx.lineWidth = Math.max(1, strokeW * 0.78);
ctx.stroke();
traceDangerShapePath(ctx, kind, cx, cy, size, 0);
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(78, 174, pulse))}, 38, ${(0.8 + pulse * 0.2).toFixed(3)})`;
ctx.lineWidth = strokeW;
ctx.stroke();
if (showLabel) {
const label = 'DANGER';
const maxTextWidth = Math.max(22, insetParts.labelWidth * 0.78);
const maxTextHeight = Math.max(10, insetParts.labelHeight * 0.62);
let fontSize = Math.min(maxTextHeight, Math.max(9.5, size * (kind === 'split-pill' ? 0.135 : 0.195)));
ctx.save();
      ctx.font = `900 ${fontSize.toFixed(2)}px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif`;
const measured = ctx.measureText(label).width;
if (measured > maxTextWidth && measured > 0) {
fontSize *= maxTextWidth / measured;
        ctx.font = `900 ${fontSize.toFixed(2)}px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif`;
}
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const textGlowG = Math.round(lerp(52, 159, pulse));
const textGlowB = Math.round(lerp(48, 28, pulse));
      ctx.shadowColor = `rgba(255, ${textGlowG}, ${textGlowB}, 0.92)`;
ctx.shadowBlur = 10 + pulse * 8;
if (kind === 'split-pill') {
const labelYTop = cy - insetParts.offY + fontSize * 0.03;
const labelYBot = cy + insetParts.offY + fontSize * 0.03;
ctx.fillStyle = '#fff3ea';
ctx.fillText(label, cx, labelYTop);
ctx.shadowBlur = 0;
ctx.fillStyle = '#ffffff';
ctx.fillText(label, cx, labelYTop);
const barW = maxTextWidth * 0.78;
const barH = Math.max(3, fontSize * 0.28);
        ctx.fillStyle = `rgba(255, ${Math.round(lerp(72, 178, pulse))}, 36, ${(0.58 + pulse * 0.34).toFixed(3)})`;
ctx.fillRect(cx - barW * 0.5, labelYBot - barH * 0.5, barW, barH);
} else {
ctx.fillStyle = '#fff3ea';
ctx.fillText(label, cx, cy + fontSize * 0.03);
ctx.shadowBlur = 0;
ctx.fillStyle = '#ffffff';
ctx.fillText(label, cx, cy + fontSize * 0.03);
}
ctx.restore();
}
ctx.restore();
}
function pointToConvexPolyDistance(px, py, pts) {
let inside = true;
let bestDistSq = Infinity;
let bestX = pts[0].x;
let bestY = pts[0].y;
const count = pts.length;
for (let i = 0; i < count; i++) {
const a = pts[i];
const b = pts[(i + 1) % count];
const abx = b.x - a.x;
const aby = b.y - a.y;
const apx = px - a.x;
const apy = py - a.y;
if (abx * apy - aby * apx < 0) { inside = false; }
const lenSq = abx * abx + aby * aby;
const t = lenSq > 1e-8 ? clamp((apx * abx + apy * aby) / lenSq, 0, 1) : 0;
const projX = a.x + t * abx;
const projY = a.y + t * aby;
const dx = px - projX;
const dy = py - projY;
const dSq = dx * dx + dy * dy;
if (dSq < bestDistSq) {
bestDistSq = dSq;
bestX = projX;
bestY = projY;
}
}
return {
dist: inside ? 0 : Math.sqrt(bestDistSq), closestX: bestX, closestY: bestY, inside, };
}
function pointToCapsuleDistance(px, py, ax, ay, bx, by, capR) {
const abx = bx - ax;
const aby = by - ay;
const lenSq = abx * abx + aby * aby;
const t = lenSq > 1e-8 ? clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1) : 0;
const projX = ax + t * abx;
const projY = ay + t * aby;
const dx = px - projX;
const dy = py - projY;
const centerDist = Math.hypot(dx, dy);
if (centerDist < 1e-6) {
return {
dist: 0, closestX: projX, closestY: projY - capR, inside: true, };
}
const nx = dx / centerDist;
const ny = dy / centerDist;
return {
dist: Math.max(0, centerDist - capR), closestX: projX + nx * capR, closestY: projY + ny * capR, inside: centerDist <= capR, };
}
function pointToDangerShapeDistance(px, py, shape, cx, cy, size) {
const parts = getDangerShapeParts(shape, cx, cy, size, 0);
if (parts.kind === 'rect') {
const r = parts.radius;
const coreLeft = parts.left + r;
const coreRight = parts.right - r;
const coreTop = parts.top + r;
const coreBottom = parts.bottom - r;
const coreInfo = pointToAABBDistance(px, py, coreLeft, coreTop, coreRight, coreBottom);
const dx = px - coreInfo.closestX;
const dy = py - coreInfo.closestY;
const len = Math.hypot(dx, dy);
if (len < 1e-6) {
const dL = Math.abs(px - parts.left);
const dR = Math.abs(parts.right - px);
const dT = Math.abs(py - parts.top);
const dB = Math.abs(parts.bottom - py);
const m = Math.min(dL, dR, dT, dB);
return {
dist: 0, closestX: m === dL ? parts.left : m === dR ? parts.right : px, closestY: m === dT ? parts.top : m === dB ? parts.bottom : py, inside: true, };
}
const nx = dx / len;
const ny = dy / len;
return {
dist: Math.max(0, len - r), closestX: coreInfo.closestX + nx * r, closestY: coreInfo.closestY + ny * r, inside: len <= r, };
}
if (parts.kind === 'poly') { return pointToConvexPolyDistance(px, py, parts.pts); }
if (parts.kind === 'stadium') { return pointToCapsuleDistance(px, py, parts.ax, parts.ay, parts.bx, parts.by, parts.capR); }
const p0 = pointToCapsuleDistance(px, py, parts.pills[0].ax, parts.pills[0].ay, parts.pills[0].bx, parts.pills[0].by, parts.capR);
const p1 = pointToCapsuleDistance(px, py, parts.pills[1].ax, parts.pills[1].ay, parts.pills[1].bx, parts.pills[1].by, parts.capR);
if (p0.inside || (!p1.inside && p0.dist <= p1.dist)) { return p0; }
return p1;
}
function checkCircleVsDangerShape(cxCircle, cyCircle, circleR, shape, cx, cy, size) {
const info = pointToDangerShapeDistance(cxCircle, cyCircle, shape, cx, cy, size);
if (info.inside || info.dist <= circleR) { return { x: info.closestX, y: info.closestY }; }
return null;
}
function isPointInDangerReserveZone(px, py, padDist, shape, cx, cy, size) {
const parts = getDangerShapeParts(shape, cx, cy, size, 0);
if (parts.kind === 'split-pill') {
const outer = pointToAABBDistance(px, py, cx - parts.outerHalfW, cy - parts.outerHalfH, cx + parts.outerHalfW, cy + parts.outerHalfH);
return outer.dist < padDist;
}
const info = pointToDangerShapeDistance(px, py, shape, cx, cy, size);
return info.inside || info.dist < padDist;
}
function rayConvexPolyIntersection(ox, oy, dx, dy, pts, maxDist, padRadius = 0) {
let tEnter = 0;
let tExit = maxDist;
const count = pts.length;
for (let i = 0; i < count; i++) {
const a = pts[i];
const b = pts[(i + 1) % count];
const ex = b.x - a.x;
const ey = b.y - a.y;
const eLen = Math.hypot(ex, ey);
if (eLen < 1e-8) continue;
const nx = ey / eLen;
const ny = -ex / eLen;
const num = nx * (ox - a.x) + ny * (oy - a.y) - padRadius;
const denom = nx * dx + ny * dy;
if (Math.abs(denom) < 1e-8) {
if (num > 0) return null;
} else {
const t = -num / denom;
if (denom < 0) {
if (t > tEnter) tEnter = t;
} else if (t < tExit) {
tExit = t;
}
if (tEnter > tExit) return null;
}
}
if (tExit >= 0 && tEnter <= maxDist) { return Math.max(0, tEnter); }
return null;
}
function rayHorizontalCapsuleIntersection(ox, oy, dx, dy, ax, ay, bx, capR, maxDist) {
if (pointToSegmentDistSq(ox, oy, ax, ay, bx, ay) <= capR * capR) { return 0; }
let best = maxDist + 1;
const tA = rayCircleIntersection(ox, oy, dx, dy, ax, ay, capR, maxDist);
if (tA !== null && tA < best) best = tA;
const tB = rayCircleIntersection(ox, oy, dx, dy, bx, ay, capR, maxDist);
if (tB !== null && tB < best) best = tB;
if (Math.abs(dy) > 1e-8) {
for (const edgeY of [ay - capR, ay + capR]) {
const t = (edgeY - oy) / dy;
if (t >= 0 && t <= maxDist && t < best) {
const hx = ox + t * dx;
if (hx >= ax && hx <= bx) { best = t; }
}
}
}
return best <= maxDist ? best : null;
}
function rayDangerShapeIntersection(ox, oy, dx, dy, shape, cx, cy, size, maxDist, padRadius = 0) {
const parts = getDangerShapeParts(shape, cx, cy, size, 0);
if (parts.kind === 'rect') {
return rayAABBIntersection(ox, oy, dx, dy, parts.left - padRadius, parts.top - padRadius, parts.right + padRadius, parts.bottom + padRadius, maxDist);
}
if (parts.kind === 'poly') { return rayConvexPolyIntersection(ox, oy, dx, dy, parts.pts, maxDist, padRadius); }
if (parts.kind === 'stadium') { return rayHorizontalCapsuleIntersection(ox, oy, dx, dy, parts.ax, parts.ay, parts.bx, parts.capR + padRadius, maxDist); }
let best = maxDist + 1;
for (const pill of parts.pills) {
const hitT = rayHorizontalCapsuleIntersection(ox, oy, dx, dy, pill.ax, pill.ay, pill.bx, parts.capR + padRadius, maxDist);
if (hitT !== null && hitT < best) best = hitT;
}
return best <= maxDist ? best : null;
}
class SoundManager {
constructor() {
this.ctx = null;
this.masterGain = null;
this.noiseBuffer = null;
this.muted = readStorageString(CONFIG.STORAGE.mutedKey, '0') === '1';
this.celebrationNodes = [];
this.lastUiHoverAt = 0;
this.ambienceDesired = false;
this.ambienceLevel = 0.45;
this.ambienceNode = null;
this.ambienceGain = null;
this.ambienceFilter = null;
this.ambiencePresence = null;
this.lobbyMusicEnabled = readStorageString(CONFIG.STORAGE.lobbyMusicEnabledKey, '1') !== '0';
const rawVol = Number.parseFloat(readStorageString(CONFIG.STORAGE.lobbyMusicVolumeKey, '0.88'));
this.lobbyMusicVolume = Number.isFinite(rawVol) ? clamp(rawVol, 0, 1) : 0.88;
this.lobbyMusicDesired = false;
this.lobbyMusicPlaying = false;
this.lobbyBusGain = null;
this.lobbyMixNode = null;
this.lobbyCompressor = null;
this.lobbyEchoDelay = null;
this.lobbyEchoDelayRight = null;
this.lobbyEchoSend = null;
this.lobby808Shaper = null;
this.lobby808Bus = null;
this.lobbyHatBuffer = null;
this.lobbySchedulerTimer = null; this.lobbyFadeStopTimer = null;
this.lobbyNextNoteTime = 0; this.lobbyStepIndex = 0;
this.gestureWoken = false; this._lobbyUnlockHandler = null;
}
preloadLobbyMusic() {
try { const ctx = this.ensureContext(); if (ctx) this.ensureLobbyBus(ctx); } catch (_) {}
}
_bindOneTimeLobbyUnlock() {
if (this._lobbyUnlockHandler || typeof window === 'undefined') return;
const onFirst = () => { this._clearOneTimeLobbyUnlock(); this.unlockAndStartLobbyIfReady(); };
this._lobbyUnlockHandler = onFirst;
const o = { capture: true, passive: true, once: true };
window.addEventListener('pointerdown', onFirst, o);
window.addEventListener('keydown', onFirst, o);
}
_clearOneTimeLobbyUnlock() {
if (!this._lobbyUnlockHandler || typeof window === 'undefined') return;
const fn = this._lobbyUnlockHandler; this._lobbyUnlockHandler = null;
window.removeEventListener('pointerdown', fn, true);
window.removeEventListener('keydown', fn, true);
}
ensureContext() {
if (this.ctx) return this.ctx;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
if (!AudioCtx) return null;
try {
this.ctx = new AudioCtx();
this.masterGain = this.ctx.createGain();
this.masterGain.gain.value = this.muted ? 0 : 0.52;
this.masterGain.connect(this.ctx.destination);
this.noiseBuffer = this.createNoiseBuffer(this.ctx, 1.5);
this.lobbyHatBuffer = this.createNoiseBuffer(this.ctx, 0.09);
this.ctx.addEventListener('statechange', () => {
if (this.ctx && this.ctx.state === 'running') {
if (this.lobbyMusicDesired) this.syncLobbyMusicState();
if (this.ambienceDesired) this.syncStadiumAmbienceState();
} });
} catch (_) {
this.ctx = null;
}
return this.ctx;
}
createSaturationCurve(drive = 3.2) {
const samples = 256;
const curve = new Float32Array(samples);
const norm = Math.tanh(drive) || 1;
for (let i = 0; i < samples; i++) {
const x = (i * 2) / (samples - 1) - 1;
curve[i] = Math.tanh(x * drive) / norm;
}
return curve;
}
ensureLobbyBus(ctx) {
if (!ctx || !this.masterGain) return null;
if (this.lobbyMixNode && this.lobbyBusGain) return this.lobbyMixNode;
try {
const compressor = ctx.createDynamicsCompressor();
compressor.threshold.setValueAtTime(-10, ctx.currentTime);
compressor.knee.setValueAtTime(12, ctx.currentTime);
compressor.ratio.setValueAtTime(4.2, ctx.currentTime);
compressor.attack.setValueAtTime(0.004, ctx.currentTime);
compressor.release.setValueAtTime(0.14, ctx.currentTime);
compressor.connect(this.masterGain);
const bus = ctx.createGain();
bus.gain.setValueAtTime(0.0001, ctx.currentTime);
bus.connect(compressor);
const mix = ctx.createGain();
mix.gain.setValueAtTime(1.0, ctx.currentTime);
mix.connect(bus);
const subIn = ctx.createGain();
subIn.gain.setValueAtTime(1.0, ctx.currentTime);
const shaper = ctx.createWaveShaper();
shaper.curve = this.createSaturationCurve(2.05);
shaper.oversample = '2x';
const subLP = ctx.createBiquadFilter();
subLP.type = 'lowpass';
subLP.Q.value = 0.7;
subLP.frequency.setValueAtTime(280, ctx.currentTime);
subIn.connect(shaper);
shaper.connect(subLP);
subLP.connect(mix);
const stepDur138 = 60 / 138 / 4;
const delayL = ctx.createDelay(1.0);
delayL.delayTime.value = stepDur138 * 3;
const delayR = ctx.createDelay(1.0);
delayR.delayTime.value = stepDur138 * 4;
const echoLpL = ctx.createBiquadFilter();
echoLpL.type = 'lowpass';
echoLpL.frequency.value = 1380;
const echoLpR = ctx.createBiquadFilter();
echoLpR.type = 'lowpass';
echoLpR.frequency.value = 1180;
const crossLR = ctx.createGain();
crossLR.gain.value = 0.24;
const crossRL = ctx.createGain();
crossRL.gain.value = 0.2;
delayL.connect(echoLpL);
echoLpL.connect(crossLR);
crossLR.connect(delayR);
delayR.connect(echoLpR);
echoLpR.connect(crossRL);
crossRL.connect(delayL);
if (typeof ctx.createStereoPanner === 'function') {
const panL = ctx.createStereoPanner();
panL.pan.value = -0.35;
const panR = ctx.createStereoPanner();
panR.pan.value = 0.35;
echoLpL.connect(panL);
panL.connect(mix);
echoLpR.connect(panR);
panR.connect(mix);
} else {
echoLpL.connect(mix);
echoLpR.connect(mix);
}
const echoSend = ctx.createGain();
echoSend.gain.value = 0.28;
echoSend.connect(delayL);
this.lobbyBusGain = bus;
this.lobbyCompressor = compressor;
this.lobbyMixNode = mix;
this.lobby808Shaper = shaper;
this.lobby808Bus = subIn;
this.lobbyEchoDelay = delayL;
this.lobbyEchoDelayRight = delayR;
this.lobbyEchoSend = echoSend;
return mix;
} catch (err) {
console.warn('[DANGER] Audio bus init warning:', err);
return null;
}
}
createNoiseBuffer(ctx, durationSec) {
const length = Math.floor(ctx.sampleRate * durationSec);
const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
const data = buffer.getChannelData(0);
for (let i = 0; i < length; i++) {
data[i] = Math.random() * 2 - 1;
}
return buffer;
}
unlock() {
this.unlockAndStartLobbyIfReady();
}
unlockAndStartLobbyIfReady() {
const ctx = this.ensureContext(); if (!ctx) return;
this.ensureLobbyBus(ctx);
if (ctx.state === 'suspended') {
if (!this.gestureWoken) {
this.gestureWoken = true;
try { const b = ctx.createBuffer(1, 1, ctx.sampleRate || 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(this.masterGain || ctx.destination); s.start(0); } catch (_) {}
}
try {
const p = ctx.resume();
if (p && typeof p.then === 'function') p.then(() => { this.startLobbyMusicIfReady(); this.syncStadiumAmbienceState(); }).catch(() => {});
} catch (_) {}
}
if (this.lobbyMusicDesired && !this.muted && this.lobbyMusicEnabled) this.startLobbyMusicIfReady();
if (this.ambienceDesired && !this.lobbyMusicDesired && !this.muted) this.syncStadiumAmbienceState();
}
setMuted(muted) {
this.muted = Boolean(muted);
writeStorageString(CONFIG.STORAGE.mutedKey, this.muted ? '1' : '0');
if (this.masterGain && this.ctx) { this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.52, this.ctx.currentTime, 0.02); }
this.syncLobbyMusicState();
this.syncStadiumAmbienceState();
}
toggleMute() {
this.unlock();
this.setMuted(!this.muted);
return this.muted;
}
setLobbyMusicEnabled(enabled) {
this.lobbyMusicEnabled = Boolean(enabled);
writeStorageString(CONFIG.STORAGE.lobbyMusicEnabledKey, this.lobbyMusicEnabled ? '1' : '0');
this.syncLobbyMusicState();
}
setLobbyMusicVolume(volume) {
this.lobbyMusicVolume = clamp(Number(volume) || 0, 0, 1);
writeStorageString(CONFIG.STORAGE.lobbyMusicVolumeKey, this.lobbyMusicVolume.toFixed(2));
if (this.lobbyBusGain && this.ctx && this.lobbyMusicPlaying && !this.muted) {
const now = this.ctx.currentTime;
const target = this.getLobbyTargetGain();
this.lobbyBusGain.gain.cancelScheduledValues(now);
this.lobbyBusGain.gain.setValueAtTime(Math.max(0.0001, this.lobbyBusGain.gain.value), now);
this.lobbyBusGain.gain.setTargetAtTime(target, now, 0.06);
}
}
getLobbyTargetGain() {
if (this.muted || !this.lobbyMusicEnabled) return 0.0001;
return Math.max(0.0001, this.lobbyMusicVolume * 1.04);
}
setLobbyMusicActive(active) {
this.lobbyMusicDesired = Boolean(active);
if (this.lobbyMusicDesired) {
this.setStadiumAmbienceActive(false);
this.syncLobbyMusicState();
} else { this.fadeOutAndStopLobbyMusic(); }
}
setStadiumAmbienceActive(active, intensity = 0.45) {
this.ambienceDesired = Boolean(active);
this.ambienceLevel = clamp(Number(intensity) || 0.45, 0, 1);
this.syncStadiumAmbienceState();
}
syncStadiumAmbienceState() {
const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
const shouldPlay = this.ambienceDesired && !this.lobbyMusicDesired && !this.muted && !hidden;
if (!shouldPlay) {
if (this.ambienceGain && this.ctx) {
try {
const now = this.ctx.currentTime;
this.ambienceGain.gain.cancelScheduledValues(now);
this.ambienceGain.gain.setTargetAtTime(0.0001, now, 0.14);
} catch (_) {}
}
if (this.ambienceNode) {
const old = this.ambienceNode; this.ambienceNode = null; this.ambienceGain = null; this.ambienceFilter = null; this.ambiencePresence = null;
try { old.stop(this.ctx ? this.ctx.currentTime + 0.3 : 0); } catch (_) {}
}
if (this.ambienceLfos) {
for (const lfo of this.ambienceLfos) { try { lfo.stop(this.ctx ? this.ctx.currentTime + 0.25 : 0); } catch (_) {} }
this.ambienceLfos = null;
}
return;
}
if (!this.canPlay() || !this.noiseBuffer) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
// Subtle, organically breathing stadium room tone (never a flat static drone!)
const targetGain = 0.018 + this.ambienceLevel * 0.022;
const targetFreq = 1080 + this.ambienceLevel * 380;
if (!this.ambienceNode) {
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(targetFreq, now); lp.Q.value = 0.6;
const bpBody = ctx.createBiquadFilter(); bpBody.type = 'bandpass'; bpBody.frequency.setValueAtTime(360, now); bpBody.Q.value = 0.9;
const bpAir = ctx.createBiquadFilter(); bpAir.type = 'bandpass'; bpAir.frequency.setValueAtTime(890, now); bpAir.Q.value = 1.1;
const gBody = ctx.createGain(); gBody.gain.setValueAtTime(0.82, now);
const gAir = ctx.createGain(); gAir.gain.setValueAtTime(0.32, now);
const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.setTargetAtTime(targetGain, now, 0.35);
// Organic slow breathing gain LFO + gentle formant frequency drift LFOs
const lfoG = ctx.createOscillator(), lfoGG = ctx.createGain();
lfoG.type = 'sine'; lfoG.frequency.setValueAtTime(0.21, now); lfoGG.gain.setValueAtTime(0.007, now);
lfoG.connect(lfoGG); lfoGG.connect(g.gain);
const lfoF1 = ctx.createOscillator(), lfoF1G = ctx.createGain();
lfoF1.type = 'sine'; lfoF1.frequency.setValueAtTime(0.14, now); lfoF1G.gain.setValueAtTime(72, now);
lfoF1.connect(lfoF1G); lfoF1G.connect(bpBody.frequency);
const lfoF2 = ctx.createOscillator(), lfoF2G = ctx.createGain();
lfoF2.type = 'sine'; lfoF2.frequency.setValueAtTime(0.11, now); lfoF2G.gain.setValueAtTime(115, now);
lfoF2.connect(lfoF2G); lfoF2G.connect(bpAir.frequency);
src.connect(bpBody); bpBody.connect(gBody); gBody.connect(lp);
src.connect(bpAir); bpAir.connect(gAir); gAir.connect(lp);
lp.connect(g); g.connect(this.masterGain);
src.start(now); lfoG.start(now); lfoF1.start(now); lfoF2.start(now);
this.ambienceNode = src; this.ambienceGain = g; this.ambienceFilter = lp; this.ambiencePresence = bpAir;
this.ambienceLfos = [lfoG, lfoF1, lfoF2];
} else {
this.ambienceGain.gain.setTargetAtTime(targetGain, now, 0.25);
this.ambienceFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
}
} catch (_) {}
}
duckStadiumAmbience(dipFactor = 0.28, recoverSec = 1.3) {
if (!this.ambienceGain || !this.ctx || !this.canPlay()) return;
try {
const now = this.ctx.currentTime;
const base = 0.018 + this.ambienceLevel * 0.022;
this.ambienceGain.gain.cancelScheduledValues(now);
this.ambienceGain.gain.setValueAtTime(Math.max(0.0001, base * dipFactor), now);
this.ambienceGain.gain.setTargetAtTime(base, now + 0.18, recoverSec * 0.45);
} catch (_) {}
}
syncLobbyMusicState() {
const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
const shouldPlay = this.lobbyMusicDesired && this.lobbyMusicEnabled && !this.muted && !hidden;
if (shouldPlay) {
const ctx = this.ensureContext(); if (!ctx) return;
this.ensureLobbyBus(ctx);
if (ctx.state === 'running') { this.startLobbyMusicIfReady(); return; }
this._bindOneTimeLobbyUnlock();
if (ctx.state === 'suspended') {
try { const p = ctx.resume(); if (p && typeof p.then === 'function') p.then(() => { this.startLobbyMusicIfReady(); }).catch(() => {}); } catch (_) {}
}
} else { this._clearOneTimeLobbyUnlock(); this.fadeOutAndStopLobbyMusic(); }
}
startLobbyMusicIfReady() {
const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
if (!this.lobbyMusicDesired || !this.lobbyMusicEnabled || this.muted || hidden) return false;
const ctx = this.ensureContext(); if (!ctx) return false;
const mix = this.ensureLobbyBus(ctx); if (!mix || !this.lobbyBusGain) return false;
if (ctx.state !== 'running') { this._bindOneTimeLobbyUnlock(); return false; }
this._clearOneTimeLobbyUnlock();
if (this.lobbyFadeStopTimer) { clearTimeout(this.lobbyFadeStopTimer); this.lobbyFadeStopTimer = null; }
if (this.lobbyMusicPlaying && this.lobbySchedulerTimer) return true;
if (this.lobbySchedulerTimer) { clearInterval(this.lobbySchedulerTimer); this.lobbySchedulerTimer = null; }
const now = ctx.currentTime, bus = this.lobbyBusGain;
this.lobbyMusicPlaying = true;
const target = this.getLobbyTargetGain(), currentGain = Math.max(0.0001, bus.gain.value);
bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(currentGain, now); bus.gain.linearRampToValueAtTime(target, now + 0.02);
this.lobbyStepIndex = 0; this.lobbyNextNoteTime = now + 0.01;
this.scheduleLobbyNotes();
this.lobbySchedulerTimer = window.setInterval(() => { this.scheduleLobbyNotes(); }, 25);
return true;
}
startOrFadeInLobbyMusic() {
return this.startLobbyMusicIfReady();
}
fadeOutAndStopLobbyMusic() {
if (this.lobbyFadeStopTimer) {
clearTimeout(this.lobbyFadeStopTimer);
this.lobbyFadeStopTimer = null;
}
if (!this.ctx || !this.lobbyBusGain) {
this.lobbyMusicPlaying = false;
if (this.lobbySchedulerTimer) {
clearInterval(this.lobbySchedulerTimer);
this.lobbySchedulerTimer = null;
}
return;
}
const wasPlaying = this.lobbyMusicPlaying;
this.lobbyMusicPlaying = false;
if (wasPlaying || this.lobbyBusGain.gain.value > 0.001) {
const now = this.ctx.currentTime;
const bus = this.lobbyBusGain;
const currentGain = Math.max(0.0001, bus.gain.value);
bus.gain.cancelScheduledValues(now);
bus.gain.setValueAtTime(currentGain, now);
bus.gain.linearRampToValueAtTime(0.0001, now + 0.3);
}
this.lobbyFadeStopTimer = window.setTimeout(() => {
this.lobbyFadeStopTimer = null;
if (!this.lobbyMusicPlaying && this.lobbySchedulerTimer) {
clearInterval(this.lobbySchedulerTimer);
this.lobbySchedulerTimer = null;
}
}, 340);
}
scheduleLobbyNotes() {
if (!this.ctx || !this.lobbyMusicPlaying) return;
if (this.ctx.state === 'suspended') {
this.ctx.resume().catch(() => {});
return;
}
if (this.ctx.state !== 'running') return;
const stepDur = 60 / 138 / 4;
const lookAhead = 0.14;
const now = this.ctx.currentTime;
if (this.lobbyNextNoteTime < now - 0.25) { this.lobbyNextNoteTime = now + 0.02; }
const n = {
F1: 43.65, G1: 49.0, Ab1: 51.91, Bb1: 58.27, C2: 65.41, Db2: 69.3, Eb2: 77.78, F2: 87.31, G2: 98.0, Ab2: 103.83, Bb2: 116.54, C3: 130.81, Db3: 138.59, Eb3: 155.56, F3: 174.61, G3: 196.0, Ab3: 207.65, Bb3: 233.08, C4: 261.63,
Db4: 277.18, Eb4: 311.13, F4: 349.23, G4: 392.0, Ab4: 415.3, Bb4: 466.16, C5: 523.25, Db5: 554.37, Eb5: 622.25, };
const chords = {
Fm: [n.F3, n.C4, n.Ab4], Db: [n.Db3, n.Ab3, n.F4], Eb: [n.Eb3, n.Bb3, n.G4], Cm: [n.C3, n.G3, n.Eb4], };
const motifs = {
Fm: {
0: { f: n.F4, h: n.Ab4, d: 3.4 }, 3: { f: n.Ab4, h: n.C5, d: 3.2 }, 6: { f: n.G4, h: n.Bb4, d: 3.4 }, 10: { f: n.F4, h: n.C5, d: 2.4 }, 12: { f: n.C5, h: n.Ab4, d: 2.4 }, 14: { f: n.Ab4, h: n.F4, d: 2.8 }, }, Db: {
0: { f: n.F4, h: n.Ab4, d: 3.4 }, 3: { f: n.Ab4, h: n.Db5, d: 3.2 }, 6: { f: n.G4, h: n.Eb4, d: 3.4 }, 10: { f: n.F4, h: n.Db4, d: 2.4 }, 12: { f: n.Db5, h: n.Ab4, d: 2.4 }, 14: { f: n.Ab4, h: n.F4, d: 2.8 }, }, Eb: {
0: { f: n.G4, h: n.Bb4, d: 3.4 }, 3: { f: n.Bb4, h: n.Eb5, d: 3.2 }, 6: { f: n.Ab4, h: n.F4, d: 3.4 }, 10: { f: n.G4, h: n.Eb4, d: 2.4 }, 12: { f: n.Eb5, h: n.Bb4, d: 2.4 }, 14: { f: n.Bb4, h: n.G4, d: 2.8 }, }, Cm: {
0: { f: n.G4, h: n.Eb4, d: 3.4 }, 3: { f: n.F4, h: n.Ab4, d: 3.2 }, 6: { f: n.Eb4, h: n.C4, d: 3.4 }, 10: { f: n.C4, h: n.G4, d: 3.0 }, 12: { f: n.G4, h: n.Eb4, d: 2.2 }, 14: { f: n.Eb4, h: n.C4, d: 2.4 }, }, };
const subDrop1 = {
Fm: {
0: { f: n.F2, d: 5.6, lvl: 1.0 }, 6: { f: n.F2, d: 3.6, g: n.C3, gs: 0.42, gd: 0.14, lvl: 0.9 }, 10: { f: n.F1, d: 3.6, g: n.F2, gs: 0.36, gd: 0.15, lvl: 0.94 }, 14: { f: n.F2, d: 1.85, g: n.Eb2, gs: 0.36, gd: 0.1, lvl: 0.86 }, },
Db: {
0: { f: n.Db2, d: 5.6, lvl: 1.0 }, 6: { f: n.Db2, d: 3.6, g: n.Ab2, gs: 0.44, gd: 0.14, lvl: 0.9 }, 10: { f: n.Db2, d: 3.6, g: n.Db3, gs: 0.34, gd: 0.15, lvl: 0.94 }, 14: { f: n.Ab1, d: 1.85, g: n.Db2, gs: 0.36, gd: 0.1, lvl: 0.86 },
}, Eb: {
0: { f: n.Eb2, d: 5.6, lvl: 1.0 }, 6: { f: n.Eb2, d: 3.6, g: n.Bb2, gs: 0.42, gd: 0.14, lvl: 0.9 }, 10: { f: n.Eb2, d: 3.6, g: n.Eb3, gs: 0.34, gd: 0.15, lvl: 0.94 }, 14: { f: n.Bb1, d: 1.85, g: n.Eb2, gs: 0.38, gd: 0.1, lvl: 0.86 },
}, Cm: {
0: { f: n.C2, d: 5.6, lvl: 1.0 }, 6: { f: n.C2, d: 3.6, g: n.G2, gs: 0.42, gd: 0.14, lvl: 0.9 }, 10: { f: n.C2, d: 3.6, g: n.C3, gs: 0.34, gd: 0.15, lvl: 0.95 }, 14: { f: n.G1, d: 1.85, g: n.C2, gs: 0.38, gd: 0.1, lvl: 0.88 }, }, };
const subDrop2 = {
Fm: {
0: { f: n.F2, d: 2.8, lvl: 1.06 }, 3: { f: n.F2, d: 2.7, g: n.C3, gs: 0.38, gd: 0.12, lvl: 0.92 }, 6: { f: n.F1, d: 3.6, g: n.F2, gs: 0.4, gd: 0.14, lvl: 1.0 }, 10: { f: n.F2, d: 2.7, g: n.Ab2, gs: 0.32, gd: 0.12, lvl: 0.94 },
13: { f: n.F2, d: 2.8, g: n.Eb2, gs: 0.42, gd: 0.13, lvl: 0.92 }, }, Db: {
0: { f: n.Db2, d: 2.8, lvl: 1.06 }, 3: { f: n.Ab1, d: 2.7, g: n.Db2, gs: 0.4, gd: 0.12, lvl: 0.92 }, 6: { f: n.Db2, d: 3.6, g: n.Db3, gs: 0.36, gd: 0.14, lvl: 0.98 }, 10: { f: n.Db2, d: 2.7, g: n.Ab2, gs: 0.32, gd: 0.12, lvl: 0.94 },
13: { f: n.Db2, d: 2.8, g: n.Eb2, gs: 0.42, gd: 0.13, lvl: 0.92 }, }, Eb: {
0: { f: n.Eb2, d: 2.8, lvl: 1.06 }, 3: { f: n.Bb1, d: 2.7, g: n.Eb2, gs: 0.4, gd: 0.12, lvl: 0.92 }, 6: { f: n.Eb2, d: 3.6, g: n.Eb3, gs: 0.36, gd: 0.14, lvl: 0.98 }, 10: { f: n.Eb2, d: 2.7, g: n.Bb2, gs: 0.32, gd: 0.12, lvl: 0.94 },
13: { f: n.Eb2, d: 2.8, g: n.C2, gs: 0.44, gd: 0.13, lvl: 0.92 }, }, Cm: {
0: { f: n.C2, d: 2.8, lvl: 1.06 }, 3: { f: n.C2, d: 2.7, g: n.G2, gs: 0.36, gd: 0.12, lvl: 0.94 }, 6: { f: n.C2, d: 3.6, g: n.C3, gs: 0.36, gd: 0.14, lvl: 0.98 }, 10: { f: n.G1, d: 1.55, g: n.C2, gs: 0.3, gd: 0.08, lvl: 0.92 }, }, };
const barChordNames = ['Fm', 'Cm', 'Fm', 'Db', 'Eb', 'Cm', 'Db', 'Eb', 'Fm', 'Db', 'Eb', 'Cm',];
const hatAccents = { 0: 0.88, 3: 0.72, 6: 0.8, 8: 0.62, 11: 0.78, 14: 0.74 };
const hatGhosts = new Set([2, 5, 10, 12]);
while (this.lobbyNextNoteTime < this.ctx.currentTime + lookAhead) {
const barIdx = Math.floor(this.lobbyStepIndex / 16) % 12;
const stepInBar = this.lobbyStepIndex % 16;
const chordKey = barChordNames[barIdx];
const t = this.lobbyNextNoteTime;
const isBuild = barIdx <= 1;
const isDrop1 = barIdx >= 2 && barIdx <= 5;
const isBreather = barIdx === 6 || barIdx === 7;
const isDrop2 = barIdx >= 8;
const isDrop = isDrop1 || isDrop2;
const isDrop2FillBar = barIdx === 11;
if (stepInBar === 0) {
const padVel = isBreather ? 0.95 : isBuild ? 0.75 : isDrop2 ? 0.78 : 0.68;
const padBright = isBuild ? (barIdx === 0 ? 0.78 : 1.05) : isBreather ? 0.92 : 1.0;
const immediatePad = barIdx === 0;
this.triggerWarmPad(this.ctx, t, chords[chordKey], stepDur * 16, padVel, padBright, immediatePad);
}
if (barIdx === 0 && stepInBar === 0) {
this.triggerWarmRiser(this.ctx, t, stepDur * 31.6, 0.055);
} else if (barIdx === 7 && stepInBar === 0) {
this.triggerWarmRiser(this.ctx, t, stepDur * 15.6, 0.052);
}
const hookEv = motifs[chordKey][stepInBar];
if (hookEv && (!isDrop2FillBar || stepInBar <= 10)) {
let hookCutoff = 2150;
let hookVel = 0.95;
if (isBuild) {
const buildProgress = (barIdx * 16 + stepInBar) / 30;
hookCutoff = 1100 + buildProgress * 920;
hookVel = 0.76 + buildProgress * 0.16;
} else if (isBreather) {
hookCutoff = 1950;
hookVel = 0.92;
} else if (isDrop2) {
hookCutoff = 2350;
hookVel = 1.05;
}
const harmonyFreq = isDrop2 ? hookEv.h : 0;
this.triggerCleanHook(this.ctx, t, hookEv.f, stepDur * hookEv.d, hookVel, hookCutoff, harmonyFreq);
}
if (isDrop) {
const subMap = isDrop1 ? subDrop1[chordKey] : subDrop2[chordKey];
const subEv = subMap[stepInBar];
if (subEv) { this.triggerClean808(this.ctx, t, subEv.f, stepDur * subEv.d, subEv.g || 0, subEv.gs || 0.4, subEv.gd || 0.14, subEv.lvl || 1.0); }
const hasKick = stepInBar === 0 || (barIdx % 2 === 0
? stepInBar === 3 || stepInBar === 10 || (isDrop2 && stepInBar === 14)
: stepInBar === 6 || stepInBar === 10 || (!isDrop2FillBar && stepInBar === 14));
if (hasKick) {
const kickVel = (stepInBar === 0 ? 1.0 : 0.88) * (isDrop2 ? 1.08 : 1.0);
this.triggerDrillKick(this.ctx, t, kickVel);
}
}
if (isBuild) {
if (barIdx === 1 && (stepInBar === 12 || stepInBar === 13 || stepInBar === 14)) {
this.triggerDrillSnare(this.ctx, t, 0.38 + (stepInBar - 12) * 0.14, true);
}
} else if (isBreather) {
if (barIdx === 7 && (stepInBar === 14 || stepInBar === 15)) { this.triggerDrillSnare(this.ctx, t, stepInBar === 15 ? 0.65 : 0.42, true); }
} else if (isDrop) {
if (stepInBar === 8) {
this.triggerDrillSnare(this.ctx, t, isDrop2 ? 1.05 : 0.96, false);
} else if (barIdx % 2 === 0) {
if (stepInBar === 14 || (isDrop2 && stepInBar === 6)) { this.triggerDrillSnare(this.ctx, t, stepInBar === 14 ? 0.56 : 0.4, true); }
} else if (!isDrop2FillBar) {
if (stepInBar === 6 || stepInBar === 11) { this.triggerDrillSnare(this.ctx, t, stepInBar === 11 ? 0.6 : 0.44, true); }
if (barIdx === 5 && (stepInBar === 14 || stepInBar === 15)) { this.triggerDrillSnare(this.ctx, t, stepInBar === 15 ? 0.66 : 0.45, true); }
} else if (stepInBar === 6 || stepInBar === 11) {
this.triggerDrillSnare(this.ctx, t, stepInBar === 11 ? 0.58 : 0.44, true);
}
}
if (isBuild) {
if (hatAccents[stepInBar]) {
const buildProgress = (barIdx * 16 + stepInBar) / 31;
const hatVel = hatAccents[stepInBar] * (0.44 + buildProgress * 0.34);
const isOpen = barIdx === 1 && stepInBar === 14;
if (!(barIdx === 1 && stepInBar === 14)) { this.triggerDrillHiHat(this.ctx, t, hatVel, isOpen); }
}
} else if (isBreather) {
if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14) { this.triggerDrillHiHat(this.ctx, t, 0.36, false); }
} else if (isDrop && (!isDrop2FillBar || stepInBar < 12)) {
const dropBoost = isDrop2 ? 1.08 : 0.94;
if (hatAccents[stepInBar]) {
const isOpen = (barIdx % 2 === 0 && stepInBar === 14 && isDrop2) || (barIdx % 2 === 1 && stepInBar === 2);
this.triggerDrillHiHat(this.ctx, t, hatAccents[stepInBar] * dropBoost, isOpen);
} else if (hatGhosts.has(stepInBar)) {
const ghostVel = (stepInBar === 2 && barIdx % 2 === 1 ? 0.68 : 0.34) * dropBoost;
const isOpen = stepInBar === 2 && barIdx % 2 === 1;
this.triggerDrillHiHat(this.ctx, t, ghostVel, isOpen);
}
if (barIdx % 2 === 1 && stepInBar === 4) {
const tripStep = (stepDur * 2) / 3;
this.triggerDrillHiHat(this.ctx, t, 0.38 * dropBoost, false);
this.triggerDrillHiHat(this.ctx, t + tripStep, 0.56 * dropBoost, false);
this.triggerDrillHiHat(this.ctx, t + tripStep * 2, 0.74 * dropBoost, false);
} else if (isDrop2 && (barIdx === 8 || barIdx === 9) && stepInBar === 10) {
const subTrip = stepDur / 3;
this.triggerDrillHiHat(this.ctx, t + subTrip, 0.48, false);
this.triggerDrillHiHat(this.ctx, t + subTrip * 2, 0.68, false);
} else if (isDrop2 && barIdx === 10 && stepInBar === 12) {
const fastTrip = stepDur / 1.5;
this.triggerDrillHiHat(this.ctx, t + fastTrip * 0.5, 0.48, false);
this.triggerDrillHiHat(this.ctx, t + fastTrip, 0.66, false);
this.triggerDrillHiHat(this.ctx, t + fastTrip * 1.5, 0.82, false);
}
}
if (isDrop2FillBar && stepInBar >= 12) {
if (stepInBar === 12) {
this.triggerDrillSnare(this.ctx, t, 0.58, true);
this.triggerDrillHiHat(this.ctx, t, 0.64, false);
} else if (stepInBar === 13) {
this.triggerDrillSnare(this.ctx, t, 0.66, true);
this.triggerDrillHiHat(this.ctx, t + stepDur * 0.5, 0.54, false);
} else if (stepInBar === 14) {
const trip = (stepDur * 2) / 3;
this.triggerDrillSnare(this.ctx, t, 0.64, false);
this.triggerDrillSnare(this.ctx, t + trip, 0.78, false);
this.triggerDrillSnare(this.ctx, t + trip * 2, 0.94, false);
this.triggerDrillHiHat(this.ctx, t + trip, 0.74, false);
this.triggerDrillHiHat(this.ctx, t + trip * 2, 0.92, true);
}
}
this.lobbyNextNoteTime += stepDur;
this.lobbyStepIndex = (this.lobbyStepIndex + 1) % 192;
}
}
triggerWarmPad(ctx, startTime, chordFreqs, durSec, velocity = 0.8, brightness = 1.0, isImmediateStart = false
) {
const mix = this.lobbyMixNode;
if (!mix) return;
const filter = ctx.createBiquadFilter();
filter.type = 'lowpass';
filter.Q.value = 0.7;
filter.frequency.setValueAtTime(340 * brightness, startTime);
filter.frequency.linearRampToValueAtTime(680 * brightness, startTime + durSec * 0.55);
filter.frequency.linearRampToValueAtTime(390 * brightness, startTime + durSec);
const attack = isImmediateStart ? 0.015 : 0.2;
const peak = 0.062 * velocity;
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.linearRampToValueAtTime(peak, startTime + attack);
env.gain.setValueAtTime(peak * 0.9, startTime + Math.max(attack + 0.05, durSec - 0.14));
env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec + 0.16);
filter.connect(env);
env.connect(mix);
for (const freq of chordFreqs) {
const tri = ctx.createOscillator();
tri.type = 'triangle';
tri.frequency.setValueAtTime(freq, startTime);
tri.connect(filter);
tri.start(startTime);
tri.stop(startTime + durSec + 0.18);
for (const detune of [-5, 5]) {
const warm = ctx.createOscillator();
warm.type = 'sawtooth';
warm.frequency.setValueAtTime(freq, startTime);
warm.detune.setValueAtTime(detune, startTime);
const warmGain = ctx.createGain();
warmGain.gain.value = 0.13;
warm.connect(warmGain);
warmGain.connect(filter);
warm.start(startTime);
warm.stop(startTime + durSec + 0.18);
}
}
}
triggerWarmRiser(ctx, startTime, durSec, peakGain = 0.055) {
const mix = this.lobbyMixNode;
const buf = this.noiseBuffer;
if (!mix || !buf) return;
const noise = ctx.createBufferSource();
noise.buffer = buf;
noise.loop = true;
const filter = ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.Q.value = 1.45;
filter.frequency.setValueAtTime(480, startTime);
filter.frequency.exponentialRampToValueAtTime(2250, startTime + durSec * 0.96);
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.exponentialRampToValueAtTime(peakGain, startTime + durSec * 0.9);
env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);
noise.connect(filter);
filter.connect(env);
env.connect(mix);
noise.start(startTime);
noise.stop(startTime + durSec + 0.02);
}
triggerCleanHook(ctx, startTime, freq, durSec = 0.38, velocity = 0.95, cutoffHz = 2150, harmonyFreq = 0
) {
const mix = this.lobbyMixNode;
if (!mix) return;
const filter = ctx.createBiquadFilter();
filter.type = 'lowpass';
filter.Q.value = 0.9;
filter.frequency.setValueAtTime(cutoffHz, startTime);
filter.frequency.exponentialRampToValueAtTime(440, startTime + durSec);
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.linearRampToValueAtTime(0.115 * velocity, startTime + 0.012);
env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);
for (const detune of [-3.5, 3.5]) {
const tri = ctx.createOscillator();
tri.type = 'triangle';
tri.frequency.setValueAtTime(freq, startTime);
tri.detune.setValueAtTime(detune, startTime);
const triGain = ctx.createGain();
triGain.gain.value = 0.45;
tri.connect(triGain);
triGain.connect(filter);
tri.start(startTime);
tri.stop(startTime + durSec + 0.03);
}
const subBody = ctx.createOscillator();
subBody.type = 'sine';
subBody.frequency.setValueAtTime(freq, startTime);
const bodyGain = ctx.createGain();
bodyGain.gain.value = 0.42;
subBody.connect(bodyGain);
bodyGain.connect(filter);
subBody.start(startTime);
subBody.stop(startTime + durSec + 0.03);
const bellAttack = ctx.createOscillator();
bellAttack.type = 'sine';
bellAttack.frequency.setValueAtTime(freq * 2, startTime);
const bellEnv = ctx.createGain();
bellEnv.gain.setValueAtTime(0.0001, startTime);
bellEnv.gain.linearRampToValueAtTime(0.14, startTime + 0.008);
bellEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);
bellAttack.connect(bellEnv);
bellEnv.connect(filter);
bellAttack.start(startTime);
bellAttack.stop(startTime + 0.14);
if (harmonyFreq > 0) {
const harm = ctx.createOscillator();
harm.type = 'triangle';
harm.frequency.setValueAtTime(harmonyFreq, startTime);
const harmGain = ctx.createGain();
harmGain.gain.value = 0.34;
harm.connect(harmGain);
harmGain.connect(filter);
harm.start(startTime);
harm.stop(startTime + durSec + 0.03);
}
filter.connect(env);
env.connect(mix);
if (this.lobbyEchoSend) { env.connect(this.lobbyEchoSend); }
}
triggerClean808(ctx, startTime, freq, durSec, glideToFreq = 0, glideStartFrac = 0.4, glideDurSec = 0.14, level = 1.0
) {
const targetBus = this.lobby808Bus || this.lobbyMixNode;
if (!targetBus) return;
const punchDur = Math.min(0.022, durSec * 0.22);
const punchFreq = Math.min(165, Math.max(freq * 1.45, freq + 24));
const osc = ctx.createOscillator();
osc.type = 'sine';
osc.frequency.setValueAtTime(punchFreq, startTime);
osc.frequency.exponentialRampToValueAtTime(freq, startTime + punchDur);
const warmOsc = ctx.createOscillator();
warmOsc.type = 'sine';
warmOsc.frequency.setValueAtTime(punchFreq * 2, startTime);
warmOsc.frequency.exponentialRampToValueAtTime(freq * 2, startTime + punchDur);
if (glideToFreq > 0 && glideToFreq !== freq && durSec > 0.12) {
const gStart = Math.max(startTime + punchDur + 0.008, startTime + durSec * glideStartFrac);
const gEnd = Math.min(startTime + durSec - 0.012, gStart + glideDurSec);
if (gEnd > gStart + 0.01) {
osc.frequency.setValueAtTime(freq, gStart);
osc.frequency.exponentialRampToValueAtTime(glideToFreq, gEnd);
warmOsc.frequency.setValueAtTime(freq * 2, gStart);
warmOsc.frequency.exponentialRampToValueAtTime(glideToFreq * 2, gEnd);
}
}
const warmGain = ctx.createGain();
warmGain.gain.value = 0.14;
const peak = 0.36 * level;
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.linearRampToValueAtTime(peak, startTime + 0.016);
env.gain.setValueAtTime(peak * 0.88, startTime + Math.max(0.04, durSec - 0.055));
env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);
osc.connect(env);
warmOsc.connect(warmGain);
warmGain.connect(env);
env.connect(targetBus);
osc.start(startTime);
warmOsc.start(startTime);
osc.stop(startTime + durSec + 0.02);
warmOsc.stop(startTime + durSec + 0.02);
}
triggerDrillKick(ctx, startTime, velocity = 1.0) {
const mix = this.lobbyMixNode;
if (!mix) return;
const osc = ctx.createOscillator();
osc.type = 'sine';
osc.frequency.setValueAtTime(148, startTime);
osc.frequency.exponentialRampToValueAtTime(47, startTime + 0.062);
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.linearRampToValueAtTime(0.42 * velocity, startTime + 0.004);
env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.15);
const clickOsc = ctx.createOscillator();
clickOsc.type = 'triangle';
clickOsc.frequency.setValueAtTime(220, startTime);
clickOsc.frequency.exponentialRampToValueAtTime(72, startTime + 0.018);
const clickEnv = ctx.createGain();
clickEnv.gain.setValueAtTime(0.0001, startTime);
clickEnv.gain.linearRampToValueAtTime(0.12 * velocity, startTime + 0.002);
clickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.022);
osc.connect(env);
clickOsc.connect(clickEnv);
env.connect(mix);
clickEnv.connect(mix);
osc.start(startTime);
clickOsc.start(startTime);
osc.stop(startTime + 0.165);
clickOsc.stop(startTime + 0.03);
}
triggerDrillSnare(ctx, startTime, intensity = 1.0, isRim = false) {
const mix = this.lobbyMixNode;
const buf = this.lobbyHatBuffer || this.noiseBuffer;
if (!mix) return;
const body = ctx.createOscillator();
body.type = 'triangle';
body.frequency.setValueAtTime(isRim ? 420 : 208, startTime);
body.frequency.exponentialRampToValueAtTime(isRim ? 210 : 118, startTime + (isRim ? 0.04 : 0.072));
const bodyEnv = ctx.createGain();
bodyEnv.gain.setValueAtTime(0.0001, startTime);
bodyEnv.gain.linearRampToValueAtTime((isRim ? 0.11 : 0.17) * intensity, startTime + 0.003);
bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + (isRim ? 0.05 : 0.088));
body.connect(bodyEnv);
bodyEnv.connect(mix);
if (isRim && this.lobbyEchoSend) { bodyEnv.connect(this.lobbyEchoSend); }
body.start(startTime);
body.stop(startTime + (isRim ? 0.06 : 0.1));
if (buf) {
const noise = ctx.createBufferSource();
noise.buffer = buf;
const bp = ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.setValueAtTime(isRim ? 2650 : 2050, startTime);
bp.Q.value = isRim ? 1.55 : 1.0;
const dur = isRim ? 0.042 : 0.11;
const peak = (isRim ? 0.068 : 0.135) * intensity;
const nEnv = ctx.createGain();
nEnv.gain.setValueAtTime(0.0001, startTime);
nEnv.gain.linearRampToValueAtTime(peak, startTime + 0.003);
nEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
noise.connect(bp);
bp.connect(nEnv);
nEnv.connect(mix);
if (!isRim && this.lobbyEchoSend) { nEnv.connect(this.lobbyEchoSend); }
noise.start(startTime);
noise.stop(startTime + dur + 0.015);
}
}
triggerDrillHiHat(ctx, startTime, velocity = 0.85, isOpen = false) {
const mix = this.lobbyMixNode;
const buf = this.lobbyHatBuffer || this.noiseBuffer;
if (!mix || !buf) return;
const noise = ctx.createBufferSource();
noise.buffer = buf;
if (isOpen) noise.loop = true;
const filter = ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.frequency.setValueAtTime(isOpen ? 6600 : 7800, startTime);
filter.Q.value = isOpen ? 1.25 : 0.9;
const dur = isOpen ? 0.092 : 0.025;
const peak = (isOpen ? 0.065 : 0.052) * velocity;
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, startTime);
env.gain.linearRampToValueAtTime(peak, startTime + 0.002);
env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
noise.connect(filter);
filter.connect(env);
env.connect(mix);
noise.start(startTime);
noise.stop(startTime + dur + 0.015);
}
sfxHover() {
if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
if (nowMs - this.lastUiHoverAt < 60) return;
this.lastUiHoverAt = nowMs;
const ctx = this.ctx;
const now = ctx.currentTime;
const filter = ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.frequency.setValueAtTime(1650, now);
filter.Q.value = 1.45;
const tick = ctx.createOscillator();
tick.type = 'triangle';
tick.frequency.setValueAtTime(1480, now);
tick.frequency.exponentialRampToValueAtTime(640, now + 0.026);
const env = ctx.createGain();
env.gain.setValueAtTime(0.0001, now);
env.gain.linearRampToValueAtTime(0.15, now + 0.003);
env.gain.exponentialRampToValueAtTime(0.0001, now + 0.029);
tick.connect(filter);
filter.connect(env);
env.connect(this.masterGain);
tick.start(now);
tick.stop(now + 0.032);
const buf = this.lobbyHatBuffer || this.noiseBuffer;
if (buf) {
const clickNoise = ctx.createBufferSource();
clickNoise.buffer = buf;
const hp = ctx.createBiquadFilter();
hp.type = 'bandpass';
hp.frequency.setValueAtTime(2700, now);
hp.Q.value = 1.8;
const nEnv = ctx.createGain();
nEnv.gain.setValueAtTime(0.0001, now);
nEnv.gain.linearRampToValueAtTime(0.065, now + 0.002);
nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
clickNoise.connect(hp);
hp.connect(nEnv);
nEnv.connect(this.masterGain);
clickNoise.start(now);
clickNoise.stop(now + 0.022);
}
}
sfxClick() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const body = ctx.createOscillator();
body.type = 'sine';
body.frequency.setValueAtTime(760, now);
body.frequency.exponentialRampToValueAtTime(340, now + 0.052);
const bodyGain = ctx.createGain();
bodyGain.gain.setValueAtTime(0.0001, now);
bodyGain.gain.linearRampToValueAtTime(0.24, now + 0.004);
bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
const sheen = ctx.createOscillator();
sheen.type = 'triangle';
sheen.frequency.setValueAtTime(1480, now);
sheen.frequency.exponentialRampToValueAtTime(920, now + 0.028);
const sheenGain = ctx.createGain();
sheenGain.gain.setValueAtTime(0.0001, now);
sheenGain.gain.linearRampToValueAtTime(0.09, now + 0.002);
sheenGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
body.connect(bodyGain);
sheen.connect(sheenGain);
bodyGain.connect(this.masterGain);
sheenGain.connect(this.masterGain);
body.start(now);
sheen.start(now);
body.stop(now + 0.064);
sheen.stop(now + 0.036);
}
sfxMapSelect() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const notes = [{ freq: 698.46, delay: 0, dur: 0.13, peak: 0.24 }, { freq: 1046.5, delay: 0.062, dur: 0.17, peak: 0.26 },];
for (const note of notes) {
const start = now + note.delay;
const osc = ctx.createOscillator();
osc.type = 'triangle';
osc.frequency.setValueAtTime(note.freq, start);
const gain = ctx.createGain();
gain.gain.setValueAtTime(0.0001, start);
gain.gain.linearRampToValueAtTime(note.peak, start + 0.007);
gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + note.dur + 0.015);
}
const shimmer = ctx.createOscillator();
shimmer.type = 'sine';
shimmer.frequency.setValueAtTime(2093.0, now + 0.062);
const shimGain = ctx.createGain();
shimGain.gain.setValueAtTime(0.0001, now + 0.062);
shimGain.gain.linearRampToValueAtTime(0.07, now + 0.07);
shimGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
shimmer.connect(shimGain);
shimGain.connect(this.masterGain);
shimmer.start(now + 0.062);
shimmer.stop(now + 0.2);
}
sfxPlayConfirm() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const sub = ctx.createOscillator();
sub.type = 'sine';
sub.frequency.setValueAtTime(138, now);
sub.frequency.exponentialRampToValueAtTime(56, now + 0.095);
const subGain = ctx.createGain();
subGain.gain.setValueAtTime(0.0001, now);
subGain.gain.linearRampToValueAtTime(0.3, now + 0.006);
subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);
sub.connect(subGain);
subGain.connect(this.masterGain);
sub.start(now);
sub.stop(now + 0.14);
const lp = ctx.createBiquadFilter();
lp.type = 'lowpass';
lp.Q.value = 1.6;
lp.frequency.setValueAtTime(480, now);
lp.frequency.exponentialRampToValueAtTime(2400, now + 0.14);
const synth = ctx.createOscillator();
synth.type = 'sawtooth';
synth.frequency.setValueAtTime(130.81, now);
synth.frequency.exponentialRampToValueAtTime(261.63, now + 0.125);
const synthGain = ctx.createGain();
synthGain.gain.setValueAtTime(0.0001, now);
synthGain.gain.linearRampToValueAtTime(0.24, now + 0.012);
synthGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
synth.connect(lp);
lp.connect(synthGain);
synthGain.connect(this.masterGain);
synth.start(now);
synth.stop(now + 0.25);
const lockPing = ctx.createOscillator();
lockPing.type = 'triangle';
lockPing.frequency.setValueAtTime(523.25, now + 0.105);
const pingGain = ctx.createGain();
pingGain.gain.setValueAtTime(0.0001, now + 0.105);
pingGain.gain.linearRampToValueAtTime(0.2, now + 0.114);
pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
lockPing.connect(pingGain);
pingGain.connect(this.masterGain);
lockPing.start(now + 0.105);
lockPing.stop(now + 0.265);
}
canPlay() {
if (this.muted) return false;
const ctx = this.ensureContext();
if (!ctx) return false;
if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
return true;
}
playIntroBanner(isSpecial = false) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const freqs = isSpecial ? [293.66, 440, 587.33] : [261.63, 392.0];
freqs.forEach((freq, idx) => {
const start = now + idx * 0.06;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.001, start);
gain.gain.linearRampToValueAtTime(0.22, start + 0.018);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.3); });
}
playCountdownBeep(stepLabel) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const freqMap = { '3': 340, '2': 392, '1': 440 };
const baseFreq = freqMap[stepLabel] || 360;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(baseFreq, now);
osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.13);
gain.gain.setValueAtTime(0.001, now);
gain.gain.linearRampToValueAtTime(0.26, now + 0.012);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.17);
}
playCrowdCheer(intensity = 1, duration = 2.0, applause = false) {
if (!this.canPlay() || !this.noiseBuffer) return;
try {
const ctx = this.ctx, now = ctx.currentTime, dur = Math.max(0.5, duration), peak = clamp(0.19 * intensity, 0.06, 0.26);
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, now); lp.Q.value = 0.6;
const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.setValueAtTime(420, now); bp1.frequency.exponentialRampToValueAtTime(620, now + dur * 0.45); bp1.Q.value = 0.85;
const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.setValueAtTime(1060, now); bp2.frequency.exponentialRampToValueAtTime(1440, now + dur * 0.5); bp2.Q.value = 1.25;
const g1 = ctx.createGain(), g2 = ctx.createGain();
g1.gain.setValueAtTime(0.0001, now); g1.gain.linearRampToValueAtTime(peak, now + dur * 0.2); g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
g2.gain.setValueAtTime(0.0001, now); g2.gain.linearRampToValueAtTime(peak * 0.52, now + dur * 0.24); g2.gain.exponentialRampToValueAtTime(0.0001, now + dur);
src.connect(bp1); bp1.connect(g1); g1.connect(lp);
src.connect(bp2); bp2.connect(g2); g2.connect(lp);
lp.connect(this.masterGain);
src.start(now); src.stop(now + dur + 0.06);
if (applause) {
// Light rhythmic stadium applause layer for handshake clasp & ceremony moments
for (let k = 0; k < 5; k++) {
const ct = now + 0.14 + k * 0.19;
const cs = ctx.createBufferSource(); cs.buffer = this.noiseBuffer;
const cbp = ctx.createBiquadFilter(); cbp.type = 'bandpass'; cbp.frequency.setValueAtTime(1550 + (k % 2) * 320, ct); cbp.Q.value = 1.3;
const cg = ctx.createGain(); cg.gain.setValueAtTime(0.0001, ct); cg.gain.linearRampToValueAtTime(0.075 * intensity, ct + 0.012); cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.11);
cs.connect(cbp); cbp.connect(cg); cg.connect(this.masterGain); cs.start(ct); cs.stop(ct + 0.13);
}
}
} catch (_) {}
}
playShortCheerBurst(intensity = 0.55) {
if (!this.canPlay() || !this.noiseBuffer) return;
try {
const ctx = this.ctx, now = ctx.currentTime, dur = 0.92, peak = clamp(0.18 * intensity, 0.06, 0.22);
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2150, now); lp.Q.value = 0.6;
const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.setValueAtTime(460, now); bp1.frequency.exponentialRampToValueAtTime(740, now + 0.22); bp1.Q.value = 1.15;
const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.setValueAtTime(1100, now); bp2.frequency.exponentialRampToValueAtTime(1580, now + 0.24); bp2.Q.value = 1.4;
const g1 = ctx.createGain(), g2 = ctx.createGain();
g1.gain.setValueAtTime(0.0001, now); g1.gain.linearRampToValueAtTime(peak, now + 0.055); g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
g2.gain.setValueAtTime(0.0001, now); g2.gain.linearRampToValueAtTime(peak * 0.45, now + 0.065); g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.85);
src.connect(bp1); bp1.connect(g1); g1.connect(lp);
src.connect(bp2); bp2.connect(g2); g2.connect(lp);
lp.connect(this.masterGain); src.start(now); src.stop(now + dur + 0.04);
} catch (_) {}
}
playCrowdCutawaySurge() {
if (!this.canPlay() || !this.noiseBuffer) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
// Noticeably louder, hyped cricket/broadcast stadium crowd roar + rapid applause burst
const waves = [
{ off: 0, dur: 2.85, rise: 0.28, pk: 0.28, f0: 420, f1: 720, q: 0.9 },
{ off: 0.35, dur: 2.45, rise: 0.32, pk: 0.19, f0: 980, f1: 1520, q: 1.15 },
];
for (const w of waves) {
const wn = now + w.off;
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, wn); lp.Q.value = 0.55;
const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = w.q;
bp.frequency.setValueAtTime(w.f0, wn); bp.frequency.exponentialRampToValueAtTime(w.f1, wn + w.dur * 0.42);
const g = ctx.createGain();
g.gain.setValueAtTime(0.0001, wn); g.gain.linearRampToValueAtTime(w.pk, wn + w.rise); g.gain.setValueAtTime(w.pk * 0.8, wn + w.dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, wn + w.dur);
src.connect(bp); bp.connect(g); g.connect(lp); lp.connect(this.masterGain);
src.start(wn); src.stop(wn + w.dur + 0.08);
}
// Rapid rhythmic applause burst layered across the cheering surge
for (let k = 0; k < 10; k++) {
const ct = now + 0.08 + k * 0.16;
const cs = ctx.createBufferSource(); cs.buffer = this.noiseBuffer;
const cbp = ctx.createBiquadFilter(); cbp.type = 'bandpass'; cbp.frequency.setValueAtTime(1480 + (k % 3) * 280, ct); cbp.Q.value = 1.2;
const cg = ctx.createGain(); cg.gain.setValueAtTime(0.0001, ct); cg.gain.linearRampToValueAtTime(0.095, ct + 0.01); cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.11);
cs.connect(cbp); cbp.connect(cg); cg.connect(this.masterGain); cs.start(ct); cs.stop(ct + 0.13);
}
} catch (_) {}
}
playCrowdOohGasp() {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
// Quick dramatic hush drop right after the "Ooh!" gasp
this.duckStadiumAmbience(0.26, 1.35);
// Low impact thud
const thud = ctx.createOscillator(), tg = ctx.createGain();
thud.type = 'sine'; thud.frequency.setValueAtTime(118, now); thud.frequency.exponentialRampToValueAtTime(44, now + 0.24);
tg.gain.setValueAtTime(0.0001, now); tg.gain.linearRampToValueAtTime(0.22, now + 0.014); tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
thud.connect(tg); tg.connect(this.masterGain); thud.start(now); thud.stop(now + 0.28);
// Detuned soft voiced chorus hum giving real "OOOH!" character (not flat hiss)
const vLP = ctx.createBiquadFilter(); vLP.type = 'lowpass'; vLP.frequency.setValueAtTime(480, now);
const vg = ctx.createGain(); vg.gain.setValueAtTime(0.0001, now); vg.gain.linearRampToValueAtTime(0.065, now + 0.08); vg.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);
vLP.connect(vg); vg.connect(this.masterGain);
for (const [f0, f1] of [[218, 132], [242, 148]]) {
const vo = ctx.createOscillator(); vo.type = 'triangle';
vo.frequency.setValueAtTime(f0, now); vo.frequency.exponentialRampToValueAtTime(f1, now + 0.98);
vo.connect(vLP); vo.start(now); vo.stop(now + 1.12);
}
if (!this.noiseBuffer) return;
// 3 layered descending vocal-formant sweeps (/u:/ -> /o/ crowd gasp)
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1850, now);
const formants = [
[620, 280, 3.2, 0.26, 0.06, 1.15],
[1040, 560, 3.5, 0.16, 0.07, 1.08],
[2150, 1450, 2.6, 0.06, 0.055, 0.88],
];
for (const [f0, f1, q, pk, rise, dur] of formants) {
const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
bp.frequency.setValueAtTime(f0, now); bp.frequency.exponentialRampToValueAtTime(f1, now + dur * 0.82);
const g = ctx.createGain();
g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(pk, now + rise); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
src.connect(bp); bp.connect(g); g.connect(lp);
}
lp.connect(this.masterGain); src.start(now); src.stop(now + 1.2);
} catch (_) {}
}
playPartyPopper() {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
const pop = ctx.createOscillator(), pg = ctx.createGain();
pop.type = 'sine'; pop.frequency.setValueAtTime(240, now); pop.frequency.exponentialRampToValueAtTime(62, now + 0.08);
pg.gain.setValueAtTime(0.0001, now); pg.gain.linearRampToValueAtTime(0.26, now + 0.004); pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
pop.connect(pg); pg.connect(this.masterGain); pop.start(now); pop.stop(now + 0.11);
if (!this.noiseBuffer) return;
const burst = ctx.createBufferSource(); burst.buffer = this.noiseBuffer;
const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.setValueAtTime(1400, now);
const bg = ctx.createGain(); bg.gain.setValueAtTime(0.0001, now); bg.gain.linearRampToValueAtTime(0.22, now + 0.004); bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
burst.connect(hp); hp.connect(bg); bg.connect(this.masterGain); burst.start(now); burst.stop(now + 0.07);
// Light sparkling streamer crackle
const spk = ctx.createBufferSource(); spk.buffer = this.noiseBuffer;
const sbp = ctx.createBiquadFilter(); sbp.type = 'bandpass'; sbp.frequency.setValueAtTime(3100, now + 0.04); sbp.Q.value = 1.6;
const sg = ctx.createGain(); sg.gain.setValueAtTime(0.0001, now + 0.04); sg.gain.linearRampToValueAtTime(0.06, now + 0.07); sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
spk.connect(sbp); sbp.connect(sg); sg.connect(this.masterGain); spk.start(now + 0.04); spk.stop(now + 0.36);
} catch (_) {}
}
playCameraShutter() {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
// Authentic DSLR dual-curtain mechanical shutter click + mirror slap
const click = (offset, freq, pk, dur) => {
const t = now + offset;
const body = ctx.createOscillator(), bg = ctx.createGain();
body.type = 'triangle'; body.frequency.setValueAtTime(freq * 0.24, t); body.frequency.exponentialRampToValueAtTime(180, t + dur);
bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(pk * 0.65, t + 0.002); bg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
body.connect(bg); bg.connect(this.masterGain); body.start(t); body.stop(t + dur + 0.01);
if (!this.noiseBuffer) return;
const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuffer;
const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(freq, t); bp.Q.value = 2.0;
const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(pk, t + 0.002); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
ns.connect(bp); bp.connect(ng); ng.connect(this.masterGain); ns.start(t); ns.stop(t + dur + 0.01);
};
click(0, 2900, 0.19, 0.024);
click(0.032, 2100, 0.14, 0.034);
} catch (_) {}
}
playRefereeWhistle(duration = 0.36) {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime, dur = Math.max(0.2, duration);
const osc = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoGain = ctx.createGain(), gain = ctx.createGain();
osc.type = 'sine'; osc.frequency.setValueAtTime(2680, now); osc.frequency.linearRampToValueAtTime(2840, now + 0.04); osc.frequency.setValueAtTime(2780, now + dur * 0.72); osc.frequency.linearRampToValueAtTime(2560, now + dur);
lfo.type = 'sine'; lfo.frequency.setValueAtTime(36, now); lfoGain.gain.setValueAtTime(68, now);
lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.18, now + 0.018); gain.gain.setValueAtTime(0.16, now + dur - 0.08); gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
osc.connect(gain); gain.connect(this.masterGain);
osc.start(now); lfo.start(now); osc.stop(now + dur + 0.03); lfo.stop(now + dur + 0.03);
if (this.noiseBuffer) {
const air = ctx.createBufferSource(); air.buffer = this.noiseBuffer;
const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(2900, now); bp.Q.value = 3.2;
const ag = ctx.createGain(); ag.gain.setValueAtTime(0.0001, now); ag.gain.linearRampToValueAtTime(0.06, now + 0.02); ag.gain.exponentialRampToValueAtTime(0.0001, now + dur);
air.connect(bp); bp.connect(ag); ag.connect(this.masterGain);
air.start(now); air.stop(now + dur + 0.03);
}
} catch (_) {}
}
playRevIgnition() {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(520, now); lp.frequency.exponentialRampToValueAtTime(1350, now + 0.18); lp.frequency.exponentialRampToValueAtTime(340, now + 0.48);
const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.22, now + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
lp.connect(g); g.connect(this.masterGain);
for (const [f0, f1, f2, t] of [[68, 148, 92, 'sawtooth'], [102, 222, 138, 'triangle']]) {
const o = ctx.createOscillator(); o.type = t; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(f1, now + 0.18); o.frequency.exponentialRampToValueAtTime(f2, now + 0.48); o.connect(lp); o.start(now); o.stop(now + 0.52);
}
} catch (_) {}
}
playLatchClick() {
if (!this.canPlay()) return;
try {
const ctx = this.ctx, now = ctx.currentTime;
// Crisp metallic latch snap + subtle pneumatic canopy lock thud
const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(1800, now); bp.Q.value = 1.8;
const o1 = ctx.createOscillator(), g1 = ctx.createGain();
o1.type = 'triangle'; o1.frequency.setValueAtTime(1450, now); o1.frequency.exponentialRampToValueAtTime(420, now + 0.02);
g1.gain.setValueAtTime(0.0001, now); g1.gain.linearRampToValueAtTime(0.11, now + 0.003); g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
o1.connect(bp); bp.connect(g1); g1.connect(this.masterGain); o1.start(now); o1.stop(now + 0.03);
const o2 = ctx.createOscillator(), g2 = ctx.createGain();
o2.type = 'sine'; o2.frequency.setValueAtTime(210, now + 0.022); o2.frequency.exponentialRampToValueAtTime(78, now + 0.072);
g2.gain.setValueAtTime(0.0001, now + 0.022); g2.gain.linearRampToValueAtTime(0.13, now + 0.026); g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.078);
o2.connect(g2); g2.connect(this.masterGain); o2.start(now + 0.022); o2.stop(now + 0.085);
} catch (_) {}
}
playCountdownGo() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const freqs = [659.25, 987.77, 1318.51];
freqs.forEach((freq, idx) => {
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = idx === 0 ? 'triangle' : 'sine';
osc.frequency.setValueAtTime(freq, now);
const peak = idx === 2 ? 0.18 : 0.24;
gain.gain.setValueAtTime(0.001, now);
gain.gain.linearRampToValueAtTime(peak, now + 0.015);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.4); });
}
playPowerupPickup() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const notes = [523.25, 659.25, 880, 1046.5];
notes.forEach((freq, i) => {
const start = now + i * 0.045;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.001, start);
gain.gain.linearRampToValueAtTime(0.2, start + 0.01);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.16); });
}
playCoinReward(delaySec = 0) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime + delaySec;
const notes = [987.77, 1318.51];
notes.forEach((freq, i) => {
const start = now + i * 0.07;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.0001, start);
gain.gain.linearRampToValueAtTime(0.22, start + 0.01);
gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.24); });
}
playKartUnlock() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const notes = [349.23, 440.0, 523.25, 698.46, 1046.5];
notes.forEach((freq, i) => {
const start = now + i * 0.055;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = i === notes.length - 1 ? 'sine' : 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.0001, start);
gain.gain.linearRampToValueAtTime(0.24, start + 0.014);
gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.32); });
}
sfxSpotlightReveal() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const sub = ctx.createOscillator();
const subGain = ctx.createGain();
sub.type = 'sine';
sub.frequency.setValueAtTime(145, now);
sub.frequency.exponentialRampToValueAtTime(52, now + 0.19);
subGain.gain.setValueAtTime(0.0001, now);
subGain.gain.linearRampToValueAtTime(0.22, now + 0.012);
subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
sub.connect(subGain);
subGain.connect(this.masterGain);
sub.start(now);
sub.stop(now + 0.24);
const shimmer = [440, 659.25, 987.77];
shimmer.forEach((freq, idx) => {
const start = now + 0.03 + idx * 0.045;
const osc = ctx.createOscillator();
const lp = ctx.createBiquadFilter();
const gain = ctx.createGain();
osc.type = idx === 0 ? 'triangle' : 'sine';
osc.frequency.setValueAtTime(freq * 0.94, start);
osc.frequency.exponentialRampToValueAtTime(freq, start + 0.12);
lp.type = 'lowpass';
lp.frequency.setValueAtTime(2800, start);
gain.gain.setValueAtTime(0.0001, start);
gain.gain.linearRampToValueAtTime(0.11, start + 0.024);
gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
osc.connect(lp);
lp.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.3); });
}
sfxCoinTick(stepIdx = 0, totalSteps = 10) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const ratio = clamp(stepIdx / Math.max(1, totalSteps - 1), 0, 1);
const baseFreq = 987.77 * Math.pow(1.059463, ratio * 11);
const clink = ctx.createOscillator();
clink.type = 'sine';
clink.frequency.setValueAtTime(baseFreq, now);
clink.frequency.setValueAtTime(baseFreq * 1.498, now + 0.018);
const clinkGain = ctx.createGain();
clinkGain.gain.setValueAtTime(0.0001, now);
clinkGain.gain.linearRampToValueAtTime(0.15, now + 0.004);
clinkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);
const ping = ctx.createOscillator();
ping.type = 'triangle';
ping.frequency.setValueAtTime(baseFreq * 2.5, now);
const pingGain = ctx.createGain();
pingGain.gain.setValueAtTime(0.0001, now);
pingGain.gain.linearRampToValueAtTime(0.055, now + 0.003);
pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
clink.connect(clinkGain);
ping.connect(pingGain);
clinkGain.connect(this.masterGain);
pingGain.connect(this.masterGain);
clink.start(now);
ping.start(now);
clink.stop(now + 0.08);
ping.stop(now + 0.04);
}
playShieldShatter() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const thump = ctx.createOscillator();
const thumpGain = ctx.createGain();
thump.type = 'triangle';
thump.frequency.setValueAtTime(210, now);
thump.frequency.exponentialRampToValueAtTime(68, now + 0.16);
thumpGain.gain.setValueAtTime(0.28, now);
thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
thump.connect(thumpGain);
thumpGain.connect(this.masterGain);
thump.start(now);
thump.stop(now + 0.18);
const partials = [1480, 2190, 3140, 4220];
partials.forEach((freq, idx) => {
const start = now + idx * 0.014;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
osc.frequency.setValueAtTime(freq, start);
osc.frequency.exponentialRampToValueAtTime(freq * 0.72, start + 0.22);
gain.gain.setValueAtTime(0.14, start);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.25); });
if (this.noiseBuffer) {
const noise = ctx.createBufferSource();
noise.buffer = this.noiseBuffer;
const filter = ctx.createBiquadFilter();
filter.type = 'highpass';
filter.frequency.setValueAtTime(2600, now);
const nGain = ctx.createGain();
nGain.gain.setValueAtTime(0.24, now);
nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
noise.connect(filter);
filter.connect(nGain);
nGain.connect(this.masterGain);
noise.start(now);
noise.stop(now + 0.17);
}
}
playTurboBoost() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
if (this.noiseBuffer) {
const noise = ctx.createBufferSource();
noise.buffer = this.noiseBuffer;
const filter = ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.Q.setValueAtTime(2.2, now);
filter.frequency.setValueAtTime(280, now);
filter.frequency.exponentialRampToValueAtTime(2500, now + 0.34);
const gain = ctx.createGain();
gain.gain.setValueAtTime(0.001, now);
gain.gain.linearRampToValueAtTime(0.32, now + 0.06);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
noise.connect(filter);
filter.connect(gain);
gain.connect(this.masterGain);
noise.start(now);
noise.stop(now + 0.4);
}
const turbine = ctx.createOscillator();
const tGain = ctx.createGain();
turbine.type = 'sawtooth';
turbine.frequency.setValueAtTime(140, now);
turbine.frequency.exponentialRampToValueAtTime(520, now + 0.32);
tGain.gain.setValueAtTime(0.001, now);
tGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
turbine.connect(tGain);
tGain.connect(this.masterGain);
turbine.start(now);
turbine.stop(now + 0.35);
}
playRocketLaunch(variant) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
if (variant === 'triple') {
[0, 0.045, 0.09].forEach((offset, idx) => {
const t = now + offset;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(660 + idx * 80, t);
osc.frequency.exponentialRampToValueAtTime(210, t + 0.1);
gain.gain.setValueAtTime(0.14, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(t);
osc.stop(t + 0.12); });
return;
}
if (variant === 'homing') {
[980, 1380].forEach((freq, idx) => {
const t = now + idx * 0.05;
const chirp = ctx.createOscillator();
const cGain = ctx.createGain();
chirp.type = 'sine';
chirp.frequency.setValueAtTime(freq, t);
cGain.gain.setValueAtTime(0.13, t);
cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
chirp.connect(cGain);
cGain.connect(this.masterGain);
chirp.start(t);
chirp.stop(t + 0.07); });
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(420, now + 0.06);
osc.frequency.exponentialRampToValueAtTime(165, now + 0.24);
gain.gain.setValueAtTime(0.16, now + 0.06);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now + 0.06);
osc.stop(now + 0.26);
return;
}
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(1280, now);
osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
gain.gain.setValueAtTime(0.2, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.16);
}
playMineDrop() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
[760, 1140].forEach((freq, idx) => {
const t = now + idx * 0.055;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'square';
osc.frequency.setValueAtTime(freq, t);
gain.gain.setValueAtTime(0.09, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(t);
osc.stop(t + 0.05); });
}
playTensionBeat(intensity = 0.6) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const sub = ctx.createOscillator();
const gain = ctx.createGain();
sub.type = 'sine';
sub.frequency.setValueAtTime(76 + intensity * 18, now);
sub.frequency.exponentialRampToValueAtTime(42, now + 0.14);
gain.gain.setValueAtTime(0.09 + intensity * 0.08, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
sub.connect(gain);
gain.connect(this.masterGain);
sub.start(now);
sub.stop(now + 0.17);
}
playRoundVictory() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const notes = [440, 554.37, 659.25, 880];
notes.forEach((freq, i) => {
const start = now + i * 0.065;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.2, start);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.28); });
}
playBoostPad() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(340, now);
osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
gain.gain.setValueAtTime(0.001, now);
gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.22);
}
playPillarBounce() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(280, now);
osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
gain.gain.setValueAtTime(0.2, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.15);
}
playCarBump(isShielded = false) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const thump = ctx.createOscillator();
const thumpGain = ctx.createGain();
thump.type = 'triangle';
thump.frequency.setValueAtTime(isShielded ? 180 : 142, now);
thump.frequency.exponentialRampToValueAtTime(54, now + 0.085);
thumpGain.gain.setValueAtTime(0.22, now);
thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
thump.connect(thumpGain);
thumpGain.connect(this.masterGain);
thump.start(now);
thump.stop(now + 0.12);
if (isShielded) {
const chime = ctx.createOscillator();
const cGain = ctx.createGain();
chime.type = 'sine';
chime.frequency.setValueAtTime(760, now);
chime.frequency.exponentialRampToValueAtTime(540, now + 0.075);
cGain.gain.setValueAtTime(0.11, now);
cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
chime.connect(cGain);
cGain.connect(this.masterGain);
chime.start(now);
chime.stop(now + 0.1);
}
}
playShieldDeflect() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(920, now);
osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
gain.gain.setValueAtTime(0.14, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.12);
}
playNearMiss() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(760, now);
osc.frequency.exponentialRampToValueAtTime(1320, now + 0.11);
gain.gain.setValueAtTime(0.16, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(now);
osc.stop(now + 0.14);
}
playEventTrigger(type) {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const notes = type === 'overdrive' ? [330, 440, 659.25] : [440, 554.37, 880];
notes.forEach((freq, i) => {
const start = now + i * 0.055;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.18, start);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.23); });
}
stopCelebrationAudio() {
if (!this.celebrationNodes || this.celebrationNodes.length === 0) return;
const now = this.ctx ? this.ctx.currentTime : 0;
for (const entry of this.celebrationNodes) {
try {
if (entry.gain && this.ctx) {
entry.gain.gain.cancelScheduledValues(now);
entry.gain.gain.setValueAtTime(0.0001, now);
}
if (entry.src) { entry.src.stop(now + 0.01); }
} catch (_) {
}
}
this.celebrationNodes.length = 0;
}
playCelebrationWhistle() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const bursts = [{ start: 0.0, dur: 0.15, base: 2780 }, { start: 0.2, dur: 0.38, base: 2940 },];
for (const b of bursts) {
const t0 = now + b.start;
const t1 = t0 + b.dur;
const carrier = ctx.createOscillator();
const overtone = ctx.createOscillator();
const lfo = ctx.createOscillator();
const lfoGain = ctx.createGain();
const gain = ctx.createGain();
carrier.type = 'sine';
carrier.frequency.setValueAtTime(b.base, t0);
carrier.frequency.linearRampToValueAtTime(b.base + 140, t0 + b.dur * 0.5);
overtone.type = 'sine';
overtone.frequency.setValueAtTime(b.base * 1.48, t0);
lfo.type = 'sine';
lfo.frequency.setValueAtTime(36, t0);
lfoGain.gain.setValueAtTime(165, t0);
try {
lfo.connect(lfoGain);
lfoGain.connect(carrier.frequency);
} catch (_) {
}
gain.gain.setValueAtTime(0.001, t0);
gain.gain.linearRampToValueAtTime(0.24, t0 + 0.016);
gain.gain.setValueAtTime(0.2, t1 - 0.04);
gain.gain.exponentialRampToValueAtTime(0.001, t1);
const overGain = ctx.createGain();
overGain.gain.setValueAtTime(0.05, t0);
carrier.connect(gain);
overtone.connect(overGain);
overGain.connect(gain);
gain.connect(this.masterGain);
carrier.start(t0);
overtone.start(t0);
lfo.start(t0);
carrier.stop(t1 + 0.02);
overtone.stop(t1 + 0.02);
lfo.stop(t1 + 0.02);
this.celebrationNodes.push({ src: carrier, gain }, { src: overtone, gain: overGain }, { src: lfo, gain: null });
if (this.noiseBuffer) {
const air = ctx.createBufferSource();
air.buffer = this.noiseBuffer;
const bp = ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.setValueAtTime(b.base, t0);
bp.Q.setValueAtTime(5.0, t0);
const airGain = ctx.createGain();
airGain.gain.setValueAtTime(0.001, t0);
airGain.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
airGain.gain.exponentialRampToValueAtTime(0.001, t1);
air.connect(bp);
bp.connect(airGain);
airGain.connect(this.masterGain);
air.start(t0);
air.stop(t1 + 0.02);
this.celebrationNodes.push({ src: air, gain: airGain });
}
}
}
playMatchVictory() {
this.stopCelebrationAudio();
if (!this.canPlay()) return;
this.playCelebrationWhistle();
const ctx = this.ctx;
// Multi-wave celebratory stadium roar: build -> massive peak -> long rolling tail
if (this.noiseBuffer) {
try {
const waves = [
{ off: 0.08, dur: 2.0, rise: 0.42, pk: 0.2, f0: 360, f1: 560, q: 0.9 },
{ off: 0.95, dur: 3.0, rise: 0.48, pk: 0.3, f0: 420, f1: 680, q: 0.85 },
{ off: 2.65, dur: 3.6, rise: 0.55, pk: 0.2, f0: 380, f1: 590, q: 0.95 },
];
for (const w of waves) {
const wn = ctx.currentTime + w.off;
const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2550, wn); lp.Q.value = 0.55;
const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.Q.value = w.q;
bp1.frequency.setValueAtTime(w.f0, wn); bp1.frequency.exponentialRampToValueAtTime(w.f1, wn + w.dur * 0.4);
const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.Q.value = 1.25;
bp2.frequency.setValueAtTime(980, wn); bp2.frequency.exponentialRampToValueAtTime(1440, wn + w.dur * 0.42);
const g1 = ctx.createGain(), g2 = ctx.createGain(), bus = ctx.createGain();
bus.gain.setValueAtTime(1, wn);
g1.gain.setValueAtTime(0.0001, wn); g1.gain.linearRampToValueAtTime(w.pk, wn + w.rise); g1.gain.setValueAtTime(w.pk * 0.84, wn + w.dur * 0.46); g1.gain.exponentialRampToValueAtTime(0.0001, wn + w.dur);
g2.gain.setValueAtTime(0.0001, wn); g2.gain.linearRampToValueAtTime(w.pk * 0.52, wn + w.rise * 1.1); g2.gain.exponentialRampToValueAtTime(0.0001, wn + w.dur * 0.88);
src.connect(bp1); bp1.connect(g1); g1.connect(lp);
src.connect(bp2); bp2.connect(g2); g2.connect(lp);
lp.connect(bus); bus.connect(this.masterGain);
src.start(wn); src.stop(wn + w.dur + 0.08);
this.celebrationNodes.push({ src, gain: bus });
}
} catch (_) {}
}
// Warm celebratory major-9th harmonic lift chord
const chNow = ctx.currentTime + 0.42;
const chLP = ctx.createBiquadFilter(); chLP.type = 'lowpass'; chLP.frequency.setValueAtTime(2200, chNow);
const chBus = ctx.createGain(); chBus.gain.setValueAtTime(1, chNow);
chLP.connect(chBus); chBus.connect(this.masterGain);
[261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq, idx) => {
const osc = ctx.createOscillator(), g = ctx.createGain();
osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
osc.frequency.setValueAtTime(freq, chNow);
g.gain.setValueAtTime(0.0001, chNow); g.gain.linearRampToValueAtTime(0.048, chNow + 0.24); g.gain.exponentialRampToValueAtTime(0.0001, chNow + 2.2);
osc.connect(g); g.connect(chLP); osc.start(chNow); osc.stop(chNow + 2.26);
this.celebrationNodes.push({ src: osc, gain: g });
});
const now = ctx.currentTime + 0.56;
const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
notes.forEach((freq, i) => {
const start = now + i * 0.095;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = i === notes.length - 1 ? 'sine' : 'triangle';
osc.frequency.setValueAtTime(freq, start);
gain.gain.setValueAtTime(0.001, start);
gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
osc.connect(gain);
gain.connect(this.masterGain);
osc.start(start);
osc.stop(start + 0.5);
this.celebrationNodes.push({ src: osc, gain }); });
}
playLineCross() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const zap = ctx.createOscillator();
const zapGain = ctx.createGain();
zap.type = 'sawtooth';
zap.frequency.setValueAtTime(1420, now);
zap.frequency.exponentialRampToValueAtTime(170, now + 0.17);
zapGain.gain.setValueAtTime(0.28, now);
zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
zap.connect(zapGain);
zapGain.connect(this.masterGain);
zap.start(now);
zap.stop(now + 0.2);
const punch = ctx.createOscillator();
const pGain = ctx.createGain();
punch.type = 'sine';
punch.frequency.setValueAtTime(180, now);
punch.frequency.exponentialRampToValueAtTime(52, now + 0.18);
pGain.gain.setValueAtTime(0.32, now);
pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
punch.connect(pGain);
pGain.connect(this.masterGain);
punch.start(now);
punch.stop(now + 0.21);
if (this.noiseBuffer) {
const crackle = ctx.createBufferSource();
crackle.buffer = this.noiseBuffer;
const hp = ctx.createBiquadFilter();
hp.type = 'highpass';
hp.frequency.setValueAtTime(1800, now);
const cGain = ctx.createGain();
cGain.gain.setValueAtTime(0.22, now);
cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
crackle.connect(hp);
hp.connect(cGain);
cGain.connect(this.masterGain);
crackle.start(now);
crackle.stop(now + 0.13);
}
}
playDangerExplosion() {
if (!this.canPlay()) return;
const ctx = this.ctx;
const now = ctx.currentTime;
const boom = ctx.createOscillator();
const boomGain = ctx.createGain();
boom.type = 'sine';
boom.frequency.setValueAtTime(128, now);
boom.frequency.exponentialRampToValueAtTime(26, now + 0.62);
boomGain.gain.setValueAtTime(0.45, now);
boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
boom.connect(boomGain);
boomGain.connect(this.masterGain);
boom.start(now);
boom.stop(now + 0.68);
const mid = ctx.createOscillator();
const midGain = ctx.createGain();
mid.type = 'triangle';
mid.frequency.setValueAtTime(92, now);
mid.frequency.exponentialRampToValueAtTime(30, now + 0.36);
midGain.gain.setValueAtTime(0.26, now);
midGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
mid.connect(midGain);
midGain.connect(this.masterGain);
mid.start(now);
mid.stop(now + 0.4);
if (this.noiseBuffer) {
const noise = ctx.createBufferSource();
noise.buffer = this.noiseBuffer;
const lp = ctx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(1750, now);
lp.frequency.exponentialRampToValueAtTime(110, now + 0.78);
const nGain = ctx.createGain();
nGain.gain.setValueAtTime(0.44, now);
nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
noise.connect(lp);
lp.connect(nGain);
nGain.connect(this.masterGain);
noise.start(now);
noise.stop(now + 0.82);
}
}
}
class Arena {
constructor() {
this.viewportWidth = 0;
this.viewportHeight = 0;
this.bounds = {
left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, centerX: 0, centerY: 0, minDim: 0, };
this.gridOffsetX = 0;
this.gridOffsetY = 0;
this.wallPulsePhase = 0;
this.sceneryTime = 0;
this.mapId = 'neon_grid';
this.mapConfig = MAPS.neon_grid;
this.boostPads = [];
this.pillars = [];
this.angledPillars = [];
this.barriers = [];
this.ovalTrack = null;
this.spawns = null;
this.puddles = [];
this.trees = [];
this.rocksMoss = [];
this.beacons = [];
this.ambientMotes = [];
this.windLeaves = [];
this.crowdSpots = [];
this.crowdAnimSpots = [];
this.crowdFlashSpots = [];
this.crowdConfetti = [];
this.crowdStamps = null;
this.crowdStampDpr = 0;
this.crowdStaticCanvas = null;
this.crowdAnimBank = null;
this.crowdBleed = 96;
this.crowdDpr = 1;
this.crowdReadyKey = '';
}
buildCrowdStampAtlas(dpr = 1) {
try {
const qDpr = clamp(Number(dpr) || 1, 1, 2);
if (this.crowdStamps && this.crowdStampDpr === qDpr) return;
if (typeof document === 'undefined' || !document.createElement) return;
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * qDpr); c.height = Math.round(h * qDpr); const cx = c.getContext && c.getContext('2d'); if (!cx || typeof cx.drawImage !== 'function') return null; if (cx.scale) cx.scale(qDpr, qDpr); return { c, cx }; };
if (!mkCanvas(2, 2)) return;
this.crowdStampDpr = qDpr;
const palettes = {
blue: [{ j: '#12548e', j2: '#0a2f56', st: '#00e5ff', fl: '#00e5ff', gl: '#00e5ff' }, { j: '#1971a8', j2: '#0d3b66', st: '#b8f4ff', fl: '#38bdf8', gl: '#4df4ff' }],
red: [{ j: '#8f1b38', j2: '#4d0c1f', st: '#ff2a55', fl: '#ff2a55', gl: '#ff3b69' }, { j: '#b02446', j2: '#5c1125', st: '#ffd166', fl: '#ff6b6b', gl: '#ffd166' }],
neutral: [{ j: '#2b364d', j2: '#161d2b', st: '#e2e8f0', fl: '#ffd166', gl: '#ffd166' }, { j: '#3a3f5c', j2: '#1d2033', st: '#ffd166', fl: '#e2e8f0', gl: '#7dd3fc' }],
};
const skins = ['#e6bc98', '#c68f68', '#a06c4b', '#f2d0b6'];
const hairs = ['#111622', '#2b1e16', '#3a2a1e', '#1e293b'];
const atlas = { blue: {}, red: {}, neutral: {} };
const poses = ['rest', 'cheer', 'flag', 'glowstick'];
for (const team of ['blue', 'red', 'neutral']) {
for (const pose of poses) {
atlas[team][pose] = [];
for (let v = 0; v < 2; v++) {
const pack = mkCanvas(26, 26); if (!pack) continue;
const { c, cx } = pack, pal = palettes[team][v], skin = skins[(v * 2 + (team === 'red' ? 1 : 0)) % skins.length], hair = hairs[(v + (team === 'blue' ? 0 : 2)) % hairs.length];
const tilt = v === 0 ? -0.14 : 0.12;
cx.translate(13, 15);
// Grounded seat shadow
cx.fillStyle = 'rgba(0,0,0,0.45)';
cx.beginPath(); cx.ellipse(0, 5.5, 6.2, 2.5, 0, 0, Math.PI * 2); cx.fill();
// Back arms by pose
cx.lineCap = 'round';
if (pose === 'cheer') {
cx.strokeStyle = pal.j; cx.lineWidth = 2.6;
cx.beginPath(); cx.moveTo(-4.8, 0.5); cx.lineTo(-6.8, -5.5); cx.moveTo(4.8, 0.5); cx.lineTo(6.8, -5.5); cx.stroke();
cx.fillStyle = skin;
cx.beginPath(); cx.arc(-6.8, -5.8, 1.35, 0, Math.PI * 2); cx.arc(6.8, -5.8, 1.35, 0, Math.PI * 2); cx.fill();
} else if (pose === 'glowstick') {
cx.strokeStyle = pal.j; cx.lineWidth = 2.4;
cx.beginPath(); cx.moveTo(-4.8, 0.6); cx.lineTo(-6.6, -4.6); cx.moveTo(4.8, 0.6); cx.lineTo(6.6, -4.6); cx.stroke();
cx.strokeStyle = pal.gl; cx.lineWidth = 2.0;
cx.beginPath(); cx.moveTo(-6.6, -4.8); cx.lineTo(-8.2, -9.2); cx.moveTo(6.6, -4.8); cx.lineTo(8.2, -9.2); cx.stroke();
cx.strokeStyle = '#ffffff'; cx.lineWidth = 0.8;
cx.beginPath(); cx.moveTo(-6.6, -4.8); cx.lineTo(-8.2, -9.2); cx.moveTo(6.6, -4.8); cx.lineTo(8.2, -9.2); cx.stroke();
} else if (pose === 'flag') {
cx.strokeStyle = pal.j; cx.lineWidth = 2.5;
cx.beginPath(); cx.moveTo(4.8, 0.6); cx.lineTo(6.6, -4.8); cx.stroke();
cx.strokeStyle = '#cbd5e1'; cx.lineWidth = 1.2;
cx.beginPath(); cx.moveTo(6.6, -4.8); cx.lineTo(9.8, -12.6); cx.stroke();
cx.fillStyle = pal.fl;
cx.beginPath(); cx.moveTo(9.6, -12.4); cx.lineTo(2.4, -10.8); cx.lineTo(8.2, -7.8); cx.closePath(); cx.fill();
cx.fillStyle = '#ffffff'; cx.globalAlpha = 0.72;
cx.beginPath(); cx.moveTo(9.1, -11.4); cx.lineTo(4.8, -10.4); cx.lineTo(8.5, -9.0); cx.closePath(); cx.fill();
cx.globalAlpha = 1;
}
// Sculpted jersey torso with collar & shoulder stripes
const jg = cx.createLinearGradient(-6, -1, 6, 6);
jg.addColorStop(0, pal.j); jg.addColorStop(1, pal.j2);
cx.fillStyle = jg;
cx.beginPath(); cx.ellipse(0, 2.8, 5.8, 4.1, 0, Math.PI, Math.PI * 2); cx.lineTo(5.2, 6.2); cx.lineTo(-5.2, 6.2); cx.closePath(); cx.fill();
cx.fillStyle = pal.st;
cx.fillRect(-4.6, 0.2, 2.1, 1.5); cx.fillRect(2.5, 0.2, 2.1, 1.5);
cx.beginPath(); cx.moveTo(-1.8, -0.8); cx.lineTo(0, 2.0); cx.lineTo(1.8, -0.8); cx.closePath(); cx.fill();
// Head + hair / tilted cap
cx.save(); cx.translate(0, -3.4); cx.rotate(tilt);
cx.fillStyle = skin; cx.beginPath(); cx.arc(0, 0, 3.2, 0, Math.PI * 2); cx.fill();
if (v === 0) {
// Tilted baseball cap with team trim brim
cx.fillStyle = pal.j2; cx.beginPath(); cx.arc(0, -0.6, 3.4, Math.PI, Math.PI * 2); cx.closePath(); cx.fill();
cx.fillStyle = pal.st; cx.beginPath(); cx.ellipse(1.0, -0.4, 3.9, 1.0, 0.08, 0, Math.PI * 2); cx.fill();
} else {
// Sculpted hair / beanie with subtle highlight stripe
cx.fillStyle = hair; cx.beginPath(); cx.arc(0, -0.8, 3.3, Math.PI * 0.92, Math.PI * 2.08); cx.closePath(); cx.fill();
cx.fillStyle = pal.st; cx.fillRect(-2.4, -2.5, 4.8, 0.9);
}
cx.restore();
atlas[team][pose].push(c);
}
}
}
this.crowdStamps = atlas;
} catch (err) {
console.warn('[DANGER] Crowd stamp atlas warning:', err);
this.crowdStamps = null;
}
}
ensureStadiumCrowd() {
try {
const { viewportWidth: vw, viewportHeight: vh, bounds } = this;
const dpr = clamp((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1, 2);
const key = `${this.mapId}:${dpr.toFixed(2)}:${Math.round(vw)}x${Math.round(vh)}:${Math.round(bounds.left)},${Math.round(bounds.top)},${Math.round(bounds.right)},${Math.round(bounds.bottom)}`;
if (this.crowdReadyKey === key) return;
this.crowdReadyKey = key;
this.crowdDpr = dpr;
this.buildCrowdStampAtlas(dpr);
const bleed = this.crowdBleed, apron = 10, numTiers = 5;
const seed = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let idx = 1;
const spaces = {
top: Math.max(0, bounds.top),
bottom: Math.max(0, vh - bounds.bottom),
left: Math.max(0, bounds.left),
right: Math.max(0, vw - bounds.right),
};
const tierDepths = {
top: clamp((Math.max(42, spaces.top) - apron) / 4.2, 8.2, 16.5),
bottom: clamp((Math.max(40, spaces.bottom) - apron) / 4.2, 7.6, 15.5),
left: clamp((Math.max(40, spaces.left) - apron) / 4.2, 7.6, 15.5),
right: clamp((Math.max(40, spaces.right) - apron) / 4.2, 7.6, 15.5),
};
const staticSpots = [], animSpots = [];
const pickTeam = (side, frac, r) => {
if (side === 'left') return r < 0.72 ? 'blue' : r < 0.92 ? 'neutral' : 'red';
if (side === 'right') return r < 0.72 ? 'red' : r < 0.92 ? 'neutral' : 'blue';
if (frac < 0.36) return r < 0.72 ? 'blue' : 'neutral';
if (frac > 0.64) return r < 0.72 ? 'red' : 'neutral';
return r < 0.34 ? 'blue' : r < 0.68 ? 'red' : 'neutral';
};
const populateSide = (side) => {
const horiz = side === 'top' || side === 'bottom';
const tStep = tierDepths[side];
for (let tier = 0; tier < numTiers; tier++) {
const depthScale = 1.0 - tier * 0.082;
const dist = apron + (tier + 0.52) * tStep;
const spanPad = dist + tStep * 0.35;
const xStart = horiz ? bounds.left - spanPad * 0.65 : (side === 'left' ? bounds.left - dist : bounds.right + dist);
const xEnd = horiz ? bounds.right + spanPad * 0.65 : xStart;
const yStart = horiz ? (side === 'top' ? bounds.top - dist : bounds.bottom + dist) : bounds.top - spanPad * 0.45;
const yEnd = horiz ? yStart : bounds.bottom + spanPad * 0.45;
const span = horiz ? (xEnd - xStart) : (yEnd - yStart);
const seatStep = Math.max(9.5, 13.8 * depthScale);
const count = Math.floor(span / seatStep);
for (let i = 0; i <= count; i++) {
const frac = i / Math.max(1, count);
if (i % 10 === 0) continue;
const r1 = seed(idx++), r2 = seed(idx++), r3 = seed(idx++), r4 = seed(idx++);
if (r1 < 0.06) continue;
const jitterA = (r2 - 0.5) * seatStep * 0.42;
const jitterD = (r3 - 0.5) * tStep * 0.24;
const sx = horiz ? lerp(xStart, xEnd, frac) + jitterA : xStart + jitterD;
const sy = horiz ? yStart + jitterD : lerp(yStart, yEnd, frac) + jitterA;
const team = pickTeam(side, frac, r4);
const isAnim = (tier <= 2 && r1 > 0.72) || (tier >= 3 && r1 > 0.86);
const variant = r2 > 0.5 ? 1 : 0;
const waveX = clamp((sx - bounds.left) / Math.max(1, bounds.width), 0, 1);
if (isAnim) {
const pose = r3 > 0.72 ? 'glowstick' : r3 > 0.44 ? 'flag' : 'cheer';
animSpots.push({ x: sx, y: sy, team, pose, v: variant, tier, sc: 0.78 * depthScale, ph: r1 * Math.PI * 2, spd: 2.3 + r2 * 2.2, fSeed: r4 * 121.7, waveX, side, glowCol: team === 'blue' ? '0,229,255' : team === 'red' ? '255,42,85' : '255,209,102' });
} else {
staticSpots.push({ x: sx, y: sy, team, pose: 'rest', v: variant, tier, sc: 0.76 * depthScale, fSeed: r4 * 121.7, waveX });
}
}
}
};
for (const side of ['top', 'bottom', 'left', 'right']) populateSide(side);
staticSpots.sort((a, b) => b.tier - a.tier || a.y - b.y);
animSpots.sort((a, b) => b.tier - a.tier || a.y - b.y);
this.crowdSpots = animSpots;
this.crowdAnimSpots = animSpots;
this.crowdFlashSpots = animSpots.filter((_, i) => i % 9 === 0);
const confetti = [];
for (let i = 0; i < 34; i++) {
const r1 = seed(idx++), r2 = seed(idx++), r3 = seed(idx++);
const side = i % 4;
const sx = side <= 1 ? lerp(bounds.left, bounds.right, r1) : side === 2 ? bounds.left - apron - r2 * 34 : bounds.right + apron + r2 * 34;
const sy = side === 0 ? bounds.top - apron - r2 * 36 : side === 1 ? bounds.bottom + apron + r2 * 28 : lerp(bounds.top, bounds.bottom, r1);
confetti.push({ x: sx, y: sy, ph: r1 * Math.PI * 2, spd: 1.4 + r3 * 2.1, drift: 8 + r2 * 14, side, sz: 2.2 + r3 * 2.0, colIdx: i % 3 });
}
this.crowdConfetti = confetti;
this.crowdStaticCanvas = null;
this.crowdAnimBank = null;
if (typeof document !== 'undefined' && document.createElement) {
const cw = Math.max(16, Math.round((vw + bleed * 2) * dpr));
const ch = Math.max(16, Math.round((vh + bleed * 2) * dpr));
const mkLayer = () => {
const c = document.createElement('canvas'); c.width = cw; c.height = ch;
const lx = c.getContext && c.getContext('2d');
if (!lx || typeof lx.drawImage !== 'function') return null;
if (lx.scale) lx.scale(dpr, dpr);
lx.translate(bleed, bleed);
return { c, lx };
};
const base = mkLayer();
if (base) {
const sctx = base.lx;
const bg = sctx.createRadialGradient(bounds.centerX, bounds.centerY, bounds.minDim * 0.35, bounds.centerX, bounds.centerY, Math.max(vw, vh) * 0.72);
bg.addColorStop(0, '#091122'); bg.addColorStop(0.55, '#050914'); bg.addColorStop(1, '#02040a');
sctx.fillStyle = bg; sctx.fillRect(-bleed, -bleed, vw + bleed * 2, vh + bleed * 2);
const tierColors = ['#16223c', '#121c32', '#0d1527', '#0a101f', '#070b15'];
for (let tier = numTiers - 1; tier >= 0; tier--) {
const padTop = apron + (tier + 1) * tierDepths.top;
const padBot = apron + (tier + 1) * tierDepths.bottom;
const padL = apron + (tier + 1) * tierDepths.left;
const padR = apron + (tier + 1) * tierDepths.right;
sctx.fillStyle = tierColors[tier];
traceRoundedRect(sctx, bounds.left - padL, bounds.top - padTop, bounds.width + padL + padR, bounds.height + padTop + padBot, 13 + tier * 5); sctx.fill();
sctx.strokeStyle = `rgba(255,255,255,${(0.06 - tier * 0.009).toFixed(3)})`;
sctx.lineWidth = 1.0; sctx.stroke();
if (tier === 1 || tier === 3) {
sctx.strokeStyle = tier === 1 ? `rgba(${this.mapConfig.accentRgb},0.3)` : 'rgba(148,163,184,0.2)';
sctx.lineWidth = tier === 1 ? 1.5 : 1.1; sctx.stroke();
}
}
const drawStair = (x, y, w, h, horizSteps) => {
sctx.fillStyle = 'rgba(4,7,14,0.7)'; sctx.fillRect(x, y, w, h);
sctx.fillStyle = 'rgba(148,163,184,0.14)';
for (let k = 0; k < 5; k++) {
if (horizSteps) sctx.fillRect(x + 1, y + (k / 5) * h, w - 2, 1);
else sctx.fillRect(x + (k / 5) * w, y + 1, 1, h - 2);
}
};
for (let x = bounds.left + 90; x < bounds.right - 60; x += 126) {
drawStair(x - 4, bounds.top - apron - numTiers * tierDepths.top, 8, numTiers * tierDepths.top, true);
drawStair(x - 4, bounds.bottom + apron, 8, numTiers * tierDepths.bottom, true);
}
for (let y = bounds.top + 84; y < bounds.bottom - 56; y += 118) {
drawStair(bounds.left - apron - numTiers * tierDepths.left, y - 4, numTiers * tierDepths.left, 8, false);
drawStair(bounds.right + apron, y - 4, numTiers * tierDepths.right, 8, false);
}
// Clean safety apron separating neon arena border from spectator row 0
traceRoundedRect(sctx, bounds.left - apron, bounds.top - apron, bounds.width + apron * 2, bounds.height + apron * 2, 12);
sctx.fillStyle = '#0d1629'; sctx.fill();
sctx.save(); sctx.clip();
sctx.strokeStyle = 'rgba(255,209,102,0.13)'; sctx.lineWidth = 4;
for (let hx = bounds.left - 40; hx < bounds.right + 60; hx += 22) {
sctx.beginPath(); sctx.moveTo(hx, bounds.top - apron - 4); sctx.lineTo(hx + 10, bounds.top + 2);
sctx.moveTo(hx, bounds.bottom - 2); sctx.lineTo(hx + 10, bounds.bottom + apron + 4); sctx.stroke();
}
sctx.restore();
traceRoundedRect(sctx, bounds.left - apron, bounds.top - apron, bounds.width + apron * 2, bounds.height + apron * 2, 12);
sctx.strokeStyle = `rgba(${this.mapConfig.accentRgb},0.36)`; sctx.lineWidth = 1.6; sctx.stroke();
if (this.crowdStamps) {
for (const sp of staticSpots) {
const img = this.crowdStamps[sp.team][sp.pose][sp.v]; if (!img) continue;
const sz = 24 * sp.sc;
sctx.globalAlpha = clamp(0.95 - sp.tier * 0.13, 0.34, 0.95);
sctx.drawImage(img, sp.x - sz * 0.5, sp.y - sz * 0.5, sz, sz);
}
sctx.globalAlpha = 1;
}
this.crowdStaticCanvas = base.c;
// Pre-render 3-state DPR-aware offscreen animation bank: calm bob / hype wave / victory frenzy
if (this.crowdStamps) {
const bank = { calm: null, wave: null, frenzy: null };
const states = [['calm', 0, 0, 0], ['wave', 2.2, 0.15, 0], ['frenzy', 3.4, 0.3, 1]];
for (const [name, lift, glowAlpha, doFlash] of states) {
const layer = mkLayer(); if (!layer) continue;
const lx = layer.lx;
for (const sp of animSpots) {
const img = this.crowdStamps[sp.team][sp.pose][sp.v]; if (!img) continue;
const waveOff = name === 'wave' ? Math.max(0, Math.sin(sp.waveX * 6.0)) * lift : name === 'frenzy' ? (0.45 + 0.55 * Math.abs(Math.sin(sp.ph))) * lift : Math.sin(sp.ph) * 0.8;
const by = -waveOff;
const sz = 24 * sp.sc * (name === 'frenzy' ? 1.09 : name === 'wave' ? 1.03 : 1.0);
lx.globalAlpha = clamp(0.98 - sp.tier * 0.11 + (name === 'frenzy' ? 0.12 : 0), 0.44, 1.0);
if (sp.pose === 'flag' || sp.pose === 'glowstick') {
const tilt = name === 'calm' ? 0.04 * Math.sin(sp.ph) : (name === 'wave' ? 0.12 : 0.18) * Math.sin(sp.ph + sp.waveX * 4);
lx.save(); lx.translate(sp.x, sp.y + by); lx.rotate(tilt);
lx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz); lx.restore();
} else {
lx.drawImage(img, sp.x - sz * 0.5, sp.y + by - sz * 0.5, sz, sz);
}
if (sp.pose === 'glowstick' && glowAlpha > 0) {
lx.globalAlpha = glowAlpha; lx.fillStyle = `rgb(${sp.glowCol})`;
lx.beginPath(); lx.arc(sp.x, sp.y + by - 5 * sp.sc, 7.2 * sp.sc, 0, Math.PI * 2); lx.fill();
}
if (doFlash && Math.sin(sp.fSeed) > 0.78) {
lx.globalAlpha = 0.88; lx.fillStyle = '#ffffff';
lx.beginPath(); lx.arc(sp.x, sp.y + by - 1, 3.6, 0, Math.PI * 2); lx.fill();
}
}
lx.globalAlpha = 1;
bank[name] = layer.c;
}
this.crowdAnimBank = bank;
}
}
}
} catch (err) {
console.warn('[DANGER] Stadium crowd bake warning:', err);
this.crowdStaticCanvas = null;
this.crowdAnimBank = null;
}
}
drawStadiumSurroundings(ctx, intensity = 0.45, crowdState = null) {
try {
this.ensureStadiumCrowd();
const { viewportWidth: vw, viewportHeight: vh, bounds, sceneryTime: t, crowdBleed: bleed } = this;
const mode = (crowdState && crowdState.mode) || 'match';
const winner = (crowdState && crowdState.winner) || null;
const surge = mode === 'surge' ? 1 : mode === 'victory' ? 1.25 : 0;
ctx.save();
if (this.crowdStaticCanvas && typeof ctx.drawImage === 'function') {
ctx.drawImage(this.crowdStaticCanvas, -bleed, -bleed, vw + bleed * 2, vh + bleed * 2);
} else {
ctx.fillStyle = '#050811'; ctx.fillRect(-80, -80, vw + 160, vh + 160);
ctx.strokeStyle = `rgba(${this.mapConfig.accentRgb}, ${(0.14 + intensity * 0.1).toFixed(2)})`;
ctx.lineWidth = 1.2;
for (let tier = 1; tier <= 4; tier++) {
const pad = tier * 10;
traceRoundedRect(ctx, bounds.left - pad, bounds.top - pad, bounds.width + pad * 2, bounds.height + pad * 2, 10 + tier * 2);
ctx.stroke();
}
}
// Blit pre-rendered 3-state DPR-aware animation bank (locked 60 FPS — 1-2 drawImage calls!)
if (this.crowdAnimBank && typeof ctx.drawImage === 'function') {
const bobY = Math.sin(t * (mode === 'victory' ? 5.6 : mode === 'surge' ? 4.4 : 2.3)) * (mode === 'victory' ? 1.9 : mode === 'surge' ? 1.4 : 0.75);
if (mode === 'victory' && this.crowdAnimBank.frenzy) {
const mix = 0.55 + 0.45 * Math.sin(t * 6.5);
ctx.globalAlpha = 1; ctx.drawImage(this.crowdAnimBank.wave || this.crowdAnimBank.calm, -bleed, -bleed + bobY * 0.5, vw + bleed * 2, vh + bleed * 2);
ctx.globalAlpha = mix; ctx.drawImage(this.crowdAnimBank.frenzy, -bleed, -bleed + bobY, vw + bleed * 2, vh + bleed * 2);
} else if (mode === 'surge' && this.crowdAnimBank.wave) {
const mix = 0.45 + 0.55 * Math.sin(t * 4.2);
ctx.globalAlpha = 1; ctx.drawImage(this.crowdAnimBank.calm, -bleed, -bleed + bobY * 0.5, vw + bleed * 2, vh + bleed * 2);
ctx.globalAlpha = mix; ctx.drawImage(this.crowdAnimBank.wave, -bleed, -bleed + bobY, vw + bleed * 2, vh + bleed * 2);
} else if (this.crowdAnimBank.calm) {
ctx.globalAlpha = 1; ctx.drawImage(this.crowdAnimBank.calm, -bleed, -bleed + bobY, vw + bleed * 2, vh + bleed * 2);
}
}
// Sparse reactive camera flash pops & winning-side glowstick shimmer (tiny sampled set)
const flashThresh = mode === 'victory' ? 0.9 : mode === 'surge' ? 0.94 : 0.985 - intensity * 0.006;
for (const sp of this.crowdFlashSpots) {
const isWin = mode === 'victory' && (winner === 'tie' || winner === sp.team);
if (isWin) {
ctx.globalAlpha = 0.24 * (0.6 + 0.4 * Math.sin(t * 8 + sp.ph));
ctx.fillStyle = `rgb(${sp.glowCol})`;
ctx.beginPath(); ctx.arc(sp.x, sp.y - 3, 9, 0, Math.PI * 2); ctx.fill();
}
if (Math.sin(t * (mode === 'match' ? 2.6 : 4.8) + sp.fSeed) > flashThresh) {
ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(sp.x, sp.y - 1, 3.8 + surge * 1.4, 0, Math.PI * 2); ctx.fill();
}
}
// Outer stand confetti burst on match victory
if (mode === 'victory' && this.crowdConfetti.length) {
const winCols = winner === 'blue' ? ['#00e5ff', '#e0faff', '#ffd166'] : winner === 'red' ? ['#ff2a55', '#ffd166', '#ffe4e9'] : ['#00e5ff', '#ff2a55', '#ffd166'];
for (const cf of this.crowdConfetti) {
const cx = cf.x + Math.sin(t * cf.spd + cf.ph) * cf.drift;
const cy = cf.y + Math.cos(t * (cf.spd * 0.85) + cf.ph) * 6;
ctx.globalAlpha = 0.8; ctx.fillStyle = winCols[cf.colIdx];
ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 3.5 + cf.ph);
ctx.fillRect(-cf.sz, -cf.sz * 0.45, cf.sz * 2, cf.sz * 0.9);
ctx.restore();
}
}
// Subtle dark atmospheric scrim behind arena + dedicated scrim under top HUD bar
ctx.globalAlpha = 1;
ctx.fillStyle = mode === 'victory' ? 'rgba(4,7,15,0.16)' : mode === 'surge' ? 'rgba(4,7,15,0.22)' : 'rgba(4,7,15,0.3)';
ctx.fillRect(-80, -80, vw + 160, vh + 160);
const topScrim = ctx.createLinearGradient(0, -10, 0, bounds.top + 8);
topScrim.addColorStop(0, 'rgba(3,6,14,0.72)');
topScrim.addColorStop(0.7, 'rgba(3,6,14,0.42)');
topScrim.addColorStop(1, 'rgba(3,6,14,0)');
ctx.fillStyle = topScrim; ctx.fillRect(-80, -10, vw + 160, bounds.top + 18);
ctx.restore();
} catch (err) {
console.warn('[DANGER] Stadium crowd draw warning:', err);
try { ctx.restore(); } catch (_) {}
ctx.fillStyle = '#050811'; ctx.fillRect(-80, -80, this.viewportWidth + 160, this.viewportHeight + 160);
}
}
drawStadiumSpotlights(ctx, intensity = 0.45, converge = false) {
const { viewportWidth: vw, bounds, sceneryTime: t } = this;
const alpha = 0.04 + intensity * 0.065;
const anchors = [
{ x: bounds.left + 12, y: Math.max(0, bounds.top - 18), col: '0,229,255', dir: 1, ph: 0 },
{ x: bounds.right - 12, y: Math.max(0, bounds.top - 18), col: '255,42,85', dir: -1, ph: 1.7 },
{ x: vw * 0.32, y: 0, col: this.mapConfig.accentRgb, dir: 1, ph: 3.1 },
{ x: vw * 0.68, y: 0, col: this.mapConfig.accentSecondaryRgb, dir: -1, ph: 4.5 },
];
ctx.save();
traceRoundedRect(ctx, bounds.left, bounds.top, bounds.width, bounds.height, 8);
ctx.clip();
for (const a of anchors) {
const tx = converge ? lerp(bounds.centerX, bounds.centerX + a.dir * bounds.width * 0.14, 0.45) : bounds.centerX + Math.sin(t * (0.42 + intensity * 0.25) + a.ph) * bounds.width * 0.38;
const ty = converge ? bounds.centerY : bounds.centerY + Math.cos(t * 0.33 + a.ph) * bounds.height * 0.18;
const ang = Math.atan2(ty - a.y, tx - a.x);
const len = Math.max(bounds.width, bounds.height) * 0.95;
const spread = 0.095 + (converge ? -0.025 : 0.015 * Math.sin(t + a.ph));
const ex1 = a.x + Math.cos(ang - spread) * len, ey1 = a.y + Math.sin(ang - spread) * len;
const ex2 = a.x + Math.cos(ang + spread) * len, ey2 = a.y + Math.sin(ang + spread) * len;
const grad = ctx.createLinearGradient(a.x, a.y, (ex1 + ex2) * 0.5, (ey1 + ey2) * 0.5);
grad.addColorStop(0, `rgba(${a.col},${(alpha * 1.4).toFixed(3)})`);
grad.addColorStop(0.55, `rgba(${a.col},${(alpha * 0.55).toFixed(3)})`);
grad.addColorStop(1, `rgba(${a.col},0)`);
ctx.fillStyle = grad;
ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(ex1, ey1); ctx.lineTo(ex2, ey2); ctx.closePath(); ctx.fill();
}
ctx.restore();
}
setMap(mapId) {
const nextId = MAPS[mapId] ? mapId : 'neon_grid';
this.mapId = nextId;
this.mapConfig = MAPS[nextId];
this.crowdReadyKey = '';
if (this.bounds.width > 0) { this.rebuildArenaFeatures(); }
}
resize(viewportWidth, viewportHeight, hudBottom) {
this.viewportWidth = viewportWidth;
this.viewportHeight = viewportHeight;
const minViewportDim = Math.min(viewportWidth, viewportHeight);
const sidePad = clamp(minViewportDim * CONFIG.ARENA.edgePaddingRatio, CONFIG.ARENA.minEdgePadding, CONFIG.ARENA.maxEdgePadding);
const topPad = Math.max(sidePad, hudBottom + CONFIG.ARENA.hudClearance);
const left = Math.round(sidePad);
const right = Math.round(viewportWidth - sidePad);
const top = Math.round(topPad);
const bottom = Math.round(viewportHeight - sidePad);
const width = Math.max(120, right - left);
const height = Math.max(120, bottom - top);
this.bounds = {
left, top, right: left + width, bottom: top + height, width, height, centerX: left + width * 0.5, centerY: top + height * 0.5, minDim: Math.min(width, height), };
this.rebuildArenaFeatures();
}
rebuildArenaFeatures() {
const { left, top, right, bottom, width, height, minDim } = this.bounds;
const layout = computeMapLayout(this.mapId, this.bounds, minDim * CONFIG.DANGER_BOX.startRatio);
this.mapConfig = layout.theme;
this.boostPads = layout.boostPads;
this.pillars = layout.pillars;
this.angledPillars = layout.angledPillars;
this.barriers = layout.barriers;
this.ovalTrack = layout.ovalTrack;
this.spawns = layout.spawns;
const isClearOfObstacles = (x, y, r) => {
for (const p of this.pillars) {
if (Math.hypot(x - p.x, y - p.y) < p.radius + r + 14) return false;
}
for (const ap of this.angledPillars) {
if (pointToSegmentDistSq(x, y, ap.ax, ap.ay, ap.bx, ap.by) < (ap.radius + r + 14) ** 2) { return false; }
}
for (const b of this.barriers) {
if (checkCircleAABB(x, y, r + 12, b.x, b.y, b.x + b.w, b.y + b.h)) return false;
}
return true;
};
const pX = clamp(width * 0.068, 36, 68);
const pY = clamp(height * 0.1, 36, 66);
const pRx = clamp(minDim * 0.056, 22, 38);
const rawPuddles = this.mapId === 'pinball_alley'
? []
: [{ x: right - pX, y: top + pY, rx: pRx, ry: pRx * 0.72, angle: -0.35, splashTimer: 0 }, { x: left + pX, y: bottom - pY, rx: pRx * 0.94, ry: pRx * 0.68, angle: -0.28, splashTimer: 0 },];
this.puddles = rawPuddles.filter((p) => isClearOfObstacles(p.x, p.y, p.rx));
const tR = clamp(minDim * 0.052, 20, 34);
const rawTrees = this.mapId === 'pinball_alley' || this.mapId === 'four_rooms'
? [{ x: left + 26, y: top + 24, radius: tR * 0.72, alpha: 1, phase: 0.4, rustleCooldown: 0 }, { x: right - 26, y: bottom - 24, radius: tR * 0.72, alpha: 1, phase: 3.1, rustleCooldown: 0 },]
: [{ x: left + 36, y: top + 34, radius: tR, alpha: 1, phase: 0.4, rustleCooldown: 0 }, { x: left + 74, y: top + 28, radius: tR * 0.82, alpha: 1, phase: 1.9, rustleCooldown: 0 },
{ x: right - 36, y: bottom - 34, radius: tR, alpha: 1, phase: 3.1, rustleCooldown: 0 }, { x: right - 74, y: bottom - 28, radius: tR * 0.82, alpha: 1, phase: 4.5, rustleCooldown: 0 },];
this.trees = rawTrees.filter((t) => isClearOfObstacles(t.x, t.y, t.radius));
this.rocksMoss = [{ x: left + 22, y: top + 66, r: 9, angle: 0.4, moss: true }, { x: right - 24, y: top + 32, r: 10, angle: 1.2, moss: true }, { x: right - 22, y: bottom - 68, r: 8.5, angle: 2.3, moss: true },
{ x: left + 24, y: bottom - 32, r: 10, angle: 0.8, moss: true }, { x: left + 56, y: bottom - 22, r: 7, angle: 1.7, moss: false }, { x: right - 56, y: top + 22, r: 7, angle: 2.9, moss: false },
].filter((rm) => isClearOfObstacles(rm.x, rm.y, rm.r));
this.beacons = [{
x: left + 12, y: top + 12, angle: Math.PI * 0.25, color: this.mapConfig.accent, rgb: this.mapConfig.accentRgb, phase: 0, }, {
x: right - 12, y: top + 12, angle: Math.PI * 0.75, color: this.mapConfig.accentSecondary, rgb: this.mapConfig.accentSecondaryRgb, phase: 1.5, }, {
x: right - 12, y: bottom - 12, angle: -Math.PI * 0.75, color: this.mapConfig.accent, rgb: this.mapConfig.accentRgb, phase: 3.1, }, {
x: left + 12, y: bottom - 12, angle: -Math.PI * 0.25, color: this.mapConfig.accentSecondary, rgb: this.mapConfig.accentSecondaryRgb, phase: 4.6, },];
this.ambientMotes = Array.from({ length: 14 }, (_, i) => ({
x: randRange(left + 16, right - 16), y: randRange(top + 16, bottom - 16), vx: randRange(-9, 9), vy: randRange(-8, 8), phase: randRange(0, Math.PI * 2), size: randRange(1.2, 2.3), color: i % 3 === 0
? this.mapConfig.accent
: i % 3 === 1
? this.mapConfig.accentSecondary
: '#e2f2ff', }));
this.windLeaves = Array.from({ length: 6 }, () => ({
x: randRange(left, right), y: randRange(top, bottom), vx: randRange(18, 34), vy: randRange(8, 22), rot: randRange(0, Math.PI * 2), rotVel: randRange(-2.6, 2.6), swayPhase: randRange(0, Math.PI * 2), size: randRange(3.2, 5.2),
color: Math.random() < 0.5 ? '#2ec4b6' : '#52b788', }));
}
update(dt, isActive, dangerGrowthProgress = 0, blueCar = null, redCar = null, effects = null) {
const gridPeriod = CONFIG.GRID.minorSize * CONFIG.GRID.majorEvery;
const speedFactor = isActive ? 1.25 : 1.0;
this.sceneryTime += dt;
this.gridOffsetX = (this.gridOffsetX + CONFIG.GRID.driftSpeedX * speedFactor * dt) % gridPeriod;
this.gridOffsetY = (this.gridOffsetY + CONFIG.GRID.driftSpeedY * speedFactor * dt) % gridPeriod;
const criticalBoost = dangerGrowthProgress >= 0.7 ? (dangerGrowthProgress - 0.7) / 0.3 : 0;
this.wallPulsePhase += dt * ((isActive ? 2.4 : 1.4) + criticalBoost * 2.1);
for (const pad of this.boostPads) {
pad.phase += dt * 4.2;
pad.flash = Math.max(0, pad.flash - dt * 2.8);
}
for (const p of this.pillars) {
p.pulse += dt * 3.0;
p.flash = Math.max(0, p.flash - dt * 3.4);
}
for (const ap of this.angledPillars) {
ap.pulse += dt * 3.2;
ap.flash = Math.max(0, ap.flash - dt * 3.4);
}
for (const b of this.barriers) {
b.flash = Math.max(0, b.flash - dt * 3.6);
}
for (const b of this.beacons) {
b.phase += dt * 2.1;
}
for (const t of this.trees) {
t.rustleCooldown = Math.max(0, t.rustleCooldown - dt);
let underCanopy = false;
for (const car of [blueCar, redCar]) {
if (!car || !car.alive) continue;
if (Math.hypot(car.x - t.x, car.y - t.y) < t.radius * 1.18) {
underCanopy = true;
if (isActive && effects && t.rustleCooldown <= 0) {
t.rustleCooldown = 0.55;
effects.spawnLeafRustle(t.x, t.y);
}
}
}
const targetAlpha = underCanopy ? 0.45 : 1.0;
t.alpha = lerp(t.alpha, targetAlpha, 1 - Math.exp(-10 * dt));
}
const { left, top, right, bottom } = this.bounds;
for (const m of this.ambientMotes) {
m.phase += dt * 2.4;
m.x += m.vx * dt;
m.y += m.vy * dt;
if (m.x < left + 8) m.x = right - 8;
else if (m.x > right - 8) m.x = left + 8;
if (m.y < top + 8) m.y = bottom - 8;
else if (m.y > bottom - 8) m.y = top + 8;
}
for (const leaf of this.windLeaves) {
leaf.swayPhase += dt * 2.8;
leaf.x += (leaf.vx + Math.sin(leaf.swayPhase) * 14) * dt;
leaf.y += leaf.vy * dt;
leaf.rot += leaf.rotVel * dt;
if (leaf.x > right + 12 || leaf.y > bottom + 12) {
leaf.x = randRange(left - 8, right * 0.65);
leaf.y = top - 8;
}
}
}
drawBackdrop(ctx, dangerBox, stadiumIntensity = 0.45, crowdState = null) {
const { viewportWidth: vw, viewportHeight: vh, bounds } = this;
this.drawStadiumSurroundings(ctx, stadiumIntensity, crowdState);
ctx.save();
traceRoundedRect(ctx, bounds.left, bounds.top, bounds.width, bounds.height, 8);
ctx.clip();
drawMapFloorSurface(ctx, this.mapId, bounds, {
time: this.sceneryTime, ovalTrack: this.ovalTrack, isMini: false, });
this.drawAmbientGlow(ctx, bounds, dangerBox);
ctx.restore();
this.drawVignette(ctx, vw, vh);
}
drawGroundFeatures(ctx, dangerBox) {
if (this.ovalTrack) { this.drawOvalTrack(ctx); }
this.drawRumbleCurbs(ctx);
this.drawStartingGridBoxes(ctx, dangerBox);
this.drawPuddles(ctx);
this.drawRocksAndMoss(ctx);
this.drawBoostPads(ctx);
this.drawBarriers(ctx);
this.drawAngledPillars(ctx);
this.drawPillars(ctx);
}
drawOvalTrack(ctx) {
const ov = this.ovalTrack;
if (!ov) return;
ctx.save();
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.outerRx, ov.outerRy, 0, 0, Math.PI * 2);
ctx.ellipse(ov.cx, ov.cy, ov.innerRx, ov.innerRy, 0, 0, Math.PI * 2, true);
ctx.fillStyle = 'rgba(16, 185, 129, 0.045)';
ctx.fill();
ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
ctx.lineWidth = 2.6;
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.outerRx, ov.outerRy, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.strokeStyle = 'rgba(16, 185, 129, 0.34)';
ctx.lineWidth = 2.2;
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.innerRx, ov.innerRy, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.strokeStyle = 'rgba(163, 230, 53, 0.34)';
ctx.lineWidth = 1.8;
ctx.setLineDash([14, 14]);
ctx.beginPath();
ctx.ellipse(ov.cx, ov.cy, ov.midRx, ov.midRy, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.setLineDash([]);
ctx.restore();
}
drawBarriers(ctx) {
for (const b of this.barriers) {
const cr = b.cornerR || 6;
ctx.save();
traceRoundedRect(ctx, b.x + 3, b.y + 5, b.w, b.h, cr);
ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
ctx.fill();
traceRoundedRect(ctx, b.x, b.y, b.w, b.h, cr);
ctx.fillStyle = b.fill || '#101d2e';
ctx.fill();
const edgeColor = b.flash > 0.25 ? '#ffffff' : b.color || this.mapConfig.accent;
ctx.strokeStyle = edgeColor;
ctx.shadowColor = edgeColor;
ctx.shadowBlur = 14 + b.flash * 12;
ctx.lineWidth = 2.2;
ctx.stroke();
ctx.shadowBlur = 0;
if (b.w > cr * 2 + 4) {
ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
ctx.lineWidth = 1.25;
ctx.beginPath();
ctx.moveTo(b.x + cr, b.y + 1.4);
ctx.lineTo(b.x + b.w - cr, b.y + 1.4);
ctx.stroke();
}
const inset = Math.min(4.5, Math.min(b.w, b.h) * 0.24);
if (b.w > inset * 3 && b.h > inset * 3) {
traceRoundedRect(ctx, b.x + inset, b.y + inset, b.w - inset * 2, b.h - inset * 2, Math.max(2, cr - inset));
ctx.strokeStyle = b.innerColor || 'rgba(255, 255, 255, 0.35)';
ctx.lineWidth = 1.2;
ctx.stroke();
}
ctx.restore();
}
}
drawAngledPillars(ctx) {
for (const ap of this.angledPillars) {
const pulse = 0.5 + 0.5 * Math.sin(ap.pulse);
ctx.save();
ctx.lineCap = 'round';
ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
ctx.lineWidth = ap.radius * 2.1;
ctx.beginPath();
ctx.moveTo(ap.ax + 3, ap.ay + 5);
ctx.lineTo(ap.bx + 3, ap.by + 5);
ctx.stroke();
        ctx.strokeStyle = `rgba(${this.mapConfig.accentRgb}, ${(0.2 + ap.flash * 0.38).toFixed(3)})`;
ctx.lineWidth = ap.radius * 3.1;
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay);
ctx.lineTo(ap.bx, ap.by);
ctx.stroke();
const rimColor = ap.flash > 0.25 ? '#ffffff' : ap.color;
ctx.shadowColor = rimColor;
ctx.shadowBlur = 14 + ap.flash * 12;
ctx.strokeStyle = rimColor;
ctx.lineWidth = ap.radius * 2.0;
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay);
ctx.lineTo(ap.bx, ap.by);
ctx.stroke();
ctx.strokeStyle = '#150b1f';
ctx.shadowBlur = 0;
ctx.lineWidth = Math.max(2, ap.radius * 1.48);
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
ctx.lineWidth = Math.max(1.2, ap.radius * 0.35);
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay - ap.radius * 0.55);
ctx.lineTo(ap.bx, ap.by - ap.radius * 0.55);
ctx.stroke();
ctx.strokeStyle = ap.flash > 0.25 ? '#ffffff' : ap.secondaryColor || this.mapConfig.accentSecondary;
ctx.globalAlpha = 0.65 + pulse * 0.32;
ctx.lineWidth = Math.max(2, ap.radius * 0.42);
ctx.beginPath();
ctx.moveTo(ap.ax, ap.ay);
ctx.lineTo(ap.bx, ap.by);
ctx.stroke();
ctx.restore();
}
}
drawCanopyAndAmbient(ctx) {
this.drawCornerBeacons(ctx);
this.drawCornerTrees(ctx);
this.drawAmbientMotesAndLeaves(ctx);
}
drawRumbleCurbs(ctx) {
const { left, top, right, bottom, width, height } = this.bounds;
const curbLen = 14;
const curbThick = 4.5;
ctx.save();
const drawRun = (x0, y0, dx, dy, count, isHorizontal) => {
for (let i = 0; i < count; i++) {
ctx.fillStyle = i % 2 === 0
              ? `rgba(${this.mapConfig.accentRgb}, 0.28)`
              : `rgba(${this.mapConfig.accentSecondaryRgb}, 0.26)`;
const cx = x0 + dx * i * curbLen;
const cy = y0 + dy * i * curbLen;
if (isHorizontal) {
ctx.fillRect(cx, cy, curbLen - 2, curbThick);
} else { ctx.fillRect(cx, cy, curbThick, curbLen - 2); }
}
};
const topCount = Math.min(8, Math.floor(width / 54));
drawRun(left + 22, top + 2, 1, 0, topCount, true);
drawRun(right - 22 - topCount * curbLen, top + 2, 1, 0, topCount, true);
drawRun(left + 22, bottom - 2 - curbThick, 1, 0, topCount, true);
drawRun(right - 22 - topCount * curbLen, bottom - 2 - curbThick, 1, 0, topCount, true);
const sideCount = Math.min(6, Math.floor(height / 64));
drawRun(left + 2, top + 22, 0, 1, sideCount, false);
drawRun(right - 2 - curbThick, top + 22, 0, 1, sideCount, false);
drawRun(left + 2, bottom - 22 - sideCount * curbLen, 0, 1, sideCount, false);
drawRun(right - 2 - curbThick, bottom - 22 - sideCount * curbLen, 0, 1, sideCount, false);
ctx.restore();
}
drawStartingGridBoxes(ctx, dangerBox) {
const { left, right, centerX, centerY, minDim } = this.bounds;
const startHalf = dangerBox.computeTargetSize(minDim) * 0.5;
const blueSp = (this.spawns && this.spawns.blue) || {
x: (left + (centerX - startHalf)) * 0.5, y: centerY, angle: -Math.PI / 2, };
const redSp = (this.spawns && this.spawns.red) || {
x: (centerX + startHalf + right) * 0.5, y: centerY, angle: Math.PI / 2, };
const boxW = clamp(minDim * 0.078, 36, 56);
const boxH = clamp(minDim * 0.115, 58, 92);
const drawGrid = (gx, gy, forwardAngle, colorRgb) => {
ctx.save();
ctx.translate(gx, gy);
ctx.rotate(forwardAngle + Math.PI * 0.5);
const dirY = -1;
        ctx.strokeStyle = `rgba(${colorRgb}, 0.14)`;
ctx.lineWidth = 1.4;
ctx.beginPath();
ctx.moveTo(-boxW * 0.5, dirY * boxH * 0.45);
ctx.lineTo(-boxW * 0.5, dirY * boxH * 0.5);
ctx.lineTo(boxW * 0.5, dirY * boxH * 0.5);
ctx.lineTo(boxW * 0.5, dirY * boxH * 0.45);
ctx.moveTo(-boxW * 0.5, -dirY * boxH * 0.38);
ctx.lineTo(-boxW * 0.5, -dirY * boxH * 0.5);
ctx.lineTo(-boxW * 0.22, -dirY * boxH * 0.5);
ctx.moveTo(boxW * 0.5, -dirY * boxH * 0.38);
ctx.lineTo(boxW * 0.5, -dirY * boxH * 0.5);
ctx.lineTo(boxW * 0.22, -dirY * boxH * 0.5);
ctx.stroke();
        ctx.strokeStyle = `rgba(${colorRgb}, 0.07)`;
for (const offset of [-boxH * 0.14, boxH * 0.12]) {
ctx.beginPath();
ctx.moveTo(-boxW * 0.28, offset - dirY * 6);
ctx.lineTo(0, offset + dirY * 7);
ctx.lineTo(boxW * 0.28, offset - dirY * 6);
ctx.stroke();
}
ctx.restore();
};
drawGrid(blueSp.x, blueSp.y, blueSp.angle, '0, 229, 255');
drawGrid(redSp.x, redSp.y, redSp.angle, '255, 42, 85');
}
drawPuddles(ctx) {
if (this.puddles.length === 0) return;
ctx.save();
for (const p of this.puddles) {
ctx.save();
ctx.translate(p.x, p.y);
ctx.rotate(p.angle);
const grad = ctx.createRadialGradient(0, 0, p.rx * 0.15, 0, 0, p.rx);
grad.addColorStop(0, 'rgba(6, 48, 66, 0.78)');
grad.addColorStop(0.68, 'rgba(10, 74, 98, 0.62)');
grad.addColorStop(1, 'rgba(0, 229, 255, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = 'rgba(100, 232, 255, 0.34)';
ctx.lineWidth = 1.25;
ctx.beginPath();
ctx.ellipse(0, 0, p.rx * 0.84, p.ry * 0.84, 0, -0.4, 1.8);
ctx.stroke();
ctx.restore();
}
ctx.restore();
}
drawRocksAndMoss(ctx) {
ctx.save();
for (const rm of this.rocksMoss) {
ctx.save();
ctx.translate(rm.x, rm.y);
ctx.rotate(rm.angle);
ctx.fillStyle = '#151c29';
ctx.strokeStyle = 'rgba(138, 162, 194, 0.35)';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(-rm.r, -rm.r * 0.35);
ctx.lineTo(0, -rm.r * 0.85);
ctx.lineTo(rm.r * 0.9, -rm.r * 0.2);
ctx.lineTo(rm.r * 0.7, rm.r * 0.75);
ctx.lineTo(-rm.r * 0.6, rm.r * 0.65);
ctx.closePath();
ctx.fill();
ctx.stroke();
if (rm.moss) {
ctx.fillStyle = 'rgba(46, 196, 182, 0.45)';
ctx.beginPath();
ctx.arc(-rm.r * 0.25, -rm.r * 0.2, rm.r * 0.42, 0, Math.PI * 2);
ctx.arc(rm.r * 0.28, rm.r * 0.15, rm.r * 0.32, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}
ctx.restore();
}
drawBoostPads(ctx) {
for (const pad of this.boostPads) {
const pulse = 0.5 + 0.5 * Math.sin(pad.phase);
const boostGlow = 1 + pad.flash * 0.5;
const r = pad.radius;
ctx.save();
ctx.translate(pad.x, pad.y);
ctx.rotate(pad.angle);
const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.45);
        grad.addColorStop(0, `rgba(56, 248, 176, ${(0.28 + pad.flash * 0.35).toFixed(3)})`);
grad.addColorStop(1, 'rgba(56, 248, 176, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
ctx.fill();
traceRoundedRect(ctx, -r * 0.92, -r * 0.72, r * 1.84, r * 1.44, 6);
ctx.fillStyle = 'rgba(7, 18, 28, 0.9)';
ctx.fill();
ctx.strokeStyle = pad.flash > 0.15 ? '#ffffff' : '#38f8b0';
ctx.shadowColor = '#38f8b0';
ctx.shadowBlur = 12 * boostGlow;
ctx.lineWidth = 1.8;
ctx.stroke();
ctx.shadowBlur = 0;
for (let c = 0; c < 2; c++) {
const shift = ((pad.phase * 0.4 + c * 0.5) % 1) - 0.5;
const cx = shift * r * 0.65;
ctx.strokeStyle = c === 0 && pulse > 0.5 ? '#ffffff' : '#38f8b0';
ctx.lineWidth = 2.4;
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(cx - r * 0.22, -r * 0.36);
ctx.lineTo(cx + r * 0.18, 0);
ctx.lineTo(cx - r * 0.22, r * 0.36);
ctx.stroke();
}
ctx.restore();
}
}
drawPillars(ctx) {
for (const p of this.pillars) {
const pulse = 0.5 + 0.5 * Math.sin(p.pulse);
const r = p.radius;
const rimAccent = p.color || this.mapConfig.accent || '#00e5ff';
const innerCore = p.coreColor || this.mapConfig.accentSecondary || '#ffd166';
const haloRgb = rimAccent === this.mapConfig.accentSecondary
? this.mapConfig.accentSecondaryRgb
: this.mapConfig.accentRgb;
ctx.save();
ctx.translate(p.x, p.y);
ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
ctx.beginPath();
ctx.arc(3, 5, r * 1.04, 0, Math.PI * 2);
ctx.fill();
const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.75);
        halo.addColorStop(0, `rgba(${haloRgb}, ${(0.25 + p.flash * 0.45).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${haloRgb}, 0)`);
ctx.fillStyle = halo;
ctx.beginPath();
ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#0c1628';
ctx.strokeStyle = p.flash > 0.2 ? '#ffffff' : rimAccent;
ctx.shadowColor = p.flash > 0.2 ? '#ffffff' : rimAccent;
ctx.shadowBlur = 14 + p.flash * 12;
ctx.lineWidth = 2.6;
ctx.beginPath();
ctx.arc(0, 0, r, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
ctx.shadowBlur = 0;
ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
ctx.lineWidth = 1.6;
ctx.beginPath();
ctx.arc(0, 0, r * 0.84, -Math.PI * 0.85, -Math.PI * 0.15);
ctx.stroke();
ctx.strokeStyle = innerCore;
ctx.globalAlpha = 0.55 + pulse * 0.35 + p.flash * 0.3;
ctx.lineWidth = 1.8;
ctx.beginPath();
ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
ctx.stroke();
ctx.globalAlpha = 1;
ctx.fillStyle = p.flash > 0.2 ? '#ffd166' : rimAccent;
ctx.beginPath();
ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
}
drawCornerBeacons(ctx) {
ctx.save();
for (const b of this.beacons) {
const pulse = 0.5 + 0.5 * Math.sin(b.phase);
const coneLen = 58 + pulse * 14;
const rgb = b.rgb || this.mapConfig.accentRgb || '0, 229, 255';
ctx.save();
ctx.translate(b.x, b.y);
ctx.rotate(b.angle);
const beamGrad = ctx.createLinearGradient(0, 0, coneLen, 0);
        beamGrad.addColorStop(0, `rgba(${rgb}, 0.22)`);
beamGrad.addColorStop(1, 'rgba(7, 9, 15, 0)');
ctx.fillStyle = beamGrad;
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.lineTo(coneLen, -18);
ctx.lineTo(coneLen, 18);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.shadowColor = b.color;
ctx.shadowBlur = 10;
ctx.beginPath();
ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
ctx.restore();
}
drawCornerTrees(ctx) {
for (const t of this.trees) {
const swayX = Math.sin(this.sceneryTime * 1.45 + t.phase) * 2.6;
const swayY = Math.cos(this.sceneryTime * 1.15 + t.phase) * 1.4;
ctx.save();
ctx.globalAlpha = t.alpha * 0.45;
ctx.fillStyle = '#03050a';
ctx.beginPath();
ctx.arc(t.x + 5, t.y + 6, t.radius * 0.96, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
ctx.save();
ctx.globalAlpha = t.alpha;
ctx.translate(t.x + swayX, t.y + swayY);
ctx.fillStyle = '#0b3536';
ctx.strokeStyle = 'rgba(56, 248, 176, 0.42)';
ctx.lineWidth = 1.6;
ctx.beginPath();
for (let i = 0; i < 8; i++) {
const a = (i * Math.PI * 2) / 8 + t.phase;
const rLeaf = t.radius * (i % 2 === 0 ? 1.0 : 0.82);
const lx = Math.cos(a) * rLeaf;
const ly = Math.sin(a) * rLeaf;
if (i === 0) ctx.moveTo(lx, ly);
else ctx.lineTo(lx, ly);
}
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.fillStyle = '#145a54';
ctx.beginPath();
ctx.arc(0, 0, t.radius * 0.56, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = 'rgba(114, 243, 255, 0.28)';
ctx.beginPath();
ctx.arc(-t.radius * 0.14, -t.radius * 0.16, t.radius * 0.24, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
}
drawAmbientMotesAndLeaves(ctx) {
ctx.save();
for (const m of this.ambientMotes) {
const glow = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(m.phase));
ctx.globalAlpha = glow;
ctx.fillStyle = m.color;
ctx.beginPath();
ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
ctx.fill();
}
for (const leaf of this.windLeaves) {
ctx.save();
ctx.globalAlpha = 0.34;
ctx.translate(leaf.x, leaf.y);
ctx.rotate(leaf.rot);
ctx.fillStyle = leaf.color;
ctx.beginPath();
ctx.ellipse(0, 0, leaf.size, leaf.size * 0.46, 0, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
ctx.restore();
}
drawWallProximityGlow(ctx, blueCar, redCar) {
const { left, top, right, bottom, minDim } = this.bounds;
const warnDist = clamp(minDim * CONFIG.ARENA.nearWallWarnRatio, CONFIG.ARENA.nearWallWarnMin, CONFIG.ARENA.nearWallWarnMax);
for (const car of [blueCar, redCar]) {
if (!car || !car.alive) continue;
const dLeft = car.x - left;
const dRight = right - car.x;
const dTop = car.y - top;
const dBottom = bottom - car.y;
if (dLeft < warnDist) {
const strength = clamp(1 - dLeft / warnDist, 0, 1);
const grad = ctx.createRadialGradient(left, car.y, 4, left, car.y, warnDist * 1.15);
          grad.addColorStop(0, `rgba(255, 159, 28, ${(strength * 0.5).toFixed(3)})`);
grad.addColorStop(1, 'rgba(255, 159, 28, 0)');
ctx.fillStyle = grad;
ctx.fillRect(left - 8, car.y - warnDist, warnDist * 1.2, warnDist * 2);
}
if (dRight < warnDist) {
const strength = clamp(1 - dRight / warnDist, 0, 1);
const grad = ctx.createRadialGradient(right, car.y, 4, right, car.y, warnDist * 1.15);
          grad.addColorStop(0, `rgba(255, 159, 28, ${(strength * 0.5).toFixed(3)})`);
grad.addColorStop(1, 'rgba(255, 159, 28, 0)');
ctx.fillStyle = grad;
ctx.fillRect(right - warnDist * 1.15, car.y - warnDist, warnDist * 1.2, warnDist * 2);
}
if (dTop < warnDist) {
const strength = clamp(1 - dTop / warnDist, 0, 1);
const grad = ctx.createRadialGradient(car.x, top, 4, car.x, top, warnDist * 1.15);
          grad.addColorStop(0, `rgba(255, 159, 28, ${(strength * 0.5).toFixed(3)})`);
grad.addColorStop(1, 'rgba(255, 159, 28, 0)');
ctx.fillStyle = grad;
ctx.fillRect(car.x - warnDist, top - 8, warnDist * 2, warnDist * 1.2);
}
if (dBottom < warnDist) {
const strength = clamp(1 - dBottom / warnDist, 0, 1);
const grad = ctx.createRadialGradient(car.x, bottom, 4, car.x, bottom, warnDist * 1.15);
          grad.addColorStop(0, `rgba(255, 159, 28, ${(strength * 0.5).toFixed(3)})`);
grad.addColorStop(1, 'rgba(255, 159, 28, 0)');
ctx.fillStyle = grad;
ctx.fillRect(car.x - warnDist, bottom - warnDist * 1.15, warnDist * 2, warnDist * 1.2);
}
}
}
drawAnimatedGrid(ctx, vw, vh) {
const minor = CONFIG.GRID.minorSize;
const majorEvery = CONFIG.GRID.majorEvery;
const major = minor * majorEvery;
const pad = 64;
const startX = (this.gridOffsetX % minor) - minor * 2;
const startY = (this.gridOffsetY % minor) - minor * 2;
const majorIndexOffsetX = Math.floor(this.gridOffsetX / minor) + 1;
const majorIndexOffsetY = Math.floor(this.gridOffsetY / minor) + 1;
ctx.save();
ctx.lineWidth = 1;
ctx.beginPath();
ctx.strokeStyle = this.mapConfig.gridMinor;
for (let x = startX, col = -1; x <= vw + minor + pad; x += minor, col++) {
const isMajor = (((col - majorIndexOffsetX) % majorEvery) + majorEvery) % majorEvery === 0;
if (!isMajor) {
const px = Math.round(x) + 0.5;
ctx.moveTo(px, -pad);
ctx.lineTo(px, vh + pad);
}
}
for (let y = startY, row = -1; y <= vh + minor + pad; y += minor, row++) {
const isMajor = (((row - majorIndexOffsetY) % majorEvery) + majorEvery) % majorEvery === 0;
if (!isMajor) {
const py = Math.round(y) + 0.5;
ctx.moveTo(-pad, py);
ctx.lineTo(vw + pad, py);
}
}
ctx.stroke();
const majorStartX = (this.gridOffsetX % major) - major;
const majorStartY = (this.gridOffsetY % major) - major;
ctx.beginPath();
ctx.strokeStyle = this.mapConfig.gridMajor;
for (let x = majorStartX; x <= vw + major + pad; x += major) {
const px = Math.round(x) + 0.5;
ctx.moveTo(px, -pad);
ctx.lineTo(px, vh + pad);
}
for (let y = majorStartY; y <= vh + major + pad; y += major) {
const py = Math.round(y) + 0.5;
ctx.moveTo(-pad, py);
ctx.lineTo(vw + pad, py);
}
ctx.stroke();
ctx.fillStyle = this.mapConfig.gridNode;
for (let x = majorStartX; x <= vw + major + pad; x += major) {
for (let y = majorStartY; y <= vh + major + pad; y += major) {
ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
}
}
ctx.restore();
}
drawAmbientGlow(ctx, bounds, dangerBox) {
const pulse = dangerBox.getPulseNormalized();
const critical = dangerBox.growthProgress >= 0.7 ? clamp((dangerBox.growthProgress - 0.7) / 0.3, 0, 1) : 0;
const shape = dangerBox.shape || this.mapConfig.dangerShape || 'rect';
drawDangerFloorGlow(ctx, shape, bounds.centerX, bounds.centerY, dangerBox.size, this.mapConfig, pulse, dangerBox.growthProgress, critical);
}
drawVignette(ctx, vw, vh) {
const maxRadius = Math.hypot(vw, vh) * 0.56;
const vignette = ctx.createRadialGradient(vw * 0.5, vh * 0.5, maxRadius * 0.35, vw * 0.5, vh * 0.5, maxRadius);
vignette.addColorStop(0, 'rgba(7, 9, 15, 0)');
vignette.addColorStop(1, 'rgba(3, 4, 8, 0.54)');
ctx.fillStyle = vignette;
ctx.fillRect(-60, -60, vw + 120, vh + 120);
}
drawBoundaryWalls(ctx, isActive, dangerGrowthProgress = 0) {
const { left, top, width, height, right, bottom } = this.bounds;
const wallPulse = 0.5 + 0.5 * Math.sin(this.wallPulsePhase);
const critical = dangerGrowthProgress >= 0.7 ? clamp((dangerGrowthProgress - 0.7) / 0.3, 0, 1) : 0;
const cornerLen = clamp(this.bounds.minDim * 0.045, 14, 28);
const wallRadius = 8;
const theme = this.mapConfig;
ctx.save();
traceRoundedRect(ctx, left + 2, top + 2, width - 4, height - 4, wallRadius);
ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
ctx.lineWidth = 6;
ctx.stroke();
traceRoundedRect(ctx, left, top, width, height, wallRadius);
ctx.strokeStyle = critical > 0
          ? `rgba(${Math.round(lerp(0, 255, critical * 0.48))}, ${Math.round(lerp(229, 128, critical * 0.48))}, ${Math.round(lerp(255, 76, critical * 0.48))}, ${(0.22 + wallPulse * critical * 0.2).toFixed(3)})`
: theme.wallGlowOuter;
ctx.lineWidth = 10 + wallPulse * (isActive ? 3.2 : 1.5) + critical * (3.5 + wallPulse * 2.5);
ctx.stroke();
ctx.save();
ctx.shadowColor = critical > 0.35 && wallPulse > 0.5 ? '#ff9f1c' : theme.accent;
ctx.shadowBlur = 16 + wallPulse * (isActive ? 10 : 5) + critical * (8 + wallPulse * 8);
traceRoundedRect(ctx, left, top, width, height, wallRadius);
ctx.strokeStyle = critical > 0
          ? `rgba(255, ${Math.round(lerp(180, 120, critical))}, 76, ${(0.52 + 0.22 * wallPulse).toFixed(3)})`
: theme.wallGlowMid;
ctx.lineWidth = 4 + critical * 0.8;
ctx.stroke();
ctx.restore();
traceRoundedRect(ctx, left, top, width, height, wallRadius);
ctx.strokeStyle = theme.wallCore;
ctx.lineWidth = 1.6;
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
ctx.lineWidth = 1.1;
ctx.beginPath();
ctx.moveTo(left + wallRadius + 2, top + 0.8);
ctx.lineTo(right - wallRadius - 2, top + 0.8);
ctx.stroke();
ctx.save();
ctx.strokeStyle = theme.cornerBracket;
ctx.shadowColor = theme.accent;
ctx.shadowBlur = 12 + critical * 6;
ctx.lineWidth = 2.6;
ctx.lineCap = 'square';
ctx.beginPath();
ctx.moveTo(left - 2, top + cornerLen);
ctx.lineTo(left - 2, top - 2);
ctx.lineTo(left + cornerLen, top - 2);
ctx.moveTo(right - cornerLen, top - 2);
ctx.lineTo(right + 2, top - 2);
ctx.lineTo(right + 2, top + cornerLen);
ctx.moveTo(right + 2, bottom - cornerLen);
ctx.lineTo(right + 2, bottom + 2);
ctx.lineTo(right - cornerLen, bottom + 2);
ctx.moveTo(left + cornerLen, bottom + 2);
ctx.lineTo(left - 2, bottom + 2);
ctx.lineTo(left - 2, bottom - cornerLen);
ctx.stroke();
ctx.restore();
const midX = this.bounds.centerX;
const midY = this.bounds.centerY;
ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.moveTo(midX, top + 2);
ctx.lineTo(midX, top + 8);
ctx.moveTo(midX, bottom - 2);
ctx.lineTo(midX, bottom - 8);
ctx.moveTo(left + 2, midY);
ctx.lineTo(left + 8, midY);
ctx.moveTo(right - 2, midY);
ctx.lineTo(right - 8, midY);
ctx.stroke();
ctx.restore();
}
}
class DangerBox {
constructor() {
this.shape = 'rect';
this.growthProgress = 0;
this.overtimeProgress = 0;
this.size = 100;
this.pulsePhase = 0;
this.stripeOffset = 0;
this.warningTimer = 0;
this.warningRings = [];
}
setShape(shape) {
this.shape = shape || 'rect';
}
reset() {
this.growthProgress = 0;
this.overtimeProgress = 0;
this.warningTimer = 0;
this.warningRings.length = 0;
}
getPulseNormalized() {
return 0.5 + 0.5 * Math.sin(this.pulsePhase);
}
computeTargetSize(arenaMinDim) {
const startSize = Math.min(arenaMinDim * 0.28, Math.max(CONFIG.DANGER_BOX.minStartPx, arenaMinDim * CONFIG.DANGER_BOX.startRatio));
const normalMax = Math.max(startSize + 16, arenaMinDim * CONFIG.DANGER_BOX.maxRatio);
const otMax = Math.max(normalMax, arenaMinDim * CONFIG.MATCH.overtimeDangerMaxRatio);
const maxSize = lerp(normalMax, otMax, this.overtimeProgress);
const baseSize = lerp(startSize, maxSize, this.growthProgress);
const growthBreath = this.growthProgress > 0 && (this.growthProgress < 1 || this.overtimeProgress > 0)
? this.getPulseNormalized() * (arenaMinDim * (0.0055 + this.overtimeProgress * 0.0035))
: 0;
return Math.min(maxSize, baseSize + growthBreath);
}
update(dt, isActive, arenaMinDim, isOvertime = false) {
const criticalBoost = this.growthProgress >= 0.7 ? ((this.growthProgress - 0.7) / 0.3) * 1.9 : 0;
const otBoost = isOvertime ? 1.8 : 0;
const pulseSpeed = CONFIG.DANGER_BOX.basePulseSpeed + (isActive ? CONFIG.DANGER_BOX.activePulseBoost * (0.35 + 0.65 * this.growthProgress) : 0) + criticalBoost + otBoost;
this.pulsePhase += dt * pulseSpeed;
this.stripeOffset = (this.stripeOffset + dt * CONFIG.DANGER_BOX.stripeSpeed * (isOvertime ? 1.85 : isActive ? 1.35 : 0.7)) %
(CONFIG.DANGER_BOX.stripeWidth * 2);
if (isActive) {
if (isOvertime) { this.overtimeProgress = Math.min(1, this.overtimeProgress + dt / 12.0); }
if (this.growthProgress < 1) {
const rateMult = isOvertime ? CONFIG.MATCH.overtimeExpandRateMult : 1.0;
this.growthProgress = Math.min(1, this.growthProgress + (dt * rateMult) / CONFIG.DANGER_BOX.expandDuration);
}
const spawnInterval = lerp(CONFIG.DANGER_BOX.warningIntervalMax, isOvertime ? 0.55 : CONFIG.DANGER_BOX.warningIntervalMin, this.growthProgress);
this.warningTimer += dt;
if (this.warningTimer >= spawnInterval) {
this.warningTimer -= spawnInterval;
this.warningRings.push({ progress: 0 });
}
}
for (let i = this.warningRings.length - 1; i >= 0; i--) {
const ring = this.warningRings[i];
ring.progress += dt / CONFIG.DANGER_BOX.warningRingLifetime;
if (ring.progress >= 1) { this.warningRings.splice(i, 1); }
}
this.size = this.computeTargetSize(arenaMinDim);
}
draw(ctx, centerX, centerY, isActive, shapeOverride = null) {
const shape = shapeOverride || this.shape || 'rect';
const pulse = this.getPulseNormalized();
const critical = this.growthProgress >= 0.7 ? clamp((this.growthProgress - 0.7) / 0.3, 0, 1) : 0;
drawDangerShape(ctx, shape, { cx: centerX, cy: centerY, size: this.size }, {
pulse, critical, isActive, growthProgress: this.growthProgress, stripeOffset: this.stripeOffset, stripeWidth: CONFIG.DANGER_BOX.stripeWidth, warningRings: this.warningRings, showStripes: true, showLabel: true, strokeWidth: 2,
});
}
}
class PowerUpManager {
constructor() {
this.items = [];
this.spawnTimer = CONFIG.POWERUPS.initialSpawnDelay;
this.nextTypeIndex = 0;
}
clear() {
this.items.length = 0;
this.spawnTimer = CONFIG.POWERUPS.initialSpawnDelay;
this.nextTypeIndex = 0;
}
static getOrbRadius(arenaMinDim) {
const { width: carW } = Car.getDimensions(arenaMinDim);
return clamp(carW * CONFIG.POWERUPS.radiusRatioOfCarWidth, CONFIG.POWERUPS.minRadius, CONFIG.POWERUPS.maxRadius);
}
remapToBounds(oldBounds, newBounds) {
if (oldBounds.width <= 0 || oldBounds.height <= 0) return;
for (const item of this.items) {
item.x = newBounds.left + ((item.x - oldBounds.left) / oldBounds.width) * newBounds.width;
item.y = newBounds.top + ((item.y - oldBounds.top) / oldBounds.height) * newBounds.height;
}
}
update(dt, isActive, arenaBounds, dangerBox, blueCar, redCar, isSurgeActive = false, arena = null
) {
for (let i = this.items.length - 1; i >= 0; i--) {
const item = this.items[i];
item.age += dt;
item.pulsePhase += dt * 3.8;
item.spawnScale = Math.min(1, item.spawnScale + dt * 5.0);
if (isActive && item.age >= item.ttl) {
this.items.splice(i, 1);
continue;
}
if (isPointInDangerReserveZone(item.x, item.y, 8, dangerBox.shape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size)
) {
this.items.splice(i, 1);
}
}
if (!isActive) return;
const cap = isSurgeActive ? CONFIG.POWERUPS.maxActive + 2 : CONFIG.POWERUPS.maxActive;
if (this.items.length < cap) {
this.spawnTimer -= dt;
if (this.spawnTimer <= 0) {
this.spawnTimer = randRange(CONFIG.POWERUPS.spawnDelayMin, CONFIG.POWERUPS.spawnDelayMax);
this.trySpawn(arenaBounds, dangerBox, blueCar, redCar, arena);
}
}
}
spawnSurgeBurst(arenaBounds, dangerBox, blueCar, redCar, count, arena = null) {
const cap = CONFIG.POWERUPS.maxActive + 2;
for (let i = 0; i < count; i++) {
if (this.items.length >= cap) break;
this.trySpawn(arenaBounds, dangerBox, blueCar, redCar, arena);
}
}
trySpawn(arenaBounds, dangerBox, blueCar, redCar, arena = null) {
const orbR = PowerUpManager.getOrbRadius(arenaBounds.minDim);
const margin = clamp(orbR + 48, CONFIG.POWERUPS.wallClearanceMin, CONFIG.POWERUPS.wallClearanceMax);
const minX = arenaBounds.left + margin;
const maxX = arenaBounds.right - margin;
const minY = arenaBounds.top + margin;
const maxY = arenaBounds.bottom - margin;
if (maxX <= minX || maxY <= minY) return false;
const minCarDist = clamp(arenaBounds.minDim * 0.14, 72, 145);
const minPillarClear = clamp(orbR + 48, CONFIG.POWERUPS.pillarClearanceMin, CONFIG.POWERUPS.pillarClearanceMax);
const minBarrierClear = clamp(orbR + 38, 56, 76);
const maxAttempts = Math.max(CONFIG.POWERUPS.spawnMaxAttempts, 28);
for (let attempt = 0; attempt < maxAttempts; attempt++) {
const x = randRange(minX, maxX);
const y = randRange(minY, maxY);
if (isPointInDangerReserveZone(x, y, orbR + 28, dangerBox.shape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size)
) {
continue;
}
if (blueCar.alive && Math.hypot(x - blueCar.x, y - blueCar.y) < minCarDist) continue;
if (redCar.alive && Math.hypot(x - redCar.x, y - redCar.y) < minCarDist) continue;
if (arena) {
let blocked = false;
for (const p of arena.pillars) {
if (Math.hypot(x - p.x, y - p.y) < p.radius + minPillarClear) {
blocked = true;
break;
}
}
if (!blocked && arena.angledPillars) {
for (const ap of arena.angledPillars) {
const apClear = ap.radius + minBarrierClear;
if (pointToSegmentDistSq(x, y, ap.ax, ap.ay, ap.bx, ap.by) < apClear * apClear) {
blocked = true;
break;
}
}
}
if (!blocked && arena.barriers) {
for (const b of arena.barriers) {
const info = pointToAABBDistance(x, y, b.x, b.y, b.x + b.w, b.y + b.h);
if (info.dist < minBarrierClear) {
blocked = true;
break;
}
}
}
if (!blocked && arena.boostPads) {
for (const pad of arena.boostPads) {
if (Math.hypot(x - pad.x, y - pad.y) < pad.radius + orbR + 14) {
blocked = true;
break;
}
}
}
if (!blocked) {
for (const t of arena.trees) {
if (Math.hypot(x - t.x, y - t.y) < t.radius + orbR + 10) {
blocked = true;
break;
}
}
}
if (blocked) continue;
}
let tooCloseToExisting = false;
for (const existing of this.items) {
if (Math.hypot(x - existing.x, y - existing.y) < CONFIG.POWERUPS.minPickupSpacing) {
tooCloseToExisting = true;
break;
}
}
if (tooCloseToExisting) continue;
const types = CONFIG.POWERUPS.types;
const type = types[this.nextTypeIndex % types.length];
this.nextTypeIndex += 1;
this.items.push({
type, x, y, age: 0, ttl: CONFIG.POWERUPS.orbTTL, pulsePhase: Math.random() * Math.PI * 2, spawnScale: 0.1, });
return true;
}
return false;
}
consumeForCar(car, arenaMinDim, effects = null) {
if (!car.alive || this.items.length === 0) return null;
const { length } = Car.getDimensions(arenaMinDim);
const orbR = PowerUpManager.getOrbRadius(arenaMinDim);
const hitRadius = length * 0.44 + orbR;
const hitDistSq = hitRadius * hitRadius;
for (let i = this.items.length - 1; i >= 0; i--) {
const item = this.items[i];
const dx = car.x - item.x;
const dy = car.y - item.y;
if (dx * dx + dy * dy > hitDistSq) continue;
const meta = POWERUP_META[item.type] || POWERUP_META.shield;
if (meta.kind === 'active' && car.hasActiveSkill()) {
if (car.slotFullCooldown <= 0) {
car.slotFullCooldown = CONFIG.POWERUPS.slotFullCooldown;
if (effects) { effects.spawnFloatingBadge(car.x, car.y, 'SLOT FULL!', '#ffd166'); }
}
continue;
}
this.items.splice(i, 1);
return item;
}
return null;
}
draw(ctx, arenaMinDim) {
if (this.items.length === 0) return;
const baseR = PowerUpManager.getOrbRadius(arenaMinDim);
for (const item of this.items) {
const pulse = 0.5 + 0.5 * Math.sin(item.pulsePhase);
const radius = baseR * item.spawnScale;
const meta = POWERUP_META[item.type] || POWERUP_META.shield;
const color = meta.color;
const rgb = meta.rgb;
const timeLeft = item.ttl - item.age;
const blinkAlpha = timeLeft <= CONFIG.POWERUPS.orbBlinkWindow
? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(item.age * 20))
: 1;
ctx.save();
ctx.globalAlpha = blinkAlpha;
ctx.translate(item.x, item.y);
const auraR = radius * (1.85 + pulse * 0.35);
const grad = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, auraR);
        grad.addColorStop(0, `rgba(${rgb}, 0.38)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(0, 0, auraR, 0, Math.PI * 2);
ctx.fill();
ctx.save();
const outerRingR = radius * (1.28 + pulse * 0.24);
        ctx.strokeStyle = `rgba(${rgb}, ${(0.42 + pulse * 0.38).toFixed(3)})`;
ctx.lineWidth = 2.0;
ctx.beginPath();
if (meta.shape === 'circle') {
ctx.arc(0, 0, outerRingR, 0, Math.PI * 2);
} else if (meta.shape === 'diamond') {
const dr = outerRingR * 1.15;
ctx.moveTo(0, -dr);
ctx.lineTo(dr, 0);
ctx.lineTo(0, dr);
ctx.lineTo(-dr, 0);
ctx.closePath();
} else {
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3 + item.pulsePhase * 0.25;
const vx = Math.cos(a) * outerRingR;
const vy = Math.sin(a) * outerRingR;
if (i === 0) ctx.moveTo(vx, vy);
else ctx.lineTo(vx, vy);
}
ctx.closePath();
}
ctx.stroke();
ctx.restore();
ctx.save();
ctx.shadowColor = color;
ctx.shadowBlur = 15 + pulse * 8;
ctx.strokeStyle = color;
ctx.fillStyle = 'rgba(8, 12, 22, 0.94)';
ctx.lineWidth = 2.3;
ctx.beginPath();
if (meta.shape === 'circle') {
ctx.arc(0, 0, radius, 0, Math.PI * 2);
} else if (meta.shape === 'diamond') {
const dr = radius * 1.14;
ctx.moveTo(0, -dr);
ctx.lineTo(dr, 0);
ctx.lineTo(0, dr);
ctx.lineTo(-dr, 0);
ctx.closePath();
} else {
ctx.rotate(item.pulsePhase * 0.35);
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3;
const vx = Math.cos(a) * radius;
const vy = Math.sin(a) * radius;
if (i === 0) ctx.moveTo(vx, vy);
else ctx.lineTo(vx, vy);
}
ctx.closePath();
}
ctx.fill();
ctx.stroke();
ctx.restore();
ctx.fillStyle = '#ffffff';
ctx.strokeStyle = color;
ctx.lineWidth = 1.6;
if (item.type === 'shield') {
const s = radius * 0.48;
ctx.beginPath();
ctx.moveTo(0, -s);
ctx.lineTo(s * 0.85, -s * 0.42);
ctx.lineTo(s * 0.65, s * 0.4);
ctx.lineTo(0, s);
ctx.lineTo(-s * 0.65, s * 0.4);
ctx.lineTo(-s * 0.85, -s * 0.42);
ctx.closePath();
ctx.fill();
} else if (item.type === 'turbo') {
const s = radius * 0.52;
ctx.beginPath();
ctx.moveTo(s * 0.25, -s);
ctx.lineTo(-s * 0.55, s * 0.08);
ctx.lineTo(-s * 0.05, s * 0.08);
ctx.lineTo(-s * 0.25, s);
ctx.lineTo(s * 0.55, -s * 0.08);
ctx.lineTo(s * 0.05, -s * 0.08);
ctx.closePath();
ctx.fill();
} else if (item.type === 'rocket') {
const s = radius * 0.52;
ctx.save();
ctx.rotate(-Math.PI / 4);
ctx.beginPath();
ctx.moveTo(s, 0);
ctx.lineTo(0, -s * 0.36);
ctx.lineTo(-s * 0.72, -s * 0.36);
ctx.lineTo(-s * 0.9, -s * 0.68);
ctx.lineTo(-s * 0.55, 0);
ctx.lineTo(-s * 0.9, s * 0.68);
ctx.lineTo(-s * 0.72, s * 0.36);
ctx.lineTo(0, s * 0.36);
ctx.closePath();
ctx.fill();
ctx.restore();
} else {
const s = radius * 0.38;
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 2.0;
ctx.beginPath();
for (let i = 0; i < 4; i++) {
const a = (i * Math.PI) / 4;
ctx.moveTo(Math.cos(a) * -s * 1.45, Math.sin(a) * -s * 1.45);
ctx.lineTo(Math.cos(a) * s * 1.45, Math.sin(a) * s * 1.45);
}
ctx.stroke();
ctx.fillStyle = color;
ctx.beginPath();
ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(-s * 0.25, -s * 0.25, s * 0.24, 0, Math.PI * 2);
ctx.fill();
}
const badgeText = meta.label;
const badgeFont = clamp(radius * 0.43, 8.5, 11);
        ctx.font = `800 ${badgeFont.toFixed(1)}px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif`;
const textW = ctx.measureText(badgeText).width;
const pillW = textW + 12;
const pillH = badgeFont + 6;
const pillY = radius * 1.38;
traceRoundedRect(ctx, -pillW * 0.5, pillY, pillW, pillH, 4);
ctx.fillStyle = 'rgba(7, 10, 19, 0.92)';
ctx.fill();
ctx.strokeStyle = color;
ctx.lineWidth = 1.2;
ctx.stroke();
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#ffffff';
ctx.fillText(badgeText, 0, pillY + pillH * 0.52);
ctx.restore();
}
}
}
class WeaponManager {
constructor() {
this.rockets = [];
this.mines = [];
}
clear() {
this.rockets.length = 0;
this.mines.length = 0;
}
remapToBounds(oldBounds, newBounds) {
if (oldBounds.width <= 0 || oldBounds.height <= 0) return;
const mapPt = (pt) => {
pt.x = newBounds.left + ((pt.x - oldBounds.left) / oldBounds.width) * newBounds.width;
pt.y = newBounds.top + ((pt.y - oldBounds.top) / oldBounds.height) * newBounds.height;
};
for (const r of this.rockets) {
mapPt(r);
r.prevX = r.x;
r.prevY = r.y;
for (const tp of r.trail) mapPt(tp);
}
for (const m of this.mines) {
mapPt(m);
}
}
fireRocket(car, arenaMinDim) {
const variant = car.rocketVariant;
if (!variant || !car.alive) return null;
car.rocketVariant = null;
const { length: L } = Car.getDimensions(arenaMinDim);
const baseSpeed = Car.getBaseSpeed(arenaMinDim);
let offsets = [0];
let speedMult = CONFIG.WEAPONS.arrowSpeedMult;
if (variant === 'triple') {
const spread = CONFIG.WEAPONS.tripleSpreadRad;
offsets = [-spread, 0, spread];
speedMult = CONFIG.WEAPONS.tripleSpeedMult;
}
const speed = baseSpeed * speedMult;
const spawnDist = L * 0.54;
for (const offset of offsets) {
const angle = normalizeAngle(car.headingAngle + offset);
const sx = car.x + Math.cos(angle) * spawnDist;
const sy = car.y + Math.sin(angle) * spawnDist;
this.rockets.push({
owner: car.palette.id, palette: car.palette, variant, x: sx, y: sy, prevX: car.x, prevY: car.y, angle, speed, bouncesLeft: 1, age: 0, ttl: CONFIG.WEAPONS.rocketMaxTTL, trail: [{ x: sx, y: sy }], });
}
return variant;
}
dropMine(car, arenaBounds, dangerBox, pillars = [], barriers = [], angledPillars = []) {
if (car.bombAmmo <= 0 || !car.alive) return false;
car.bombAmmo -= 1;
const { length: L } = Car.getDimensions(arenaBounds.minDim);
const radius = clamp(arenaBounds.minDim * CONFIG.WEAPONS.bombRadiusRatio, CONFIG.WEAPONS.bombMinRadius, CONFIG.WEAPONS.bombMaxRadius);
let mx = car.x - Math.cos(car.headingAngle) * (L * 0.66);
let my = car.y - Math.sin(car.headingAngle) * (L * 0.66);
const wallPad = radius + 6;
mx = clamp(mx, arenaBounds.left + wallPad, arenaBounds.right - wallPad);
my = clamp(my, arenaBounds.top + wallPad, arenaBounds.bottom - wallPad);
if (isPointInDangerReserveZone(mx, my, radius + 4, dangerBox.shape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size)
) {
const parts = getDangerShapeParts(dangerBox.shape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size, 0);
if (parts.kind === 'split-pill') {
const dx = mx - arenaBounds.centerX;
const dy = my - arenaBounds.centerY;
if (Math.abs(dx) >= Math.abs(dy)) {
mx = arenaBounds.centerX + (dx >= 0 ? parts.outerHalfW + radius + 6 : -(parts.outerHalfW + radius + 6));
} else { my = arenaBounds.centerY + (dy >= 0 ? parts.outerHalfH + radius + 6 : -(parts.outerHalfH + radius + 6)); }
} else {
const info = pointToDangerShapeDistance(mx, my, dangerBox.shape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size);
let nx = mx - info.closestX;
let ny = my - info.closestY;
let d = Math.hypot(nx, ny);
if (d < 1e-4) {
nx = mx - arenaBounds.centerX;
ny = my - arenaBounds.centerY;
d = Math.hypot(nx, ny);
}
if (d < 1e-4) {
nx = -Math.cos(car.headingAngle);
ny = -Math.sin(car.headingAngle);
} else {
nx /= d;
ny /= d;
}
mx = info.closestX + nx * (radius + 6);
my = info.closestY + ny * (radius + 6);
}
}
for (const p of pillars) {
const dx = mx - p.x;
const dy = my - p.y;
const minD = p.radius + radius + 6;
const dist = Math.hypot(dx, dy);
if (dist < minD && dist > 1e-4) {
mx = p.x + (dx / dist) * minD;
my = p.y + (dy / dist) * minD;
}
}
for (const ap of angledPillars) {
const abx = ap.bx - ap.ax;
const aby = ap.by - ap.ay;
const lenSq = abx * abx + aby * aby;
const t = lenSq > 1e-6 ? clamp(((mx - ap.ax) * abx + (my - ap.ay) * aby) / lenSq, 0, 1) : 0;
const cx = ap.ax + t * abx;
const cy = ap.ay + t * aby;
const dx = mx - cx;
const dy = my - cy;
const minD = ap.radius + radius + 6;
const dist = Math.hypot(dx, dy);
if (dist < minD && dist > 1e-4) {
mx = cx + (dx / dist) * minD;
my = cy + (dy / dist) * minD;
}
}
for (const b of barriers) {
const hit = checkCircleAABB(mx, my, radius + 4, b.x, b.y, b.x + b.w, b.y + b.h);
if (hit) {
const dx = mx - hit.x;
const dy = my - hit.y;
const dist = Math.hypot(dx, dy);
if (dist > 1e-4) {
mx = hit.x + (dx / dist) * (radius + 6);
my = hit.y + (dy / dist) * (radius + 6);
} else { my = Math.abs(my - b.y) <= Math.abs(my - (b.y + b.h)) ? b.y - radius - 6 : b.y + b.h + radius + 6; }
}
}
mx = clamp(mx, arenaBounds.left + wallPad, arenaBounds.right - wallPad);
my = clamp(my, arenaBounds.top + wallPad, arenaBounds.bottom - wallPad);
this.mines.push({
owner: car.palette.id, palette: car.palette, x: mx, y: my, radius, age: 0, grace: CONFIG.WEAPONS.bombGraceDuration, ttl: CONFIG.WEAPONS.bombTTL, pulsePhase: 0, });
return true;
}
update(dt, arenaBounds, dangerBox, blueCar, redCar, effects, pillars = [], barriers = [], angledPillars = []
) {
const dangerShape = dangerBox.shape || 'rect';
for (let i = this.rockets.length - 1; i >= 0; i--) {
const r = this.rockets[i];
r.age += dt;
if (r.age >= r.ttl) {
this.rockets.splice(i, 1);
continue;
}
r.prevX = r.x;
r.prevY = r.y;
r.x += Math.cos(r.angle) * r.speed * dt;
r.y += Math.sin(r.angle) * r.speed * dt;
r.trail.push({ x: r.x, y: r.y });
if (r.trail.length > 14) { r.trail.shift(); }
let bouncedPillar = false;
let destroyedByPillar = false;
for (const p of pillars) {
const hitRad = p.radius + CONFIG.WEAPONS.rocketRadius;
const distSq = pointToSegmentDistSq(p.x, p.y, r.prevX, r.prevY, r.x, r.y);
if (distSq > hitRad * hitRad) continue;
p.flash = 1.0;
const rColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
let hitX = r.x;
let hitY = r.y;
const segDx = r.x - r.prevX;
const segDy = r.y - r.prevY;
const a = segDx * segDx + segDy * segDy;
if (a > 1e-6) {
const fx = r.prevX - p.x;
const fy = r.prevY - p.y;
const b = 2 * (fx * segDx + fy * segDy);
const c = fx * fx + fy * fy - hitRad * hitRad;
const disc = b * b - 4 * a * c;
if (disc >= 0) {
const tEntry = clamp((-b - Math.sqrt(disc)) / (2 * a), 0, 1);
hitX = r.prevX + segDx * tEntry;
hitY = r.prevY + segDy * tEntry;
}
}
let nx = hitX - p.x;
let ny = hitY - p.y;
const nLen = Math.hypot(nx, ny);
if (nLen < 1e-4) {
nx = -Math.cos(r.angle);
ny = -Math.sin(r.angle);
} else {
nx /= nLen;
ny /= nLen;
}
if ((r.bouncesLeft ?? 0) > 0) {
r.bouncesLeft -= 1;
const vx = Math.cos(r.angle);
const vy = Math.sin(r.angle);
const dot = vx * nx + vy * ny;
const rvx = dot < 0 ? vx - 2 * dot * nx : nx;
const rvy = dot < 0 ? vy - 2 * dot * ny : ny;
r.angle = Math.atan2(rvy, rvx);
r.x = p.x + nx * (hitRad + 3);
r.y = p.y + ny * (hitRad + 3);
r.trail.push({ x: r.x, y: r.y });
effects.spawnRocketImpact(r.x, r.y, r.palette);
effects.spawnGridRipple(p.x, p.y, '#00e5ff', 85);
bouncedPillar = true;
break;
} else {
const hx = p.x + nx * p.radius;
const hy = p.y + ny * p.radius;
effects.spawnRocketImpact(hx, hy, r.palette);
effects.spawnScorchMark(hx, hy, 22, rColor);
effects.spawnGridRipple(hx, hy, rColor, 95);
this.rockets.splice(i, 1);
destroyedByPillar = true;
break;
}
}
if (destroyedByPillar) continue;
if (bouncedPillar) continue;
let bouncedAngled = false;
let destroyedAngled = false;
for (const ap of angledPillars) {
const hitRad = ap.radius + CONFIG.WEAPONS.rocketRadius;
const distSq = pointToSegmentDistSq(r.x, r.y, ap.ax, ap.ay, ap.bx, ap.by);
const midDistSq = pointToSegmentDistSq((r.prevX + r.x) * 0.5, (r.prevY + r.y) * 0.5, ap.ax, ap.ay, ap.bx, ap.by);
if (distSq > hitRad * hitRad && midDistSq > hitRad * hitRad) continue;
ap.flash = 1.0;
const sampleX = midDistSq < distSq ? (r.prevX + r.x) * 0.5 : r.x;
const sampleY = midDistSq < distSq ? (r.prevY + r.y) * 0.5 : r.y;
const abx = ap.bx - ap.ax;
const aby = ap.by - ap.ay;
const lenSq = abx * abx + aby * aby;
const tSeg = lenSq > 1e-6 ? clamp(((sampleX - ap.ax) * abx + (sampleY - ap.ay) * aby) / lenSq, 0, 1) : 0;
const cx = ap.ax + tSeg * abx;
const cy = ap.ay + tSeg * aby;
let nx = sampleX - cx;
let ny = sampleY - cy;
const nLen = Math.hypot(nx, ny);
if (nLen < 1e-4) {
nx = -Math.cos(r.angle);
ny = -Math.sin(r.angle);
} else {
nx /= nLen;
ny /= nLen;
}
const rColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
if ((r.bouncesLeft ?? 0) > 0) {
r.bouncesLeft -= 1;
const vx = Math.cos(r.angle);
const vy = Math.sin(r.angle);
const dot = vx * nx + vy * ny;
const rvx = dot < 0 ? vx - 2 * dot * nx : nx;
const rvy = dot < 0 ? vy - 2 * dot * ny : ny;
r.angle = Math.atan2(rvy, rvx);
r.x = cx + nx * (hitRad + 3);
r.y = cy + ny * (hitRad + 3);
r.trail.push({ x: r.x, y: r.y });
effects.spawnRocketImpact(r.x, r.y, r.palette);
effects.spawnGridRipple(cx, cy, ap.color || '#ff4ecd', 85);
bouncedAngled = true;
break;
} else {
const hx = cx + nx * ap.radius;
const hy = cy + ny * ap.radius;
effects.spawnRocketImpact(hx, hy, r.palette);
effects.spawnScorchMark(hx, hy, 22, rColor);
effects.spawnGridRipple(hx, hy, rColor, 95);
this.rockets.splice(i, 1);
destroyedAngled = true;
break;
}
}
if (destroyedAngled) continue;
if (bouncedAngled) continue;
let hitBarrier = false;
const rRad = CONFIG.WEAPONS.rocketRadius;
const segDx = r.x - r.prevX;
const segDy = r.y - r.prevY;
const segLen = Math.hypot(segDx, segDy);
for (const b of barriers) {
let hx = null;
let hy = null;
if (segLen > 1e-4) {
const hitT = rayAABBIntersection(r.prevX, r.prevY, segDx / segLen, segDy / segLen, b.x - rRad, b.y - rRad, b.x + b.w + rRad, b.y + b.h + rRad, segLen);
if (hitT !== null) {
hx = r.prevX + (segDx / segLen) * hitT;
hy = r.prevY + (segDy / segLen) * hitT;
}
}
if (hx === null) {
const hitC = checkCircleAABB(r.x, r.y, rRad, b.x, b.y, b.x + b.w, b.y + b.h);
if (hitC) {
hx = hitC.x;
hy = hitC.y;
}
}
if (hx !== null) {
b.flash = 1.0;
const rColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
effects.spawnRocketImpact(hx, hy, r.palette);
effects.spawnScorchMark(hx, hy, 24, rColor);
effects.spawnGridRipple(hx, hy, b.color || rColor, 95);
this.rockets.splice(i, 1);
hitBarrier = true;
break;
}
}
if (hitBarrier) continue;
const hitWall = r.x <= arenaBounds.left + 4 || r.x >= arenaBounds.right - 4 || r.y <= arenaBounds.top + 4 || r.y >= arenaBounds.bottom - 4;
if (hitWall) {
const cx = clamp(r.x, arenaBounds.left + 4, arenaBounds.right - 4);
const cy = clamp(r.y, arenaBounds.top + 4, arenaBounds.bottom - 4);
const rColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
effects.spawnRocketImpact(cx, cy, r.palette);
effects.spawnScorchMark(cx, cy, 22, rColor);
effects.spawnGridRipple(cx, cy, rColor, 95);
this.rockets.splice(i, 1);
continue;
}
let hitBox = null;
if (segLen > 1e-4) {
const rayT = rayDangerShapeIntersection(r.prevX, r.prevY, segDx / segLen, segDy / segLen, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size, segLen, rRad);
if (rayT !== null) {
hitBox = {
x: r.prevX + (segDx / segLen) * rayT, y: r.prevY + (segDy / segLen) * rayT, };
}
}
if (!hitBox) { hitBox = checkCircleVsDangerShape(r.x, r.y, rRad, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size); }
if (hitBox) {
const rColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
effects.spawnRocketImpact(hitBox.x, hitBox.y, r.palette);
effects.spawnScorchMark(hitBox.x, hitBox.y, 24, rColor);
effects.spawnGridRipple(hitBox.x, hitBox.y, rColor, 100);
this.rockets.splice(i, 1);
}
}
for (let i = this.mines.length - 1; i >= 0; i--) {
const m = this.mines[i];
m.age += dt;
const timeLeft = m.ttl - m.age;
const isFinalWindow = timeLeft <= CONFIG.WEAPONS.bombFastPulseWindow;
const pulseRate = isFinalWindow ? 16.0 : m.age >= m.grace ? 6.5 : 3.2;
m.pulsePhase += dt * pulseRate;
if (m.age >= m.ttl) {
effects.spawnBombBlast(m.x, m.y, m.radius, m.palette, false);
this.mines.splice(i, 1);
continue;
}
if (checkCircleVsDangerShape(m.x, m.y, m.radius * 0.55, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size)
) {
effects.spawnBombBlast(m.x, m.y, m.radius, m.palette, false);
this.mines.splice(i, 1);
}
}
}
draw(ctx) {
for (const m of this.mines) {
const armed = m.age >= m.grace;
const pulse = 0.5 + 0.5 * Math.sin(m.pulsePhase);
const timeLeft = m.ttl - m.age;
const isFinalWindow = timeLeft <= CONFIG.WEAPONS.bombFastPulseWindow;
const fadeOut = timeLeft < 1.2 ? clamp(timeLeft / 1.2, 0.3, 1) : 1;
ctx.save();
ctx.globalAlpha = fadeOut;
ctx.translate(m.x, m.y);
const grad = ctx.createRadialGradient(0, 0, m.radius * 0.15, 0, 0, m.radius);
grad.addColorStop(0, isFinalWindow
            ? `rgba(255, 110, 40, ${(0.2 + pulse * 0.28).toFixed(3)})`
: armed
? 'rgba(255, 42, 85, 0.26)'
              : `rgba(${m.palette.neonRgb}, 0.14)`
);
grad.addColorStop(1, 'rgba(255, 42, 85, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = isFinalWindow
          ? `rgba(255, 159, 28, ${(0.55 + pulse * 0.45).toFixed(3)})`
: armed
            ? `rgba(255, 58, 86, ${(0.5 + pulse * 0.45).toFixed(3)})`
            : `rgba(${m.palette.neonRgb}, 0.48)`;
ctx.lineWidth = isFinalWindow ? 2.8 : armed ? 2.0 : 1.4;
ctx.setLineDash(armed ? [] : [5, 5]);
ctx.beginPath();
ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
ctx.stroke();
ctx.setLineDash([]);
if (!armed) {
const armFrac = clamp(m.age / m.grace, 0, 1);
ctx.strokeStyle = '#ff9f1c';
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.arc(0, 0, m.radius * 0.58, -Math.PI / 2, -Math.PI / 2 + armFrac * Math.PI * 2);
ctx.stroke();
}
const coreR = m.radius * 0.34;
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 2;
ctx.beginPath();
for (let k = 0; k < 4; k++) {
const a = (k * Math.PI) / 4 + m.age * 1.2;
ctx.moveTo(Math.cos(a) * -coreR * 1.45, Math.sin(a) * -coreR * 1.45);
ctx.lineTo(Math.cos(a) * coreR * 1.45, Math.sin(a) * coreR * 1.45);
}
ctx.stroke();
ctx.fillStyle = armed && pulse > 0.5 ? '#ff2a55' : m.palette.neon;
ctx.shadowColor = isFinalWindow ? '#ff9f1c' : '#ff2a55';
ctx.shadowBlur = isFinalWindow ? 16 : armed ? 12 : 5;
ctx.beginPath();
ctx.arc(0, 0, coreR, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(0, 0, coreR * 0.42, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
for (const r of this.rockets) {
const rocketColor = r.variant === 'homing' ? '#e879f9' : r.variant === 'triple' ? '#ffb703' : '#38f8b0';
ctx.save();
if (r.trail.length >= 2) {
ctx.lineCap = 'round';
ctx.strokeStyle = rocketColor;
ctx.shadowColor = rocketColor;
ctx.shadowBlur = 10;
ctx.lineWidth = r.variant === 'arrow' ? 4.4 : 3.6;
ctx.beginPath();
ctx.moveTo(r.trail[0].x, r.trail[0].y);
for (let i = 1; i < r.trail.length; i++) {
ctx.lineTo(r.trail[i].x, r.trail[i].y);
}
ctx.stroke();
}
ctx.translate(r.x, r.y);
ctx.rotate(r.angle);
const len = r.variant === 'arrow' ? 20 : 15;
const wid = r.variant === 'arrow' ? 7 : 5.8;
ctx.fillStyle = '#ffffff';
ctx.shadowColor = rocketColor;
ctx.shadowBlur = 14;
ctx.beginPath();
ctx.moveTo(len * 0.65, 0);
ctx.lineTo(-len * 0.45, -wid * 0.55);
ctx.lineTo(-len * 0.25, 0);
ctx.lineTo(-len * 0.45, wid * 0.55);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = rocketColor;
ctx.lineWidth = 1.4;
ctx.stroke();
ctx.restore();
}
}
}
class Car {
constructor(palette) {
this.palette = palette;
this.kartId = 'default';
this.alive = true;
this.shieldTimer = 0;
this.shieldInvulnTimer = 0;
this.hazardImmunityTimer = 0;
this.trailCutGraceTimer = 0;
this.trailDeflectCooldown = 0;
this.dangerDeflectCooldown = 0;
this.turboTimer = 0;
this.boostPadTimer = 0;
this.boostPadCooldown = 0;
this.puddleSplashCooldown = 0;
this.slotFullCooldown = 0;
this.nearMissCooldown = 0;
this.nearMissBoostTimer = 0;
this.carBumpCooldown = 0;
this.rocketVariant = null;
this.bombAmmo = 0;
this.x = 0;
this.y = 0;
this.prevX = 0;
this.prevY = 0;
this.headingAngle = 0;
this.travelAngle = 0;
this.angularVelocity = 0;
this.bankAngle = 0;
this.frontWheelAngle = 0;
this.shieldPhase = 0;
this.isTurningHard = false;
this.thrusterPhase = Math.random() * Math.PI * 2;
this.wallFlash = 0;
this.trail = [];
this.totalTrailDist = 0;
this.currentArcDist = 0;
this.trailSeq = 0;
}
get hasShield() {
return this.shieldTimer > 0;
}
set hasShield(active) {
this.shieldTimer = active ? CONFIG.POWERUPS.shieldDuration : 0;
}
hasActiveSkill() {
return Boolean(this.rocketVariant) || this.bombAmmo > 0;
}
setKart(kartId) {
this.kartId = KART_CATALOG[kartId] ? kartId : 'default';
}
static getDimensions(arenaMinDim) {
const length = clamp(arenaMinDim * CONFIG.CAR.lengthRatio, CONFIG.CAR.minLength, CONFIG.CAR.maxLength);
const width = length * CONFIG.CAR.widthRatio;
return { length, width };
}
static getBaseSpeed(arenaMinDim) {
return clamp(arenaMinDim * CONFIG.CAR.speedRatio, CONFIG.CAR.minSpeed, CONFIG.CAR.maxSpeed);
}
reset(x, y, angle) {
this.alive = true;
this.shieldTimer = 0;
this.shieldInvulnTimer = 0;
this.hazardImmunityTimer = 0;
this.trailCutGraceTimer = 0;
this.trailDeflectCooldown = 0;
this.dangerDeflectCooldown = 0;
this.turboTimer = 0;
this.boostPadTimer = 0;
this.boostPadCooldown = 0;
this.puddleSplashCooldown = 0;
this.slotFullCooldown = 0;
this.nearMissCooldown = 0;
this.nearMissBoostTimer = 0;
this.carBumpCooldown = 0;
this.rocketVariant = null;
this.bombAmmo = 0;
this.x = x;
this.y = y;
this.prevX = x;
this.prevY = y;
this.headingAngle = normalizeAngle(angle);
this.travelAngle = this.headingAngle;
this.angularVelocity = 0;
this.bankAngle = 0;
this.frontWheelAngle = 0;
this.shieldPhase = 0;
this.isTurningHard = false;
this.wallFlash = 0;
this.trail = [];
this.totalTrailDist = 0;
this.currentArcDist = 0;
this.trailSeq = 0;
}
beginTrail() {
this.prevX = this.x;
this.prevY = this.y;
this.totalTrailDist = 0;
this.currentArcDist = 0;
this.trailSeq = 0;
this.trail = [{ x: this.x, y: this.y, dist: 0, seq: 0 }];
}
remapToBounds(oldBounds, newBounds) {
if (oldBounds.width <= 0 || oldBounds.height <= 0) return;
const mapCoords = (x, y) => ({
x: newBounds.left + ((x - oldBounds.left) / oldBounds.width) * newBounds.width, y: newBounds.top + ((y - oldBounds.top) / oldBounds.height) * newBounds.height, });
const curr = mapCoords(this.x, this.y);
const prev = mapCoords(this.prevX, this.prevY);
this.x = curr.x;
this.y = curr.y;
this.prevX = prev.x;
this.prevY = prev.y;
for (let i = 0; i < this.trail.length; i++) {
const pt = this.trail[i];
const mapped = mapCoords(pt.x, pt.y);
pt.x = mapped.x;
pt.y = mapped.y;
if (i === 0) {
pt.dist = 0;
} else {
const prevPt = this.trail[i - 1];
pt.dist = prevPt.dist + Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
}
}
if (this.trail.length > 0) { this.totalTrailDist = this.trail[this.trail.length - 1].dist; }
const margin = Car.getDimensions(newBounds.minDim).length * 0.52;
this.x = clamp(this.x, newBounds.left + margin, newBounds.right - margin);
this.y = clamp(this.y, newBounds.top + margin, newBounds.bottom - margin);
this.prevX = clamp(this.prevX, newBounds.left + margin, newBounds.right - margin);
this.prevY = clamp(this.prevY, newBounds.top + margin, newBounds.bottom - margin);
this.trimTrail();
}
getHullCircles(arenaMinDim) {
const { length: L, width: W } = Car.getDimensions(arenaMinDim);
const scale = CONFIG.COLLISION.hitboxScale;
const fx = Math.cos(this.headingAngle);
const fy = Math.sin(this.headingAngle);
return [{ cx: this.x + fx * L * (0.25 * scale), cy: this.y + fy * L * (0.25 * scale), r: W * (0.42 * scale) }, { cx: this.x, cy: this.y, r: W * (0.46 * scale) },
{ cx: this.x - fx * L * (0.24 * scale), cy: this.y - fy * L * (0.24 * scale), r: W * (0.42 * scale) },];
}
getEffectiveSpeed(arenaMinDim, isOverdrive = false) {
let speed = Car.getBaseSpeed(arenaMinDim);
if (this.turboTimer > 0) speed *= CONFIG.POWERUPS.turboSpeedMultiplier;
if (this.boostPadTimer > 0) speed *= CONFIG.ARENA.boostPadMultiplier;
if (this.nearMissBoostTimer > 0) speed *= CONFIG.NEAR_MISS.boostMultiplier;
if (isOverdrive) speed *= CONFIG.EVENTS.overdriveSpeedMult;
return speed;
}
update(dt, steerInput, arenaBounds, isActive, effects = null, isOverdrive = false) {
const isBoosted = this.turboTimer > 0 || this.boostPadTimer > 0 || this.nearMissBoostTimer > 0 || isOverdrive;
this.thrusterPhase += dt * (isActive ? (isBoosted ? 34 : 24) : 9);
this.shieldPhase = (this.shieldPhase + dt * 2.4) % (Math.PI * 2);
this.wallFlash = Math.max(0, this.wallFlash - dt * 4.5);
this.shieldInvulnTimer = Math.max(0, this.shieldInvulnTimer - dt);
this.hazardImmunityTimer = Math.max(0, this.hazardImmunityTimer - dt);
this.trailCutGraceTimer = Math.max(0, this.trailCutGraceTimer - dt);
this.trailDeflectCooldown = Math.max(0, this.trailDeflectCooldown - dt);
this.dangerDeflectCooldown = Math.max(0, this.dangerDeflectCooldown - dt);
this.slotFullCooldown = Math.max(0, this.slotFullCooldown - dt);
this.boostPadCooldown = Math.max(0, this.boostPadCooldown - dt);
this.puddleSplashCooldown = Math.max(0, this.puddleSplashCooldown - dt);
this.nearMissCooldown = Math.max(0, this.nearMissCooldown - dt);
this.carBumpCooldown = Math.max(0, this.carBumpCooldown - dt);
if (!isActive || !this.alive) {
const idleDecay = 1 - Math.exp(-10 * dt);
this.angularVelocity = lerp(this.angularVelocity, 0, idleDecay);
this.bankAngle = lerp(this.bankAngle, 0, idleDecay);
this.frontWheelAngle = lerp(this.frontWheelAngle, 0, idleDecay);
this.isTurningHard = false;
this.prevX = this.x;
this.prevY = this.y;
return;
}
this.shieldTimer = Math.max(0, this.shieldTimer - dt);
this.turboTimer = Math.max(0, this.turboTimer - dt);
this.boostPadTimer = Math.max(0, this.boostPadTimer - dt);
this.nearMissBoostTimer = Math.max(0, this.nearMissBoostTimer - dt);
this.prevX = this.x;
this.prevY = this.y;
const targetAngVel = clamp(steerInput, -1, 1) * CONFIG.CAR.maxTurnRate;
const steerBlend = 1 - Math.exp(-CONFIG.CAR.steerResponse * dt);
this.angularVelocity = lerp(this.angularVelocity, targetAngVel, steerBlend);
this.headingAngle = normalizeAngle(this.headingAngle + this.angularVelocity * dt);
const targetBank = clamp(this.angularVelocity / CONFIG.CAR.maxTurnRate, -1, 1);
const bankBlend = 1 - Math.exp(-CONFIG.CAR.bankResponse * dt);
this.bankAngle = lerp(this.bankAngle, targetBank, bankBlend);
this.frontWheelAngle = lerp(this.frontWheelAngle, targetBank * 0.42, 1 - Math.exp(-16 * dt));
this.travelAngle = lerpAngleExp(this.travelAngle, this.headingAngle, CONFIG.CAR.driftGrip, dt);
const speed = this.getEffectiveSpeed(arenaBounds.minDim, isOverdrive);
let vx = Math.cos(this.travelAngle) * speed;
let vy = Math.sin(this.travelAngle) * speed;
this.x += vx * dt;
this.y += vy * dt;
const { length, width } = Car.getDimensions(arenaBounds.minDim);
const isSharpTurn = Math.abs(this.angularVelocity) >= CONFIG.CAR.maxTurnRate * CONFIG.CAR.driftThresholdRatio;
this.isTurningHard = isSharpTurn;
if (effects && isSharpTurn) {
const fx = Math.cos(this.headingAngle);
const fy = Math.sin(this.headingAngle);
const rx = -fy;
const ry = fx;
const pfx = Math.cos(this.headingAngle - this.angularVelocity * dt);
const pfy = Math.sin(this.headingAngle - this.angularVelocity * dt);
const prx = -pfy;
const pry = pfx;
const rearDist = length * 0.36;
const tireSpread = width * 0.38;
const glowColor = this.turboTimer > 0 ? '#ffb703' : this.palette.neon;
const turnSign = this.angularVelocity >= 0 ? 1 : -1;
for (const side of [-1, 1]) {
const sx1 = this.prevX - pfx * rearDist + prx * side * tireSpread;
const sy1 = this.prevY - pfy * rearDist + pry * side * tireSpread;
const sx2 = this.x - fx * rearDist + rx * side * tireSpread;
const sy2 = this.y - fy * rearDist + ry * side * tireSpread;
effects.addDriftMark(sx1, sy1, sx2, sy2, glowColor);
if (Math.random() < Math.min(1, dt * 30)) {
const kickAngle = this.headingAngle + Math.PI - turnSign * 0.42;
effects.spawnTireSparks(sx2, sy2, kickAngle, this.turboTimer > 0 ? '#ffb703' : this.palette.neon);
}
}
}
const wallMargin = length * 0.5;
const minX = arenaBounds.left + wallMargin;
const maxX = arenaBounds.right - wallMargin;
const minY = arenaBounds.top + wallMargin;
const maxY = arenaBounds.bottom - wallMargin;
const minBounceNormal = speed * CONFIG.CAR.wallBounceMinRatio;
let bounced = false;
let impactX = this.x;
let impactY = this.y;
let normX = 0;
let normY = 0;
if (this.x < minX) {
this.x = Math.min(maxX, minX + Math.min(wallMargin * 0.25, minX - this.x));
if (vx <= 0) {
vx = Math.max(Math.abs(vx), minBounceNormal);
bounced = true;
impactX = arenaBounds.left + 2;
normX += 1;
}
} else if (this.x > maxX) {
this.x = Math.max(minX, maxX - Math.min(wallMargin * 0.25, this.x - maxX));
if (vx >= 0) {
vx = -Math.max(Math.abs(vx), minBounceNormal);
bounced = true;
impactX = arenaBounds.right - 2;
normX -= 1;
}
}
if (this.y < minY) {
this.y = Math.min(maxY, minY + Math.min(wallMargin * 0.25, minY - this.y));
if (vy <= 0) {
vy = Math.max(Math.abs(vy), minBounceNormal);
bounced = true;
impactY = arenaBounds.top + 2;
normY += 1;
}
} else if (this.y > maxY) {
this.y = Math.max(minY, maxY - Math.min(wallMargin * 0.25, this.y - maxY));
if (vy >= 0) {
vy = -Math.max(Math.abs(vy), minBounceNormal);
bounced = true;
impactY = arenaBounds.bottom - 2;
normY -= 1;
}
}
if (bounced) {
this.travelAngle = Math.atan2(vy, vx);
this.headingAngle = this.travelAngle;
this.angularVelocity *= 0.2;
this.wallFlash = 1;
this.pushTrailPoint(true);
if (effects) {
const nLen = Math.hypot(normX, normY) || 1;
effects.spawnWallSparks(impactX, impactY, normX / nLen, normY / nLen, this.palette);
}
} else { this.pushTrailPoint(false); }
}
pushTrailPoint(force) {
if (this.trail.length === 0) {
this.totalTrailDist = 0;
this.currentArcDist = 0;
this.trailSeq = 0;
this.trail.push({ x: this.x, y: this.y, dist: 0, seq: 0 });
return;
}
const last = this.trail[this.trail.length - 1];
const dx = this.x - last.x;
const dy = this.y - last.y;
const distSq = dx * dx + dy * dy;
const minDist = CONFIG.CAR.minTrailSegmentDist;
if ((force && distSq > 0.25) || (!force && distSq >= minDist * minDist)) {
const segLen = Math.sqrt(distSq);
this.totalTrailDist += segLen;
this.trailSeq += 1;
this.trail.push({
x: this.x, y: this.y, dist: this.totalTrailDist, seq: this.trailSeq, });
}
this.trimTrail();
}
trimTrail() {
if (this.trail.length === 0) {
this.currentArcDist = 0;
return;
}
const last = this.trail[this.trail.length - 1];
const liveLen = Math.hypot(this.x - last.x, this.y - last.y);
this.currentArcDist = this.totalTrailDist + liveLen;
const cutoff = this.currentArcDist - CONFIG.CAR.maxTrailLength;
while (this.trail.length >= 2 && this.trail[1].dist <= cutoff) {
this.trail.shift();
}
}
getActiveTrailSegments() {
if (this.trail.length === 0) return [];
const visibleStart = Math.max(0, this.currentArcDist - CONFIG.CAR.maxTrailLength);
const activeCutoff = Math.max(visibleStart, this.currentArcDist - CONFIG.CAR.activeTrailLength);
const minSeq = CONFIG.CAR.skipSpawnSegments;
const allPts = [...this.trail, { x: this.x, y: this.y, dist: this.currentArcDist, seq: this.trailSeq + 1 },];
const segments = [];
for (let i = 0; i < allPts.length - 1; i++) {
const p1 = allPts[i];
const p2 = allPts[i + 1];
if (p1.seq < minSeq) continue;
if (p2.dist <= activeCutoff) continue;
let ax = p1.x;
let ay = p1.y;
if (p1.dist < activeCutoff && p2.dist > p1.dist) {
const frac = (activeCutoff - p1.dist) / (p2.dist - p1.dist);
ax = lerp(p1.x, p2.x, frac);
ay = lerp(p1.y, p2.y, frac);
}
if (Math.hypot(p2.x - ax, p2.y - ay) < 0.25) continue;
segments.push({ x1: ax, y1: ay, x2: p2.x, y2: p2.y });
}
return segments;
}
getVisibleTrailPoints() {
if (this.trail.length === 0) return [];
const visibleStart = Math.max(0, this.currentArcDist - CONFIG.CAR.maxTrailLength);
const pts = [];
if (this.trail.length >= 2 && this.trail[0].dist < visibleStart) {
const p0 = this.trail[0];
const p1 = this.trail[1];
const segDist = p1.dist - p0.dist;
const frac = segDist > 1e-6 ? clamp((visibleStart - p0.dist) / segDist, 0, 1) : 0;
pts.push({
x: lerp(p0.x, p1.x, frac), y: lerp(p0.y, p1.y, frac), dist: visibleStart, });
for (let i = 1; i < this.trail.length; i++) {
pts.push(this.trail[i]);
}
} else {
for (let i = 0; i < this.trail.length; i++) {
pts.push(this.trail[i]);
}
}
pts.push({ x: this.x, y: this.y, dist: this.currentArcDist });
return pts;
}
drawTrail(ctx) {
const pts = this.getVisibleTrailPoints();
if (pts.length < 2) return;
const activeCutoff = Math.max(pts[0].dist, this.currentArcDist - CONFIG.CAR.activeTrailLength);
const activePts = [];
for (let i = 0; i < pts.length; i++) {
const p = pts[i];
if (p.dist < activeCutoff) {
const next = pts[i + 1];
if (next && next.dist > activeCutoff && next.dist > p.dist) {
const f = (activeCutoff - p.dist) / (next.dist - p.dist);
activePts.push({ x: lerp(p.x, next.x, f), y: lerp(p.y, next.y, f) });
}
} else {
activePts.push({ x: p.x, y: p.y });
}
}
if (activePts.length < 2) return;
ctx.save();
ctx.lineCap = 'butt';
ctx.lineJoin = 'round';
ctx.globalAlpha = 1;
ctx.beginPath();
ctx.moveTo(activePts[0].x, activePts[0].y);
for (let i = 1; i < activePts.length; i++) ctx.lineTo(activePts[i].x, activePts[i].y);
ctx.strokeStyle = this.palette.trailOuter;
ctx.lineWidth = CONFIG.CAR.trailOuterWidth;
ctx.stroke();
ctx.strokeStyle = this.palette.trailMidOuter;
ctx.lineWidth = CONFIG.CAR.trailMidOuterWidth;
ctx.stroke();
ctx.strokeStyle = this.palette.trailMidInner;
ctx.lineWidth = CONFIG.CAR.trailMidInnerWidth;
ctx.stroke();
ctx.strokeStyle = this.palette.trailCore;
ctx.lineWidth = CONFIG.CAR.trailCoreWidth;
ctx.stroke();
// Sharp perpendicular end-cap right where the active lethal trail cuts off
const t0 = activePts[0];
let t1 = activePts[1];
for (let i = 1; i < activePts.length; i++) {
if (Math.hypot(activePts[i].x - t0.x, activePts[i].y - t0.y) > 0.5) { t1 = activePts[i]; break; }
}
const tdx = t1.x - t0.x, tdy = t1.y - t0.y, tLen = Math.hypot(tdx, tdy);
if (tLen > 0.5) {
const nx = -tdy / tLen, ny = tdx / tLen, capHalf = CONFIG.CAR.trailMidOuterWidth * 0.9;
ctx.lineCap = 'square';
ctx.strokeStyle = this.palette.neon;
ctx.shadowColor = this.palette.neon;
ctx.shadowBlur = 6;
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.moveTo(t0.x - nx * capHalf, t0.y - ny * capHalf);
ctx.lineTo(t0.x + nx * capHalf, t0.y + ny * capHalf);
ctx.stroke();
ctx.shadowBlur = 0;
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 1.2;
ctx.beginPath();
ctx.moveTo(t0.x - nx * capHalf * 0.65, t0.y - ny * capHalf * 0.65);
ctx.lineTo(t0.x + nx * capHalf * 0.65, t0.y + ny * capHalf * 0.65);
ctx.stroke();
}
ctx.restore();
}
drawAimGuide(ctx, arenaBounds, dangerBox, arena = null) {
if (!this.alive || (this.rocketVariant !== 'arrow' && this.rocketVariant !== 'triple')
) {
return;
}
const { length: L } = Car.getDimensions(arenaBounds.minDim);
const maxLen = clamp(arenaBounds.minDim * 0.42, 130, 310);
const offsets = this.rocketVariant === 'triple'
? [-CONFIG.WEAPONS.tripleSpreadRad, 0, CONFIG.WEAPONS.tripleSpreadRad]
: [0];
const guideColor = this.rocketVariant === 'triple'
? 'rgba(255, 183, 3, 0.52)'
: 'rgba(56, 248, 176, 0.55)';
const dangerShape = dangerBox.shape || 'rect';
ctx.save();
ctx.strokeStyle = guideColor;
ctx.lineWidth = 1.6;
ctx.setLineDash([4, 7]);
for (const offset of offsets) {
const angle = this.headingAngle + offset;
const dx = Math.cos(angle);
const dy = Math.sin(angle);
const sx = this.x + dx * (L * 0.56);
const sy = this.y + dy * (L * 0.56);
const tx = dx > 1e-8 ? (arenaBounds.right - sx) / dx : dx < -1e-8 ? (arenaBounds.left - sx) / dx : maxLen;
const ty = dy > 1e-8 ? (arenaBounds.bottom - sy) / dy : dy < -1e-8 ? (arenaBounds.top - sy) / dy : maxLen;
let rayLen = clamp(Math.min(tx, ty), 0, maxLen);
const boxHit = rayDangerShapeIntersection(sx, sy, dx, dy, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size, rayLen, 0);
if (boxHit !== null) rayLen = boxHit;
if (arena) {
for (const b of arena.barriers) {
const bHit = rayAABBIntersection(sx, sy, dx, dy, b.x, b.y, b.x + b.w, b.y + b.h, rayLen);
if (bHit !== null && bHit < rayLen) rayLen = bHit;
}
for (const p of arena.pillars) {
const pHit = rayCircleIntersection(sx, sy, dx, dy, p.x, p.y, p.radius, rayLen);
if (pHit !== null && pHit < rayLen) rayLen = pHit;
}
}
if (rayLen > 12) {
ctx.beginPath();
ctx.moveTo(sx, sy);
ctx.lineTo(sx + dx * rayLen, sy + dy * rayLen);
ctx.stroke();
}
}
ctx.setLineDash([]);
ctx.restore();
}
drawSkillTag(ctx, arenaBounds, is2PMode) {
if (!this.alive || (!this.rocketVariant && this.bombAmmo <= 0)) return;
const { length: L } = Car.getDimensions(arenaBounds.minDim);
const isBlue = this.palette.id === 'blue';
const keyPrefix = isBlue ? '[SPACE]' : is2PMode ? '[SHIFT]' : '[AI]';
let skillName = '';
let color = '#e879f9';
if (this.rocketVariant) {
skillName = this.rocketVariant === 'arrow'
? 'ROCKET'
: this.rocketVariant === 'triple'
? 'TRIPLE'
: 'HOMING';
color = this.rocketVariant === 'triple'
? '#ffb703'
: this.rocketVariant === 'homing'
? '#e879f9'
: '#38f8b0';
} else {
skillName = 'BOMB';
color = '#ff2a55';
}
      const tagText = `${keyPrefix} ${skillName}`;
const tagX = clamp(this.x, arenaBounds.left + 64, arenaBounds.right - 64);
const preferredY = this.y - L * 0.72;
const tagY = preferredY < arenaBounds.top + 20 ? this.y + L * 0.72 : preferredY;
ctx.save();
ctx.font = '800 9.5px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
const textW = ctx.measureText(tagText).width;
const pillW = textW + 14;
const pillH = 18;
traceRoundedRect(ctx, tagX - pillW * 0.5, tagY - pillH * 0.5, pillW, pillH, 5);
ctx.fillStyle = 'rgba(7, 10, 19, 0.92)';
ctx.fill();
ctx.strokeStyle = color;
ctx.shadowColor = color;
ctx.shadowBlur = 10;
ctx.lineWidth = 1.4;
ctx.stroke();
ctx.shadowBlur = 0;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#ffffff';
ctx.fillText(tagText, tagX, tagY + 0.5);
ctx.restore();
}
draw(ctx, arenaBounds, isActive, dangerBox, is2PMode = false, arena = null) {
if (!this.alive) return;
if (isActive) { this.drawAimGuide(ctx, arenaBounds, dangerBox, arena); }
const { length: L, width: W } = Car.getDimensions(arenaBounds.minDim);
const halfL = L * 0.5;
const halfW = W * 0.5;
const bankAbs = Math.abs(this.bankAngle);
const thrusterPulse = 0.82 + 0.18 * Math.sin(this.thrusterPhase);
const isTurbo = this.turboTimer > 0 || this.nearMissBoostTimer > 0;
drawKart(ctx, this.kartId, this.palette, {
x: this.x, y: this.y, angle: this.headingAngle, length: L, width: W, bankAngle: this.bankAngle, frontWheelAngle: this.frontWheelAngle, thrusterPhase: this.thrusterPhase, isActive, isTurbo, showBeams: true, shadowOffsetY: 5, });
ctx.save();
ctx.translate(this.x, this.y);
ctx.rotate(this.headingAngle);
ctx.scale(1, 1 - bankAbs * 0.14);
if (bankAbs > 0.38 && isActive) {
ctx.save();
const tireGlow = (bankAbs - 0.38) * 0.85;
ctx.fillStyle = isTurbo
          ? `rgba(255, 183, 3, ${(tireGlow * 0.55).toFixed(3)})`
          : `rgba(${this.palette.neonRgb}, ${(tireGlow * 0.45).toFixed(3)})`;
ctx.shadowColor = isTurbo ? '#ffb703' : this.palette.neon;
ctx.shadowBlur = 14;
ctx.beginPath();
ctx.ellipse(-halfL * 0.62, -halfW * 0.86, L * 0.16, W * 0.16, 0, 0, Math.PI * 2);
ctx.ellipse(-halfL * 0.62, halfW * 0.86, L * 0.16, W * 0.16, 0, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
if (this.wallFlash > 0) {
ctx.save();
        ctx.strokeStyle = `rgba(${this.palette.neonRgb}, ${(this.wallFlash * 0.65).toFixed(3)})`;
ctx.lineWidth = 2.8;
ctx.beginPath();
ctx.ellipse(0, 0, halfL * (1.2 + (1 - this.wallFlash) * 0.35), halfW * 1.45, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
if (this.rocketVariant) {
const podColor = this.rocketVariant === 'triple'
? '#ffb703'
: this.rocketVariant === 'homing'
? '#e879f9'
: '#38f8b0';
const podPulse = 0.72 + 0.28 * Math.sin(this.thrusterPhase * 0.8);
ctx.save();
ctx.shadowColor = podColor;
ctx.shadowBlur = 14 * podPulse;
ctx.fillStyle = podColor;
ctx.beginPath();
ctx.moveTo(halfL * 1.18, 0);
ctx.lineTo(halfL * 0.9, -halfW * 0.16);
ctx.lineTo(halfL * 0.9, halfW * 0.16);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(halfL * 1.0, 0, W * 0.06, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
if (this.hasShield) {
const remFrac = clamp(this.shieldTimer / CONFIG.POWERUPS.shieldDuration, 0, 1);
const expiringSoon = this.shieldTimer <= 0.85;
const urgency = expiringSoon ? clamp((0.85 - this.shieldTimer) / 0.85, 0, 1) : 0;
const flickerWave = Math.sin(this.shieldTimer * lerp(24, 54, urgency));
const expiryAlpha = expiringSoon ? 0.34 + 0.66 * (0.5 + 0.5 * flickerWave) : 1.0;
const bubblePulse = 0.5 + 0.5 * Math.sin(this.shieldPhase * 2.6);
const bubbleRx = halfL * (1.24 + bubblePulse * 0.04);
const bubbleRy = halfW * (1.46 + bubblePulse * 0.05);
ctx.save();
ctx.globalAlpha = expiryAlpha;
const fillGrad = ctx.createRadialGradient(0, 0, halfW * 0.3, 0, 0, bubbleRx);
fillGrad.addColorStop(0, 'rgba(0, 229, 255, 0.05)');
        fillGrad.addColorStop(0.68, `rgba(0, 238, 255, ${(0.18 + bubblePulse * 0.08).toFixed(3)})`);
        fillGrad.addColorStop(1, `rgba(176, 252, 255, ${(0.38 + bubblePulse * 0.1).toFixed(3)})`);
ctx.fillStyle = fillGrad;
ctx.strokeStyle = expiringSoon && flickerWave > 0 ? '#ffe89e' : '#7ef9ff';
ctx.shadowColor = expiringSoon ? '#ffd166' : '#00e5ff';
ctx.shadowBlur = 22 + bubblePulse * 10;
ctx.lineWidth = 2.6;
ctx.beginPath();
ctx.ellipse(0, 0, bubbleRx, bubbleRy, 0, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
ctx.save();
ctx.rotate(this.shieldPhase);
const hexR = Math.max(halfL, halfW) * 1.24;
ctx.strokeStyle = 'rgba(164, 250, 255, 0.55)';
ctx.shadowBlur = 8;
ctx.lineWidth = 1.4;
ctx.beginPath();
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3;
const hx = Math.cos(a) * hexR;
const hy = Math.sin(a) * (hexR * 0.84);
if (i === 0) ctx.moveTo(hx, hy);
else ctx.lineTo(hx, hy);
}
ctx.closePath();
ctx.stroke();
ctx.restore();
ctx.save();
ctx.rotate(this.shieldPhase * 1.45);
ctx.lineCap = 'round';
ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
ctx.shadowColor = '#ffffff';
ctx.shadowBlur = 14;
ctx.lineWidth = 2.8;
ctx.beginPath();
ctx.ellipse(0, 0, bubbleRx * 0.97, bubbleRy * 0.97, 0, -0.72, 0.65);
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 224, 120, 0.88)';
ctx.shadowColor = '#ffd166';
ctx.lineWidth = 2.1;
ctx.beginPath();
ctx.ellipse(0, 0, bubbleRx * 0.97, bubbleRy * 0.97, 0, Math.PI - 0.55, Math.PI + 0.55);
ctx.stroke();
ctx.restore();
if (remFrac > 0.01) {
ctx.save();
ctx.rotate(-this.headingAngle);
const timerR = Math.max(bubbleRx, bubbleRy) + 6;
const startAng = -Math.PI * 0.5;
const endAng = startAng + Math.PI * 2 * remFrac;
const arcColor = expiringSoon ? '#ffb703' : '#7ef9ff';
ctx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
ctx.shadowBlur = 0;
ctx.lineWidth = 2.0;
ctx.beginPath();
ctx.arc(0, 0, timerR, 0, Math.PI * 2);
ctx.stroke();
ctx.lineCap = 'round';
ctx.strokeStyle = arcColor;
ctx.shadowColor = arcColor;
ctx.shadowBlur = 10;
ctx.lineWidth = 3.2;
ctx.beginPath();
ctx.arc(0, 0, timerR, startAng, endAng);
ctx.stroke();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(Math.cos(endAng) * timerR, Math.sin(endAng) * timerR, 2.5, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
ctx.restore();
} else if (this.shieldInvulnTimer > 0 || this.hazardImmunityTimer > 0) {
const graceTimer = Math.max(this.shieldInvulnTimer, this.hazardImmunityTimer);
const flashOn = Math.sin(graceTimer * 55) > 0;
ctx.save();
ctx.globalAlpha = flashOn ? 0.85 : 0.3;
ctx.strokeStyle = '#ffffff';
ctx.shadowColor = '#00e5ff';
ctx.shadowBlur = 18;
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.ellipse(0, 0, halfL * 1.22, halfW * 1.46, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
ctx.restore();
if (isActive) { this.drawSkillTag(ctx, arenaBounds, is2PMode); }
}
}
class EffectsManager {
constructor() {
this.particles = [];
this.shockwaves = [];
this.flashes = [];
this.driftMarks = [];
this.scorchMarks = [];
this.gridRipples = [];
this.waterRipples = [];
this.confetti = [];
this.confettiStrips = [];
this.actionFeed = [];
this.toasts = [];
this.shakeAmplitude = 0;
}
clear() {
this.particles.length = 0;
this.shockwaves.length = 0;
this.flashes.length = 0;
this.driftMarks.length = 0;
this.scorchMarks.length = 0;
this.gridRipples.length = 0;
this.waterRipples.length = 0;
this.confetti.length = 0;
this.confettiStrips.length = 0;
this.actionFeed.length = 0;
this.toasts.length = 0;
this.shakeAmplitude = 0;
}
spawnGridRipple(x, y, color = '#00e5ff', maxRadius = 135) {
if (this.gridRipples.length > 24) { this.gridRipples.shift(); }
this.gridRipples.push({
x, y, color, maxRadius, age: 0, duration: 0.56, });
}
spawnWaterRipple(x, y, maxRadius = 34) {
if (this.waterRipples.length > 20) { this.waterRipples.shift(); }
this.waterRipples.push({
x, y, maxRadius, age: 0, duration: 0.65, });
}
spawnWaterSplash(x, y) {
for (let i = 0; i < 6; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(45, 130);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.8, 6.8), age: 0, life: randRange(0.22, 0.38), size: randRange(1.4, 2.3), color: i % 2 === 0 ? '#72f3ff' : '#e8feff', angle: 0,
angularVel: 0, });
}
}
spawnLeafRustle(x, y) {
for (let i = 0; i < 5; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(36, 98);
this.particles.push({
kind: 'debris', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(2.4, 3.8), age: 0, life: randRange(0.55, 0.95), size: randRange(3.2, 5.2), color: i % 2 === 0 ? '#2ec4b6' : '#52b788',
angle: randRange(0, Math.PI * 2), angularVel: randRange(-8, 8), });
}
}
triggerShake(amount) {
this.shakeAmplitude = Math.max(this.shakeAmplitude, amount);
}
getShakeOffset() {
if (this.shakeAmplitude < 0.25) return { x: 0, y: 0 };
const angle = Math.random() * Math.PI * 2;
const mag = this.shakeAmplitude * randRange(0.45, 1.0);
return {
x: Math.cos(angle) * mag, y: Math.sin(angle) * mag, };
}
addDriftMark(x1, y1, x2, y2, color) {
if (this.driftMarks.length > 260) { this.driftMarks.shift(); }
this.driftMarks.push({
x1, y1, x2, y2, color, age: 0, life: 0.42, });
}
spawnScorchMark(x, y, radius, accentColor = '#ff9f1c') {
if (this.scorchMarks.length > 36) { this.scorchMarks.shift(); }
this.scorchMarks.push({
x, y, radius, accentColor, age: 0, ttl: CONFIG.EFFECTS.scorchTTL, rot: Math.random() * Math.PI * 2, });
}
pushActionFeed(text, color) {
this.actionFeed.push({
text, color, age: 0, ttl: CONFIG.EFFECTS.actionFeedTTL, });
if (this.actionFeed.length > CONFIG.EFFECTS.actionFeedMax) { this.actionFeed.shift(); }
}
spawnTireSparks(x, y, baseAngle, color) {
for (let i = 0; i < 2; i++) {
const a = baseAngle + randRange(-0.35, 0.35);
const speed = randRange(75, 165);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, drag: randRange(5.5, 7.8), age: 0, life: randRange(0.14, 0.24), size: randRange(1.2, 2.0), color: i === 0 ? '#ffe066' : color, angle: 0, angularVel: 0, });
}
}
spawnVictoryConfetti(x, y, palette, count = 34) {
const colors = ['#ffffff', palette.neon, palette.trim, '#ffd166'];
for (let i = 0; i < count; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(90, 320);
this.confetti.push({
x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(1.4, 2.4), age: 0, life: randRange(1.0, 1.85), w: randRange(4.5, 8.5), h: randRange(2.4, 4.4), angle: randRange(0, Math.PI * 2),
angularVel: randRange(-10, 10), color: colors[i % colors.length], });
}
}
spawnStripRibbon(vw, startY, colors) {
return {
x: randRange(0, vw), y: startY, vx: randRange(-38, 38), vy: randRange(95, 225), swayPhase: randRange(0, Math.PI * 2), swaySpeed: randRange(2.2, 4.8), swayAmp: randRange(26, 68), flipPhase: randRange(0, Math.PI * 2),
flipSpeed: randRange(4.5, 11.0), rot: randRange(0, Math.PI * 2), rotSpeed: randRange(-4.5, 4.5), w: randRange(10, 19), h: randRange(4.2, 7.2), color: colors[Math.floor(Math.random() * colors.length)], };
}
seedCelebrationStrips(vw, vh, colors, count = 95) {
this.confettiStrips.length = 0;
for (let i = 0; i < count; i++) {
this.confettiStrips.push(this.spawnStripRibbon(vw, randRange(-40, vh * 0.45), colors));
}
}
updateCelebrationStrips(dt, vw, vh, colors, spawnActive = true) {
if (spawnActive && this.confettiStrips.length < 220) {
const toAdd = Math.min(4, Math.ceil(48 * dt));
for (let i = 0; i < toAdd; i++) {
this.confettiStrips.push(this.spawnStripRibbon(vw, randRange(-32, -4), colors));
}
}
for (let i = this.confettiStrips.length - 1; i >= 0; i--) {
const s = this.confettiStrips[i];
s.swayPhase += dt * s.swaySpeed;
s.flipPhase += dt * s.flipSpeed;
s.rot += dt * s.rotSpeed;
const sway = Math.sin(s.swayPhase) * s.swayAmp;
s.x += (s.vx + sway) * dt;
s.y += s.vy * dt;
if (s.y > vh + 40) {
if (spawnActive) {
s.x = randRange(0, vw);
s.y = randRange(-36, -6);
} else { this.confettiStrips.splice(i, 1); }
} else if (s.x < -30) {
s.x = vw + 20;
} else if (s.x > vw + 30) {
s.x = -20;
}
}
}
drawCelebrationStrips(ctx) {
if (this.confettiStrips.length === 0) return;
ctx.save();
for (const s of this.confettiStrips) {
const flipScale = 0.28 + 0.72 * Math.abs(Math.cos(s.flipPhase));
ctx.save();
ctx.translate(s.x, s.y);
ctx.rotate(s.rot);
ctx.scale(1, flipScale);
ctx.fillStyle = s.color;
ctx.shadowColor = s.color;
ctx.shadowBlur = 7;
ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
ctx.restore();
}
ctx.restore();
}
spawnFloatingBadge(x, y, text, color) {
this.toasts.push({
x, y: y - (text === 'SHIELD' ? 52 : 42), vy: -38, text, color, age: 0, life: 1.05, });
}
spawnNearMissSparks(x, y, palette) {
const colors = ['#fff3b0', '#38f8b0', palette.neon];
for (let i = 0; i < 12; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(110, 260);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.5, 6.5), age: 0, life: randRange(0.2, 0.36), size: randRange(1.4, 2.4), color: colors[i % colors.length], angle: 0, angularVel: 0, });
}
}
spawnWallSparks(x, y, nx, ny, palette) {
const baseAngle = Math.atan2(ny, nx);
const colors = ['#ffffff', palette.neon, '#9ff7ff'];
for (let i = 0; i < 12; i++) {
const angle = baseAngle + randRange(-1.15, 1.15);
const speed = randRange(95, 290);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.8, 7.2), age: 0, life: randRange(0.18, 0.36), size: randRange(1.2, 2.2), color: colors[i % colors.length], angle: 0, angularVel: 0, });
}
this.triggerShake(CONFIG.EFFECTS.wallShakeStrength);
}
spawnPickupBurst(x, y, color) {
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.34, startRadius: 8, maxRadius: 72, startWidth: 2.8, color, });
for (let i = 0; i < 20; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(80, 260);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.0, 6.0), age: 0, life: randRange(0.24, 0.44), size: randRange(1.4, 2.4), color: i % 3 === 0 ? '#ffffff' : color, angle: 0, angularVel: 0,
});
}
}
spawnCarBumpSparks(x, y, nx, ny, accentColor = '#ffe066') {
const colors = ['#ffffff', accentColor, '#9ff7ff'];
for (let i = 0; i < 14; i++) {
const angle = Math.atan2(ny, nx) + (i % 2 === 0 ? 0 : Math.PI) + randRange(-0.9, 0.9);
const speed = randRange(95, 250);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.8, 7.0), age: 0, life: randRange(0.18, 0.34), size: randRange(1.3, 2.3), color: colors[i % colors.length], angle: 0, angularVel: 0, });
}
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.22, startRadius: 4, maxRadius: 38, startWidth: 2.2, color: accentColor, });
}
spawnBombBlast(x, y, blastRadius, palette, isKill = false) {
const r = Math.max(24, blastRadius);
this.spawnScorchMark(x, y, r * 1.05, '#ff2a55');
this.spawnGridRipple(x, y, '#ff2a55', Math.max(110, r * 2.9));
this.flashes.push({
x, y, age: 0, duration: isKill ? 0.34 : 0.28, maxRadius: r * 1.28, coreColor: '#fff6db', accentColor: '#ff3b48', star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.34, startRadius: Math.max(5, r * 0.16), maxRadius: r * 1.06, startWidth: isKill ? 4.8 : 3.6, color: '#fff1b8', }, {
x, y, age: 0, delay: 0.03, duration: isKill ? 0.56 : 0.44, startRadius: Math.max(8, r * 0.24), maxRadius: r * 1.42, startWidth: isKill ? 4.0 : 3.0, color: '#ff2a55',
});
const fireColors = ['#ffffff', '#ffe066', '#ff9f1c', '#ff5400', '#ff2a3c'];
const debrisColors = [palette.neon, palette.trim, '#ff9f1c', '#ff2a55'];
const count = isKill ? 64 : 38;
for (let i = 0; i < count; i++) {
const angle = randRange(0, Math.PI * 2);
const speedScale = r / 36;
if (i < count * 0.55) {
const speed = randRange(95, 390) * speedScale;
this.particles.push({
kind: 'fire', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(3.2, 4.6), age: 0, life: randRange(0.32, isKill ? 0.86 : 0.58), size: randRange(2.4, 6.4) * Math.min(1.25, speedScale),
color: fireColors[i % fireColors.length], angle: 0, angularVel: 0, });
} else if (isKill && i >= count * 0.78) {
const speed = randRange(120, 420) * speedScale;
this.particles.push({
kind: 'debris', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(2.8, 4.2), age: 0, life: randRange(0.45, 1.0), size: randRange(3.8, 8.2), color: debrisColors[i % debrisColors.length],
angle: randRange(0, Math.PI * 2), angularVel: randRange(-14, 14), });
} else {
const speed = randRange(110, 340) * speedScale;
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(3.6, 5.2), age: 0, life: randRange(0.24, 0.5), size: randRange(1.5, 2.8), color: i % 2 === 0 ? '#ffe066' : palette.neon, angle: 0,
angularVel: 0, });
}
}
this.triggerShake(isKill ? CONFIG.EFFECTS.dangerShakeStrength : CONFIG.EFFECTS.rocketImpactShake * 1.2);
}
spawnRocketImpact(x, y, palette) {
this.flashes.push({
x, y, age: 0, duration: 0.22, maxRadius: 56, coreColor: '#ffffff', accentColor: palette.neon, star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.3, startRadius: 6, maxRadius: 64, startWidth: 2.6, color: '#ffb703', });
for (let i = 0; i < 18; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(90, 320);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.0, 6.0), age: 0, life: randRange(0.2, 0.42), size: randRange(1.4, 2.4), color: i % 2 === 0 ? '#ffb703' : palette.neon, angle: 0,
angularVel: 0, });
}
this.triggerShake(CONFIG.EFFECTS.rocketImpactShake);
}
spawnShieldShatter(x, y, palette) {
this.flashes.push({
x, y, age: 0, duration: 0.28, maxRadius: 86, coreColor: '#ffffff', accentColor: '#00e5ff', star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.38, startRadius: 10, maxRadius: 118, startWidth: 4.0, color: '#00e5ff', }, {
x, y, age: 0, delay: 0.03, duration: 0.46, startRadius: 12, maxRadius: 150, startWidth: 2.4, color: palette.neon,
});
const shardColors = ['#ffffff', '#00e5ff', '#9ff7ff', palette.neon];
for (let i = 0; i < 28; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(130, 420);
this.particles.push({
kind: 'debris', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(3.2, 5.0), age: 0, life: randRange(0.35, 0.72), size: randRange(3.5, 7.2), color: shardColors[i % shardColors.length],
angle: randRange(0, Math.PI * 2), angularVel: randRange(-16, 16), });
}
this.triggerShake(CONFIG.EFFECTS.shieldShakeStrength);
}
spawnShieldActivate(x, y, palette) {
this.flashes.push({
x, y, age: 0, duration: 0.24, maxRadius: 58, coreColor: '#ffffff', accentColor: '#00f0ff', star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.36, startRadius: 10, maxRadius: 88, startWidth: 3.4, color: '#7ef9ff', });
this.spawnGridRipple(x, y, '#00e5ff', 120);
const colors = ['#ffffff', '#00f0ff', '#ffd166', palette.neon];
for (let i = 0; i < 18; i++) {
const angle = (i / 18) * Math.PI * 2 + randRange(-0.14, 0.14);
const speed = randRange(110, 270);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.0, 5.8), age: 0, life: randRange(0.22, 0.38), size: randRange(1.5, 2.6), color: colors[i % colors.length], angle: 0, angularVel: 0, });
}
}
spawnShieldDeflect(x, y, ownerPalette) {
this.flashes.push({
x, y, age: 0, duration: 0.2, maxRadius: 34, coreColor: '#ffffff', accentColor: '#00e5ff', star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.28, startRadius: 5, maxRadius: 48, startWidth: 2.2, color: '#00e5ff', });
this.spawnGridRipple(x, y, '#00e5ff', 76);
const colors = ['#ffffff', '#00e5ff', '#9ff7ff', ownerPalette.neon];
for (let i = 0; i < 12; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(90, 240);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.4, 6.4), age: 0, life: randRange(0.18, 0.34), size: randRange(1.3, 2.3), color: colors[i % colors.length], angle: 0, angularVel: 0, });
}
}
spawnLineCrossFlash(x, y, winnerPalette, loserPalette) {
this.flashes.push({
x, y, age: 0, duration: 0.42, maxRadius: 96, coreColor: '#ffffff', accentColor: winnerPalette.neon, star: true, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.36, startRadius: 6, maxRadius: 88, startWidth: 3.5, color: '#ffffff', }, {
x, y, age: 0, delay: 0.03, duration: 0.5, startRadius: 8, maxRadius: 128, startWidth: 2.6, color: winnerPalette.neon,
});
const sparkColors = ['#ffffff', winnerPalette.neon, loserPalette.neon, '#ffe89e'];
for (let i = 0; i < 36; i++) {
const angle = randRange(0, Math.PI * 2);
const speed = randRange(150, 540);
this.particles.push({
kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(4.0, 6.2), age: 0, life: randRange(0.28, 0.58), size: randRange(1.6, 2.8), color: sparkColors[i % sparkColors.length], angle: 0,
angularVel: 0, });
}
this.triggerShake(CONFIG.EFFECTS.crossShakeStrength);
}
spawnDangerBlast(x, y, victimPalette) {
this.flashes.push({
x, y, age: 0, duration: 0.34, maxRadius: 155, coreColor: '#fff8db', accentColor: '#ff6a1a', star: false, });
this.shockwaves.push({
x, y, age: 0, delay: 0, duration: 0.48, startRadius: 10, maxRadius: 165, startWidth: 5.5, color: '#fff1b8', }, {
x, y, age: 0, delay: 0.04, duration: 0.66, startRadius: 12, maxRadius: 228, startWidth: 4.5, color: '#ff4e1c', }, {
x, y, age: 0, delay: 0.085, duration: 0.84, startRadius: 14, maxRadius: 280, startWidth: 3.4, color: victimPalette.neon,
});
const fireColors = ['#ffffff', '#ffe066', '#ff9f1c', '#ff5400', '#ff2a3c'];
const debrisColors = [victimPalette.neon, victimPalette.trim, victimPalette.hullLight, '#ff9500'];
const total = CONFIG.EFFECTS.blastParticleCount;
for (let i = 0; i < total; i++) {
const angle = randRange(0, Math.PI * 2);
if (i < 44) {
const speed = randRange(80, 560);
this.particles.push({
kind: 'fire', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(2.8, 4.9), age: 0, life: randRange(0.42, 1.1), size: randRange(2.6, 7.6), color: fireColors[i % fireColors.length], angle: 0, angularVel: 0,
});
} else if (i < 66) {
const speed = randRange(50, 340);
this.particles.push({
kind: 'ember', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(1.4, 2.5), age: 0, life: randRange(0.75, 1.45), size: randRange(1.4, 3.1), color: fireColors[(i + 1) % fireColors.length], angle: 0,
angularVel: 0, });
} else {
const speed = randRange(110, 470);
this.particles.push({
kind: 'debris', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: randRange(2.9, 4.4), age: 0, life: randRange(0.55, 1.2), size: randRange(4.0, 9.2), color: debrisColors[i % debrisColors.length],
angle: randRange(0, Math.PI * 2), angularVel: randRange(-14, 14), });
}
}
this.triggerShake(CONFIG.EFFECTS.dangerShakeStrength);
this.spawnGridRipple(x, y, victimPalette.neon, 220);
}
update(dt, shakeDt = dt, uiDt = dt) {
this.shakeAmplitude *= Math.exp(-CONFIG.EFFECTS.shakeDecayRate * shakeDt);
if (this.shakeAmplitude < 0.1) { this.shakeAmplitude = 0; }
for (let i = this.gridRipples.length - 1; i >= 0; i--) {
const gr = this.gridRipples[i];
gr.age += dt;
if (gr.age >= gr.duration) { this.gridRipples.splice(i, 1); }
}
for (let i = this.waterRipples.length - 1; i >= 0; i--) {
const wr = this.waterRipples[i];
wr.age += dt;
if (wr.age >= wr.duration) { this.waterRipples.splice(i, 1); }
}
for (let i = this.driftMarks.length - 1; i >= 0; i--) {
const dm = this.driftMarks[i];
dm.age += dt;
if (dm.age >= dm.life) { this.driftMarks.splice(i, 1); }
}
for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
const sm = this.scorchMarks[i];
sm.age += dt;
if (sm.age >= sm.ttl) { this.scorchMarks.splice(i, 1); }
}
for (let i = this.actionFeed.length - 1; i >= 0; i--) {
const item = this.actionFeed[i];
item.age += uiDt;
if (item.age >= item.ttl) { this.actionFeed.splice(i, 1); }
}
for (let i = this.confetti.length - 1; i >= 0; i--) {
const c = this.confetti[i];
c.age += uiDt;
if (c.age >= c.life) {
this.confetti.splice(i, 1);
continue;
}
const dragFactor = Math.exp(-c.drag * uiDt);
c.vx *= dragFactor;
c.vy *= dragFactor;
c.x += c.vx * uiDt;
c.y += c.vy * uiDt;
c.angle += c.angularVel * uiDt;
}
for (let i = this.toasts.length - 1; i >= 0; i--) {
const toast = this.toasts[i];
toast.age += dt;
toast.y += toast.vy * dt;
toast.vy *= Math.exp(-2.8 * dt);
if (toast.age >= toast.life) { this.toasts.splice(i, 1); }
}
for (let i = this.flashes.length - 1; i >= 0; i--) {
const f = this.flashes[i];
f.age += dt;
if (f.age >= f.duration) { this.flashes.splice(i, 1); }
}
for (let i = this.shockwaves.length - 1; i >= 0; i--) {
const sw = this.shockwaves[i];
sw.age += dt;
if (sw.age >= sw.delay + sw.duration) { this.shockwaves.splice(i, 1); }
}
for (let i = this.particles.length - 1; i >= 0; i--) {
const p = this.particles[i];
p.age += dt;
if (p.age >= p.life) {
this.particles.splice(i, 1);
continue;
}
const dragFactor = Math.exp(-p.drag * dt);
p.vx *= dragFactor;
p.vy *= dragFactor;
p.x += p.vx * dt;
p.y += p.vy * dt;
p.angle += p.angularVel * dt;
}
}
drawGridAndWaterRipples(ctx) {
if (this.gridRipples.length === 0 && this.waterRipples.length === 0) return;
ctx.save();
for (const gr of this.gridRipples) {
const t = clamp(gr.age / gr.duration, 0, 1);
const easeOut = 1 - Math.pow(1 - t, 2.5);
const r = lerp(12, gr.maxRadius, easeOut);
const alpha = (1 - t) * 0.55;
ctx.save();
ctx.globalAlpha = alpha;
ctx.strokeStyle = gr.color;
ctx.shadowColor = gr.color;
ctx.shadowBlur = 10;
ctx.lineWidth = lerp(2.8, 0.8, t);
ctx.beginPath();
ctx.arc(gr.x, gr.y, r, 0, Math.PI * 2);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(gr.x - r, gr.y);
ctx.lineTo(gr.x + r, gr.y);
ctx.moveTo(gr.x, gr.y - r);
ctx.lineTo(gr.x, gr.y + r);
ctx.globalAlpha = alpha * 0.35;
ctx.lineWidth = 1.1;
ctx.stroke();
ctx.restore();
}
for (const wr of this.waterRipples) {
const t = clamp(wr.age / wr.duration, 0, 1);
const r = lerp(5, wr.maxRadius, 1 - Math.pow(1 - t, 2));
ctx.save();
ctx.globalAlpha = (1 - t) * 0.65;
ctx.strokeStyle = '#72f3ff';
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.arc(wr.x, wr.y, r, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
ctx.restore();
}
drawScorchMarks(ctx) {
if (this.scorchMarks.length === 0) return;
ctx.save();
for (const sm of this.scorchMarks) {
const fade = clamp(1 - sm.age / sm.ttl, 0, 1);
ctx.save();
ctx.translate(sm.x, sm.y);
ctx.rotate(sm.rot);
ctx.globalAlpha = fade * 0.62;
const grad = ctx.createRadialGradient(0, 0, sm.radius * 0.1, 0, 0, sm.radius);
grad.addColorStop(0, 'rgba(8, 6, 10, 0.92)');
grad.addColorStop(0.55, 'rgba(22, 14, 18, 0.65)');
grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(0, 0, sm.radius, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = sm.accentColor;
ctx.globalAlpha = fade * 0.28;
ctx.lineWidth = 1.2;
ctx.beginPath();
for (let k = 0; k < 5; k++) {
const a = (k * Math.PI * 2) / 5;
ctx.moveTo(Math.cos(a) * sm.radius * 0.18, Math.sin(a) * sm.radius * 0.18);
ctx.lineTo(Math.cos(a) * sm.radius * 0.72, Math.sin(a) * sm.radius * 0.72);
}
ctx.stroke();
ctx.restore();
}
ctx.restore();
}
drawVictoryConfetti(ctx) {
if (this.confetti.length === 0) return;
ctx.save();
for (const c of this.confetti) {
const t = clamp(c.age / c.life, 0, 1);
const alpha = clamp(1 - Math.pow(t, 1.8), 0, 1);
ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(c.x, c.y);
ctx.rotate(c.angle);
ctx.fillStyle = c.color;
ctx.shadowColor = c.color;
ctx.shadowBlur = 8;
ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
ctx.restore();
}
ctx.restore();
}
drawActionFeed(ctx, arenaBounds) {
if (this.actionFeed.length === 0) return;
ctx.save();
ctx.font = '800 10px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
const baseX = arenaBounds.left + 14;
const baseY = arenaBounds.bottom - 18;
for (let i = 0; i < this.actionFeed.length; i++) {
const item = this.actionFeed[this.actionFeed.length - 1 - i];
const frac = clamp(item.age / item.ttl, 0, 1);
const alpha = frac < 0.7 ? 1 : clamp(1 - (frac - 0.7) / 0.3, 0, 1);
const y = baseY - i * 24;
const w = ctx.measureText(item.text).width + 18;
ctx.save();
ctx.globalAlpha = alpha * 0.92;
traceRoundedRect(ctx, baseX, y - 10, w, 20, 5);
ctx.fillStyle = 'rgba(7, 11, 22, 0.86)';
ctx.fill();
ctx.strokeStyle = item.color;
ctx.lineWidth = 1.25;
ctx.stroke();
ctx.fillStyle = '#ffffff';
ctx.fillText(item.text, baseX + 9, y + 0.5);
ctx.restore();
}
ctx.restore();
}
drawDriftMarks(ctx) {
if (this.driftMarks.length === 0) return;
ctx.save();
ctx.lineCap = 'round';
ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
ctx.lineWidth = 1.6;
for (const dm of this.driftMarks) {
const alpha = (1 - dm.age / dm.life) * 0.14;
if (alpha <= 0.01) continue;
ctx.globalAlpha = alpha;
ctx.beginPath();
ctx.moveTo(dm.x1, dm.y1);
ctx.lineTo(dm.x2, dm.y2);
ctx.stroke();
}
ctx.restore();
}
draw(ctx) {
if (this.flashes.length === 0 && this.shockwaves.length === 0 && this.particles.length === 0 && this.toasts.length === 0
) {
return;
}
ctx.save();
for (const sw of this.shockwaves) {
if (sw.age < sw.delay) continue;
const t = clamp((sw.age - sw.delay) / sw.duration, 0, 1);
const easeOut = 1 - Math.pow(1 - t, 3);
const radius = lerp(sw.startRadius, sw.maxRadius, easeOut);
const alpha = (1 - t) * 0.85;
ctx.save();
ctx.globalAlpha = alpha;
ctx.strokeStyle = sw.color;
ctx.shadowColor = sw.color;
ctx.shadowBlur = 14;
ctx.lineWidth = lerp(sw.startWidth, 0.5, t);
ctx.beginPath();
ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
for (const f of this.flashes) {
const t = clamp(f.age / f.duration, 0, 1);
const alpha = Math.pow(1 - t, 1.5);
const radius = lerp(f.maxRadius * 0.25, f.maxRadius, 1 - Math.pow(1 - t, 2));
ctx.save();
ctx.globalAlpha = alpha;
const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
grad.addColorStop(0, f.coreColor);
grad.addColorStop(0.28, f.accentColor);
grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
ctx.fill();
if (f.star) {
const spikeLen = radius * 1.15;
const spikeThick = lerp(5.5, 1.0, t);
ctx.translate(f.x, f.y);
ctx.fillStyle = '#ffffff';
ctx.shadowColor = f.accentColor;
ctx.shadowBlur = 16;
for (const rot of [0, Math.PI / 4]) {
ctx.save();
ctx.rotate(rot);
const scale = rot === 0 ? 1 : 0.68;
ctx.beginPath();
ctx.moveTo(-spikeLen * scale, 0);
ctx.lineTo(0, -spikeThick * scale);
ctx.lineTo(spikeLen * scale, 0);
ctx.lineTo(0, spikeThick * scale);
ctx.closePath();
ctx.fill();
ctx.beginPath();
ctx.moveTo(0, -spikeLen * scale);
ctx.lineTo(spikeThick * scale, 0);
ctx.lineTo(0, spikeLen * scale);
ctx.lineTo(-spikeThick * scale, 0);
ctx.closePath();
ctx.fill();
ctx.restore();
}
}
ctx.restore();
}
for (const p of this.particles) {
const t = clamp(p.age / p.life, 0, 1);
const alpha = Math.pow(1 - t, 1.35);
ctx.save();
ctx.globalAlpha = alpha;
if (p.kind === 'spark') {
ctx.strokeStyle = p.color;
ctx.shadowColor = p.color;
ctx.shadowBlur = 8;
ctx.lineWidth = p.size * (1 - t * 0.4);
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(p.x, p.y);
ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
ctx.stroke();
} else if (p.kind === 'debris') {
const s = p.size * (1 - t * 0.45);
ctx.translate(p.x, p.y);
ctx.rotate(p.angle);
ctx.fillStyle = p.color;
ctx.shadowColor = p.color;
ctx.shadowBlur = 6;
ctx.beginPath();
ctx.moveTo(-s * 0.65, -s * 0.3);
ctx.lineTo(s * 0.7, -s * 0.14);
ctx.lineTo(s * 0.35, s * 0.35);
ctx.lineTo(-s * 0.45, s * 0.25);
ctx.closePath();
ctx.fill();
} else {
const r = p.size * (p.kind === 'fire' ? 1 - t * 0.55 : 1 - t * 0.3);
ctx.fillStyle = p.color;
ctx.shadowColor = p.color;
ctx.shadowBlur = p.kind === 'fire' ? 12 : 7;
ctx.beginPath();
ctx.arc(p.x, p.y, Math.max(0.6, r), 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}
for (const toast of this.toasts) {
const t = clamp(toast.age / toast.life, 0, 1);
const alpha = clamp(1 - Math.pow(t, 1.8), 0, 1);
ctx.save();
ctx.globalAlpha = alpha;
ctx.font = '900 13px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.shadowColor = toast.color;
ctx.shadowBlur = 12;
ctx.fillStyle = '#ffffff';
ctx.fillText(toast.text, toast.x, toast.y);
ctx.restore();
}
ctx.restore();
}
}
class RedAI {
constructor(difficultyId = CONFIG.CONTROLS.defaultDifficulty) {
this.setDifficulty(difficultyId);
this.reset();
}
setDifficulty(difficultyId) {
this.profile = AI_DIFFICULTIES[difficultyId] || AI_DIFFICULTIES.arcade;
}
reset() {
this.reactionTimer = 0;
this.currentAction = 0;
this.committedSteer = 0;
this.weaponCheckTimer = 0;
}
update(dt, redCar, blueCar, dangerBox, arenaBounds, roundElapsed, powerUps, weapons, isOverdrive, arena = null
) {
if (!redCar.alive) return { steer: 0, fireRocket: false, dropBomb: false };
this.reactionTimer -= dt;
if (this.reactionTimer <= 0) {
this.reactionTimer = this.profile.reactionInterval * randRange(0.85, 1.15);
this.currentAction = this.chooseBestAction(redCar, blueCar, dangerBox, arenaBounds, roundElapsed, powerUps, weapons, isOverdrive, arena);
this.committedSteer = this.currentAction * this.profile.turnGain;
}
let fireRocket = false;
let dropBomb = false;
this.weaponCheckTimer -= dt;
if (this.weaponCheckTimer <= 0) {
this.weaponCheckTimer = this.profile.reactionInterval;
fireRocket = this.shouldFireRocket(redCar, blueCar, dangerBox, arenaBounds, roundElapsed, arena);
dropBomb = this.shouldDropBomb(redCar, blueCar, arenaBounds, roundElapsed, weapons);
}
return {
steer: this.committedSteer, fireRocket, dropBomb, };
}
shouldFireRocket(redCar, blueCar, dangerBox, arenaBounds, roundElapsed, arena = null) {
if (!redCar.rocketVariant || !blueCar.alive || roundElapsed < CONFIG.COLLISION.gracePeriod) { return false; }
const dx = blueCar.x - redCar.x;
const dy = blueCar.y - redCar.y;
const dist = Math.hypot(dx, dy);
if (dist < 10) return false;
const angleToBlue = Math.atan2(dy, dx);
const angleDiff = Math.abs(normalizeAngle(angleToBlue - redCar.headingAngle));
const ux = dx / dist;
const uy = dy / dist;
let losClear = rayDangerShapeIntersection(redCar.x, redCar.y, ux, uy, dangerBox.shape || 'rect', arenaBounds.centerX, arenaBounds.centerY, dangerBox.size, dist, 0
) === null;
if (losClear && arena) {
for (const b of arena.barriers) {
if (rayAABBIntersection(redCar.x, redCar.y, ux, uy, b.x, b.y, b.x + b.w, b.y + b.h, dist) !== null) {
losClear = false;
break;
}
}
}
if (!losClear) return false;
if (redCar.rocketVariant === 'arrow') {
const tol = lerp(0.24, 0.14, this.profile.weaponAggression);
return angleDiff <= tol;
}
const tol = lerp(0.42, 0.3, this.profile.weaponAggression);
return angleDiff <= tol && dist <= arenaBounds.minDim * 0.82;
}
shouldDropBomb(redCar, blueCar, arenaBounds, roundElapsed, weapons) {
if (redCar.bombAmmo <= 0 || !blueCar.alive || roundElapsed < CONFIG.COLLISION.gracePeriod + 0.3) { return false; }
for (const m of weapons.mines) {
if (m.owner === 'red' && Math.hypot(m.x - redCar.x, m.y - redCar.y) < 110) { return false; }
}
const distToBlue = Math.hypot(blueCar.x - redCar.x, blueCar.y - redCar.y);
const ambushRange = arenaBounds.minDim * 0.32;
if (distToBlue <= ambushRange) { return Math.random() < 0.72 * this.profile.weaponAggression; }
const distToCenter = Math.hypot(redCar.x - arenaBounds.centerX, redCar.y - arenaBounds.centerY);
if (distToCenter < arenaBounds.minDim * 0.38 && Math.random() < 0.12 * this.profile.weaponAggression) { return true; }
return false;
}
castFeelerRays(redCar, dangerBox, arenaBounds, arena = null) {
const profile = this.profile;
const { length: carLen } = Car.getDimensions(arenaBounds.minDim);
const maxRange = clamp(arenaBounds.minDim * 0.36, 120, 270);
const dangerBuffer = (carLen * 0.56 + 18) * profile.dangerBufferMult;
const dangerShape = dangerBox.shape || 'rect';
const wallPad = carLen * 0.5 + 12;
const wLeft = arenaBounds.left + wallPad;
const wRight = arenaBounds.right - wallPad;
const wTop = arenaBounds.top + wallPad;
const wBottom = arenaBounds.bottom - wallPad;
const feelerSpecs = [{ name: 'center', offset: 0 }, { name: 'left', offset: -0.48 }, { name: 'right', offset: 0.48 }, { name: 'wideLeft', offset: -1.12 }, { name: 'wideRight', offset: 1.12 },];
const rays = {};
const trail = redCar.trail;
const safeTrailEnd = Math.max(0, trail.length - 6);
const obsPad = carLen * 0.38 + 8;
for (const spec of feelerSpecs) {
const angle = redCar.headingAngle + spec.offset;
const dx = Math.cos(angle);
const dy = Math.sin(angle);
const dangerHit = rayDangerShapeIntersection(redCar.x, redCar.y, dx, dy, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size, maxRange, dangerBuffer);
const dangerDist = dangerHit !== null ? dangerHit : maxRange;
const tx = dx > 1e-8 ? (wRight - redCar.x) / dx : dx < -1e-8 ? (wLeft - redCar.x) / dx : maxRange;
const ty = dy > 1e-8 ? (wBottom - redCar.y) / dy : dy < -1e-8 ? (wTop - redCar.y) / dy : maxRange;
const wallDist = clamp(Math.min(tx, ty), 0, maxRange);
let obstacleDist = maxRange;
if (arena) {
for (const b of arena.barriers) {
const bHit = rayAABBIntersection(redCar.x, redCar.y, dx, dy, b.x - obsPad, b.y - obsPad, b.x + b.w + obsPad, b.y + b.h + obsPad, obstacleDist);
if (bHit !== null && bHit < obstacleDist) obstacleDist = bHit;
}
for (const p of arena.pillars) {
const pHit = rayCircleIntersection(redCar.x, redCar.y, dx, dy, p.x, p.y, p.radius + obsPad, obstacleDist);
if (pHit !== null && pHit < obstacleDist) obstacleDist = pHit;
}
if (arena.angledPillars.length > 0) {
for (const ap of arena.angledPillars) {
const hitR = ap.radius + obsPad;
const hitRSq = hitR * hitR;
for (let sDist = 18; sDist <= obstacleDist; sDist += 22) {
const sx = redCar.x + dx * sDist;
const sy = redCar.y + dy * sDist;
if (pointToSegmentDistSq(sx, sy, ap.ax, ap.ay, ap.bx, ap.by) <= hitRSq) {
obstacleDist = sDist;
break;
}
}
}
}
}
let selfDist = maxRange;
const rx2 = redCar.x + dx * maxRange;
const ry2 = redCar.y + dy * maxRange;
for (let i = 0; i < safeTrailEnd; i++) {
const hit = segmentIntersection(redCar.x, redCar.y, rx2, ry2, trail[i].x, trail[i].y, trail[i + 1].x, trail[i + 1].y);
if (hit) {
const dist = hit.t * maxRange;
if (dist < selfDist) selfDist = dist;
}
}
rays[spec.name] = {
dangerNorm: dangerDist / maxRange, wallNorm: wallDist / maxRange, obstacleNorm: obstacleDist / maxRange, selfNorm: selfDist / maxRange, };
}
return rays;
}
evaluateCandidate(steer, rays, awayTurnBias, nearDangerBox, redCar, blueCar, blueActiveSegs, dangerBox, arenaBounds, roundElapsed, powerUps, weapons, isOverdrive, arena = null
) {
const profile = this.profile;
const { length: carLen, width: carWidth } = Car.getDimensions(arenaBounds.minDim);
const speed = redCar.getEffectiveSpeed(arenaBounds.minDim, isOverdrive);
const wallMargin = carLen * 0.5;
const minBounceNormal = speed * CONFIG.CAR.wallBounceMinRatio;
const minX = arenaBounds.left + wallMargin;
const maxX = arenaBounds.right - wallMargin;
const minY = arenaBounds.top + wallMargin;
const maxY = arenaBounds.bottom - wallMargin;
const dangerShape = dangerBox.shape || 'rect';
const dangerBuffer = (carLen * 0.56 + 18) * profile.dangerBufferMult;
const safeClearance = (carLen * 0.52 + 14) * profile.minSafeClearanceMult;
let sx = redCar.x;
let sy = redCar.y;
let sHeading = redCar.headingAngle;
let sTravel = redCar.travelAngle;
let sAngVel = redCar.angularVelocity;
let minRawDangerDist = Infinity;
let minBufferedDist = Infinity;
let minWallDist = Infinity;
let minObstacleDist = Infinity;
let obstacleHits = 0;
let minSelfDistSq = Infinity;
let minBlueDistSq = Infinity;
let minPowerUpDist = Infinity;
let minMineThreat = Infinity;
let minRocketThreat = Infinity;
let wallHits = 0;
let dangerCollisionStep = -1;
let blueInterceptStep = -1;
const stepDt = 0.095;
const steps = profile.lookAheadSteps;
const checkOffense = roundElapsed >= CONFIG.COLLISION.gracePeriod - 0.25 && blueCar.alive;
const redTrail = redCar.trail;
const redSafeEnd = Math.max(0, redTrail.length - 6);
const items = powerUps ? powerUps.items : [];
const mines = weapons ? weapons.mines : [];
const rockets = weapons ? weapons.rockets : [];
for (let step = 1; step <= steps; step++) {
const prevX = sx;
const prevY = sy;
const targetAngVel = steer * profile.turnGain * CONFIG.CAR.maxTurnRate;
const steerBlend = 1 - Math.exp(-CONFIG.CAR.steerResponse * stepDt);
sAngVel = lerp(sAngVel, targetAngVel, steerBlend);
sHeading = normalizeAngle(sHeading + sAngVel * stepDt);
sTravel = lerpAngleExp(sTravel, sHeading, CONFIG.CAR.driftGrip, stepDt);
let vx = Math.cos(sTravel) * speed;
let vy = Math.sin(sTravel) * speed;
sx += vx * stepDt;
sy += vy * stepDt;
let bounced = false;
if (sx < minX) {
sx = minX + 1;
if (vx <= 0) vx = Math.max(Math.abs(vx), minBounceNormal);
bounced = true;
} else if (sx > maxX) {
sx = maxX - 1;
if (vx >= 0) vx = -Math.max(Math.abs(vx), minBounceNormal);
bounced = true;
}
if (sy < minY) {
sy = minY + 1;
if (vy <= 0) vy = Math.max(Math.abs(vy), minBounceNormal);
bounced = true;
} else if (sy > maxY) {
sy = maxY - 1;
if (vy >= 0) vy = -Math.max(Math.abs(vy), minBounceNormal);
bounced = true;
}
if (bounced) {
wallHits += 1;
sTravel = Math.atan2(vy, vx);
sHeading = sTravel;
sAngVel *= 0.2;
}
const wallClear = Math.min(sx - minX, maxX - sx, sy - minY, maxY - sy);
if (wallClear < minWallDist) minWallDist = wallClear;
if (arena) {
const obsCarR = carWidth * 0.46;
for (const b of arena.barriers) {
const bInfo = pointToAABBDistance(sx, sy, b.x, b.y, b.x + b.w, b.y + b.h);
const clear = bInfo.dist - obsCarR;
if (clear < minObstacleDist) minObstacleDist = clear;
if (clear <= 2) {
obstacleHits += 1;
const nx = sx - bInfo.closestX;
const ny = sy - bInfo.closestY;
const nLen = Math.hypot(nx, ny);
if (nLen > 1e-4) {
sx = bInfo.closestX + (nx / nLen) * (obsCarR + 2);
sy = bInfo.closestY + (ny / nLen) * (obsCarR + 2);
}
}
}
for (const p of arena.pillars) {
const clear = Math.hypot(sx - p.x, sy - p.y) - (p.radius + obsCarR);
if (clear < minObstacleDist) minObstacleDist = clear;
if (clear <= 1) obstacleHits += 1;
}
for (const ap of arena.angledPillars) {
const clear = Math.sqrt(pointToSegmentDistSq(sx, sy, ap.ax, ap.ay, ap.bx, ap.by)) -
(ap.radius + obsCarR);
if (clear < minObstacleDist) minObstacleDist = clear;
if (clear <= 1) obstacleHits += 1;
}
}
const rawInfo = pointToDangerShapeDistance(sx, sy, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size);
const edgeDist = rawInfo.inside ? -carWidth * 0.42 : rawInfo.dist - carWidth * 0.42;
if (edgeDist < minRawDangerDist) minRawDangerDist = edgeDist;
if (edgeDist <= 2 && dangerCollisionStep === -1) dangerCollisionStep = step;
const bufferedDist = rawInfo.inside ? -dangerBuffer : rawInfo.dist - dangerBuffer;
if (bufferedDist < minBufferedDist) minBufferedDist = bufferedDist;
for (let i = 0; i < redSafeEnd; i++) {
const dSq = pointToSegmentDistSq(sx, sy, redTrail[i].x, redTrail[i].y, redTrail[i + 1].x, redTrail[i + 1].y);
if (dSq < minSelfDistSq) minSelfDistSq = dSq;
}
for (const m of mines) {
if (m.owner === 'red' && m.age < m.grace) continue;
const mDist = Math.hypot(sx - m.x, sy - m.y) - (m.radius + carWidth * 0.42);
if (mDist < minMineThreat) minMineThreat = mDist;
}
for (const r of rockets) {
if (r.owner === 'red') continue;
const rx = r.x + Math.cos(r.angle) * r.speed * (step * stepDt);
const ry = r.y + Math.sin(r.angle) * r.speed * (step * stepDt);
const rDist = Math.hypot(sx - rx, sy - ry);
if (rDist < minRocketThreat) minRocketThreat = rDist;
}
for (const item of items) {
const pDist = Math.hypot(item.x - sx, item.y - sy);
if (pDist < minPowerUpDist) minPowerUpDist = pDist;
}
if (checkOffense && blueActiveSegs.length > 0 && dangerCollisionStep === -1) {
const stepMinX = Math.min(prevX, sx);
const stepMaxX = Math.max(prevX, sx);
const stepMinY = Math.min(prevY, sy);
const stepMaxY = Math.max(prevY, sy);
for (const seg of blueActiveSegs) {
if (blueInterceptStep === -1) {
const overlapsBox = Math.max(seg.x1, seg.x2) >= stepMinX && Math.min(seg.x1, seg.x2) <= stepMaxX && Math.max(seg.y1, seg.y2) >= stepMinY && Math.min(seg.y1, seg.y2) <= stepMaxY;
if (overlapsBox) {
const hit = segmentIntersection(prevX, prevY, sx, sy, seg.x1, seg.y1, seg.x2, seg.y2);
if (hit) blueInterceptStep = step;
}
}
const dSq = pointToSegmentDistSq(sx, sy, seg.x1, seg.y1, seg.x2, seg.y2);
if (dSq < minBlueDistSq) minBlueDistSq = dSq;
}
}
}
let score = 0;
if (dangerCollisionStep !== -1) {
score -= 10000 - dangerCollisionStep * 450;
} else if (minRawDangerDist < safeClearance) {
const deficit = (safeClearance - minRawDangerDist) / Math.max(1, safeClearance);
score -= deficit * 420;
}
if (minBufferedDist < 0) { score -= Math.abs(minBufferedDist) * 3.4; }
if (nearDangerBox) { score += steer * awayTurnBias * 155; }
if (minMineThreat < 36) { score -= (36 - minMineThreat) * 14; }
if (minRocketThreat < 65) { score -= (65 - minRocketThreat) * 8; }
if (steer < 0) {
score += (rays.left.dangerNorm * 85 + rays.wideLeft.dangerNorm * 45) + (rays.left.obstacleNorm * 62 + rays.wideLeft.obstacleNorm * 34) + (rays.left.wallNorm * 28 + rays.wideLeft.wallNorm * 16) * profile.wallAvoidWeight +
(rays.left.selfNorm * 24 + rays.wideLeft.selfNorm * 12) * profile.selfAvoidWeight;
} else if (steer > 0) {
score += (rays.right.dangerNorm * 85 + rays.wideRight.dangerNorm * 45) + (rays.right.obstacleNorm * 62 + rays.wideRight.obstacleNorm * 34) + (rays.right.wallNorm * 28 + rays.wideRight.wallNorm * 16) * profile.wallAvoidWeight +
(rays.right.selfNorm * 24 + rays.wideRight.selfNorm * 12) * profile.selfAvoidWeight;
} else {
score += rays.center.dangerNorm * 90 + Math.min(rays.left.dangerNorm, rays.right.dangerNorm) * 35 + rays.center.obstacleNorm * 68 + Math.min(rays.left.obstacleNorm, rays.right.obstacleNorm) * 28 +
rays.center.wallNorm * 30 * profile.wallAvoidWeight + rays.center.selfNorm * 26 * profile.selfAvoidWeight;
}
if (obstacleHits > 0) {
score -= obstacleHits * 68;
} else if (minObstacleDist < 20) {
score -= (20 - minObstacleDist) * 2.2;
}
if (wallHits > 0) {
score -= wallHits * 75 * profile.wallAvoidWeight;
} else if (minWallDist < 22) {
score -= (22 - minWallDist) * 1.6 * profile.wallAvoidWeight;
}
const selfDist = Math.sqrt(minSelfDistSq);
if (selfDist < 28) { score -= (28 - selfDist) * 2.2 * profile.selfAvoidWeight; }
const safetySufficient = dangerCollisionStep === -1 && minRawDangerDist >= safeClearance * 0.85;
if (safetySufficient && checkOffense) {
if (blueInterceptStep !== -1) {
score += (265 - blueInterceptStep * 26) * profile.offenseWeight;
} else if (Number.isFinite(minBlueDistSq)) {
const blueDist = Math.sqrt(minBlueDistSq);
const huntSpan = Math.hypot(arenaBounds.width, arenaBounds.height) * 0.85;
const prox = clamp(1 - blueDist / huntSpan, 0, 1);
score += prox * 84 * profile.offenseWeight;
} else {
const distToBlue = Math.hypot(blueCar.x - sx, blueCar.y - sy);
const huntSpan = Math.hypot(arenaBounds.width, arenaBounds.height) * 0.9;
const prox = clamp(1 - distToBlue / huntSpan, 0, 1);
score += prox * 42 * profile.offenseWeight;
}
if (Number.isFinite(minPowerUpDist)) {
const orbProx = clamp(1 - minPowerUpDist / (arenaBounds.minDim * 0.45), 0, 1);
score += orbProx * 38;
}
}
if (steer === this.currentAction) { score += 4.8; }
score += randRange(-1, 1) * profile.aimNoise * 44;
return score;
}
chooseBestAction(redCar, blueCar, dangerBox, arenaBounds, roundElapsed, powerUps, weapons, isOverdrive, arena = null
) {
const rays = this.castFeelerRays(redCar, dangerBox, arenaBounds, arena);
const blueActiveSegs = blueCar.getActiveTrailSegments();
const { length: carLen } = Car.getDimensions(arenaBounds.minDim);
const dangerShape = dangerBox.shape || 'rect';
const boxInfo = pointToDangerShapeDistance(redCar.x, redCar.y, dangerShape, arenaBounds.centerX, arenaBounds.centerY, dangerBox.size);
const repelRange = (carLen * 0.9 + 26) * this.profile.dangerBufferMult;
const nearDangerBox = boxInfo.inside || boxInfo.dist < repelRange;
let awayTurnBias = 0;
if (nearDangerBox) {
let ax = redCar.x - boxInfo.closestX;
let ay = redCar.y - boxInfo.closestY;
let len = Math.hypot(ax, ay);
if (len < 1e-5) {
ax = redCar.x - arenaBounds.centerX;
ay = redCar.y - arenaBounds.centerY;
len = Math.hypot(ax, ay);
}
if (len > 1e-5) {
const nx = ax / len;
const ny = ay / len;
const hx = Math.cos(redCar.headingAngle);
const hy = Math.sin(redCar.headingAngle);
awayTurnBias = hx * ny - hy * nx;
}
}
const candidates = [-1, 0, 1];
let bestSteer = 0;
let bestScore = -Infinity;
for (const steer of candidates) {
const score = this.evaluateCandidate(steer, rays, awayTurnBias, nearDangerBox, redCar, blueCar, blueActiveSegs, dangerBox, arenaBounds, roundElapsed, powerUps, weapons, isOverdrive, arena);
if (score > bestScore) {
bestScore = score;
bestSteer = steer;
}
}
return bestSteer;
}
}
const THREE_CDN_URLS = Object.freeze([
'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js',
'https://unpkg.com/three@0.147.0/build/three.min.js',
]);
class Kart3DViewer {
constructor({ hostEl, stageEl } = {}) {
this.hostEl = hostEl || null;
this.stageEl = stageEl || null;
this.kartId = 'default';
this.isOpen = false;
this.defaultYaw = 0.62;
this.defaultPitch = 0.46;
this.yaw = this.defaultYaw;
this.pitch = this.defaultPitch;
this.velYaw = 0;
this.velPitch = 0;
this.autoSpin = true;
this.resetTarget = null;
this.revealElapsed = 0;
this.isDragging = false;
this.pointerId = null;
this.lastX = 0;
this.lastY = 0;
this.lastMoveTs = 0;
this.threeStatus = window.THREE ? 'ready' : 'idle';
this.threeLoadStarted = false;
this.webglCanvas = null;
this.renderer = null;
this.scene = null;
this.camera = null;
this.turntableGroup = null;
this.kartRoot = null;
this.pedestalGroup = null;
this.spotlightMesh = null;
this.spotlightObj = null;
this.underGlowLight = null;
this.kartRig = null;
this.fallbackCanvas = null;
this._stageOffs = [];
try {
this.bindStageEvents();
} catch (err) {
console.error('[DANGER] 3D stage event binding error:', err);
}
}
bindStageEvents() {
if (!this.stageEl) return;
if (!Array.isArray(this._stageOffs)) { this._stageOffs = []; }
const nowPerf = () =>
typeof performance !== 'undefined' ? performance.now() : Date.now();
const listen = (type, handler) => {
this.stageEl.addEventListener(type, handler);
this._stageOffs.push(() => {
try {
this.stageEl.removeEventListener(type, handler);
} catch (_) {} });
};
listen('pointerdown', (ev) => {
if (!this.isOpen) return;
if (typeof ev.button === 'number' && ev.button !== 0) return;
ev.stopPropagation();
this.isDragging = true;
this.pointerId = ev.pointerId;
this.lastX = ev.clientX;
this.lastY = ev.clientY;
this.lastMoveTs = nowPerf();
this.resetTarget = null;
this.velYaw = 0;
this.velPitch = 0;
this.stageEl.classList.add('is-dragging');
if (this.stageEl.setPointerCapture) {
try {
this.stageEl.setPointerCapture(ev.pointerId);
} catch (_) {} }
if (ev.pointerType !== 'mouse' && ev.cancelable) {
ev.preventDefault();
} });
listen('pointermove', (ev) => {
if (!this.isOpen || !this.isDragging || ev.pointerId !== this.pointerId) return;
ev.stopPropagation();
if (ev.cancelable) ev.preventDefault();
const nowMs = nowPerf();
const dx = ev.clientX - this.lastX;
const dy = ev.clientY - this.lastY;
const moveDt = clamp((nowMs - this.lastMoveTs) / 1000, 0.004, 0.06);
const w = Math.max(240, this.stageEl.clientWidth || 560);
const dYaw = (dx / w) * Math.PI * 2.25;
const dPitch = dy * 0.0072;
this.yaw += dYaw;
this.pitch = clamp(this.pitch + dPitch, 0.14, 1.36);
const instVelYaw = clamp(dYaw / moveDt, -22, 22);
const instVelPitch = clamp(dPitch / moveDt, -6, 6);
this.velYaw = lerp(this.velYaw, instVelYaw, 0.56);
this.velPitch = lerp(this.velPitch, instVelPitch, 0.48);
this.lastX = ev.clientX;
this.lastY = ev.clientY;
this.lastMoveTs = nowMs; });
const endDrag = (ev) => {
if (!this.isDragging) return;
if (ev && ev.pointerId !== undefined && this.pointerId !== null && ev.pointerId !== this.pointerId
) {
return;
}
ev.stopPropagation();
const nowMs = nowPerf();
if (nowMs - this.lastMoveTs > 90) {
this.velYaw = 0;
this.velPitch = 0;
}
this.isDragging = false;
if (this.stageEl.releasePointerCapture && this.pointerId !== null) {
try {
if (this.stageEl.hasPointerCapture && this.stageEl.hasPointerCapture(this.pointerId)
) {
this.stageEl.releasePointerCapture(this.pointerId);
}
} catch (_) {} }
this.pointerId = null;
this.stageEl.classList.remove('is-dragging');
};
listen('pointerup', endDrag);
listen('pointercancel', endDrag);
listen('lostpointercapture', endDrag);
listen('click', (ev) => ev.stopPropagation());
listen('keydown', (ev) => {
if (!this.isOpen) return;
if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight' || ev.code === 'ArrowUp' || ev.code === 'ArrowDown'
) {
ev.stopPropagation();
ev.preventDefault();
this.resetTarget = null;
if (ev.code === 'ArrowLeft') this.velYaw = -4.6;
else if (ev.code === 'ArrowRight') this.velYaw = 4.6;
else if (ev.code === 'ArrowUp') this.pitch = clamp(this.pitch - 0.1, 0.14, 1.36);
else if (ev.code === 'ArrowDown') this.pitch = clamp(this.pitch + 0.1, 0.14, 1.36);
} });
}
prefetchThree() {
if (typeof window === 'undefined' || typeof document === 'undefined') return;
if (window.THREE) {
this.threeStatus = 'ready';
return;
}
if (this.threeLoadStarted || this.threeStatus === 'fallback') return;
this.threeLoadStarted = true;
this.threeStatus = 'loading';
const tryIndex = (idx) => {
if (window.THREE) {
this.threeStatus = 'ready';
if (this.isOpen) this.tryActivateThree();
return;
}
if (idx >= THREE_CDN_URLS.length) {
this.threeStatus = 'fallback';
return;
}
try {
const script = document.createElement('script');
script.src = THREE_CDN_URLS[idx];
script.async = true;
script.crossOrigin = 'anonymous';
let settled = false;
const timeoutId = setTimeout(() => {
if (settled || window.THREE) return;
settled = true;
tryIndex(idx + 1);
}, 4500);
script.onload = () => {
if (settled) return;
settled = true;
clearTimeout(timeoutId);
if (window.THREE) {
this.threeStatus = 'ready';
if (this.isOpen) this.tryActivateThree();
} else { tryIndex(idx + 1); }
};
script.onerror = () => {
if (settled) return;
settled = true;
clearTimeout(timeoutId);
tryIndex(idx + 1);
};
(document.head || document.body || document.documentElement).appendChild(script);
} catch (_) {
this.threeStatus = 'fallback';
}
};
tryIndex(0);
}
open(kartId) {
this.kartId = KART_CATALOG[kartId] ? kartId : 'default';
this.isOpen = true;
this.yaw = this.defaultYaw;
this.pitch = this.defaultPitch;
this.velYaw = 0;
this.velPitch = 0;
this.resetTarget = null;
this.revealElapsed = 0;
this.isDragging = false;
this.pointerId = null;
if (this.stageEl) { this.stageEl.classList.remove('is-dragging'); }
try {
if (window.THREE) {
this.tryActivateThree();
} else {
this.prefetchThree();
if (this.threeStatus === 'ready' && this.scene) { this.rebuildThreeKart(this.kartId); }
}
} catch (_) {
this.threeStatus = 'fallback';
}
this.handleResize();
}
close() {
this.isOpen = false;
this.isDragging = false;
if (this.stageEl && this.stageEl.releasePointerCapture && this.pointerId !== null) {
try {
if (this.stageEl.hasPointerCapture && this.stageEl.hasPointerCapture(this.pointerId)
) {
this.stageEl.releasePointerCapture(this.pointerId);
}
} catch (_) {} }
this.pointerId = null;
this.velYaw = 0;
this.velPitch = 0;
if (this.stageEl) { this.stageEl.classList.remove('is-dragging'); }
}
dispose() {
this.close();
if (Array.isArray(this._stageOffs)) {
for (const off of this._stageOffs) {
try {
off();
} catch (_) {} }
this._stageOffs.length = 0;
}
try {
if (this.kartRoot) this.disposeThreeGroup(this.kartRoot);
if (this.pedestalGroup) this.disposeThreeGroup(this.pedestalGroup);
if (this.spotlightMesh) {
if (this.spotlightMesh.geometry && typeof this.spotlightMesh.geometry.dispose === 'function') { this.spotlightMesh.geometry.dispose(); }
if (this.spotlightMesh.material) {
if (this.spotlightMesh.material.map && typeof this.spotlightMesh.material.map.dispose === 'function'
) {
this.spotlightMesh.material.map.dispose();
}
if (typeof this.spotlightMesh.material.dispose === 'function') { this.spotlightMesh.material.dispose(); }
}
}
if (this.renderer) {
try {
const gl = typeof this.renderer.getContext === 'function' ? this.renderer.getContext() : null;
const loseCtx = gl && typeof gl.getExtension === 'function'
? gl.getExtension('WEBGL_lose_context')
: null;
this.renderer.dispose();
if (loseCtx && typeof loseCtx.loseContext === 'function') { loseCtx.loseContext(); }
} catch (_) {} }
} catch (_) {}
if (this.webglCanvas && this.webglCanvas.parentNode) { this.webglCanvas.remove(); }
if (this.fallbackCanvas && this.fallbackCanvas.parentNode) { this.fallbackCanvas.remove(); }
if (this.hostEl) { this.hostEl.innerHTML = ''; }
this.webglCanvas = null;
this.fallbackCanvas = null;
this.renderer = null;
this.scene = null;
this.camera = null;
this.turntableGroup = null;
this.kartRoot = null;
this.pedestalGroup = null;
this.pedestalOuterRingMat = null;
this.pedestalInnerRingMat = null;
this.spotlightMesh = null;
this.spotlightObj = null;
this.underGlowLight = null;
this.kartRig = null;
this.threeStatus = window.THREE ? 'ready' : 'idle';
}
resetView() {
this.velYaw = 0;
this.velPitch = 0;
this.resetTarget = { yaw: this.defaultYaw, pitch: this.defaultPitch };
}
setAutoSpin(enabled) {
this.autoSpin = Boolean(enabled);
}
toggleAutoSpin() {
this.autoSpin = !this.autoSpin;
return this.autoSpin;
}
tryActivateThree() {
if (!window.THREE || !this.hostEl || this.threeStatus === 'fallback') return false;
if (this.renderer && this.scene) {
this.rebuildThreeKart(this.kartId);
return true;
}
try {
const THREE = window.THREE;
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
const gl = canvas.getContext('webgl2', { antialias: true, alpha: true }) || canvas.getContext('webgl', { antialias: true, alpha: true });
if (!gl) {
this.threeStatus = 'fallback';
return false;
}
const renderer = new THREE.WebGLRenderer({
canvas, context: gl, antialias: true, alpha: true, powerPreference: 'high-performance', });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
if (THREE.ACESFilmicToneMapping !== undefined) {
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
}
canvas.addEventListener('webglcontextlost', (ev) => {
ev.preventDefault();
this.threeStatus = 'fallback';
if (this.webglCanvas && this.webglCanvas.parentNode) { this.webglCanvas.remove(); }
this.renderer = null;
this.scene = null; });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 40);
const ambient = new THREE.AmbientLight(0x8bb8e8, 0.9);
scene.add(ambient);
const keySpot = new THREE.SpotLight(0xdaf8ff, 4.2, 18, Math.PI * 0.25, 0.6, 1.1);
keySpot.position.set(0.25, 6.2, 0.35);
keySpot.target.position.set(0, 0.28, 0);
scene.add(keySpot);
scene.add(keySpot.target);
const rimCyan = new THREE.DirectionalLight(0x00e5ff, 1.35);
rimCyan.position.set(4.5, 2.8, -3.5);
scene.add(rimCyan);
const rimIndigo = new THREE.DirectionalLight(0x6366f1, 1.1);
rimIndigo.position.set(-4.2, 2.4, 3.6);
scene.add(rimIndigo);
const underGlow = new THREE.PointLight(0x00e5ff, 1.6, 5.5);
underGlow.position.set(0, 0.28, 0);
scene.add(underGlow);
const beamCanvas = document.createElement('canvas');
beamCanvas.width = 4;
beamCanvas.height = 128;
const bctx = beamCanvas.getContext('2d');
const bg = bctx.createLinearGradient(0, 0, 0, 128);
bg.addColorStop(0, 'rgba(220, 250, 255, 0.36)');
bg.addColorStop(0.55, 'rgba(0, 229, 255, 0.14)');
bg.addColorStop(1, 'rgba(0, 229, 255, 0)');
bctx.fillStyle = bg;
bctx.fillRect(0, 0, 4, 128);
const beamTex = new THREE.CanvasTexture(beamCanvas);
const beamGeo = new THREE.CylinderGeometry(0.26, 2.42, 4.7, 42, 1, true);
const beamMat = new THREE.MeshBasicMaterial({
map: beamTex, color: 0xb6f6ff, transparent: true, opacity: 0.56, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, });
const spotlightMesh = new THREE.Mesh(beamGeo, beamMat);
spotlightMesh.position.set(0, 2.35, 0);
scene.add(spotlightMesh);
const turntableGroup = new THREE.Group();
scene.add(turntableGroup);
const pedestalGroup = new THREE.Group();
const baseGeo = new THREE.CylinderGeometry(2.14, 2.32, 0.16, 56);
const baseMat = new THREE.MeshStandardMaterial({
color: 0x090f1e, metalness: 0.72, roughness: 0.34, });
const baseMesh = new THREE.Mesh(baseGeo, baseMat);
baseMesh.position.y = -0.08;
pedestalGroup.add(baseMesh);
const outerRingGeo = new THREE.TorusGeometry(2.18, 0.032, 12, 72);
outerRingGeo.rotateX(Math.PI / 2);
const outerRingMat = new THREE.MeshBasicMaterial({
color: 0x00e5ff, transparent: true, opacity: 0.9, });
const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
outerRingMesh.position.y = 0.008;
pedestalGroup.add(outerRingMesh);
const innerRingGeo = new THREE.TorusGeometry(1.74, 0.018, 10, 64);
innerRingGeo.rotateX(Math.PI / 2);
const innerRingMat = new THREE.MeshBasicMaterial({
color: 0x8bf4ff, transparent: true, opacity: 0.45, });
const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
innerRingMesh.position.y = 0.01;
pedestalGroup.add(innerRingMesh);
const tickGeo = new THREE.BoxGeometry(0.11, 0.012, 0.035);
for (let i = 0; i < 16; i++) {
const a = (i / 16) * Math.PI * 2;
const tick = new THREE.Mesh(tickGeo, i % 4 === 0 ? outerRingMat : innerRingMat);
tick.position.set(Math.cos(a) * 1.94, 0.012, Math.sin(a) * 1.94);
tick.rotation.y = -a;
pedestalGroup.add(tick);
}
turntableGroup.add(pedestalGroup);
const kartRoot = new THREE.Group();
turntableGroup.add(kartRoot);
if (this.fallbackCanvas && this.fallbackCanvas.parentNode) {
this.fallbackCanvas.remove();
this.fallbackCanvas = null;
}
this.hostEl.innerHTML = '';
this.hostEl.appendChild(canvas);
this.webglCanvas = canvas;
this.renderer = renderer;
this.scene = scene;
this.camera = camera;
this.turntableGroup = turntableGroup;
this.pedestalGroup = pedestalGroup;
this.pedestalOuterRingMat = outerRingMat;
this.pedestalInnerRingMat = innerRingMat;
this.spotlightObj = keySpot;
this.spotlightMesh = spotlightMesh;
this.underGlowLight = underGlow;
this.kartRoot = kartRoot;
this.threeStatus = 'ready';
this.rebuildThreeKart(this.kartId);
this.handleResize();
return true;
} catch (_) {
this.threeStatus = 'fallback';
return false;
}
}
createExtrudedPart(THREE, drawShapeFn, depth, bevelSize, bevelThick, mat) {
const shape = new THREE.Shape();
drawShapeFn(shape);
const geom = new THREE.ExtrudeGeometry(shape, {
depth, bevelEnabled: bevelThick > 0, bevelThickness: bevelThick, bevelSize, bevelSegments: 3, curveSegments: 16, });
geom.rotateX(-Math.PI / 2);
geom.computeVertexNormals();
return new THREE.Mesh(geom, mat);
}
createWheelAssembly(THREE, radius, width, tireMat, rimMat, hubGlow = false) {
const grp = new THREE.Group();
const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 26);
tireGeo.rotateX(Math.PI / 2);
grp.add(new THREE.Mesh(tireGeo, tireMat));
const sideRingGeo = new THREE.TorusGeometry(radius * 0.68, radius * 0.09, 10, 24);
for (const side of [-1, 1]) {
const ring = new THREE.Mesh(sideRingGeo, rimMat);
ring.position.z = side * (width * 0.5 + 0.008);
grp.add(ring);
if (hubGlow) {
const hubGeo = new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.024, 18);
hubGeo.rotateX(Math.PI / 2);
const hub = new THREE.Mesh(hubGeo, rimMat);
hub.position.z = side * (width * 0.5 + 0.01);
grp.add(hub);
}
}
return grp;
}
createThrusterCone(THREE, radius, length, glowMat, coreMat) {
const holder = new THREE.Group();
const outerGeo = new THREE.ConeGeometry(radius, length, 22);
outerGeo.rotateZ(Math.PI / 2);
outerGeo.translate(-length * 0.5, 0, 0);
const outerMesh = new THREE.Mesh(outerGeo, glowMat);
holder.add(outerMesh);
const coreGeo = new THREE.ConeGeometry(radius * 0.46, length * 0.62, 16);
coreGeo.rotateZ(Math.PI / 2);
coreGeo.translate(-length * 0.31, 0, 0);
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
holder.add(coreMesh);
return holder;
}
disposeThreeGroup(group) {
if (!group) return;
group.traverse((obj) => {
if (obj.geometry && typeof obj.geometry.dispose === 'function') { obj.geometry.dispose(); }
if (obj.material) {
const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
for (const m of mats) {
if (m && typeof m.dispose === 'function') m.dispose();
}
} });
}
rebuildThreeKart(kartId) {
if (!window.THREE || !this.kartRoot) return;
const THREE = window.THREE;
while (this.kartRoot.children.length > 0) { const c = this.kartRoot.children[0]; this.kartRoot.remove(c); this.disposeThreeGroup(c); }
const id = KART_CATALOG[kartId] ? kartId : 'default', liv = getKartLivery(id);
if (this.pedestalOuterRingMat) this.pedestalOuterRingMat.color.setHex(liv.pHex);
if (this.underGlowLight) this.underGlowLight.color.setHex(liv.pHex);
const hullMat = new THREE.MeshStandardMaterial({ color: liv.hHex, metalness: liv.m, roughness: liv.r });
const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x090f1d, metalness: 0.6, roughness: 0.4 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0e2f4, metalness: 0.9, roughness: 0.16 });
const neonMat = new THREE.MeshStandardMaterial({ color: liv.pHex, emissive: liv.pHex, emissiveIntensity: 1.95, metalness: 0.25, roughness: 0.18 });
const accentMat = new THREE.MeshStandardMaterial({ color: liv.sHex, emissive: liv.sHex, emissiveIntensity: 1.85, metalness: 0.28, roughness: 0.2 });
const lampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fcff, emissiveIntensity: 2.35 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x050a14, emissive: liv.sHex, emissiveIntensity: 0.28, metalness: 0.95, roughness: 0.06, transparent: true, opacity: 0.92 });
const tireMat = new THREE.MeshStandardMaterial({ color: 0x0a0e18, metalness: 0.22, roughness: 0.78 });
const rimMat = new THREE.MeshStandardMaterial({ color: liv.sHex, emissive: liv.pHex, emissiveIntensity: 1.2, metalness: 0.7, roughness: 0.2 });
const flameMat = new THREE.MeshBasicMaterial({ color: liv.pHex, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false });
const flameSecMat = new THREE.MeshBasicMaterial({ color: liv.sHex, transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending, depthWrite: false });
const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
const root = new THREE.Group(), rig = { thrusters: [], coreRing: null, coreOrb: null, pulseRings: [], flameMat };
const wheel = (x, y, z, r, w, hg = false) => { const m = this.createWheelAssembly(THREE, r, w, tireMat, rimMat, hg); m.position.set(x, y, z); root.add(m); };
if (id === 'viper') {
wheel(-0.82, 0.24, -0.78, 0.24, 0.24); wheel(-0.82, 0.24, 0.78, 0.24, 0.24);
wheel(0.62, 0.22, -0.68, 0.22, 0.2); wheel(0.62, 0.22, 0.68, 0.22, 0.2);
const hull = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.94, 0); s.lineTo(0.78, -0.44); s.lineTo(-0.2, -0.66); s.lineTo(-1.46, -1.08); s.lineTo(-1.6, -0.8); s.lineTo(-1.08, -0.45); s.lineTo(-1.44, -0.22); s.lineTo(-1.24, 0); s.lineTo(-1.44, 0.22); s.lineTo(-1.08, 0.45); s.lineTo(-1.6, 0.8); s.lineTo(-1.46, 1.08); s.lineTo(-0.2, 0.66); s.lineTo(0.78, 0.44); s.closePath(); }, 0.24, 0.035, 0.045, hullMat);
hull.position.y = 0.14; root.add(hull);
const canopy = this.createExtrudedPart(THREE, (s) => { s.moveTo(0.95, 0); s.lineTo(0.08, -0.32); s.lineTo(-0.82, -0.18); s.lineTo(-0.96, 0); s.lineTo(-0.82, 0.18); s.lineTo(0.08, 0.32); s.closePath(); }, 0.18, 0.04, 0.05, glassMat);
canopy.position.y = 0.41; root.add(canopy);
for (const side of [-1, 1]) {
const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.46), accentMat);
winglet.position.set(1.05, 0.2, side * 0.64); winglet.rotation.y = side * -0.52; root.add(winglet);
const intake = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.07), accentMat);
intake.position.set(-0.26, 0.42, side * 0.56); intake.rotation.y = side * -0.22; root.add(intake);
const vent = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.05), neonMat);
vent.position.set(-0.18, 0.46, side * 0.34); vent.rotation.y = side * -0.14; root.add(vent);
const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.09), lampMat);
lamp.position.set(1.32, 0.3, side * 0.23); lamp.rotation.y = side * -0.38; root.add(lamp);
const ng = new THREE.Group(); ng.position.set(-1.38, 0.27, side * 0.32); ng.rotation.y = side * -0.22;
const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 16), darkTrimMat); noz.rotation.z = Math.PI / 2; ng.add(noz);
const thr = this.createThrusterCone(THREE, 0.11, 1.08, flameSecMat, flameCoreMat); thr.position.x = -0.16; ng.add(thr);
rig.thrusters.push(thr); root.add(ng);
}
} else if (id === 'apex') {
wheel(-0.88, 0.28, -0.94, 0.28, 0.32, true); wheel(-0.88, 0.28, 0.94, 0.28, 0.32, true);
wheel(0.72, 0.25, -0.9, 0.25, 0.28, true); wheel(0.72, 0.25, 0.9, 0.25, 0.28, true);
for (const side of [-1, 1]) {
const fa = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.72), chromeMat); fa.position.set(0.74, 0.25, side * 0.56); fa.rotation.y = side * 0.14; root.add(fa);
const ra = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.64), chromeMat); ra.position.set(-0.86, 0.27, side * 0.62); ra.rotation.y = side * -0.06; root.add(ra);
}
const mono = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.85, -0.11); s.lineTo(1.24, -0.22); s.lineTo(0.42, -0.3); s.lineTo(0.24, -0.62); s.lineTo(-0.66, -0.58); s.lineTo(-1.0, -0.36); s.lineTo(-1.46, -0.34); s.lineTo(-1.46, 0.34); s.lineTo(-1.0, 0.36); s.lineTo(-0.66, 0.58); s.lineTo(0.24, 0.62); s.lineTo(0.42, 0.3); s.lineTo(1.24, 0.22); s.lineTo(1.85, 0.11); s.closePath(); }, 0.26, 0.03, 0.04, hullMat);
mono.position.y = 0.15; root.add(mono);
const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 0.14), accentMat); stripe.position.set(0.18, 0.43, 0); root.add(stripe);
const fw1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.94), darkTrimMat); fw1.position.set(1.48, 0.15, 0); root.add(fw1);
const fw2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 1.84), accentMat); fw2.position.set(1.38, 0.22, 0); root.add(fw2);
const fLip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 1.96), neonMat); fLip.position.set(1.63, 0.16, 0); root.add(fLip);
for (const side of [-1, 1]) {
const ep = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.05), neonMat); ep.position.set(1.48, 0.23, side * 0.96); root.add(ep);
const lp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.18), lampMat); lp.position.set(1.52, 0.2, side * 0.6); root.add(lp);
const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.05), darkTrimMat); st.position.set(-1.42, 0.44, side * 0.94); root.add(st);
}
const wu = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 1.92), hullMat); wu.position.set(-1.48, 0.62, 0); wu.rotation.z = -0.14; root.add(wu);
const wl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 1.72), accentMat); wl.position.set(-1.3, 0.5, 0); root.add(wl);
const cp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.42), darkTrimMat); cp.position.set(-0.08, 0.42, 0); root.add(cp);
const hm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), chromeMat); hm.position.set(-0.1, 0.53, 0); root.add(hm);
const hg = new THREE.TorusGeometry(0.28, 0.025, 10, 24, Math.PI); hg.rotateX(Math.PI / 2); hg.rotateY(Math.PI / 2);
const halo = new THREE.Mesh(hg, neonMat); halo.rotation.z = -0.14; halo.position.set(-0.04, 0.56, 0); root.add(halo);
for (const side of [-1, 1]) {
const br = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.36, 16), darkTrimMat); br.rotation.z = Math.PI / 2; br.position.set(-1.54, 0.28, side * 0.22); root.add(br);
const thr = this.createThrusterCone(THREE, 0.095, 1.12, flameMat, flameCoreMat); thr.position.set(-1.7, 0.28, side * 0.22); root.add(thr); rig.thrusters.push(thr);
}
} else if (id === 'phantom') {
wheel(-0.78, 0.24, -0.82, 0.24, 0.24); wheel(-0.78, 0.24, 0.82, 0.24, 0.24);
wheel(0.68, 0.22, -0.76, 0.22, 0.22); wheel(0.68, 0.22, 0.76, 0.22, 0.22);
const hull = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.75, 0); s.lineTo(1.12, -0.76); s.lineTo(0.18, -0.94); s.lineTo(-0.96, -0.9); s.lineTo(-1.55, -0.54); s.lineTo(-1.42, 0); s.lineTo(-1.55, 0.54); s.lineTo(-0.96, 0.9); s.lineTo(0.18, 0.94); s.lineTo(1.12, 0.76); s.closePath(); }, 0.26, 0.05, 0.06, hullMat);
hull.position.y = 0.14; root.add(hull);
const ua = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.26, 0); s.lineTo(0.42, -0.56); s.lineTo(-1.02, -0.56); s.lineTo(-1.2, 0); s.lineTo(-1.02, 0.56); s.lineTo(0.42, 0.56); s.closePath(); }, 0.1, 0.04, 0.04, darkTrimMat);
ua.position.y = 0.44; root.add(ua);
const nr = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.03, 6), accentMat); nr.position.set(-0.18, 0.43, 0); nr.scale.set(1.28, 1, 0.65); root.add(nr);
const vs = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.06, 0); s.lineTo(0.38, -0.34); s.lineTo(0.08, 0); s.lineTo(0.38, 0.34); s.closePath(); }, 0.12, 0.02, 0.03, glassMat);
vs.position.y = 0.56; root.add(vs);
const hh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.12, 6), darkTrimMat); hh.position.set(-0.48, 0.6, 0); root.add(hh);
const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 6), neonMat); hr.position.set(-0.48, 0.67, 0); root.add(hr);
const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), lampMat); orb.position.set(-0.48, 0.7, 0); root.add(orb); rig.coreOrb = orb;
for (const side of [-1, 1]) {
const lp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.14), lampMat); lp.position.set(1.36, 0.3, side * 0.38); lp.rotation.y = side * -0.58; root.add(lp);
const jt = this.createThrusterCone(THREE, 0.085, 0.68, flameSecMat, flameCoreMat); jt.position.set(-1.44, 0.27, side * 0.34); jt.rotation.y = side * -0.26; root.add(jt); rig.thrusters.push(jt);
}
const thr = this.createThrusterCone(THREE, 0.17, 0.96, flameMat, flameCoreMat); thr.position.set(-1.46, 0.27, 0); root.add(thr); rig.thrusters.push(thr);
for (let i = 0; i < 3; i++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 6), neonMat); rg.rotation.y = Math.PI / 2; rg.position.set(-1.6 - i * 0.26, 0.27, 0); root.add(rg); rig.pulseRings.push(rg); }
} else if (id === 'nova') {
wheel(-0.88, 0.28, -0.96, 0.28, 0.32); wheel(-0.88, 0.28, 0.96, 0.28, 0.32);
wheel(0.72, 0.25, -0.92, 0.25, 0.28); wheel(0.72, 0.25, 0.92, 0.25, 0.28);
const hull = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.88, -0.58); s.lineTo(1.16, -0.34); s.lineTo(1.16, -0.12); s.lineTo(0.95, 0); s.lineTo(1.16, 0.12); s.lineTo(1.16, 0.34); s.lineTo(1.88, 0.58); s.lineTo(1.52, 0.86); s.lineTo(0.38, 0.96); s.lineTo(-0.78, 0.96); s.lineTo(-1.55, 0.76); s.lineTo(-1.35, 0); s.lineTo(-1.55, -0.76); s.lineTo(-0.78, -0.96); s.lineTo(0.38, -0.96); s.lineTo(1.52, -0.86); s.closePath(); }, 0.28, 0.04, 0.055, hullMat);
hull.position.y = 0.14; root.add(hull);
for (const side of [-1, 1]) {
const pod = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.26), darkTrimMat); pod.position.set(-0.08, 0.42, side * 0.78); root.add(pod);
const rail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.07), accentMat); rail.position.set(0.18, 0.5, side * 0.82); root.add(rail);
const tipMat = new THREE.MeshBasicMaterial({ color: liv.sHex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.062, 0.28, 12), tipMat); tip.rotation.z = -Math.PI / 2; tip.position.set(1.76, 0.34, side * 0.62); root.add(tip);
}
for (const [zOff, len, rad, fm] of [[-0.56, 0.88, 0.11, flameSecMat], [0.56, 0.88, 0.11, flameSecMat], [-0.26, 1.18, 0.14, flameMat], [0.26, 1.18, 0.14, flameMat]]) {
const tb = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.15, 0.34, 16), darkTrimMat); tb.rotation.z = Math.PI / 2; tb.position.set(-1.52, 0.3, zOff); root.add(tb);
const thr = this.createThrusterCone(THREE, rad, len, fm, flameCoreMat); thr.position.set(-1.7, 0.3, zOff); root.add(thr); rig.thrusters.push(thr);
}
const rg = new THREE.TorusGeometry(0.56, 0.055, 14, 48); rg.rotateX(Math.PI / 2);
const coreRing = new THREE.Mesh(rg, accentMat); coreRing.position.set(-0.08, 0.52, 0); coreRing.scale.set(1.15, 1, 0.88); root.add(coreRing); rig.coreRing = coreRing;
const irg = new THREE.TorusGeometry(0.36, 0.028, 10, 32); irg.rotateX(Math.PI / 2);
const innerRing = new THREE.Mesh(irg, neonMat); innerRing.position.set(-0.08, 0.56, 0); root.add(innerRing); rig.innerRing = innerRing;
rig.sparkOrbs = []; for (let k = 0; k < 4; k++) { const so = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), lampMat); root.add(so); rig.sparkOrbs.push(so); }
const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), lampMat); orb.position.set(-0.06, 0.56, 0); root.add(orb); rig.coreOrb = orb;
const dm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), glassMat); dm.scale.set(1.18, 0.55, 0.82); dm.position.set(-0.02, 0.5, 0); root.add(dm);
} else {
wheel(-0.88, 0.25, -0.88, 0.25, 0.26); wheel(-0.88, 0.25, 0.88, 0.25, 0.26);
wheel(0.78, 0.23, -0.82, 0.23, 0.23); wheel(0.78, 0.23, 0.82, 0.23, 0.23);
const hull = this.createExtrudedPart(THREE, (s) => { s.moveTo(1.24, -0.7); s.quadraticCurveTo(2.0, -0.42, 1.76, 0); s.quadraticCurveTo(2.0, 0.42, 1.24, 0.7); s.lineTo(0.38, 0.84); s.lineTo(-0.32, 0.8); s.lineTo(-1.18, 0.88); s.lineTo(-1.54, 0.68); s.lineTo(-1.45, 0); s.lineTo(-1.54, -0.68); s.lineTo(-1.18, -0.88); s.lineTo(-0.32, -0.8); s.lineTo(0.38, -0.84); s.closePath(); }, 0.25, 0.04, 0.05, hullMat);
hull.position.y = 0.14; root.add(hull);
for (const side of [-1, 1]) {
const pod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.18), neonMat); pod.position.set(-0.08, 0.45, side * 0.66); root.add(pod);
const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.06), darkTrimMat); st.position.set(-1.38, 0.48, side * 0.48); root.add(st);
const lp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), lampMat); lp.position.set(1.52, 0.3, side * 0.46); root.add(lp);
}
const sp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 1.62), darkTrimMat); sp.position.set(-1.44, 0.6, 0); sp.rotation.z = -0.12; root.add(sp);
const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.64), neonMat); st.position.set(-1.57, 0.62, 0); root.add(st);
const cp = this.createExtrudedPart(THREE, (s) => { s.moveTo(0.76, 0); s.quadraticCurveTo(0.24, -0.42, -0.66, -0.32); s.lineTo(-0.8, 0); s.lineTo(-0.66, 0.32); s.quadraticCurveTo(0.24, 0.42, 0.76, 0); s.closePath(); }, 0.16, 0.035, 0.05, glassMat);
cp.position.y = 0.43; root.add(cp);
const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.36, 20), darkTrimMat); nz.rotation.z = Math.PI / 2; nz.position.set(-1.56, 0.28, 0); root.add(nz);
const thr = this.createThrusterCone(THREE, 0.16, 1.1, flameMat, flameCoreMat); thr.position.set(-1.72, 0.28, 0); root.add(thr); rig.thrusters.push(thr);
}
this.kartRig = rig; this.kartRoot.add(root);
}
handleResize() {
if (!this.hostEl) return;
const w = this.hostEl.clientWidth || 720;
const h = this.hostEl.clientHeight || 380;
if (w <= 0 || h <= 0) return;
if (this.threeStatus === 'ready' && this.renderer && this.camera) {
this.camera.aspect = w / h;
this.camera.updateProjectionMatrix();
this.renderer.setSize(w, h, false);
}
}
update(dt) {
if (!this.isOpen) return;
this.revealElapsed += dt;
if (this.resetTarget) {
const blend = 1 - Math.exp(-12 * dt);
this.yaw = lerp(this.yaw, this.resetTarget.yaw, blend);
this.pitch = lerp(this.pitch, this.resetTarget.pitch, blend);
if (Math.abs(this.yaw - this.resetTarget.yaw) < 0.005 && Math.abs(this.pitch - this.resetTarget.pitch) < 0.005
) {
this.yaw = this.resetTarget.yaw;
this.pitch = this.resetTarget.pitch;
this.resetTarget = null;
}
return;
}
if (this.isDragging) {
const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
if (nowMs - this.lastMoveTs > 45) {
const freeze = Math.exp(-16 * dt);
this.velYaw *= freeze;
this.velPitch *= freeze;
}
return;
}
if (this.velYaw !== 0 || this.velPitch !== 0) {
this.yaw += this.velYaw * dt;
this.pitch = clamp(this.pitch + this.velPitch * dt, 0.14, 1.36);
this.velYaw *= Math.exp(-4.0 * dt);
this.velPitch *= Math.exp(-7.5 * dt);
if (Math.abs(this.velYaw) < 0.015) this.velYaw = 0;
if (Math.abs(this.velPitch) < 0.01) this.velPitch = 0;
}
if (this.autoSpin && Math.abs(this.velYaw) < 0.08) { this.yaw += 0.56 * dt; }
}
render(timeSec) {
if (!this.isOpen || !this.hostEl) return;
if (this.threeStatus === 'ready' && this.renderer && this.scene && this.camera) {
this.renderThree(timeSec);
} else { this.renderFallback25D(timeSec); }
}
renderThree(timeSec) {
try {
const w = this.hostEl.clientWidth || 720;
const h = this.hostEl.clientHeight || 380;
if (w <= 0 || h <= 0) return;
if (this.webglCanvas.width !== Math.round(w * Math.min(window.devicePixelRatio || 1, 2))
) {
this.handleResize();
}
const revealT = clamp(this.revealElapsed / 0.65, 0, 1);
const revealEase = 1 - Math.pow(1 - revealT, 3);
const radius = lerp(6.3, 5.1, revealEase);
this.camera.position.set(0, 0.3 + Math.sin(this.pitch) * radius, Math.cos(this.pitch) * radius);
this.camera.lookAt(0, 0.28, 0);
if (this.turntableGroup) { this.turntableGroup.rotation.y = this.yaw; }
if (this.spotlightObj) { this.spotlightObj.intensity = lerp(0.8, 4.4, revealEase); }
if (this.spotlightMesh) {
this.spotlightMesh.scale.set(lerp(0.35, 1.0, revealEase), 1, lerp(0.35, 1.0, revealEase));
this.spotlightMesh.material.opacity = lerp(0.05, 0.56, revealEase);
}
if (this.kartRig) {
const pulse = 0.84 + 0.16 * Math.sin(timeSec * 16);
for (const thr of this.kartRig.thrusters) {
thr.scale.set(pulse, 1, 1);
}
if (this.kartRig.coreRing) { this.kartRig.coreRing.material.emissiveIntensity = 1.45 + 0.65 * Math.sin(timeSec * 6.0); this.kartRig.coreRing.rotation.z = timeSec * 0.9; }
if (this.kartRig.innerRing) { this.kartRig.innerRing.rotation.z = -timeSec * 1.9; this.kartRig.innerRing.rotation.x = Math.sin(timeSec * 1.4) * 0.14; }
if (this.kartRig.sparkOrbs) { this.kartRig.sparkOrbs.forEach((so, i) => { const a = timeSec * 2.8 + i * 1.571; so.position.set(-0.08 + Math.cos(a) * 0.44, 0.56 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.36); }); }
if (this.kartRig.coreOrb) {
const s = 0.88 + 0.2 * Math.sin(timeSec * 6.0);
this.kartRig.coreOrb.scale.set(s, s, s);
}
this.kartRig.pulseRings.forEach((ring, idx) => {
const phase = (timeSec * 1.9 + idx * 0.33) % 1;
ring.position.x = -1.48 - phase * 0.72;
const rs = 0.75 + phase * 0.75;
ring.scale.set(rs, rs, rs); });
}
this.renderer.render(this.scene, this.camera);
} catch (_) {
this.threeStatus = 'fallback';
}
}
ensureFallbackCanvas() {
if (this.fallbackCanvas && this.fallbackCanvas.parentNode === this.hostEl) { return this.fallbackCanvas; }
if (!this.hostEl) return null;
this.hostEl.innerHTML = '';
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
this.hostEl.appendChild(canvas);
this.fallbackCanvas = canvas;
return canvas;
}
renderFallback25D(timeSec) {
const canvas = this.ensureFallbackCanvas(); if (!canvas) return;
const cssW = this.hostEl.clientWidth || 720, cssH = this.hostEl.clientHeight || 380;
if (cssW <= 0 || cssH <= 0) return;
const dpr = clamp(window.devicePixelRatio || 1, 1, 2), tw = Math.round(cssW * dpr), th = Math.round(cssH * dpr);
if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
const ctx = canvas.getContext('2d'); if (!ctx) return;
const meta = KART_CATALOG[this.kartId] || KART_CATALOG.default, liv = getKartLivery(meta.id);
const cx = cssW * 0.5, cy = cssH * 0.56, baseScale = clamp(Math.min(cssW / 440, cssH / 250), 0.85, 2.25);
const revT = clamp(this.revealElapsed / 0.65, 0, 1), revE = 1 - Math.pow(1 - revT, 3);
const squashY = clamp(Math.sin(this.pitch), 0.34, 1.0), ext = clamp(Math.cos(this.pitch), 0.12, 0.98) * 14 * baseScale, ang = Math.PI * 0.5 - this.yaw;
ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cssW, cssH);
const pedR = 104 * baseScale * lerp(0.55, 1, revE);
ctx.save(); ctx.translate(cx, cy + 8 * baseScale); ctx.scale(1, squashY);
const fg = ctx.createRadialGradient(0, 0, pedR * 0.1, 0, 0, pedR * 1.18);
fg.addColorStop(0, `rgba(${liv.pRgb},.34)`); fg.addColorStop(0.55, `rgba(${liv.sRgb},.14)`); fg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, pedR * 1.18, 0, Math.PI * 2); ctx.fill();
ctx.rotate(ang); ctx.strokeStyle = liv.p; ctx.lineWidth = 2.2; ctx.shadowColor = liv.p; ctx.shadowBlur = 14;
ctx.beginPath(); ctx.arc(0, 0, pedR, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
ctx.strokeStyle = `rgba(${liv.sRgb},.55)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, pedR * 0.8, 0, Math.PI * 2); ctx.stroke();
for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, mj = i % 6 === 0, rIn = pedR * (mj ? 0.86 : 0.92); ctx.strokeStyle = mj ? 'rgba(255,255,255,.72)' : `rgba(${liv.sRgb},.3)`; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn); ctx.lineTo(Math.cos(a) * pedR, Math.sin(a) * pedR); ctx.stroke(); }
ctx.restore();
const dp = { ...CAR_PALETTES.blue, hullDark: liv.hD, hullLight: liv.hD, neon: `rgba(${liv.pRgb},.44)`, neonRgb: liv.pRgb, trim: `rgba(${liv.sRgb},.38)`, headlight: `rgba(${liv.sRgb},.2)` };
for (let s = 0; s < 5; s++) { const f = s / 5; ctx.save(); ctx.translate(cx, cy - f * ext); ctx.scale(1, squashY); ctx.globalAlpha = 0.52 + f * 0.12; drawKart(ctx, meta.id, dp, { x: 0, y: 0, angle: ang, scale: baseScale * 1.48 * revE, thrusterPhase: timeSec * 14, isActive: false, isTurbo: false, showBeams: false, shadowOffsetY: 0, showcase: false }); ctx.restore(); }
ctx.save(); ctx.translate(cx, cy - ext); ctx.scale(1, squashY);
drawKart(ctx, meta.id, liv.p, { x: 0, y: 0, angle: ang, scale: baseScale * 1.5 * revE, bankAngle: clamp(this.velYaw * 0.04, -0.35, 0.35), frontWheelAngle: clamp(this.velYaw * 0.03, -0.3, 0.3), thrusterPhase: timeSec * 16, isActive: true, isTurbo: false, showBeams: true, shadowOffsetY: ext / Math.max(0.34, squashY), showcase: true });
ctx.restore(); ctx.restore();
}
}
class DangerGame {
constructor() {
this.canvas = document.getElementById('arena-canvas');
this.ctx = null;
try {
this.ctx = this.canvas ? this.canvas.getContext('2d', { alpha: false }) : null;
} catch (err) {
console.error('[DANGER] Arena 2D context error:', err);
this.ctx = null;
}
this.hudEl = document.getElementById('hud');
this.blueScoreEl = document.getElementById('blue-score');
this.redScoreEl = document.getElementById('red-score');
this.blueDotsEl = document.getElementById('blue-dots');
this.redDotsEl = document.getElementById('red-dots');
this.blueDotEls = this.blueDotsEl
? Array.from(document.querySelectorAll('#blue-dots .hud-dot'))
: [];
this.redDotEls = this.redDotsEl
? Array.from(document.querySelectorAll('#red-dots .hud-dot'))
: [];
this.blueArsenalEl = document.getElementById('blue-arsenal');
this.redArsenalEl = document.getElementById('red-arsenal');
this.timerWrapEl = document.getElementById('timer-wrap');
this.roundLabelEl = document.getElementById('round-label');
this.timerEl = document.getElementById('round-timer');
this.playBtnEl = document.getElementById('play-trigger');
this.playLabelEl = document.getElementById('play-trigger-label');
this.muteBtnEl = document.getElementById('mute-btn');
this.hudQuitBtnEl = document.getElementById('hud-quit-btn');
this.quitConfirmModalEl = document.getElementById('quit-confirm-modal');
this.quitConfirmBtnEl = document.getElementById('quit-confirm-btn');
this.quitResumeBtnEl = document.getElementById('quit-resume-btn');
this.coinRewardToastEl = document.getElementById('coin-reward-toast');
this.coinToastAmountEl = document.getElementById('coin-toast-amount');
this.coinToastReasonEl = document.getElementById('coin-toast-reason');
this.modeAiBtnEl = document.getElementById('mode-ai-btn');
this.mode2pBtnEl = document.getElementById('mode-2p-btn');
this.difficultyGroupEl = document.getElementById('difficulty-group');
this.difficultyBtnEls = Array.from(document.querySelectorAll('.diff-btn'));
this.streakPillEl = document.getElementById('streak-pill');
this.winStreakEl = document.getElementById('win-streak');
this.bestStreakEl = document.getElementById('best-streak');
this.hudKeybindsEl = document.getElementById('hud-keybinds');
this.startOverlayEl = document.getElementById('start-overlay');
this.splashScreenEl = document.getElementById('splash-screen');
this.playerBadgeBtnEl = document.getElementById('player-badge-btn');
this.playerNameDisplayEl = document.getElementById('player-name-display');
this.playerNameFormEl = document.getElementById('player-name-form');
this.playerNameInputEl = document.getElementById('player-name-input');
this.lobbyProfileBtnEl = document.getElementById('lobby-profile-btn');
this.lobbyGarageBtnEl = document.getElementById('lobby-garage-btn');
this.lobbyCoinBadgeEl = document.getElementById('lobby-coin-badge');
this.lobbyCoinCountEl = document.getElementById('lobby-coin-count');
this.lobbyMuteBtnEl = document.getElementById('lobby-mute-btn');
this.lobbySettingsBtnEl = document.getElementById('lobby-settings-btn');
this.lobbyFriendsBtnEl = document.getElementById('lobby-friends-btn');
this.garageModalEl = document.getElementById('garage-modal');
this.garageModalCloseEl = document.getElementById('garage-modal-close');
this.garageCoinCountEl = document.getElementById('garage-coin-count');
this.garageGridEl = document.getElementById('garage-grid');
this.garageCardEls = {};
this.kart3dModalEl = document.getElementById('kart-3d-modal');
this.kart3dDialogEl = document.getElementById('kart-3d-dialog');
this.kart3dStageEl = document.getElementById('kart-3d-stage');
this.kart3dHostEl = document.getElementById('kart-3d-canvas-host');
this.kart3dNameEl = document.getElementById('kart-3d-name');
this.kart3dTagEl = document.getElementById('kart-3d-tag');
this.kart3dPricePillEl = document.getElementById('kart-3d-price-pill');
this.kart3dCoinCountEl = document.getElementById('kart-3d-coin-count');
this.kart3dResetBtnEl = document.getElementById('kart-3d-reset-btn');
this.kart3dAutoSpinBtnEl = document.getElementById('kart-3d-autospin-btn');
this.kart3dActionBtnEl = document.getElementById('kart-3d-action-btn');
this.kart3dCloseEl = document.getElementById('kart-3d-close');
this.lobbyPopoverEl = document.getElementById('lobby-popover');
this.lobbyPopoverTitleEl = document.getElementById('lobby-popover-title');
this.lobbyPopoverBodyEl = document.getElementById('lobby-popover-body');
this.lobbyPopoverCloseEl = document.getElementById('lobby-popover-close');
this.lobbyVsCanvasEl = document.getElementById('lobby-vs-canvas');
this.lobbyVsBlueLabelEl = document.getElementById('lobby-vs-blue-label');
this.lobbyVsRedLabelEl = document.getElementById('lobby-vs-red-label');
this.startModeAiBtnEl = document.getElementById('start-mode-ai-btn');
this.startMode2pBtnEl = document.getElementById('start-mode-2p-btn');
this.startPlayBtnEl = document.getElementById('start-play-btn');
this.playCustomBtnEl = document.getElementById('play-custom-btn');
this.profileModalEl = document.getElementById('profile-modal');
this.profileModalCloseEl = document.getElementById('profile-modal-close');
this.profileModalNameEl = document.getElementById('profile-modal-name');
this.profileMatchesEl = document.getElementById('profile-matches');
this.profileWinsEl = document.getElementById('profile-wins');
this.profileWinrateEl = document.getElementById('profile-winrate');
this.customMatchModalEl = document.getElementById('custom-match-modal');
this.customMatchCloseEl = document.getElementById('custom-match-close');
this.customRoomCodeEl = document.getElementById('custom-room-code');
this.customRegenBtnEl = document.getElementById('custom-regen-btn');
this.customCopyBtnEl = document.getElementById('custom-copy-btn');
this.customMapPreviewEl = document.getElementById('custom-map-preview');
this.customMapNameEl = document.getElementById('custom-map-name');
this.customCreateStartBtnEl = document.getElementById('custom-create-start-btn');
this.customJoinFormEl = document.getElementById('custom-join-form');
this.customJoinInputEl = document.getElementById('custom-join-input');
this.customJoinErrorEl = document.getElementById('custom-join-error');
this.friendsDrawerBackdropEl = document.getElementById('friends-drawer-backdrop');
this.friendsDrawerEl = document.getElementById('friends-drawer');
this.friendsDrawerCloseEl = document.getElementById('friends-drawer-close');
this.friendAddFormEl = document.getElementById('friend-add-form');
this.friendAddInputEl = document.getElementById('friend-add-input');
this.friendFeedbackEl = document.getElementById('friend-feedback');
this.friendsListEl = document.getElementById('friends-list');
this.selectedMapCardEl = document.getElementById('selected-map-card');
this.selectedMapPreviewEl = document.getElementById('selected-map-preview');
this.selectedMapNameEl = document.getElementById('selected-map-name');
this.selectedMapTagEl = document.getElementById('selected-map-tag');
this.selectedMapAccentLabelEl = document.getElementById('selected-map-accent-label');
this.changeMapBtnEl = document.getElementById('change-map-btn');
this.mapPickerModalEl = document.getElementById('map-picker-modal');
this.mapPickerGridEl = document.getElementById('map-picker-grid');
this.mapPickerCloseEl = document.getElementById('map-picker-close');
this.mapPickerCardEls = [];
this.roundOverEl = document.getElementById('round-over-overlay');
this.roundCardEl = document.getElementById('round-over-card');
this.roundBadgeEl = document.getElementById('round-over-badge');
this.roundTitleEl = document.getElementById('round-over-title');
this.roundSubtitleEl = document.getElementById('round-over-subtitle');
this.matchStatsEl = document.getElementById('match-stats');
this.statBlueRocketsEl = document.getElementById('stat-blue-rockets');
this.statRedRocketsEl = document.getElementById('stat-red-rockets');
this.statBlueBombsEl = document.getElementById('stat-blue-bombs');
this.statRedBombsEl = document.getElementById('stat-red-bombs');
this.statBlueCloseEl = document.getElementById('stat-blue-close');
this.statRedCloseEl = document.getElementById('stat-red-close');
this.statBlueShieldsEl = document.getElementById('stat-blue-shields');
this.statRedShieldsEl = document.getElementById('stat-red-shields');
this.playAgainBtnEl = document.getElementById('play-again-btn');
this.suddenDeathBtnEl = document.getElementById('sudden-death-btn');
this.newMatchBtnEl = document.getElementById('new-match-btn');
this.roundLobbyBtnEl = document.getElementById('round-lobby-btn');
this.roundHintEl = document.getElementById('round-over-hint');
this.celebrationBannerEl = document.getElementById('celebration-banner');
this.celebCardEl = document.getElementById('celeb-card');
this.celebBadgeEl = document.getElementById('celeb-badge');
this.celebCountdownEl = document.getElementById('celeb-countdown');
this.celebTitleEl = document.getElementById('celeb-title');
this.celebSubtitleEl = document.getElementById('celeb-subtitle');
this.celebStatsEl = document.getElementById('celeb-stats');
this.csBlueRocketsEl = document.getElementById('cs-blue-rockets');
this.csRedRocketsEl = document.getElementById('cs-red-rockets');
this.csBlueBombsEl = document.getElementById('cs-blue-bombs');
this.csRedBombsEl = document.getElementById('cs-red-bombs');
this.csBlueCloseEl = document.getElementById('cs-blue-close');
this.csRedCloseEl = document.getElementById('cs-red-close');
this.csBlueShieldsEl = document.getElementById('cs-blue-shields');
this.csRedShieldsEl = document.getElementById('cs-red-shields');
this.celebSuddenDeathBtnEl = document.getElementById('celeb-sudden-death-btn');
this.celebNewMatchBtnEl = document.getElementById('celeb-new-match-btn');
this.celebLobbyBtnEl = document.getElementById('celeb-lobby-btn');
this.arena = new Arena();
this.dangerBox = new DangerBox();
this.blueCar = new Car(CAR_PALETTES.blue);
this.redCar = new Car(CAR_PALETTES.red);
this.powerUps = new PowerUpManager();
this.weapons = new WeaponManager();
this.effects = new EffectsManager();
this.redAI = new RedAI(CONFIG.CONTROLS.defaultDifficulty);
this.sound = new SoundManager();
this.redControlMode = CONFIG.CONTROLS.redMode;
this.aiDifficulty = CONFIG.CONTROLS.defaultDifficulty;
this.pressedKeys = new Set();
this.isSplashActive = true;
this.splashRemaining = CONFIG.LOBBY.splashDuration;
this.splashFailsafeTimer = null;
this.playerName = this.normalizePlayerName(readStorageString(CONFIG.STORAGE.playerNameKey, CONFIG.LOBBY.defaultPlayerName));
this.selectedMapId = this.normalizeMapId(readStorageString(CONFIG.STORAGE.selectedMapKey, 'neon_grid'));
try {
this.arena.setMap(this.selectedMapId);
this.dangerBox.setShape(this.arena.mapConfig.dangerShape);
} catch (err) {
console.error('[DANGER] Map configuration init error:', err);
}
try {
this.profileStats = this.loadProfileStats();
} catch (err) {
console.error('[DANGER] Profile stats load error:', err);
this.profileStats = { matches: 0, wins: 0 };
}
try {
this.friendsList = this.loadFriendsList();
} catch (err) {
console.error('[DANGER] Friends list load error:', err);
this.friendsList = [];
}
this.coins = 0;
this.lobbyDisplayedCoins = 0;
this.pendingLobbyCoinQueue = 0;
this.coinFlightRafId = null;
this.coinFlightNodes = [];
this.coinBadgePopTimer = null;
this.roundCoinBadgeEl = null;
this.celebCoinBadgeEl = null;
this.lastRoundCoinReward = null;
this.lastMatchCoinReward = null;
this.unlockedKarts = new Set(['default']);
this.equippedKartId = 'default';
try {
this.loadGarageState();
} catch (err) {
console.error('[DANGER] Garage state load error:', err);
this.coins = 0;
this.unlockedKarts = new Set(['default']);
this.equippedKartId = 'default';
}
this.lobbyDisplayedCoins = this.coins;
try {
this.blueCar.setKart(this.equippedKartId);
} catch (_) {}
this.customRoomCode = generateCustomRoomCode();
this.customSession = null;
this.lobbyShowcaseTime = 0;
this.friendFeedbackTimer = null;
this.coinToastTimer = null;
this.activeLobbyPopover = null;
this.lastKnownHudBottom = 94;
this.active3dKartId = null;
this.kart3dRevealTimer = null;
this.kart3dViewer = null;
this.state = 'idle';
this.isMatchPaused = false;
this.blueScore = 0;
this.redScore = 0;
this.currentRound = 1;
this.isSuddenDeath = false;
this.isMatchOver = false;
this.isMatchTied = false;
this.matchOutcomeRecorded = false;
this.matchCoinsAwarded = false;
this.winStreak = 0;
this.bestStreak = Math.max(0, Number.parseInt(readStorageString(CONFIG.STORAGE.bestStreakKey, '0'), 10) || 0);
this.matchStats = this.createEmptyMatchStats();
this.roundTimeRemaining = CONFIG.ROUND_DURATION;
this.roundElapsed = 0;
this.isOvertime = false;
this.tensionTimer = 0;
this.introRemaining = 0;
this.cutsceneElapsed = 0;
this.cutsceneDuration = 3.4;
this.cutsceneColdDur = 0;
this.cutsceneCrowdCutDur = 0;
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
this.cutsceneCrowdCutPlayed = false;
this.cutsceneDroneCheerPlayed = false;
this.cutsceneRevPlayed = false;
this.cutsceneCheerPlayed = false;
this.cutsceneHandshakeCheerPlayed = false;
this.cutsceneWhistlePlayed = false;
this.cutsceneLatchPlayed = false;
this.cutsceneSplitBlend = 0;
this.cameraTilt = 1;
this.lastCountdownStep = null;
this.goBannerTimer = 0;
this.slowMoTimer = 0;
this.slowMoShouldZoom = false;
this.celebrationTimer = 0;
this.celebrationElapsed = 0;
this.celebrationColors = ['#00e5ff', '#ffffff', '#ffd166', '#d4dce8'];
this.confettiBurstTimer = 0;
this.lastCelebSecondShown = null;
this.cameraZoom = 1;
this.cameraCenterBlend = 0;
this.cameraFocusX = 0;
this.cameraFocusY = 0;
this.nextEventTimer = CONFIG.EVENTS.interval;
this.eventCycle = 0;
this.activeEvent = null;
this.pendingOutcome = null;
this.roundResolved = false;
this.lastDisplayedTimer = '';
this.lastBlueArsenalSig = '';
this.lastRedArsenalSig = '';
this.lastTimestamp = null;
this.rafId = null;
this.handleResize = this.handleResize.bind(this);
this.handlePlayTrigger = this.handlePlayTrigger.bind(this);
this.handleStartPlay = this.handleStartPlay.bind(this);
this.handlePlayAgain = this.handlePlayAgain.bind(this);
this.handleSuddenDeath = this.handleSuddenDeath.bind(this);
this.handleNewMatch = this.handleNewMatch.bind(this);
this.handleMuteToggle = this.handleMuteToggle.bind(this);
this.handleKeyDown = this.handleKeyDown.bind(this);
this.handleKeyUp = this.handleKeyUp.bind(this);
this.handlePointerUnlock = this.handlePointerUnlock.bind(this);
this.handleWindowBlur = this.handleWindowBlur.bind(this);
this.handleWindowFocus = this.handleWindowFocus.bind(this);
this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
this.handleCutsceneCanvasPointer = this.handleCutsceneCanvasPointer.bind(this);
this.loop = this.loop.bind(this);
}
createEmptyMatchStats() {
return {
blue: { rocketsHit: 0, bombsLanded: 0, closeCalls: 0, shieldsBroken: 0 }, red: { rocketsHit: 0, bombsLanded: 0, closeCalls: 0, shieldsBroken: 0 }, };
}
normalizePlayerName(raw) {
const cleaned = typeof raw === 'string'
? raw.trim().slice(0, CONFIG.LOBBY.maxPlayerNameLength).trim()
: '';
return cleaned || CONFIG.LOBBY.defaultPlayerName;
}
syncPlayerNameUi() {
if (this.playerNameDisplayEl) { this.playerNameDisplayEl.textContent = this.playerName; }
if (this.profileModalNameEl) { this.profileModalNameEl.textContent = this.playerName; }
}
loadProfileStats() {
const saved = readStorageJson(CONFIG.STORAGE.profileStatsKey, null);
const matches = saved && Number.isFinite(Number(saved.matches)) ? Math.max(0, Math.floor(Number(saved.matches))) : 0;
const wins = saved && Number.isFinite(Number(saved.wins)) ? clamp(Math.floor(Number(saved.wins)), 0, matches) : 0;
return { matches, wins };
}
saveProfileStats() {
writeStorageJson(CONFIG.STORAGE.profileStatsKey, this.profileStats);
}
recordMatchOutcome(winner) {
if (this.matchOutcomeRecorded) return;
this.matchOutcomeRecorded = true;
this.profileStats.matches += 1;
if (winner === 'blue') { this.profileStats.wins += 1; }
this.saveProfileStats();
this.syncProfileUi();
if (winner === 'tie' && !this.matchCoinsAwarded) {
this.matchCoinsAwarded = true;
this.awardCoins(CONFIG.REWARDS.matchCompleteCoins, 'MATCH COMPLETE', true);
}
}
loadGarageState() {
const rawCoins = Number.parseInt(readStorageString(CONFIG.STORAGE.coinsKey, '0'), 10);
this.coins = Number.isFinite(rawCoins) ? Math.max(0, rawCoins) : 0;
const savedUnlocked = readStorageJson(CONFIG.STORAGE.unlockedKartsKey, ['default']);
const nextSet = new Set(['default']);
if (Array.isArray(savedUnlocked)) {
for (const id of savedUnlocked) {
if (KART_CATALOG[id]) nextSet.add(id);
}
}
this.unlockedKarts = nextSet;
const savedEquipped = readStorageString(CONFIG.STORAGE.equippedKartKey, 'default');
this.equippedKartId = KART_CATALOG[savedEquipped] && this.unlockedKarts.has(savedEquipped)
? savedEquipped
: 'default';
this.syncLobbyVsLabels();
}
saveGarageState() {
writeStorageString(CONFIG.STORAGE.coinsKey, String(this.coins));
writeStorageJson(CONFIG.STORAGE.unlockedKartsKey, Array.from(this.unlockedKarts));
writeStorageString(CONFIG.STORAGE.equippedKartKey, this.equippedKartId);
}
syncCoinsUi(pop = false) {
if (this.lobbyCoinCountEl) {
this.lobbyCoinCountEl.textContent = String(this.lobbyDisplayedCoins);
if (pop) {
this.lobbyCoinCountEl.classList.remove('is-popped');
void this.lobbyCoinCountEl.offsetWidth;
this.lobbyCoinCountEl.classList.add('is-popped');
}
}
if (this.garageCoinCountEl) {
this.garageCoinCountEl.textContent = String(this.coins);
if (pop) {
this.garageCoinCountEl.classList.remove('is-popped');
void this.garageCoinCountEl.offsetWidth;
this.garageCoinCountEl.classList.add('is-popped');
}
}
if (this.kart3dCoinCountEl) {
this.kart3dCoinCountEl.textContent = String(this.coins);
if (pop) {
this.kart3dCoinCountEl.classList.remove('is-popped');
void this.kart3dCoinCountEl.offsetWidth;
this.kart3dCoinCountEl.classList.add('is-popped');
}
}
}
ensureWinnerCoinBadges() {
const makeBadge = (id, extraClass) => {
const el = document.createElement('div');
el.id = id;
        el.className = `winner-coin-badge${extraClass ? ` ${extraClass}` : ''}`;
el.hidden = true;
        el.innerHTML = `
          <span class="winner-coin-sparkles" aria-hidden="true">
            <span class="winner-spark winner-spark--1"></span>
            <span class="winner-spark winner-spark--2"></span>
            <span class="winner-spark winner-spark--3"></span>
            <span class="winner-spark winner-spark--4"></span>
          </span>
          <span class="coin-glyph" aria-hidden="true"></span>
          <span class="winner-coin-copy">
            <span class="winner-coin-amount">+0 COINS</span>
            <span class="winner-coin-detail">REWARD</span>
          </span>
        `;
return el;
};
if (!this.roundCoinBadgeEl && this.roundCardEl) {
const actions = this.roundCardEl.querySelector('.round-actions');
const badge = makeBadge('round-coin-badge', '');
if (actions) this.roundCardEl.insertBefore(badge, actions);
else this.roundCardEl.appendChild(badge);
this.roundCoinBadgeEl = badge;
}
if (!this.celebCoinBadgeEl && this.celebCardEl) {
const actions = this.celebCardEl.querySelector('.celeb-actions');
const badge = makeBadge('celeb-coin-badge', 'winner-coin-badge--celeb');
if (actions) this.celebCardEl.insertBefore(badge, actions);
else this.celebCardEl.appendChild(badge);
this.celebCoinBadgeEl = badge;
}
}
renderWinnerCoinBadge(badgeEl, reward) {
if (!badgeEl) return;
if (!reward || reward.amount <= 0) {
badgeEl.hidden = true;
badgeEl.classList.remove('is-bursting');
return;
}
const amtEl = badgeEl.querySelector('.winner-coin-amount');
const detEl = badgeEl.querySelector('.winner-coin-detail');
      if (amtEl) amtEl.textContent = `+${reward.amount} COINS`;
if (detEl) detEl.textContent = reward.detail || 'REWARD';
badgeEl.hidden = false;
badgeEl.classList.remove('is-bursting');
void badgeEl.offsetWidth;
badgeEl.classList.add('is-bursting');
}
cancelLobbyCoinFlight(snapBalance = true) {
if (this.coinFlightRafId !== null) {
cancelAnimationFrame(this.coinFlightRafId);
this.coinFlightRafId = null;
}
if (this.coinFlightNodes && this.coinFlightNodes.length > 0) {
for (const node of this.coinFlightNodes) {
if (node && node.parentNode) node.remove();
}
this.coinFlightNodes.length = 0;
}
if (this.coinBadgePopTimer) {
clearTimeout(this.coinBadgePopTimer);
this.coinBadgePopTimer = null;
}
if (this.lobbyCoinBadgeEl) { this.lobbyCoinBadgeEl.classList.remove('is-coin-hit'); }
if (snapBalance) {
this.pendingLobbyCoinQueue = 0;
this.lobbyDisplayedCoins = this.coins;
this.syncCoinsUi(false);
}
}
pulseLobbyCoinBadge() {
if (!this.lobbyCoinBadgeEl) return;
if (this.coinBadgePopTimer) {
clearTimeout(this.coinBadgePopTimer);
this.coinBadgePopTimer = null;
}
this.lobbyCoinBadgeEl.classList.remove('is-coin-hit');
void this.lobbyCoinBadgeEl.offsetWidth;
this.lobbyCoinBadgeEl.classList.add('is-coin-hit');
this.coinBadgePopTimer = setTimeout(() => {
if (this.lobbyCoinBadgeEl) { this.lobbyCoinBadgeEl.classList.remove('is-coin-hit'); }
this.coinBadgePopTimer = null;
}, 150);
}
launchLobbyCoinFlight() {
const queued = Math.max(0, Math.floor(this.pendingLobbyCoinQueue));
if (queued <= 0 || !this.startOverlayEl || this.startOverlayEl.hidden) {
this.cancelLobbyCoinFlight(true);
return;
}
const targetBadge = this.lobbyCoinBadgeEl;
if (!targetBadge) {
this.cancelLobbyCoinFlight(true);
return;
}
this.cancelLobbyCoinFlight(false);
this.pendingLobbyCoinQueue = 0;
const startBalance = Math.max(0, this.coins - queued);
const endBalance = this.coins;
this.lobbyDisplayedCoins = startBalance;
this.syncCoinsUi(false);
const vw = window.innerWidth || 1280;
const vh = window.innerHeight || 720;
const burstOriginX = vw * 0.5;
const burstOriginY = vh * 0.44;
const coinCount = clamp(Math.round(5 + Math.sqrt(queued) * 0.72), 7, 15);
const host = document.body || this.startOverlayEl;
const items = [];
for (let i = 0; i < coinCount; i++) {
const angle = (i / coinCount) * Math.PI * 2 + randRange(-0.28, 0.28);
const scatterR = randRange(18, 56);
const sx = burstOriginX + Math.cos(angle) * scatterR;
const sy = burstOriginY + Math.sin(angle) * scatterR * 0.68;
const arcBowX = (i % 2 === 0 ? 1 : -1) * randRange(45, 130);
const arcBowY = randRange(-75, 55);
const el = document.createElement('span');
el.className = 'lobby-flying-coin';
el.setAttribute('aria-hidden', 'true');
el.style.opacity = '0';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) scale(0.5)`;
host.appendChild(el);
this.coinFlightNodes.push(el);
items.push({
el, sx, sy, arcBowX, arcBowY, delayMs: i * 52, durMs: 530 + (i % 3) * 40, landed: false, });
}
let landedCount = 0;
const startTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
const step = (nowTs) => {
if (!this.startOverlayEl || this.startOverlayEl.hidden || this.isSplashActive) {
this.cancelLobbyCoinFlight(true);
return;
}
const glyphEl = targetBadge.querySelector('.coin-glyph') || targetBadge;
const rect = glyphEl.getBoundingClientRect();
const destX = rect.width > 0 ? rect.left + rect.width * 0.5 : 420;
const destY = rect.height > 0 ? rect.top + rect.height * 0.5 : 54;
let activeRemaining = 0;
for (const item of items) {
if (item.landed) continue;
const elapsed = nowTs - startTs - item.delayMs;
if (elapsed < 0) {
activeRemaining += 1;
continue;
}
const rawT = clamp(elapsed / item.durMs, 0, 1);
if (rawT >= 1) {
item.landed = true;
if (item.el.parentNode) { item.el.remove(); }
landedCount += 1;
const frac = landedCount / coinCount;
this.lobbyDisplayedCoins = landedCount >= coinCount
? endBalance
: Math.round(lerp(startBalance, endBalance, frac));
this.syncCoinsUi(false);
this.pulseLobbyCoinBadge();
this.sound.sfxCoinTick(landedCount - 1, coinCount);
continue;
}
activeRemaining += 1;
const u = rawT < 0.5
? 4 * rawT * rawT * rawT
: 1 - Math.pow(-2 * rawT + 2, 3) * 0.5;
const inv = 1 - u;
const ctrlX = (item.sx + destX) * 0.5 + item.arcBowX;
const ctrlY = (item.sy + destY) * 0.5 + item.arcBowY;
const px = inv * inv * item.sx + 2 * inv * u * ctrlX + u * u * destX;
const py = inv * inv * item.sy + 2 * inv * u * ctrlY + u * u * destY;
const popScale = rawT < 0.22
? lerp(0.55, 1.18, rawT / 0.22)
: lerp(1.18, 0.78, (rawT - 0.22) / 0.78);
const alpha = rawT < 0.1 ? rawT / 0.1 : rawT > 0.92 ? (1 - rawT) / 0.08 : 1;
item.el.style.opacity = alpha.toFixed(3);
          item.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${popScale.toFixed(3)})`;
}
if (activeRemaining > 0) {
this.coinFlightRafId = requestAnimationFrame(step);
} else {
this.coinFlightRafId = null;
this.coinFlightNodes.length = 0;
this.lobbyDisplayedCoins = endBalance;
this.syncCoinsUi(false);
}
};
this.coinFlightRafId = requestAnimationFrame(step);
}
showCoinRewardToast(amount, reason = 'REWARD') {
if (!this.coinRewardToastEl || amount <= 0) return;
if (this.coinToastAmountEl) {
        this.coinToastAmountEl.textContent = `+${amount} COINS`;
}
if (this.coinToastReasonEl) { this.coinToastReasonEl.textContent = reason; }
if (this.coinToastTimer) {
clearTimeout(this.coinToastTimer);
this.coinToastTimer = null;
}
this.coinRewardToastEl.hidden = false;
this.coinRewardToastEl.classList.remove('is-visible');
void this.coinRewardToastEl.offsetWidth;
this.coinRewardToastEl.classList.add('is-visible');
this.coinToastTimer = setTimeout(() => {
if (this.coinRewardToastEl) {
this.coinRewardToastEl.classList.remove('is-visible');
setTimeout(() => {
if (this.coinRewardToastEl && !this.coinRewardToastEl.classList.contains('is-visible')
) {
this.coinRewardToastEl.hidden = true;
}
}, 260);
}
this.coinToastTimer = null;
}, 2400);
}
awardCoins(amount, reason = 'REWARD', silent = false) {
const credit = Math.max(0, Math.floor(amount));
if (credit <= 0) return;
this.coins += credit;
this.pendingLobbyCoinQueue += credit;
this.saveGarageState();
if (this.garageModalEl && !this.garageModalEl.hidden) {
this.syncCoinsUi(true);
this.syncGarageCards();
} else if (this.startOverlayEl && !this.startOverlayEl.hidden) {
this.lobbyDisplayedCoins = this.coins;
this.syncCoinsUi(true);
}
this.showCoinRewardToast(credit, reason);
if (!silent) { this.sound.playCoinReward(0.18); }
}
initGarageUi() {
if (!this.garageGridEl) return;
try {
this.garageGridEl.innerHTML = '';
this.garageCardEls = {};
for (const kartId of KART_ORDER) {
const meta = KART_CATALOG[kartId];
if (!meta) continue;
const card = document.createElement('div');
card.className = 'garage-kart-card';
card.dataset.kartId = kartId;
card.setAttribute('role', 'listitem');
card.style.setProperty('--kart-accent', meta.accent);
          card.innerHTML = `
            <div class="garage-preview-wrap">
              <canvas class="garage-kart-canvas" width="240" height="132" aria-hidden="true"></canvas>
              <button
                class="garage-360-btn"
                type="button"
                aria-label="Inspect ${meta.name} in 360 degree 3D viewer"
              >
                <svg class="garage-360-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2L3.5 6.8v10.4L12 22l8.5-4.8V6.8L12 2zm0 2.2l6.2 3.5-6.2 3.5-6.2-3.5L12 4.2zM5.3 9.4l5.8 3.3v6.8l-5.8-3.3V9.4zm13.4 0v6.8l-5.8 3.3v-6.8l5.8-3.3z"
                    fill="currentColor"
                  />
                </svg>
                <span>360&deg; VIEW</span>
              </button>
            </div>
            <div class="garage-card-top">
              <h3 class="garage-kart-name">${meta.name}</h3>
              <span class="garage-price-pill"></span>
            </div>
            <p class="garage-kart-tag">${meta.tag}</p>
            <button class="garage-card-btn" type="button"></button>
          `;
const viewBtn = card.querySelector('.garage-360-btn');
if (viewBtn) {
viewBtn.addEventListener('click', (ev) => {
ev.stopPropagation();
viewBtn.blur();
this.sound.unlockAndStartLobbyIfReady();
this.openKart3DViewer(kartId); });
}
const btn = card.querySelector('.garage-card-btn');
if (btn) {
btn.addEventListener('click', () => {
btn.blur();
this.handleGarageKartAction(kartId); });
}
this.garageGridEl.appendChild(card);
this.garageCardEls[kartId] = card;
}
this.syncGarageCards();
} catch (err) {
console.error('[DANGER] Garage UI initialization error:', err);
}
}
syncGarageCards(unlockedFlashId = null) {
for (const kartId of KART_ORDER) {
const card = this.garageCardEls[kartId];
const meta = KART_CATALOG[kartId];
if (!card || !meta) continue;
const isUnlocked = this.unlockedKarts.has(kartId);
const isEquipped = this.equippedKartId === kartId;
const canAfford = this.coins >= meta.price;
card.classList.toggle('is-equipped', isEquipped);
if (unlockedFlashId === kartId) {
card.classList.remove('is-unlocked-flash');
void card.offsetWidth;
card.classList.add('is-unlocked-flash');
}
const pill = card.querySelector('.garage-price-pill');
if (pill) {
pill.classList.remove('is-owned', 'is-equipped');
if (isEquipped) {
pill.classList.add('is-equipped');
pill.textContent = 'EQUIPPED';
} else if (isUnlocked) {
pill.classList.add('is-owned');
pill.textContent = meta.price === 0 ? 'FREE' : 'OWNED';
} else {
            pill.innerHTML = `<span class="coin-glyph" aria-hidden="true"></span><span>${meta.price}</span>`;
}
}
const btn = card.querySelector('.garage-card-btn');
if (btn) {
btn.classList.remove('garage-card-btn--equipped', 'garage-card-btn--equip', 'garage-card-btn--buy', 'garage-card-btn--locked');
if (isEquipped) {
btn.classList.add('garage-card-btn--equipped');
btn.textContent = 'EQUIPPED';
btn.disabled = true;
} else if (isUnlocked) {
btn.classList.add('garage-card-btn--equip');
btn.textContent = 'EQUIP';
btn.disabled = false;
} else if (canAfford) {
btn.classList.add('garage-card-btn--buy');
            btn.textContent = `BUY • ${meta.price}`;
btn.disabled = false;
} else {
btn.classList.add('garage-card-btn--locked');
            btn.textContent = `NEED ${meta.price - this.coins} MORE`;
btn.disabled = true;
}
}
}
}
handleGarageKartAction(kartId) {
const meta = KART_CATALOG[kartId];
if (!meta) return;
if (this.unlockedKarts.has(kartId)) {
if (this.equippedKartId === kartId) return;
this.equippedKartId = kartId;
this.blueCar.setKart(kartId);
this.saveGarageState();
this.sound.sfxMapSelect();
this.syncGarageCards();
this.syncLobbyVsLabels();
if (this.active3dKartId === kartId) { this.syncKart3DViewerUi(); }
return;
}
if (this.coins < meta.price) return;
this.coins -= meta.price;
this.unlockedKarts.add(kartId);
this.equippedKartId = kartId;
this.blueCar.setKart(kartId);
this.lobbyDisplayedCoins = this.coins;
this.saveGarageState();
this.syncCoinsUi(true);
this.sound.playKartUnlock();
this.syncGarageCards(kartId);
this.syncLobbyVsLabels();
if (this.active3dKartId === kartId) { this.syncKart3DViewerUi(); }
}
syncKart3DViewerUi() {
const kartId = this.active3dKartId;
const meta = kartId ? KART_CATALOG[kartId] : null;
if (!meta) return;
if (this.kart3dDialogEl) { this.kart3dDialogEl.style.setProperty('--kart-accent', meta.accent); }
if (this.kart3dNameEl) { this.kart3dNameEl.textContent = meta.name; }
if (this.kart3dTagEl) { this.kart3dTagEl.textContent = meta.tag; }
const isUnlocked = this.unlockedKarts.has(kartId);
const isEquipped = this.equippedKartId === kartId;
const canAfford = this.coins >= meta.price;
if (this.kart3dPricePillEl) {
this.kart3dPricePillEl.classList.remove('is-owned', 'is-equipped');
if (isEquipped) {
this.kart3dPricePillEl.classList.add('is-equipped');
this.kart3dPricePillEl.textContent = 'EQUIPPED';
} else if (isUnlocked) {
this.kart3dPricePillEl.classList.add('is-owned');
this.kart3dPricePillEl.textContent = meta.price === 0 ? 'FREE' : 'OWNED';
} else {
          this.kart3dPricePillEl.innerHTML = `<span class="coin-glyph" aria-hidden="true"></span><span>${meta.price}</span>`;
}
}
if (this.kart3dActionBtnEl) {
this.kart3dActionBtnEl.classList.remove('garage-card-btn--equipped', 'garage-card-btn--equip', 'garage-card-btn--buy', 'garage-card-btn--locked');
if (isEquipped) {
this.kart3dActionBtnEl.classList.add('garage-card-btn--equipped');
this.kart3dActionBtnEl.textContent = 'EQUIPPED';
this.kart3dActionBtnEl.disabled = true;
} else if (isUnlocked) {
this.kart3dActionBtnEl.classList.add('garage-card-btn--equip');
this.kart3dActionBtnEl.textContent = 'EQUIP';
this.kart3dActionBtnEl.disabled = false;
} else if (canAfford) {
this.kart3dActionBtnEl.classList.add('garage-card-btn--buy');
          this.kart3dActionBtnEl.textContent = `BUY • ${meta.price}`;
this.kart3dActionBtnEl.disabled = false;
} else {
this.kart3dActionBtnEl.classList.add('garage-card-btn--locked');
          this.kart3dActionBtnEl.textContent = `NEED ${meta.price - this.coins} MORE`;
this.kart3dActionBtnEl.disabled = true;
}
}
if (this.kart3dAutoSpinBtnEl && this.kart3dViewer) {
const spinOn = Boolean(this.kart3dViewer.autoSpin);
this.kart3dAutoSpinBtnEl.classList.toggle('is-selected', spinOn);
this.kart3dAutoSpinBtnEl.setAttribute('aria-pressed', String(spinOn));
this.kart3dAutoSpinBtnEl.textContent = spinOn
? 'AUTO-SPIN: ON'
: 'AUTO-SPIN: OFF';
}
}
ensureKart3DViewer() {
if (this.kart3dViewer) return this.kart3dViewer;
if (!this.kart3dHostEl || !this.kart3dStageEl) return null;
try {
this.kart3dViewer = new Kart3DViewer({
hostEl: this.kart3dHostEl, stageEl: this.kart3dStageEl, });
} catch (err) {
console.error('[DANGER] 3D viewer initialization error:', err);
this.kart3dViewer = null;
}
return this.kart3dViewer;
}
openKart3DViewer(kartId) {
if (this.isSplashActive || !this.kart3dModalEl) return;
const validId = KART_CATALOG[kartId] ? kartId : 'default';
this.active3dKartId = validId;
if (this.kart3dRevealTimer) {
clearTimeout(this.kart3dRevealTimer);
this.kart3dRevealTimer = null;
}
const viewer = this.ensureKart3DViewer();
this.syncCoinsUi();
this.syncKart3DViewerUi();
this.kart3dModalEl.classList.remove('is-revealing');
this.kart3dModalEl.hidden = false;
void this.kart3dModalEl.offsetWidth;
this.kart3dModalEl.classList.add('is-revealing');
this.kart3dRevealTimer = setTimeout(() => {
if (this.kart3dModalEl) { this.kart3dModalEl.classList.remove('is-revealing'); }
this.kart3dRevealTimer = null;
}, 760);
if (viewer) {
try {
viewer.open(validId);
viewer.render(this.lobbyShowcaseTime);
} catch (err) {
console.error('[DANGER] 3D viewer render error:', err);
}
}
this.sound.sfxSpotlightReveal();
}
closeKart3DViewer() {
if (this.kart3dRevealTimer) {
clearTimeout(this.kart3dRevealTimer);
this.kart3dRevealTimer = null;
}
if (this.kart3dViewer) {
try {
this.kart3dViewer.dispose();
} catch (_) {}
this.kart3dViewer = null;
}
this.active3dKartId = null;
if (this.kart3dModalEl) {
this.kart3dModalEl.classList.remove('is-revealing');
this.kart3dModalEl.hidden = true;
}
}
renderGaragePreviews(timeSec) {
KART_ORDER.forEach((kartId, idx) => {
const card = this.garageCardEls[kartId];
if (!card) return;
const canvas = card.querySelector('.garage-kart-canvas');
if (canvas) {
try {
renderGarageKartPreviewCanvas(canvas, kartId, timeSec, idx * 1.15);
} catch (_) {} } });
}
openGarageModal() {
if (this.isSplashActive || !this.garageModalEl) return;
try {
this.cancelLobbyCoinFlight(true);
this.closeKart3DViewer();
this.closeLobbyPopover();
this.closeMapPicker();
this.closeProfileModal();
this.closeCustomModal();
this.closeFriendsDrawer();
this.commitPlayerNameEdit(false);
this.syncCoinsUi();
this.syncGarageCards();
this.garageModalEl.hidden = false;
this.renderGaragePreviews(this.lobbyShowcaseTime);
} catch (err) {
console.error('[DANGER] Garage open error:', err);
if (this.garageModalEl) { this.garageModalEl.hidden = false; }
}
}
closeGarageModal() {
this.closeKart3DViewer();
if (this.garageModalEl) { this.garageModalEl.hidden = true; }
}
syncProfileUi() {
const { matches, wins } = this.profileStats;
const pct = matches > 0 ? Math.round((wins / matches) * 100) : 0;
if (this.profileModalNameEl) this.profileModalNameEl.textContent = this.playerName;
if (this.profileMatchesEl) this.profileMatchesEl.textContent = String(matches);
if (this.profileWinsEl) this.profileWinsEl.textContent = String(wins);
      if (this.profileWinrateEl) this.profileWinrateEl.textContent = `${pct}%`;
}
openProfileModal() {
if (this.isSplashActive || !this.profileModalEl) return;
this.closeLobbyPopover();
this.closeMapPicker();
this.closeGarageModal();
this.closeCustomModal();
this.closeFriendsDrawer();
this.commitPlayerNameEdit(false);
this.syncProfileUi();
this.profileModalEl.hidden = false;
}
closeProfileModal() {
if (this.profileModalEl) { this.profileModalEl.hidden = true; }
}
loadFriendsList() {
if (!hasStorageKey(CONFIG.STORAGE.friendsListKey)) {
const starter = [{ name: 'APEX-7', status: 'online' }, { name: 'KAI_VX', status: 'in_match' }, { name: 'SPECTRE', status: 'offline' },];
writeStorageJson(CONFIG.STORAGE.friendsListKey, starter);
return starter;
}
const saved = readStorageJson(CONFIG.STORAGE.friendsListKey, []);
if (!Array.isArray(saved)) return [];
return saved
.filter((f) => f && typeof f.name === 'string' && f.name.trim())
.map((f) => ({
name: f.name.trim().slice(0, CONFIG.LOBBY.maxPlayerNameLength), status: f.status === 'online' || f.status === 'in_match' || f.status === 'offline'
? f.status
: 'online', }));
}
saveFriendsList() {
writeStorageJson(CONFIG.STORAGE.friendsListKey, this.friendsList);
}
showFriendFeedback(text, isError = false) {
if (!this.friendFeedbackEl) return;
this.friendFeedbackEl.textContent = text;
this.friendFeedbackEl.classList.toggle('is-error', isError);
this.friendFeedbackEl.hidden = false;
if (this.friendFeedbackTimer) clearTimeout(this.friendFeedbackTimer);
this.friendFeedbackTimer = setTimeout(() => {
if (this.friendFeedbackEl) this.friendFeedbackEl.hidden = true;
}, 2400);
}
renderFriendsList() {
if (!this.friendsListEl) return;
this.friendsListEl.innerHTML = '';
if (this.friendsList.length === 0) {
const empty = document.createElement('div');
empty.className = 'friend-row';
empty.style.justifyContent = 'center';
empty.style.color = '#8aa2c2';
empty.textContent = 'No friends yet — add one above.';
this.friendsListEl.appendChild(empty);
return;
}
this.friendsList.forEach((friend, index) => {
const row = document.createElement('div');
row.className = 'friend-row';
row.setAttribute('role', 'listitem');
const statusLabel = friend.status === 'online'
? 'ONLINE'
: friend.status === 'in_match'
? 'IN MATCH'
: 'OFFLINE';
const info = document.createElement('div');
info.className = 'friend-info';
const dot = document.createElement('span');
        dot.className = `friend-status-dot friend-status-dot--${friend.status}`;
dot.setAttribute('aria-hidden', 'true');
const textCol = document.createElement('div');
textCol.className = 'friend-text';
const nameEl = document.createElement('span');
nameEl.className = 'friend-name';
nameEl.textContent = friend.name;
const stEl = document.createElement('span');
stEl.className = 'friend-status-label';
stEl.textContent = statusLabel;
textCol.append(nameEl, stEl);
info.append(dot, textCol);
const actions = document.createElement('div');
actions.className = 'friend-row-actions';
const inviteBtn = document.createElement('button');
inviteBtn.type = 'button';
inviteBtn.className = 'friend-invite-btn';
inviteBtn.textContent = 'INVITE';
inviteBtn.disabled = friend.status === 'offline';
inviteBtn.addEventListener('click', () => {
          this.showFriendFeedback(`Invite queued for ${friend.name} (Online soon)`);
});
const removeBtn = document.createElement('button');
removeBtn.type = 'button';
removeBtn.className = 'friend-remove-btn';
        removeBtn.setAttribute('aria-label', `Remove ${friend.name}`);
removeBtn.textContent = '×';
removeBtn.addEventListener('click', () => {
this.friendsList.splice(index, 1);
this.saveFriendsList();
this.renderFriendsList(); });
actions.append(inviteBtn, removeBtn);
row.append(info, actions);
this.friendsListEl.appendChild(row); });
}
handleAddFriendSubmit() {
if (!this.friendAddInputEl) return;
const raw = this.friendAddInputEl.value.trim().slice(0, CONFIG.LOBBY.maxPlayerNameLength).trim();
if (!raw) {
this.showFriendFeedback('Enter a friend name first.', true);
return;
}
const duplicate = this.friendsList.some((f) => f.name.toLowerCase() === raw.toLowerCase());
if (duplicate) {
        this.showFriendFeedback(`${raw} is already in your list.`, true);
return;
}
this.friendsList.unshift({ name: raw, status: 'online' });
this.saveFriendsList();
this.renderFriendsList();
this.friendAddInputEl.value = '';
      this.showFriendFeedback(`Added ${raw} to squad.`);
}
openFriendsDrawer() {
if (this.isSplashActive || !this.friendsDrawerEl || !this.friendsDrawerBackdropEl) return;
this.closeLobbyPopover();
this.closeMapPicker();
this.closeGarageModal();
this.closeProfileModal();
this.closeCustomModal();
this.commitPlayerNameEdit(false);
this.renderFriendsList();
this.friendsDrawerBackdropEl.hidden = false;
this.friendsDrawerEl.hidden = false;
void this.friendsDrawerEl.offsetWidth;
if (this.lobbyFriendsBtnEl) {
this.lobbyFriendsBtnEl.classList.add('is-active');
this.lobbyFriendsBtnEl.setAttribute('aria-expanded', 'true');
}
requestAnimationFrame(() => {
if (this.friendsDrawerEl) this.friendsDrawerEl.classList.add('is-open'); });
}
closeFriendsDrawer() {
if (this.friendsDrawerEl) {
this.friendsDrawerEl.classList.remove('is-open');
this.friendsDrawerEl.hidden = true;
}
if (this.friendsDrawerBackdropEl) { this.friendsDrawerBackdropEl.hidden = true; }
if (this.lobbyFriendsBtnEl) {
this.lobbyFriendsBtnEl.classList.remove('is-active');
this.lobbyFriendsBtnEl.setAttribute('aria-expanded', 'false');
}
}
refreshCustomCode() {
this.customRoomCode = generateCustomRoomCode();
if (this.customRoomCodeEl) { this.customRoomCodeEl.textContent = this.customRoomCode; }
if (this.customCopyBtnEl) { this.customCopyBtnEl.textContent = 'COPY'; }
}
copyCustomCode() {
const code = this.customRoomCode || 'DNG-48K';
const markCopied = () => {
if (this.customCopyBtnEl) {
this.customCopyBtnEl.textContent = 'COPIED!';
setTimeout(() => {
if (this.customCopyBtnEl) this.customCopyBtnEl.textContent = 'COPY';
}, 1500);
}
};
if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
navigator.clipboard.writeText(code).then(markCopied).catch(markCopied);
} else { markCopied(); }
}
syncCustomModalMapPreview() {
const meta = MAPS[this.selectedMapId] || MAPS.neon_grid;
if (this.customMapNameEl) this.customMapNameEl.textContent = meta.name;
if (this.customMapPreviewEl) renderMapMiniPreview(this.customMapPreviewEl, meta.id);
}
openCustomModal() {
if (this.isSplashActive || !this.customMatchModalEl) return;
this.closeLobbyPopover();
this.closeMapPicker();
this.closeGarageModal();
this.closeProfileModal();
this.closeFriendsDrawer();
this.commitPlayerNameEdit(false);
this.refreshCustomCode();
if (this.customJoinErrorEl) {
this.customJoinErrorEl.hidden = true;
this.customJoinErrorEl.textContent = '';
}
if (this.customJoinInputEl) { this.customJoinInputEl.value = ''; }
this.customMatchModalEl.hidden = false;
this.syncCustomModalMapPreview();
}
closeCustomModal() {
if (this.customMatchModalEl) { this.customMatchModalEl.hidden = true; }
}
handleCustomJoinSubmit() {
if (!this.customJoinInputEl) return;
const result = validateCustomRoomCode(this.customJoinInputEl.value);
if (!result.valid) {
if (this.customJoinErrorEl) {
this.customJoinErrorEl.textContent = result.error;
this.customJoinErrorEl.hidden = false;
}
return;
}
if (this.customJoinErrorEl) { this.customJoinErrorEl.hidden = true; }
this.customSession = {
role: 'guest', code: result.code, mapId: this.selectedMapId, mode: this.redControlMode, transport: 'local_stub', };
this.closeCustomModal();
this.startNewMatch();
}
beginPlayerNameEdit() {
if (this.isSplashActive || !this.playerBadgeBtnEl || !this.playerNameFormEl || !this.playerNameInputEl
) {
return;
}
this.closeLobbyPopover();
this.playerBadgeBtnEl.hidden = true;
this.playerNameFormEl.hidden = false;
this.playerNameInputEl.value = this.playerName;
this.playerNameInputEl.focus();
if (typeof this.playerNameInputEl.select === 'function') { this.playerNameInputEl.select(); }
}
commitPlayerNameEdit(save = true) {
if (!this.playerBadgeBtnEl || !this.playerNameFormEl || !this.playerNameInputEl) return;
if (save) {
this.playerName = this.normalizePlayerName(this.playerNameInputEl.value);
writeStorageString(CONFIG.STORAGE.playerNameKey, this.playerName);
this.syncPlayerNameUi();
}
this.playerNameFormEl.hidden = true;
this.playerBadgeBtnEl.hidden = false;
}
toggleLobbyPopover(kind) {
if (this.isSplashActive || !this.lobbyPopoverEl) return;
if (kind !== 'settings') return;
if (this.activeLobbyPopover === 'settings') {
this.closeLobbyPopover();
return;
}
this.closeMapPicker();
this.closeGarageModal();
this.closeProfileModal();
this.closeCustomModal();
this.closeFriendsDrawer();
this.activeLobbyPopover = 'settings';
if (this.lobbySettingsBtnEl) {
this.lobbySettingsBtnEl.classList.add('is-active');
this.lobbySettingsBtnEl.setAttribute('aria-expanded', 'true');
}
if (this.lobbyPopoverTitleEl) this.lobbyPopoverTitleEl.textContent = 'SETTINGS';
if (this.lobbyPopoverBodyEl) {
const diffBtns = ['chill', 'arcade', 'lethal']
.map((id) =>
              `<button class="lobby-pop-pill pop-diff-btn${this.aiDifficulty === id ? ' is-selected' : ''}" data-difficulty="${id}" type="button">${AI_DIFFICULTIES[id].label}</button>`
)
.join('');
this.lobbyPopoverBodyEl.innerHTML =
          `<div class="lobby-pop-row"><span>Sound FX</span><button id="pop-sound-toggle" class="lobby-pop-pill" type="button">${this.sound.muted ? 'MUTED' : 'ON'}</button></div>` +
          `<div class="lobby-pop-row"><span>Lobby Music</span><button id="pop-music-toggle" class="lobby-pop-pill${this.sound.lobbyMusicEnabled ? ' is-selected' : ''}" type="button">${this.sound.lobbyMusicEnabled ? 'ON' : 'OFF'}</button></div>` +
          `<div class="lobby-pop-row"><span>Music Vol</span><div class="lobby-pop-range-wrap"><input id="pop-music-vol" class="lobby-pop-range" type="range" min="0" max="100" step="5" value="${Math.round(this.sound.lobbyMusicVolume * 100)}" aria-label="Lobby music volume" /><span id="pop-music-pct" class="lobby-pop-pct">${Math.round(this.sound.lobbyMusicVolume * 100)}%</span></div></div>` +
          `<div class="lobby-pop-row"><span>AI Rival</span><div class="lobby-pop-btn-row">${diffBtns}</div></div>` +
          `<div class="lobby-pop-row"><span>Match Rules</span><span>BO5 &bull; FT3 &bull; 90s</span></div>`;
const popToggle = document.getElementById('pop-sound-toggle');
if (popToggle) {
popToggle.addEventListener('click', () => {
this.sound.unlock();
this.handleMuteToggle();
popToggle.textContent = this.sound.muted ? 'MUTED' : 'ON'; });
}
const popMusicToggle = document.getElementById('pop-music-toggle');
if (popMusicToggle) {
popMusicToggle.addEventListener('click', () => {
this.sound.unlock();
const next = !this.sound.lobbyMusicEnabled;
this.sound.setLobbyMusicEnabled(next);
popMusicToggle.textContent = next ? 'ON' : 'OFF';
popMusicToggle.classList.toggle('is-selected', next); });
}
const popMusicVol = document.getElementById('pop-music-vol');
const popMusicPct = document.getElementById('pop-music-pct');
if (popMusicVol) {
popMusicVol.addEventListener('input', () => {
this.sound.unlock();
const pct = clamp(Number.parseInt(popMusicVol.value, 10) || 0, 0, 100);
this.sound.setLobbyMusicVolume(pct / 100);
            if (popMusicPct) popMusicPct.textContent = `${pct}%`;
});
}
for (const btn of this.lobbyPopoverBodyEl.querySelectorAll('.pop-diff-btn')) {
btn.addEventListener('click', () => {
this.sound.unlock();
this.setAiDifficulty(btn.dataset.difficulty);
for (const b of this.lobbyPopoverBodyEl.querySelectorAll('.pop-diff-btn')) {
b.classList.toggle('is-selected', b.dataset.difficulty === this.aiDifficulty);
} });
}
}
this.lobbyPopoverEl.hidden = false;
}
closeLobbyPopover() {
this.activeLobbyPopover = null;
if (this.lobbyPopoverEl) this.lobbyPopoverEl.hidden = true;
if (this.lobbySettingsBtnEl) {
this.lobbySettingsBtnEl.classList.remove('is-active');
this.lobbySettingsBtnEl.setAttribute('aria-expanded', 'false');
}
}
normalizeMapId(id) {
return MAPS[id] ? id : 'neon_grid';
}
initMapPickerUi() {
if (!this.mapPickerGridEl) return;
this.mapPickerGridEl.innerHTML = '';
this.mapPickerCardEls = [];
for (const mapId of MAP_ORDER) {
const meta = MAPS[mapId];
const card = document.createElement('button');
card.type = 'button';
card.className = 'picker-map-card';
card.dataset.mapId = mapId;
card.setAttribute('role', 'listitem');
card.style.setProperty('--map-accent', meta.accent);
        card.innerHTML = `
          <div class="picker-map-preview-wrap">
            <canvas class="picker-map-canvas" width="210" height="118" aria-hidden="true"></canvas>
          </div>
          <div class="picker-map-top">
            <span class="picker-map-name">${meta.name}</span>
            <span class="picker-map-active-pill">ACTIVE</span>
          </div>
          <div class="picker-map-footer">
            <span class="picker-map-tag">${meta.tag}</span>
            <span class="picker-map-swatch" aria-hidden="true"></span>
          </div>
        `;
card.addEventListener('click', () => {
card.blur();
this.sound.unlock();
this.selectMap(mapId, true); });
this.mapPickerGridEl.appendChild(card);
this.mapPickerCardEls.push(card);
}
this.syncMapSelectionUi();
}
syncMapSelectionUi() {
const meta = MAPS[this.selectedMapId] || MAPS.neon_grid;
if (this.selectedMapCardEl) { this.selectedMapCardEl.style.setProperty('--map-accent', meta.accent); }
if (this.selectedMapNameEl) { this.selectedMapNameEl.textContent = meta.name; }
if (this.selectedMapTagEl) { this.selectedMapTagEl.textContent = meta.tag; }
if (this.selectedMapAccentLabelEl) { this.selectedMapAccentLabelEl.textContent = meta.accentLabel || 'NEON'; }
if (this.selectedMapPreviewEl) { renderMapMiniPreview(this.selectedMapPreviewEl, meta.id); }
for (const card of this.mapPickerCardEls) {
const selected = card.dataset.mapId === meta.id;
card.classList.toggle('is-selected', selected);
card.setAttribute('aria-pressed', String(selected));
const previewCanvas = card.querySelector('.picker-map-canvas');
if (previewCanvas && (!this.mapPickerModalEl || !this.mapPickerModalEl.hidden)) { renderMapMiniPreview(previewCanvas, card.dataset.mapId); }
}
}
selectMap(mapId, closePicker = false) {
const nextId = this.normalizeMapId(mapId);
const changed = nextId !== this.selectedMapId;
this.selectedMapId = nextId;
writeStorageString(CONFIG.STORAGE.selectedMapKey, nextId);
this.arena.setMap(nextId);
this.dangerBox.setShape(this.arena.mapConfig.dangerShape);
if (changed && this.state === 'idle') {
this.resetTransientRoundState();
this.dangerBox.size = this.dangerBox.computeTargetSize(this.arena.bounds.minDim);
this.positionCarsAtSpawn();
}
this.syncMapSelectionUi();
if (closePicker) { this.closeMapPicker(); }
}
openMapPicker() {
if (!this.mapPickerModalEl) return;
this.closeLobbyPopover();
this.closeGarageModal();
this.commitPlayerNameEdit(false);
this.mapPickerModalEl.hidden = false;
this.syncMapSelectionUi();
for (const card of this.mapPickerCardEls) {
const previewCanvas = card.querySelector('.picker-map-canvas');
if (previewCanvas) renderMapMiniPreview(previewCanvas, card.dataset.mapId);
}
}
closeMapPicker() {
if (this.mapPickerModalEl) { this.mapPickerModalEl.hidden = true; }
}
init() {
const safeInitStep = (label, fn) => {
try {
fn();
} catch (err) {
console.warn(`[DANGER] Init step (${label}) warning:`, err);
}
};
safeInitStep('syncScoreHud', () => this.syncScoreHud());
safeInitStep('syncStreakHud', () => this.syncStreakHud());
safeInitStep('syncArsenalHud', () => this.syncArsenalHud(true));
safeInitStep('syncMuteHud', () => this.syncMuteHud());
safeInitStep('syncTimerHud', () => this.syncTimerHud());
safeInitStep('syncPlayButtonHud', () => this.syncPlayButtonHud());
safeInitStep('syncControlModeHud', () => this.syncControlModeHud());
safeInitStep('syncPlayerNameUi', () => this.syncPlayerNameUi());
safeInitStep('syncCoinsUi', () => this.syncCoinsUi());
safeInitStep('ensureWinnerCoinBadges', () => this.ensureWinnerCoinBadges());
safeInitStep('initMapPickerUi', () => this.initMapPickerUi());
safeInitStep('initGarageUi', () => this.initGarageUi());
safeInitStep('bindLobbyInteractiveFeedback', () => this.bindLobbyInteractiveFeedback());
safeInitStep('preloadLobbyMusic', () => this.sound.preloadLobbyMusic());
try {
if (this.splashScreenEl) {
this.isSplashActive = true;
this.splashRemaining = CONFIG.LOBBY.splashDuration;
this.splashScreenEl.classList.remove('is-exiting');
this.splashScreenEl.hidden = false;
if (this.startOverlayEl) this.startOverlayEl.hidden = true;
if (this.hudEl) this.hudEl.hidden = true;
if (this.canvas) this.canvas.hidden = true;
if (this.splashFailsafeTimer) { clearTimeout(this.splashFailsafeTimer); }
const failsafeMs = Math.min(Math.round((CONFIG.LOBBY.splashDuration + 0.45) * 1000), 7250);
this.splashFailsafeTimer = setTimeout(() => {
try { this.finishSplash(); } catch (e) { console.warn('[DANGER] Splash timer warning:', e); forceRevealLobbyFallback(); }
}, failsafeMs);
const skipSplashClick = () => {
try { this.sound.unlock(); } catch (_) {}
this.finishSplash();
};
this.splashScreenEl.addEventListener('pointerdown', skipSplashClick, { passive: true });
this.splashScreenEl.addEventListener('click', skipSplashClick, { passive: true });
} else {
this.isSplashActive = false;
this.showStartOverlay();
}
} catch (err) {
console.error('[DANGER] Splash setup error:', err);
this.finishSplash();
}
safeInitStep('hideRoundOverOverlay', () => this.hideRoundOverOverlay());
safeInitStep('handleResize', () => this.handleResize());
safeInitStep('positionCarsAtSpawn', () => this.positionCarsAtSpawn());
window.addEventListener('resize', this.handleResize);
const gestureUnlockOpts = { capture: true, passive: true };
for (const target of [window, document]) {
target.addEventListener('pointerdown', this.handlePointerUnlock, gestureUnlockOpts);
target.addEventListener('keydown', this.handlePointerUnlock, gestureUnlockOpts);
target.addEventListener('touchstart', this.handlePointerUnlock, gestureUnlockOpts);
target.addEventListener('click', this.handlePointerUnlock, gestureUnlockOpts);
}
if (this.playBtnEl) { this.playBtnEl.addEventListener('click', this.handlePlayTrigger); }
if (this.startPlayBtnEl) { this.startPlayBtnEl.addEventListener('click', this.handleStartPlay); }
if (this.playerBadgeBtnEl) { this.playerBadgeBtnEl.addEventListener('click', () => this.beginPlayerNameEdit()); }
if (this.playerNameFormEl) {
this.playerNameFormEl.addEventListener('submit', (ev) => {
ev.preventDefault();
this.commitPlayerNameEdit(true); });
}
if (this.playerNameInputEl) {
this.playerNameInputEl.addEventListener('blur', () => this.commitPlayerNameEdit(true));
this.playerNameInputEl.addEventListener('keydown', (ev) => {
if (ev.code === 'Escape') {
ev.preventDefault();
this.commitPlayerNameEdit(false);
} });
}
if (this.lobbyMuteBtnEl) {
this.lobbyMuteBtnEl.addEventListener('click', () => {
this.lobbyMuteBtnEl.blur();
this.sound.unlock();
this.handleMuteToggle(); });
}
if (this.lobbyProfileBtnEl) {
this.lobbyProfileBtnEl.addEventListener('click', () => {
this.lobbyProfileBtnEl.blur();
this.openProfileModal(); });
}
if (this.lobbyGarageBtnEl) {
this.lobbyGarageBtnEl.addEventListener('click', () => {
this.lobbyGarageBtnEl.blur();
this.openGarageModal(); });
}
if (this.garageModalCloseEl) { this.garageModalCloseEl.addEventListener('click', () => this.closeGarageModal()); }
if (this.garageModalEl) {
this.garageModalEl.addEventListener('click', (ev) => {
if (ev.target === this.garageModalEl) {
this.closeGarageModal();
} });
}
if (this.kart3dCloseEl) { this.kart3dCloseEl.addEventListener('click', () => this.closeKart3DViewer()); }
if (this.kart3dModalEl) {
this.kart3dModalEl.addEventListener('click', (ev) => {
if (ev.target === this.kart3dModalEl) {
this.closeKart3DViewer();
} });
}
if (this.kart3dResetBtnEl) {
this.kart3dResetBtnEl.addEventListener('click', () => {
this.kart3dResetBtnEl.blur();
if (this.kart3dViewer) this.kart3dViewer.resetView(); });
}
if (this.kart3dAutoSpinBtnEl) {
this.kart3dAutoSpinBtnEl.addEventListener('click', () => {
this.kart3dAutoSpinBtnEl.blur();
if (this.kart3dViewer) {
this.kart3dViewer.toggleAutoSpin();
this.syncKart3DViewerUi();
} });
}
if (this.kart3dActionBtnEl) {
this.kart3dActionBtnEl.addEventListener('click', () => {
this.kart3dActionBtnEl.blur();
if (this.active3dKartId) {
this.handleGarageKartAction(this.active3dKartId);
} });
}
if (this.hudQuitBtnEl) {
this.hudQuitBtnEl.addEventListener('pointerenter', () => this.sound.sfxHover());
this.hudQuitBtnEl.addEventListener('click', () => {
this.hudQuitBtnEl.blur();
this.sound.unlock();
this.sound.sfxClick();
this.openQuitConfirmModal(); });
}
if (this.quitConfirmBtnEl) {
this.quitConfirmBtnEl.addEventListener('pointerenter', () => this.sound.sfxHover());
this.quitConfirmBtnEl.addEventListener('click', () => {
this.quitConfirmBtnEl.blur();
this.sound.sfxClick();
this.confirmQuitToLobby(); });
}
if (this.quitResumeBtnEl) {
this.quitResumeBtnEl.addEventListener('pointerenter', () => this.sound.sfxHover());
this.quitResumeBtnEl.addEventListener('click', () => {
this.quitResumeBtnEl.blur();
this.sound.sfxClick();
this.closeQuitConfirmModal(true); });
}
if (this.quitConfirmModalEl) {
this.quitConfirmModalEl.addEventListener('click', (ev) => {
if (ev.target === this.quitConfirmModalEl) {
this.sound.sfxClick();
this.closeQuitConfirmModal(true);
} });
}
if (this.profileModalCloseEl) { this.profileModalCloseEl.addEventListener('click', () => this.closeProfileModal()); }
if (this.profileModalEl) {
this.profileModalEl.addEventListener('click', (ev) => {
if (ev.target === this.profileModalEl) this.closeProfileModal(); });
}
if (this.lobbySettingsBtnEl) {
this.lobbySettingsBtnEl.addEventListener('click', () => {
this.lobbySettingsBtnEl.blur();
this.toggleLobbyPopover('settings'); });
}
if (this.lobbyFriendsBtnEl) {
this.lobbyFriendsBtnEl.addEventListener('click', () => {
this.lobbyFriendsBtnEl.blur();
this.openFriendsDrawer(); });
}
if (this.friendsDrawerCloseEl) { this.friendsDrawerCloseEl.addEventListener('click', () => this.closeFriendsDrawer()); }
if (this.friendsDrawerBackdropEl) { this.friendsDrawerBackdropEl.addEventListener('click', () => this.closeFriendsDrawer()); }
if (this.friendAddFormEl) {
this.friendAddFormEl.addEventListener('submit', (ev) => {
ev.preventDefault();
this.handleAddFriendSubmit(); });
}
if (this.playCustomBtnEl) {
this.playCustomBtnEl.addEventListener('click', () => {
this.playCustomBtnEl.blur();
this.sound.unlock();
this.openCustomModal(); });
}
if (this.customMatchCloseEl) { this.customMatchCloseEl.addEventListener('click', () => this.closeCustomModal()); }
if (this.customMatchModalEl) {
this.customMatchModalEl.addEventListener('click', (ev) => {
if (ev.target === this.customMatchModalEl) this.closeCustomModal(); });
}
if (this.customRegenBtnEl) { this.customRegenBtnEl.addEventListener('click', () => this.refreshCustomCode()); }
if (this.customCopyBtnEl) { this.customCopyBtnEl.addEventListener('click', () => this.copyCustomCode()); }
if (this.customCreateStartBtnEl) {
this.customCreateStartBtnEl.addEventListener('click', () => {
this.customCreateStartBtnEl.blur();
this.sound.unlock();
this.customSession = {
role: 'host', code: this.customRoomCode, mapId: this.selectedMapId, mode: this.redControlMode, transport: 'local_stub', };
this.closeCustomModal();
this.startNewMatch(); });
}
if (this.customJoinFormEl) {
this.customJoinFormEl.addEventListener('submit', (ev) => {
ev.preventDefault();
this.sound.unlock();
this.handleCustomJoinSubmit(); });
}
if (this.lobbyPopoverCloseEl) { this.lobbyPopoverCloseEl.addEventListener('click', () => this.closeLobbyPopover()); }
if (this.changeMapBtnEl) {
this.changeMapBtnEl.addEventListener('click', () => {
this.changeMapBtnEl.blur();
this.sound.unlock();
this.openMapPicker(); });
}
if (this.mapPickerCloseEl) { this.mapPickerCloseEl.addEventListener('click', () => this.closeMapPicker()); }
if (this.mapPickerModalEl) {
this.mapPickerModalEl.addEventListener('click', (ev) => {
if (ev.target === this.mapPickerModalEl) {
this.closeMapPicker();
} });
}
if (this.startOverlayEl) {
this.startOverlayEl.addEventListener('click', (ev) => {
if (!this.activeLobbyPopover || !this.lobbyPopoverEl) return;
const target = ev.target;
if (this.lobbyPopoverEl.contains(target) || (this.lobbySettingsBtnEl && this.lobbySettingsBtnEl.contains(target)) || (this.lobbyFriendsBtnEl && this.lobbyFriendsBtnEl.contains(target))
) {
return;
}
this.closeLobbyPopover(); });
}
safeInitStep('postMatchSummaryWiring', () => {
if (this.playAgainBtnEl) { this.playAgainBtnEl.addEventListener('click', this.handlePlayAgain); }
if (this.suddenDeathBtnEl) { this.suddenDeathBtnEl.addEventListener('click', this.handleSuddenDeath); }
if (this.newMatchBtnEl) { this.newMatchBtnEl.addEventListener('click', this.handleNewMatch); }
if (this.celebSuddenDeathBtnEl) { this.celebSuddenDeathBtnEl.addEventListener('click', this.handleSuddenDeath); }
if (this.celebNewMatchBtnEl) { this.celebNewMatchBtnEl.addEventListener('click', this.handleNewMatch); }
if (this.roundLobbyBtnEl) {
this.roundLobbyBtnEl.addEventListener('click', () => {
this.roundLobbyBtnEl.blur();
this.returnToLobby(); });
}
});
if (this.celebLobbyBtnEl) {
this.celebLobbyBtnEl.addEventListener('click', () => {
this.celebLobbyBtnEl.blur();
this.returnToLobby(); });
}
if (this.muteBtnEl) { this.muteBtnEl.addEventListener('click', this.handleMuteToggle); }
if (this.modeAiBtnEl) {
this.modeAiBtnEl.addEventListener('click', () => {
this.modeAiBtnEl.blur();
this.sound.unlock();
this.setRedControlMode(RED_CONTROLLER.AI); });
}
if (this.mode2pBtnEl) {
this.mode2pBtnEl.addEventListener('click', () => {
this.mode2pBtnEl.blur();
this.sound.unlock();
this.setRedControlMode(RED_CONTROLLER.LOCAL_2P); });
}
if (this.startModeAiBtnEl) {
this.startModeAiBtnEl.addEventListener('click', () => {
this.startModeAiBtnEl.blur();
this.sound.unlock();
this.setRedControlMode(RED_CONTROLLER.AI); });
}
if (this.startMode2pBtnEl) {
this.startMode2pBtnEl.addEventListener('click', () => {
this.startMode2pBtnEl.blur();
this.sound.unlock();
this.setRedControlMode(RED_CONTROLLER.LOCAL_2P); });
}
for (const btn of this.difficultyBtnEls) {
btn.addEventListener('click', () => {
btn.blur();
this.sound.unlock();
this.setAiDifficulty(btn.dataset.difficulty); });
}
window.addEventListener('keydown', this.handleKeyDown);
window.addEventListener('keyup', this.handleKeyUp);
window.addEventListener('blur', this.handleWindowBlur);
window.addEventListener('focus', this.handleWindowFocus);
document.addEventListener('visibilitychange', this.handleVisibilityChange);
if (this.canvas) { this.canvas.addEventListener('pointerdown', this.handleCutsceneCanvasPointer); }
if (this.hudEl && typeof ResizeObserver !== 'undefined') {
try {
this.resizeObserver = new ResizeObserver(this.handleResize);
this.resizeObserver.observe(this.hudEl);
} catch (err) {
console.error('[DANGER] ResizeObserver error:', err);
}
}
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => this.handleResize()).catch(() => {}); }
this.rafId = requestAnimationFrame(this.loop);
}
finishSplash() {
this.isSplashActive = false;
if (this.splashFailsafeTimer) {
clearTimeout(this.splashFailsafeTimer);
this.splashFailsafeTimer = null;
}
if (this.splashScreenEl) {
this.splashScreenEl.classList.add('is-exiting');
this.splashScreenEl.hidden = true;
}
this.state = 'idle';
try { this.sound.setLobbyMusicActive(true); } catch (_) {}
try {
this.showStartOverlay();
} catch (err) {
console.error('[DANGER] Splash-to-lobby transition error:', err);
if (this.hudEl) this.hudEl.hidden = true;
if (this.canvas) this.canvas.hidden = true;
if (this.startOverlayEl) this.startOverlayEl.hidden = false;
}
}
handlePointerUnlock() {
this.sound.unlockAndStartLobbyIfReady();
}
bindLobbyInteractiveFeedback() {
const lobbyRoot = this.startOverlayEl;
if (!lobbyRoot) return;
this.lastLobbyHoverEl = null;
lobbyRoot.addEventListener('pointerover', (ev) => {
if (this.isSplashActive || lobbyRoot.hidden) return;
const btn = ev.target instanceof Element ? ev.target.closest('button') : null;
if (!btn || btn.disabled || !lobbyRoot.contains(btn)) return;
if (btn === this.lastLobbyHoverEl) return;
this.lastLobbyHoverEl = btn;
this.sound.sfxHover(); });
lobbyRoot.addEventListener('pointerout', (ev) => {
if (!this.lastLobbyHoverEl) return;
const rel = ev.relatedTarget;
if (rel instanceof Node && this.lastLobbyHoverEl.contains(rel)) return;
const nextBtn = rel instanceof Element ? rel.closest('button') : null;
if (nextBtn === this.lastLobbyHoverEl) return;
this.lastLobbyHoverEl = null; });
lobbyRoot.addEventListener('pointerdown', (ev) => {
if (this.isSplashActive || lobbyRoot.hidden) return;
if (typeof ev.button === 'number' && ev.button !== 0) return;
const btn = ev.target instanceof Element ? ev.target.closest('button') : null;
if (!btn || btn.disabled || !lobbyRoot.contains(btn)) return;
this.triggerLobbyPressFeedback(btn, ev, true); }, { capture: true, passive: true });
lobbyRoot.addEventListener('click', (ev) => {
if (this.isSplashActive || lobbyRoot.hidden) return;
const btn = ev.target instanceof Element ? ev.target.closest('button') : null;
if (!btn || btn.disabled || !lobbyRoot.contains(btn)) return;
if (ev.detail === 0) { this.triggerLobbyPressFeedback(btn, ev, false); }
if (btn.id === 'lobby-mute-btn' || btn.id === 'pop-sound-toggle' || btn.classList.contains('garage-card-btn') || btn.classList.contains('garage-360-btn')
) {
return;
}
this.sound.unlockAndStartLobbyIfReady();
if (btn.id === 'start-play-btn') {
this.sound.sfxPlayConfirm();
} else if (btn.classList.contains('picker-map-card')) {
this.sound.sfxMapSelect();
} else {
this.sound.sfxClick();
} }, { capture: true });
}
triggerLobbyPressFeedback(btn, ev, holdUntilRelease = true) {
if (!btn || btn.disabled) return;
if (btn._pressReleaseTimer) {
clearTimeout(btn._pressReleaseTimer);
btn._pressReleaseTimer = null;
}
if (btn._pressFallbackTimer) {
clearTimeout(btn._pressFallbackTimer);
btn._pressFallbackTimer = null;
}
if (btn._flashTimer) {
clearTimeout(btn._flashTimer);
btn._flashTimer = null;
}
const pressedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
btn.classList.add('is-pressed', 'is-flash');
btn._flashTimer = setTimeout(() => {
btn.classList.remove('is-flash');
btn._flashTimer = null;
}, 185);
const releasePress = () => {
if (btn._pressFallbackTimer) {
clearTimeout(btn._pressFallbackTimer);
btn._pressFallbackTimer = null;
}
const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
const remain = Math.max(0, 90 - (now - pressedAt));
btn._pressReleaseTimer = setTimeout(() => {
btn.classList.remove('is-pressed');
btn._pressReleaseTimer = null;
}, remain);
};
if (holdUntilRelease) {
const onUp = () => {
window.removeEventListener('pointerup', onUp, true);
window.removeEventListener('pointercancel', onUp, true);
releasePress();
};
window.addEventListener('pointerup', onUp, true);
window.addEventListener('pointercancel', onUp, true);
btn._pressFallbackTimer = setTimeout(onUp, 320);
} else { btn._pressFallbackTimer = setTimeout(releasePress, 95); }
const existingRipples = btn.querySelectorAll('.lobby-ripple');
if (existingRipples.length > 2) { existingRipples[0].remove(); }
const rect = btn.getBoundingClientRect();
if (rect.width > 0 && rect.height > 0) {
const hasCoords = ev && typeof ev.clientX === 'number' && typeof ev.clientY === 'number' && (ev.clientX !== 0 || ev.clientY !== 0);
const lx = hasCoords
? clamp(ev.clientX - rect.left, 0, rect.width)
: rect.width * 0.5;
const ly = hasCoords
? clamp(ev.clientY - rect.top, 0, rect.height)
: rect.height * 0.5;
const rx = Math.max(lx, rect.width - lx);
const ry = Math.max(ly, rect.height - ly);
const diameter = Math.max(32, Math.hypot(rx, ry) * 2.15);
const ripple = document.createElement('span');
ripple.className = 'lobby-ripple';
ripple.setAttribute('aria-hidden', 'true');
        ripple.style.left = `${lx}px`;
        ripple.style.top = `${ly}px`;
        ripple.style.width = `${diameter}px`;
        ripple.style.height = `${diameter}px`;
const cleanup = () => {
if (ripple._cleanTimer) {
clearTimeout(ripple._cleanTimer);
ripple._cleanTimer = null;
}
if (ripple.parentNode) { ripple.remove(); }
};
ripple.addEventListener('animationend', cleanup, { once: true });
ripple._cleanTimer = setTimeout(cleanup, 460);
btn.appendChild(ripple);
}
}
handleMuteToggle() {
this.muteBtnEl.blur();
const muted = this.sound.toggleMute();
this.syncMuteHud();
if (!muted && !this.isSplashActive) { this.sound.sfxClick(); }
}
syncMuteHud() {
const muted = this.sound.muted;
this.muteBtnEl.classList.toggle('is-muted', muted);
this.muteBtnEl.setAttribute('aria-pressed', String(muted));
this.muteBtnEl.setAttribute('aria-label', muted ? 'Unmute sound effects' : 'Mute sound effects');
if (this.lobbyMuteBtnEl) {
this.lobbyMuteBtnEl.classList.toggle('is-muted', muted);
this.lobbyMuteBtnEl.setAttribute('aria-pressed', String(muted));
this.lobbyMuteBtnEl.setAttribute('aria-label', muted ? 'Unmute sound effects' : 'Mute sound effects');
}
if (this.activeLobbyPopover === 'settings') {
const popToggle = document.getElementById('pop-sound-toggle');
if (popToggle) popToggle.textContent = muted ? 'MUTED' : 'ON';
}
}
setRedControlMode(mode) {
if (mode !== RED_CONTROLLER.AI && mode !== RED_CONTROLLER.LOCAL_2P) return;
if (this.redControlMode === mode) return;
this.redControlMode = mode;
this.redAI.reset();
this.syncControlModeHud();
this.syncArsenalHud(true);
this.handleResize();
}
setAiDifficulty(difficultyId) {
if (!AI_DIFFICULTIES[difficultyId]) return;
this.aiDifficulty = difficultyId;
this.redAI.setDifficulty(difficultyId);
this.syncControlModeHud();
}
syncLobbyVsLabels() {
const isAi = this.redControlMode === RED_CONTROLLER.AI;
const p1Meta = KART_CATALOG[this.equippedKartId] || KART_CATALOG.default;
if (this.lobbyVsBlueLabelEl) {
this.lobbyVsBlueLabelEl.textContent = `P1 // ${p1Meta.name.toUpperCase()}`;
this.lobbyVsBlueLabelEl.style.color = p1Meta.accent || '#00e5ff';
this.lobbyVsBlueLabelEl.style.textShadow = `0 0 10px ${p1Meta.accent || '#00e5ff'}73`;
}
if (this.lobbyVsRedLabelEl) {
this.lobbyVsRedLabelEl.textContent = isAi ? 'RED // AI RIVAL' : 'RED // PLAYER 2';
}
}
syncControlModeHud() {
const isAi = this.redControlMode === RED_CONTROLLER.AI;
for (const el of [this.modeAiBtnEl, this.startModeAiBtnEl]) {
el.classList.toggle('is-selected', isAi);
el.setAttribute('aria-pressed', String(isAi));
}
for (const el of [this.mode2pBtnEl, this.startMode2pBtnEl]) {
el.classList.toggle('is-selected', !isAi);
el.setAttribute('aria-pressed', String(!isAi));
}
this.difficultyGroupEl.hidden = !isAi;
this.streakPillEl.hidden = !isAi;
for (const btn of this.difficultyBtnEls) {
const selected = btn.dataset.difficulty === this.aiDifficulty;
btn.classList.toggle('is-selected', selected);
btn.setAttribute('aria-pressed', String(selected));
}
this.syncLobbyVsLabels();
this.hudKeybindsEl.innerHTML = isAi
? 'STEER <kbd>A</kbd><kbd>D</kbd>/<kbd>◀</kbd><kbd>▶</kbd> &bull; SKILL <kbd>SPACE</kbd> &bull; <kbd>R</kbd> RESET'
: 'P1 <kbd>A</kbd><kbd>D</kbd> <kbd>SPACE</kbd> &bull; P2 <kbd>◀</kbd><kbd>▶</kbd> <kbd>SHIFT</kbd>/<kbd>ENTER</kbd> &bull; <kbd>R</kbd> RESET';
this.roundHintEl.innerHTML = isAi
? 'ROCKET/BOMB <kbd>SPACE</kbd> &bull; PRESS <kbd>R</kbd> FOR NEXT ROUND'
: 'P1 <kbd>SPACE</kbd> &bull; P2 <kbd>SHIFT</kbd>/<kbd>ENTER</kbd> &bull; PRESS <kbd>R</kbd> FOR NEXT ROUND';
}
positionCarsAtSpawn() {
const bounds = this.arena.bounds;
const startBoxSize = this.dangerBox.computeTargetSize(bounds.minDim);
const dangerHalf = startBoxSize * 0.5;
const { length: L, width: W } = Car.getDimensions(bounds.minDim);
const margin = L * 0.5 + 8;
const carRadius = W * 0.48 + 8;
const fallbackBlue = {
x: (bounds.left + (bounds.centerX - dangerHalf)) * 0.5, y: bounds.centerY, angle: -Math.PI / 2, };
const fallbackRed = {
x: (bounds.centerX + dangerHalf + bounds.right) * 0.5, y: bounds.centerY, angle: Math.PI / 2, };
const resolveSafeSpawn = (raw) => {
let sx = clamp(raw.x, bounds.left + margin, bounds.right - margin);
let sy = clamp(raw.y, bounds.top + margin, bounds.bottom - margin);
for (let pass = 0; pass < 3; pass++) {
const shape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
if (isPointInDangerReserveZone(sx, sy, carRadius + 10, shape, bounds.centerX, bounds.centerY, startBoxSize)
) {
const parts = getDangerShapeParts(shape, bounds.centerX, bounds.centerY, startBoxSize, 0);
if (parts.kind === 'split-pill') {
const dx = sx - bounds.centerX;
const dy = sy - bounds.centerY;
if (Math.abs(dx) >= Math.abs(dy)) {
sx = bounds.centerX + (dx >= 0 ? parts.outerHalfW + carRadius + 12 : -(parts.outerHalfW + carRadius + 12));
} else { sy = bounds.centerY + (dy >= 0 ? parts.outerHalfH + carRadius + 12 : -(parts.outerHalfH + carRadius + 12)); }
} else {
const info = pointToDangerShapeDistance(sx, sy, shape, bounds.centerX, bounds.centerY, startBoxSize);
let nx = sx - info.closestX;
let ny = sy - info.closestY;
let len = Math.hypot(nx, ny);
if (len < 1e-4) {
nx = sx - bounds.centerX;
ny = sy - bounds.centerY;
len = Math.hypot(nx, ny) || 1;
}
sx = info.closestX + (nx / len) * (carRadius + 12);
sy = info.closestY + (ny / len) * (carRadius + 12);
}
}
for (const b of this.arena.barriers) {
const hit = checkCircleAABB(sx, sy, carRadius + 6, b.x, b.y, b.x + b.w, b.y + b.h);
if (hit) {
const dx = sx - hit.x;
const dy = sy - hit.y;
const d = Math.hypot(dx, dy);
if (d > 1e-4) {
sx = hit.x + (dx / d) * (carRadius + 10);
sy = hit.y + (dy / d) * (carRadius + 10);
} else { sy = sy <= b.y + b.h * 0.5 ? b.y - carRadius - 10 : b.y + b.h + carRadius + 10; }
}
}
for (const p of this.arena.pillars) {
const dx = sx - p.x;
const dy = sy - p.y;
const minD = p.radius + carRadius + 8;
const d = Math.hypot(dx, dy);
if (d < minD) {
const nx = d > 1e-4 ? dx / d : sx < bounds.centerX ? 1 : -1;
const ny = d > 1e-4 ? dy / d : 0;
sx = p.x + nx * minD;
sy = p.y + ny * minD;
}
}
for (const ap of this.arena.angledPillars) {
const abx = ap.bx - ap.ax;
const aby = ap.by - ap.ay;
const lenSq = abx * abx + aby * aby;
const t = lenSq > 1e-6 ? clamp(((sx - ap.ax) * abx + (sy - ap.ay) * aby) / lenSq, 0, 1) : 0;
const cx = ap.ax + t * abx;
const cy = ap.ay + t * aby;
const dx = sx - cx;
const dy = sy - cy;
const minD = ap.radius + carRadius + 8;
const d = Math.hypot(dx, dy);
if (d < minD) {
const nx = d > 1e-4 ? dx / d : 0;
const ny = d > 1e-4 ? dy / d : 1;
sx = cx + nx * minD;
sy = cy + ny * minD;
}
}
sx = clamp(sx, bounds.left + margin, bounds.right - margin);
sy = clamp(sy, bounds.top + margin, bounds.bottom - margin);
}
return { x: sx, y: sy, angle: raw.angle };
};
const bSpawn = resolveSafeSpawn((this.arena.spawns && this.arena.spawns.blue) || fallbackBlue);
const rSpawn = resolveSafeSpawn((this.arena.spawns && this.arena.spawns.red) || fallbackRed);
this.blueCar.reset(bSpawn.x, bSpawn.y, bSpawn.angle);
this.redCar.reset(rSpawn.x, rSpawn.y, rSpawn.angle);
}
handleResize() {
const previousBounds = { ...this.arena.bounds };
const rect = this.canvas.getBoundingClientRect();
const viewportWidth = Math.max(1, rect.width || window.innerWidth);
const viewportHeight = Math.max(1, rect.height || window.innerHeight);
const dpr = clamp(window.devicePixelRatio || 1, 1, CONFIG.MAX_DPR);
this.canvas.width = Math.round(viewportWidth * dpr);
this.canvas.height = Math.round(viewportHeight * dpr);
this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const hudRect = this.hudEl.getBoundingClientRect();
if (!this.hudEl.hidden && hudRect.bottom > 0) { this.lastKnownHudBottom = hudRect.bottom; }
const effectiveHudBottom = this.lastKnownHudBottom || 94;
if (document.documentElement && document.documentElement.style) {
document.documentElement.style.setProperty('--hud-bottom',
          `${Math.ceil(effectiveHudBottom + 12)}px`
);
}
this.arena.resize(viewportWidth, viewportHeight, effectiveHudBottom);
this.dangerBox.size = this.dangerBox.computeTargetSize(this.arena.bounds.minDim);
if (this.state === 'idle' || this.state === 'intro' || this.state === 'cutscene') {
this.positionCarsAtSpawn();
this.cameraFocusX = this.arena.bounds.centerX;
this.cameraFocusY = this.arena.bounds.centerY;
} else {
this.blueCar.remapToBounds(previousBounds, this.arena.bounds);
this.redCar.remapToBounds(previousBounds, this.arena.bounds);
this.powerUps.remapToBounds(previousBounds, this.arena.bounds);
this.weapons.remapToBounds(previousBounds, this.arena.bounds);
}
if (this.startOverlayEl && !this.startOverlayEl.hidden) { this.syncMapSelectionUi(); }
if (this.kart3dViewer && this.kart3dModalEl && !this.kart3dModalEl.hidden) { this.kart3dViewer.handleResize(); }
}
handleWindowBlur() {
this.pressedKeys.clear();
}
handleWindowFocus() {
this.sound.syncLobbyMusicState();
}
handleVisibilityChange() {
this.pressedKeys.clear();
if (document.visibilityState === 'visible') { this.lastTimestamp = null; }
this.sound.syncLobbyMusicState();
}
handleKeyDown(event) {
if (this.isSplashActive) {
try { this.sound.unlock(); } catch (_) {}
if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
event.preventDefault();
this.finishSplash();
}
return;
}
const targetTag = event.target && event.target.tagName ? event.target.tagName : '';
if ((targetTag === 'INPUT' || targetTag === 'TEXTAREA') && event.code !== 'Escape') { return; }
if (event.code === 'Escape') {
if (this.quitConfirmModalEl && !this.quitConfirmModalEl.hidden) {
event.preventDefault();
this.sound.sfxClick();
this.closeQuitConfirmModal(true);
return;
}
if (this.friendsDrawerEl && !this.friendsDrawerEl.hidden) {
event.preventDefault();
this.closeFriendsDrawer();
return;
}
if (this.customMatchModalEl && !this.customMatchModalEl.hidden) {
event.preventDefault();
this.closeCustomModal();
return;
}
if (this.kart3dModalEl && !this.kart3dModalEl.hidden) {
event.preventDefault();
this.sound.sfxClick();
this.closeKart3DViewer();
return;
}
if (this.garageModalEl && !this.garageModalEl.hidden) {
event.preventDefault();
this.closeGarageModal();
return;
}
if (this.profileModalEl && !this.profileModalEl.hidden) {
event.preventDefault();
this.closeProfileModal();
return;
}
if (this.mapPickerModalEl && !this.mapPickerModalEl.hidden) {
event.preventDefault();
this.closeMapPicker();
return;
}
if (this.activeLobbyPopover) {
event.preventDefault();
this.closeLobbyPopover();
return;
}
if (this.state === 'cutscene' || this.state === 'intro' || this.state === 'active' || this.state === 'slow_mo' || this.state === 'celebration'
) {
event.preventDefault();
this.sound.sfxClick();
this.openQuitConfirmModal();
return;
}
}
if (this.isMatchPaused) { return; }
this.sound.unlock();
if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'Space'
) {
if (!(event.target instanceof HTMLElement && event.target.closest('button'))) { event.preventDefault(); }
}
this.pressedKeys.add(event.code);
if (event.repeat) return;
if (event.code === 'KeyR') {
event.preventDefault();
if (this.isMatchOver || this.isMatchTied) {
this.startNewMatch();
} else if (this.state === 'round_over' || this.state === 'celebration' || this.state === 'slow_mo'
) {
this.advanceToNextRound();
} else { this.restartRoundImmediately(); }
return;
}
if (this.state === 'cutscene') {
if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') { event.preventDefault(); this.skipCutscene(); }
return;
}
if (this.state === 'celebration') {
if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') { event.preventDefault(); this.enterRoundOver(this.pendingOutcome); }
return;
}
if (this.state !== 'active') return;
if (event.code === 'Space') {
this.tryUseOffensiveSkill(this.blueCar);
} else if (this.redControlMode === RED_CONTROLLER.LOCAL_2P) {
if (event.code === 'ShiftLeft' || event.code === 'ShiftRight' || event.code === 'Enter' || event.code === 'NumpadEnter'
) {
event.preventDefault();
this.tryUseOffensiveSkill(this.redCar);
}
}
}
handleKeyUp(event) {
this.pressedKeys.delete(event.code);
}
tryUseOffensiveSkill(car) {
if (car.rocketVariant) {
this.tryFireRocketFor(car);
return true;
}
if (car.bombAmmo > 0) {
this.tryDropBombFor(car);
return true;
}
return false;
}
tryFireRocketFor(car) {
const firedVariant = this.weapons.fireRocket(car, this.arena.bounds.minDim);
if (firedVariant) {
this.sound.playRocketLaunch(firedVariant);
const feedColor = firedVariant === 'triple' ? '#ffb703' : firedVariant === 'homing' ? '#e879f9' : '#38f8b0';
this.effects.pushActionFeed(
          `${car.palette.label} FIRED ${firedVariant.toUpperCase()}`,
feedColor);
this.syncArsenalHud();
return true;
}
return false;
}
tryDropBombFor(car) {
if (this.weapons.dropMine(car, this.arena.bounds, this.dangerBox, this.arena.pillars, this.arena.barriers, this.arena.angledPillars)
) {
this.sound.playMineDrop();
        this.effects.pushActionFeed(`${car.palette.label} DROPPED BOMB`, '#ff2a55');
this.syncArsenalHud();
return true;
}
return false;
}
handlePlayTrigger() {
if (this.isSplashActive) return;
this.playBtnEl.blur();
this.sound.unlock();
if (this.state === 'active' || this.state === 'cutscene' || this.state === 'intro' || this.state === 'slow_mo' || this.state === 'celebration'
) {
this.returnToLobby();
} else if (this.isMatchOver || this.isMatchTied) {
this.startNewMatch();
} else if (this.state === 'round_over') {
this.advanceToNextRound();
} else { this.restartRoundImmediately(); }
}
handleStartPlay() {
if (this.isSplashActive) return;
this.startPlayBtnEl.blur();
this.sound.unlock();
this.customSession = null;
this.startNewMatch();
}
handlePlayAgain() {
this.playAgainBtnEl.blur();
this.sound.unlock();
this.advanceToNextRound();
}
handleSuddenDeath() {
if (this.suddenDeathBtnEl) this.suddenDeathBtnEl.blur();
if (this.celebSuddenDeathBtnEl) this.celebSuddenDeathBtnEl.blur();
this.sound.unlock();
this.startSuddenDeathRound();
}
handleNewMatch() {
this.newMatchBtnEl.blur();
if (this.celebNewMatchBtnEl) this.celebNewMatchBtnEl.blur();
this.sound.unlock();
this.startNewMatch();
}
openQuitConfirmModal() {
if (this.isSplashActive || this.state === 'idle' || this.state === 'round_over') return;
this.isMatchPaused = true;
this.pressedKeys.clear();
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = false; }
}
closeQuitConfirmModal(resumeMatch = true) {
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = true; }
if (resumeMatch) {
this.isMatchPaused = false;
this.lastTimestamp = null;
}
}
confirmQuitToLobby() {
this.closeQuitConfirmModal(false);
this.isMatchPaused = false;
this.returnToLobby();
}
returnToLobby() {
this.isMatchPaused = false;
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = true; }
if (this.isMatchTied && !this.matchOutcomeRecorded) { this.recordMatchOutcome('tie'); }
this.blueScore = 0;
this.redScore = 0;
this.currentRound = 1;
this.isSuddenDeath = false;
this.isMatchOver = false;
this.isMatchTied = false;
this.matchOutcomeRecorded = false;
this.matchCoinsAwarded = false;
this.lastRoundCoinReward = null;
this.lastMatchCoinReward = null;
this.customSession = null;
this.matchStats = this.createEmptyMatchStats();
this.resetToReady();
}
startNewMatch() {
this.isMatchPaused = false;
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = true; }
if (this.isMatchTied && !this.matchOutcomeRecorded) { this.recordMatchOutcome('tie'); }
this.blueScore = 0;
this.redScore = 0;
this.currentRound = 1;
this.isSuddenDeath = false;
this.isMatchOver = false;
this.isMatchTied = false;
this.matchOutcomeRecorded = false;
this.matchCoinsAwarded = false;
this.lastRoundCoinReward = null;
this.lastMatchCoinReward = null;
this.matchStats = this.createEmptyMatchStats();
this.blueCar.setKart(this.equippedKartId);
this.syncScoreHud();
this.restartRoundImmediately();
}
startSuddenDeathRound() {
this.isMatchPaused = false;
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = true; }
this.isSuddenDeath = true;
this.isMatchTied = false;
this.isMatchOver = false;
this.matchOutcomeRecorded = false;
this.matchCoinsAwarded = false;
this.lastRoundCoinReward = null;
this.lastMatchCoinReward = null;
this.blueCar.setKart(this.equippedKartId);
this.syncScoreHud();
this.restartRoundImmediately();
}
advanceToNextRound() {
if (this.isMatchOver || this.isMatchTied) {
this.startNewMatch();
return;
}
if (!this.isSuddenDeath) { this.currentRound = Math.min(CONFIG.MATCH.maxRounds, this.currentRound + 1); }
this.syncScoreHud();
this.restartRoundImmediately();
}
restartRoundImmediately() {
this.hideStartOverlay();
this.hideRoundOverOverlay();
this.resetTransientRoundState();
this.beginIntro();
}
resetTransientRoundState() {
this.sound.stopCelebrationAudio();
this.hideCelebrationBanner();
this.effects.clear();
this.powerUps.clear();
this.weapons.clear();
this.dangerBox.reset();
this.dangerBox.size = this.dangerBox.computeTargetSize(this.arena.bounds.minDim);
this.redAI.reset();
this.pendingOutcome = null;
this.roundResolved = false;
this.slowMoTimer = 0;
this.slowMoShouldZoom = false;
this.celebrationTimer = 0;
this.celebrationElapsed = 0;
this.confettiBurstTimer = 0;
this.lastCelebSecondShown = null;
this.cameraZoom = 1;
this.cameraCenterBlend = 0;
this.cameraTilt = 1;
this.cameraFocusX = this.arena.bounds.centerX;
this.cameraFocusY = this.arena.bounds.centerY;
this.nextEventTimer = CONFIG.EVENTS.interval;
this.eventCycle = 0;
this.activeEvent = null;
this.isOvertime = false;
this.tensionTimer = 0;
}
beginCountdown() {
this.beginIntro();
}
getIntroBannerText() {
if (this.isSuddenDeath) return 'SUDDEN DEATH';
if ((this.blueScore === 2 && this.redScore === 2) || (this.currentRound === CONFIG.MATCH.maxRounds && this.blueScore === this.redScore)
) {
return 'FINAL ROUND';
}
      return `ROUND ${this.currentRound}`;
}
getTotalIntroDuration() {
return (CONFIG.INTRO.bannerDuration + CONFIG.INTRO.countdownSteps.length * CONFIG.INTRO.stepDuration);
}
beginIntro() {
this.resetTransientRoundState();
this.lastRoundCoinReward = null;
this.roundTimeRemaining = CONFIG.ROUND_DURATION;
this.roundElapsed = 0;
this.lastCountdownStep = null;
this.goBannerTimer = 0;
this.positionCarsAtSpawn();
this.syncScoreHud();
this.syncTimerHud();
this.syncArsenalHud(true);
this.syncPlayButtonHud();
const isQuickRematch = this.currentRound > 1 && !this.isSuddenDeath;
this.cutsceneColdDur = isQuickRematch ? 0 : 2.0;
this.cutsceneCrowdCutDur = isQuickRematch ? 0 : 2.8;
this.cutsceneDuration = isQuickRematch ? 2.85 : 8.8 + this.cutsceneColdDur + this.cutsceneCrowdCutDur;
this.cutsceneIsQuick = isQuickRematch;
this.cutsceneElapsed = 0;
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
this.cutsceneCrowdCutPlayed = false;
this.cutsceneDroneCheerPlayed = false;
this.cutsceneRevPlayed = false;
this.cutsceneCheerPlayed = false;
this.cutsceneHandshakeCheerPlayed = false;
this.cutsceneWhistlePlayed = false;
this.cutsceneLatchPlayed = false;
this.cutsceneSplitBlend = 0;
this.state = 'cutscene';
if (!isQuickRematch) { this.sound.playCrowdCheer(0.45, 1.8); }
}
handleCutsceneCanvasPointer(event) {
if (this.state === 'cutscene') { this.sound.unlock(); this.skipCutscene(); return; }
if (this.state === 'celebration' && this._victoryPillRect && event && this.canvas && this.canvas.getBoundingClientRect) {
const rect = this.canvas.getBoundingClientRect();
const px = event.clientX - rect.left, py = event.clientY - rect.top, r = this._victoryPillRect;
if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
this.sound.unlock();
this.enterRoundOver(this.pendingOutcome);
}
}
}
skipCutscene() {
if (this.state !== 'cutscene') return;
this.enterCountdownPhase();
}
enterCountdownPhase() {
this.cameraZoom = 1;
this.cameraCenterBlend = 0;
this.cameraTilt = 1;
this.cutsceneSplitBlend = 0;
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
this.cameraFocusX = this.arena.bounds.centerX;
this.cameraFocusY = this.arena.bounds.centerY;
this.state = 'intro';
this.introRemaining = this.getTotalIntroDuration();
this.lastCountdownStep = null;
this.syncPlayButtonHud();
const label = this.getIntroBannerText();
this.sound.playIntroBanner(label === 'FINAL ROUND' || label === 'SUDDEN DEATH');
}
activateRound() {
this.state = 'active';
this.roundResolved = false;
this.roundElapsed = 0;
this.goBannerTimer = CONFIG.INTRO.goFlashDuration;
this.nextEventTimer = CONFIG.EVENTS.interval;
this.blueCar.beginTrail();
this.redCar.beginTrail();
this.sound.playCountdownGo();
this.syncPlayButtonHud();
}
resetToReady() {
this.state = 'idle';
this.roundTimeRemaining = CONFIG.ROUND_DURATION;
this.roundElapsed = 0;
this.introRemaining = 0;
this.cutsceneElapsed = 0;
this.cutsceneDuration = 3.4;
this.cutsceneColdDur = 0;
this.cutsceneCrowdCutDur = 0;
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
this.cutsceneCrowdCutPlayed = false;
this.cutsceneDroneCheerPlayed = false;
this.cutsceneRevPlayed = false;
this.cutsceneCheerPlayed = false;
this.cutsceneHandshakeCheerPlayed = false;
this.cutsceneWhistlePlayed = false;
this.cutsceneLatchPlayed = false;
this.cutsceneSplitBlend = 0;
this.cameraTilt = 1;
this.lastCountdownStep = null;
this.goBannerTimer = 0;
this.resetTransientRoundState();
this.hideRoundOverOverlay();
this.showStartOverlay();
this.positionCarsAtSpawn();
this.syncScoreHud();
this.syncTimerHud();
this.syncArsenalHud(true);
this.syncPlayButtonHud();
}
showStartOverlay() {
this.isMatchPaused = false;
if (this.quitConfirmModalEl) { this.quitConfirmModalEl.hidden = true; }
if (this.hudEl) this.hudEl.hidden = true;
if (this.canvas) this.canvas.hidden = true;
if (this.startOverlayEl) this.startOverlayEl.hidden = false;
const safeLobbyStep = (label, fn) => {
try {
fn();
} catch (err) {
          console.error(`[DANGER] Lobby display (${label}) error:`, err);
}
};
safeLobbyStep('syncMapSelectionUi', () => this.syncMapSelectionUi());
safeLobbyStep('syncProfileUi', () => this.syncProfileUi());
const hasPendingFlight = this.pendingLobbyCoinQueue > 0;
this.lobbyDisplayedCoins = hasPendingFlight
? Math.max(0, this.coins - this.pendingLobbyCoinQueue)
: this.coins;
safeLobbyStep('syncCoinsUi', () => this.syncCoinsUi());
safeLobbyStep('syncControlModeHud', () => this.syncControlModeHud());
safeLobbyStep('lobbyMusic', () => {
this.sound.setLobbyMusicActive(true);
this.sound.startLobbyMusicIfReady(); });
safeLobbyStep('syncMuteHud', () => this.syncMuteHud());
if (hasPendingFlight) {
requestAnimationFrame(() => {
try {
this.launchLobbyCoinFlight();
} catch (_) {} });
}
}
hideStartOverlay() {
this.cancelLobbyCoinFlight(true);
this.closeKart3DViewer();
this.closeLobbyPopover();
this.closeMapPicker();
this.closeGarageModal();
this.closeProfileModal();
this.closeCustomModal();
this.closeFriendsDrawer();
this.commitPlayerNameEdit(false);
this.sound.setLobbyMusicActive(false);
this.sound.setStadiumAmbienceActive(true, 0.42);
this.startOverlayEl.hidden = true;
if (this.canvas) this.canvas.hidden = false;
if (this.hudEl) this.hudEl.hidden = false;
this.handleResize();
}
showCelebrationBanner() {
if (this.state === 'celebration') {
this.hideCelebrationBanner();
return;
}
try {
if (!this.celebrationBannerEl) return;
this.celebCardEl.classList.remove('is-blue', 'is-red', 'is-draw');
const b = this.matchStats.blue;
const r = this.matchStats.red;
if (this.csBlueRocketsEl) this.csBlueRocketsEl.textContent = String(b.rocketsHit);
if (this.csRedRocketsEl) this.csRedRocketsEl.textContent = String(r.rocketsHit);
if (this.csBlueBombsEl) this.csBlueBombsEl.textContent = String(b.bombsLanded);
if (this.csRedBombsEl) this.csRedBombsEl.textContent = String(r.bombsLanded);
if (this.csBlueCloseEl) this.csBlueCloseEl.textContent = String(b.closeCalls);
if (this.csRedCloseEl) this.csRedCloseEl.textContent = String(r.closeCalls);
if (this.csBlueShieldsEl) this.csBlueShieldsEl.textContent = String(b.shieldsBroken);
if (this.csRedShieldsEl) this.csRedShieldsEl.textContent = String(r.shieldsBroken);
if (this.isMatchTied) {
this.celebCardEl.classList.add('is-draw');
        this.celebBadgeEl.textContent = `${CONFIG.MATCH.maxRounds} ROUNDS TIED`;
this.celebTitleEl.textContent = 'MATCH TIED!';
        this.celebSubtitleEl.textContent = `FINAL ${this.blueScore} – ${this.redScore} • TIE-BREAKER READY`;
if (this.celebSuddenDeathBtnEl) this.celebSuddenDeathBtnEl.hidden = false;
} else {
const isBlueWin = this.blueScore >= this.redScore;
const winName = isBlueWin ? 'BLUE' : 'RED';
this.celebCardEl.classList.add(isBlueWin ? 'is-blue' : 'is-red');
this.celebBadgeEl.textContent = this.isSuddenDeath
? 'SUDDEN DEATH CHAMPION'
: 'BEST OF 5 CHAMPION';
        this.celebTitleEl.textContent = `${winName} WINS!`;
        this.celebSubtitleEl.textContent = `FINAL ${this.blueScore} – ${this.redScore} • DRIVE LAPS!`;
if (this.celebSuddenDeathBtnEl) this.celebSuddenDeathBtnEl.hidden = true;
}
this.updateCelebrationCountdownLabel(true);
const celebReward = this.lastMatchCoinReward || this.lastRoundCoinReward;
this.renderWinnerCoinBadge(this.celebCoinBadgeEl, celebReward);
this.celebrationBannerEl.hidden = false;
} catch (err) {
console.warn('[DANGER] Celebration banner warning:', err);
}
}
hideCelebrationBanner() {
this._victoryPillRect = null;
if (this.celebrationBannerEl) {
this.celebrationBannerEl.hidden = true;
this.celebrationBannerEl.classList.add('is-suppressed');
}
if (this.celebCoinBadgeEl) {
this.celebCoinBadgeEl.hidden = true;
this.celebCoinBadgeEl.classList.remove('is-bursting');
}
}
updateCelebrationCountdownLabel(force = false) {
if (!this.celebCountdownEl) return;
const secs = Math.max(0, Math.ceil(this.celebrationTimer));
if (force || secs !== this.lastCelebSecondShown) {
this.lastCelebSecondShown = secs;
        this.celebCountdownEl.textContent = `VICTORY LAP • ${secs}s`;
}
}
hideRoundOverOverlay() {
this.roundOverEl.hidden = true;
this.roundOverEl.classList.remove('is-match-end');
if (this.roundCoinBadgeEl) {
this.roundCoinBadgeEl.hidden = true;
this.roundCoinBadgeEl.classList.remove('is-bursting');
}
if (this.matchStatsEl) this.matchStatsEl.hidden = true;
if (this.suddenDeathBtnEl) this.suddenDeathBtnEl.hidden = true;
this.roundCardEl.classList.remove('is-blue', 'is-red', 'is-draw', 'is-match-win');
}
populateMatchStats() {
if (!this.matchStatsEl) return;
const b = this.matchStats.blue;
const r = this.matchStats.red;
if (this.statBlueRocketsEl) this.statBlueRocketsEl.textContent = String(b.rocketsHit);
if (this.statRedRocketsEl) this.statRedRocketsEl.textContent = String(r.rocketsHit);
if (this.statBlueBombsEl) this.statBlueBombsEl.textContent = String(b.bombsLanded);
if (this.statRedBombsEl) this.statRedBombsEl.textContent = String(r.bombsLanded);
if (this.statBlueCloseEl) this.statBlueCloseEl.textContent = String(b.closeCalls);
if (this.statRedCloseEl) this.statRedCloseEl.textContent = String(r.closeCalls);
if (this.statBlueShieldsEl) this.statBlueShieldsEl.textContent = String(b.shieldsBroken);
if (this.statRedShieldsEl) this.statRedShieldsEl.textContent = String(r.shieldsBroken);
}
showRoundOverOverlay(outcome) {
this.roundCardEl.classList.remove('is-blue', 'is-red', 'is-draw', 'is-match-win');
const cardTone = this.isMatchOver
? this.blueScore >= this.redScore
? 'blue'
: 'red'
: this.isMatchTied
? 'draw'
: outcome.winner;
if (cardTone === 'blue') {
this.roundCardEl.classList.add('is-blue');
} else if (cardTone === 'red') {
this.roundCardEl.classList.add('is-red');
} else { this.roundCardEl.classList.add('is-draw'); }
if (this.isMatchOver) {
this.roundOverEl.classList.add('is-match-end');
this.roundCardEl.classList.add('is-match-win');
const matchWinner = this.blueScore > this.redScore ? 'BLUE' : 'RED';
this.roundBadgeEl.textContent = this.isSuddenDeath
? 'SUDDEN DEATH CHAMPION'
: 'BEST OF 5 CHAMPION';
        this.roundTitleEl.textContent = `${matchWinner} WINS! (${this.blueScore} – ${this.redScore})`;
this.roundSubtitleEl.textContent = outcome.title;
this.populateMatchStats();
if (this.matchStatsEl) this.matchStatsEl.hidden = false;
this.playAgainBtnEl.hidden = true;
if (this.suddenDeathBtnEl) this.suddenDeathBtnEl.hidden = true;
this.newMatchBtnEl.hidden = false;
} else if (this.isMatchTied) {
this.roundOverEl.classList.add('is-match-end');
        this.roundBadgeEl.textContent = `${CONFIG.MATCH.maxRounds} ROUNDS COMPLETE`;
this.roundTitleEl.textContent = 'MATCH TIED!';
        this.roundSubtitleEl.textContent = `FINAL SCORE ${this.blueScore} – ${this.redScore}  •  PLAY TIE-BREAKER?`;
this.populateMatchStats();
if (this.matchStatsEl) this.matchStatsEl.hidden = false;
this.playAgainBtnEl.hidden = true;
if (this.suddenDeathBtnEl) this.suddenDeathBtnEl.hidden = false;
this.newMatchBtnEl.hidden = false;
} else {
if (this.matchStatsEl) this.matchStatsEl.hidden = true;
if (this.suddenDeathBtnEl) this.suddenDeathBtnEl.hidden = true;
this.playAgainBtnEl.hidden = false;
this.newMatchBtnEl.hidden = false;
if (outcome.winner === 'draw') {
this.roundBadgeEl.textContent = 'ROUND DRAW';
this.roundTitleEl.textContent = 'ROUND DRAW!';
          this.roundSubtitleEl.textContent = `${outcome.title}  •  0 POINTS AWARDED`;
} else {
const wName = outcome.winner === 'blue' ? 'BLUE' : 'RED';
          this.roundBadgeEl.textContent = `ROUND ${this.currentRound} / ${CONFIG.MATCH.maxRounds} COMPLETE`;
          this.roundTitleEl.textContent = `${wName} WINS ROUND ${this.currentRound}!`;
this.roundSubtitleEl.textContent = outcome.title;
}
}
const roundReward = this.isMatchOver || this.isMatchTied
? this.lastMatchCoinReward || this.lastRoundCoinReward
: this.lastRoundCoinReward;
this.renderWinnerCoinBadge(this.roundCoinBadgeEl, roundReward);
this.roundOverEl.hidden = false;
}
awardRoundPoint(winner) {
if (winner === 'blue') {
this.blueScore += 1;
this.triggerScorePop(this.blueScoreEl);
} else if (winner === 'red') {
this.redScore += 1;
this.triggerScorePop(this.redScoreEl);
}
if (this.blueScore >= CONFIG.MATCH.targetScore || this.redScore >= CONFIG.MATCH.targetScore
) {
this.isMatchOver = true;
this.isMatchTied = false;
} else if (this.isSuddenDeath) {
if (winner === 'blue' || winner === 'red') {
this.isMatchOver = true;
this.isMatchTied = false;
} else {
this.isMatchTied = true;
this.isMatchOver = false;
}
} else if (this.currentRound >= CONFIG.MATCH.maxRounds) {
if (this.blueScore === this.redScore) {
this.isMatchTied = true;
this.isMatchOver = false;
} else {
this.isMatchOver = true;
this.isMatchTied = false;
}
}
this.syncScoreHud();
const roundCoins = winner === 'blue' ? CONFIG.REWARDS.roundWinCoins : 0;
if (this.isMatchOver) {
const matchWinner = this.blueScore >= this.redScore ? 'blue' : 'red';
this.recordMatchOutcome(matchWinner);
if (!this.matchCoinsAwarded) {
this.matchCoinsAwarded = true;
const finishBonus = CONFIG.REWARDS.matchCompleteCoins;
const winBonus = matchWinner === 'blue' ? CONFIG.REWARDS.matchWinBonusCoins : 0;
const total = roundCoins + finishBonus + winBonus;
const reason = matchWinner === 'blue'
? roundCoins > 0
                ? `ROUND +${roundCoins} • MATCH WIN +${winBonus} • FINISH +${finishBonus}`
                : `MATCH WIN +${winBonus} • FINISH +${finishBonus}`
              : `MATCH COMPLETE +${finishBonus}`;
this.lastRoundCoinReward = { amount: total, detail: reason };
this.lastMatchCoinReward = { amount: total, detail: reason };
this.awardCoins(total, reason);
}
} else if (roundCoins > 0) {
this.lastRoundCoinReward = { amount: roundCoins, detail: 'ROUND WIN' };
this.awardCoins(roundCoins, 'ROUND WIN');
} else { this.lastRoundCoinReward = null; }
if (this.redControlMode === RED_CONTROLLER.AI) {
if (winner === 'blue') {
this.winStreak += 1;
let isNewBest = false;
if (this.winStreak > this.bestStreak) {
this.bestStreak = this.winStreak;
writeStorageString(CONFIG.STORAGE.bestStreakKey, String(this.bestStreak));
isNewBest = true;
}
this.syncStreakHud();
this.triggerScorePop(this.winStreakEl);
if (isNewBest) { this.triggerScorePop(this.bestStreakEl); }
} else if (winner === 'red') {
this.winStreak = 0;
this.syncStreakHud();
}
}
}
triggerScorePop(el) {
el.classList.remove('is-scored');
void el.offsetWidth;
el.classList.add('is-scored');
}
triggerSlowMoFinish(outcome, impactX, impactY) {
const bounds = this.arena.bounds;
this.pendingOutcome = outcome;
this.slowMoShouldZoom = Boolean(this.isMatchOver || this.isMatchTied);
this.slowMoTimer = this.slowMoShouldZoom
? CONFIG.FINISH.slowMoDuration
: CONFIG.FINISH.normalFinishDuration;
this.cameraCenterBlend = 0;
this.cameraFocusX = clamp(lerp(bounds.centerX, impactX, 0.62), bounds.left + 60, bounds.right - 60);
this.cameraFocusY = clamp(lerp(bounds.centerY, impactY, 0.62), bounds.top + 60, bounds.bottom - 60);
this.state = 'slow_mo';
if (!this.slowMoShouldZoom) { this.sound.playShortCheerBurst(0.75); }
this.syncPlayButtonHud();
}
enterCelebration(outcome) {
const bounds = this.arena.bounds;
const vw = this.arena.viewportWidth || window.innerWidth;
const vh = this.arena.viewportHeight || window.innerHeight;
this.weapons.clear();
this.powerUps.clear();
this.activeEvent = null;
if (this.isMatchTied) {
const startBoxHalf = this.dangerBox.computeTargetSize(bounds.minDim) * 0.5;
const bTie = (this.arena.spawns && this.arena.spawns.blue) || {
x: (bounds.left + (bounds.centerX - startBoxHalf)) * 0.5, y: bounds.centerY, angle: -Math.PI / 2, };
const rTie = (this.arena.spawns && this.arena.spawns.red) || {
x: ((bounds.centerX + startBoxHalf) + bounds.right) * 0.5, y: bounds.centerY, angle: Math.PI / 2, };
if (!this.blueCar.alive) {
this.blueCar.reset(bTie.x, bTie.y, bTie.angle);
this.blueCar.beginTrail();
}
if (!this.redCar.alive) {
this.redCar.reset(rTie.x, rTie.y, rTie.angle);
this.redCar.beginTrail();
}
this.celebrationColors = ['#00e5ff', '#ff2a55', '#ffd166', '#d4dce8', '#ffffff'];
this.effects.spawnVictoryConfetti(this.blueCar.x, this.blueCar.y, CAR_PALETTES.blue, 28);
this.effects.spawnVictoryConfetti(this.redCar.x, this.redCar.y, CAR_PALETTES.red, 28);
} else {
const matchWinnerId = outcome && (outcome.winner === 'blue' || outcome.winner === 'red')
? outcome.winner
: this.blueScore >= this.redScore
? 'blue'
: 'red';
const winnerCar = matchWinnerId === 'blue' ? this.blueCar : this.redCar;
const loserCar = matchWinnerId === 'blue' ? this.redCar : this.blueCar;
loserCar.alive = false;
winnerCar.alive = true;
if (winnerCar.trail.length === 0) { winnerCar.beginTrail(); }
this.celebrationColors = matchWinnerId === 'blue'
? ['#00e5ff', '#72f3ff', '#ffffff', '#ffd166', '#d4dce8']
: ['#ff2a55', '#ff708e', '#ffffff', '#ffd166', '#d4dce8'];
this.effects.spawnVictoryConfetti(winnerCar.x, winnerCar.y, winnerCar.palette, 48);
}
this.effects.seedCelebrationStrips(vw, vh, this.celebrationColors, 100);
this.state = 'celebration';
this.celebrationTimer = CONFIG.FINISH.celebrationDuration;
this.celebrationElapsed = 0;
this.celebExitCheerPlayed = false;
this.celebPopperPlayed = false;
this.celebShutterPlayed = false;
this.confettiBurstTimer = 0;
this.lastCelebSecondShown = null;
this.sound.playMatchVictory();
this.sound.setStadiumAmbienceActive(true, 0.85);
this.hideCelebrationBanner();
this.hideRoundOverOverlay();
this.syncPlayButtonHud();
}
getCelebrationRedSteer() {
if (this.redControlMode === RED_CONTROLLER.LOCAL_2P) {
const left = this.pressedKeys.has('ArrowLeft');
const right = this.pressedKeys.has('ArrowRight');
return (right ? 1 : 0) - (left ? 1 : 0);
}
const bounds = this.arena.bounds;
const wallMargin = Math.min(bounds.width, bounds.height) * 0.16;
const nearEdge = this.redCar.x < bounds.left + wallMargin || this.redCar.x > bounds.right - wallMargin || this.redCar.y < bounds.top + wallMargin || this.redCar.y > bounds.bottom - wallMargin;
if (nearEdge) {
const desired = Math.atan2(bounds.centerY - this.redCar.y, bounds.centerX - this.redCar.x);
const diff = normalizeAngle(desired - this.redCar.headingAngle);
return clamp(diff * 1.8, -1, 1);
}
return Math.sin(this.celebrationElapsed * 1.6) * 0.72;
}
enterRoundOver(outcome) {
this.hideCelebrationBanner();
this.state = 'round_over';
this.pendingOutcome = null;
this.showRoundOverOverlay(outcome);
this.syncPlayButtonHud();
}
syncScoreHud() {
this.blueScoreEl.textContent = String(this.blueScore);
this.redScoreEl.textContent = String(this.redScore);
for (let i = 0; i < this.blueDotEls.length; i++) {
this.blueDotEls[i].classList.toggle('is-lit', i < this.blueScore);
}
for (let i = 0; i < this.redDotEls.length; i++) {
this.redDotEls[i].classList.toggle('is-lit', i < this.redScore);
}
if (this.roundLabelEl) {
this.roundLabelEl.textContent = this.isSuddenDeath
? 'SUDDEN DEATH'
          : `ROUND ${Math.min(this.currentRound, CONFIG.MATCH.maxRounds)} / ${CONFIG.MATCH.maxRounds}`;
}
}
syncStreakHud() {
this.winStreakEl.textContent = String(this.winStreak);
this.bestStreakEl.textContent = String(this.bestStreak);
}
buildArsenalSignature(car) {
const turboOn = car.turboTimer > 0 ? 1 : 0;
const modeFlag = this.redControlMode === RED_CONTROLLER.LOCAL_2P ? '2p' : 'ai';
      return `${modeFlag}|${car.hasShield ? 1 : 0}|${turboOn}|${car.rocketVariant || ''}|${car.bombAmmo}`;
}
renderArsenalContainer(el, car) {
const badges = [];
const isBlue = car.palette.id === 'blue';
const is2P = this.redControlMode === RED_CONTROLLER.LOCAL_2P;
const keyTag = isBlue ? '[SPACE]' : is2P ? '[SHIFT]' : '';
if (car.hasShield) { badges.push('<span class="arsenal-badge arsenal-badge--shield">SHIELD</span>'); }
if (car.turboTimer > 0) { badges.push('<span class="arsenal-badge arsenal-badge--turbo">TURBO</span>'); }
if (car.rocketVariant) {
const label = car.rocketVariant === 'arrow'
? 'ROCKET'
: car.rocketVariant === 'triple'
? 'TRIPLE'
: 'HOMING';
        const prefix = keyTag ? `${keyTag} ` : '';
        badges.push(`<span class="arsenal-badge arsenal-badge--rocket">${prefix}${label}</span>`);
}
if (car.bombAmmo > 0) {
        const suffix = car.bombAmmo > 1 ? ` ×${car.bombAmmo}` : '';
        const prefix = !car.rocketVariant && keyTag ? `${keyTag} ` : '';
        badges.push(`<span class="arsenal-badge arsenal-badge--bomb">${prefix}BOMB${suffix}</span>`);
}
el.innerHTML = badges.join('');
}
syncArsenalHud(force = false) {
const blueSig = this.buildArsenalSignature(this.blueCar);
if (force || blueSig !== this.lastBlueArsenalSig) {
this.lastBlueArsenalSig = blueSig;
this.renderArsenalContainer(this.blueArsenalEl, this.blueCar);
}
const redSig = this.buildArsenalSignature(this.redCar);
if (force || redSig !== this.lastRedArsenalSig) {
this.lastRedArsenalSig = redSig;
this.renderArsenalContainer(this.redArsenalEl, this.redCar);
}
}
syncTimerHud() {
const formatted = formatTime(this.roundTimeRemaining);
if (formatted !== this.lastDisplayedTimer) {
this.timerEl.textContent = formatted;
this.lastDisplayedTimer = formatted;
}
const isWarning = this.state === 'active' && this.isOvertime;
this.timerEl.classList.toggle('is-warning', isWarning);
if (this.timerWrapEl) { this.timerWrapEl.classList.toggle('is-overtime', isWarning); }
}
syncPlayButtonHud() {
const isRunning = this.state === 'active' || this.state === 'cutscene' || this.state === 'intro' || this.state === 'slow_mo' || this.state === 'celebration';
this.playBtnEl.classList.toggle('is-active', isRunning);
this.playLabelEl.textContent = isRunning ? 'RESET' : 'PLAY';
this.playBtnEl.setAttribute('aria-label', isRunning ? 'Reset round' : 'Start round');
}
getBlueSteerInput() {
const useArrowsForBlue = this.redControlMode === RED_CONTROLLER.AI;
const left = this.pressedKeys.has('KeyA') || (useArrowsForBlue && this.pressedKeys.has('ArrowLeft'));
const right = this.pressedKeys.has('KeyD') || (useArrowsForBlue && this.pressedKeys.has('ArrowRight'));
return (right ? 1 : 0) - (left ? 1 : 0);
}
getRedDecision(dt) {
if (this.redControlMode === RED_CONTROLLER.AI) {
const isOverdrive = this.activeEvent && this.activeEvent.type === 'overdrive';
return this.redAI.update(dt, this.redCar, this.blueCar, this.dangerBox, this.arena.bounds, this.roundElapsed, this.powerUps, this.weapons, isOverdrive, this.arena);
}
const left = this.pressedKeys.has('ArrowLeft');
const right = this.pressedKeys.has('ArrowRight');
return {
steer: (right ? 1 : 0) - (left ? 1 : 0), fireRocket: false, dropBomb: false, };
}
updateEvents(dt) {
if (this.activeEvent) {
this.activeEvent.remaining -= dt;
if (this.activeEvent.remaining <= 0) { this.activeEvent = null; }
}
this.nextEventTimer -= dt;
if (this.nextEventTimer <= 0) {
this.nextEventTimer = CONFIG.EVENTS.interval;
const type = this.eventCycle % 2 === 0 ? 'overdrive' : 'surge';
this.eventCycle += 1;
if (type === 'overdrive') {
this.activeEvent = {
type: 'overdrive', label: 'OVERDRIVE!', detail: '+20% SPEED', remaining: CONFIG.EVENTS.duration, duration: CONFIG.EVENTS.duration, color: '#ff9f1c', };
} else {
this.activeEvent = {
type: 'surge', label: 'POWER SURGE!', detail: 'EXTRA PICKUPS', remaining: CONFIG.EVENTS.duration, duration: CONFIG.EVENTS.duration, color: '#38f8b0', };
this.powerUps.spawnSurgeBurst(this.arena.bounds, this.dangerBox, this.blueCar, this.redCar, CONFIG.EVENTS.surgeBonusSpawns, this.arena);
}
this.sound.playEventTrigger(type);
}
}
handlePowerUpPickups() {
for (const car of [this.blueCar, this.redCar]) {
const picked = this.powerUps.consumeForCar(car, this.arena.bounds.minDim, this.effects);
if (!picked) continue;
const meta = POWERUP_META[picked.type] || POWERUP_META.shield;
this.effects.spawnPickupBurst(picked.x, picked.y, meta.color);
this.sound.playPowerupPickup();
if (picked.type === 'shield') {
car.shieldTimer = CONFIG.POWERUPS.shieldDuration;
car.shieldInvulnTimer = 0;
car.hazardImmunityTimer = 0;
this.effects.spawnShieldActivate(car.x, car.y, car.palette);
this.effects.spawnFloatingBadge(car.x, car.y, 'SHIELD', meta.color);
} else if (picked.type === 'turbo') {
car.turboTimer = CONFIG.POWERUPS.turboDuration;
this.sound.playTurboBoost();
this.sound.playShortCheerBurst(0.45);
this.effects.spawnGridRipple(car.x, car.y, meta.color, 130);
this.effects.spawnFloatingBadge(car.x, car.y, 'TURBO', meta.color);
} else if (picked.type === 'rocket' && !car.hasActiveSkill()) {
const variant = ROCKET_VARIANTS[Math.floor(Math.random() * ROCKET_VARIANTS.length)];
car.rocketVariant = variant;
this.effects.spawnFloatingBadge(car.x, car.y,
            `ROCKET: ${variant.toUpperCase()}`,
meta.color);
} else if (picked.type === 'bomb' && !car.hasActiveSkill()) {
car.bombAmmo = Math.min(CONFIG.WEAPONS.bombMaxAmmo, car.bombAmmo + 1);
this.effects.spawnFloatingBadge(car.x, car.y, 'BOMB READY', meta.color);
}
this.syncArsenalHud();
}
}
findFirstTrailCrossing(car, opponent) {
if (!car.alive || !opponent.alive) return null;
const activeSegments = opponent.getActiveTrailSegments();
if (activeSegments.length === 0) return null;
const p1x = car.prevX;
const p1y = car.prevY;
const p2x = car.x;
const p2y = car.y;
let bestHit = null;
for (const seg of activeSegments) {
const hit = segmentIntersection(p1x, p1y, p2x, p2y, seg.x1, seg.y1, seg.x2, seg.y2);
if (hit && (!bestHit || hit.t < bestHit.t)) { bestHit = hit; }
}
return bestHit;
}
checkDangerBoxHit(car) {
if (!car.alive || car.shieldInvulnTimer > 0 || car.hazardImmunityTimer > 0 || car.dangerDeflectCooldown > 0
) {
return null;
}
const bounds = this.arena.bounds;
const dangerShape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
const hullCircles = car.getHullCircles(bounds.minDim);
for (const circle of hullCircles) {
const hit = checkCircleVsDangerShape(circle.cx, circle.cy, circle.r, dangerShape, bounds.centerX, bounds.centerY, this.dangerBox.size);
if (hit) { return hit; }
}
return null;
}
shatterCarShield(car, impactX, impactY, opts = {}) {
if (!car.hasShield) return false;
car.shieldTimer = 0;
const hazardImmunity = opts.hazardImmunity || 0;
const invulnDuration = opts.invulnDuration || 0;
if (hazardImmunity > 0) { car.hazardImmunityTimer = Math.max(car.hazardImmunityTimer, hazardImmunity); }
if (invulnDuration > 0) { car.shieldInvulnTimer = Math.max(car.shieldInvulnTimer, invulnDuration); }
this.matchStats[car.palette.id].shieldsBroken += 1;
this.effects.spawnShieldShatter(impactX, impactY, car.palette);
this.effects.spawnGridRipple(impactX, impactY, '#00e5ff', 145);
      this.effects.pushActionFeed(`${car.palette.label} SHIELD SHATTERED`, '#00e5ff');
this.sound.playShieldShatter();
this.sound.playShortCheerBurst(0.55);
this.syncArsenalHud();
return true;
}
applyOutwardImpulse(car, nx, ny, minNormalRatio = 0.55) {
const bounds = this.arena.bounds;
const isOverdrive = this.activeEvent && this.activeEvent.type === 'overdrive';
const speed = car.getEffectiveSpeed(bounds.minDim, isOverdrive);
car.prevX = car.x;
car.prevY = car.y;
let vx = Math.cos(car.travelAngle) * speed;
let vy = Math.sin(car.travelAngle) * speed;
const dot = vx * nx + vy * ny;
if (dot < 0) {
vx -= 2 * dot * nx;
vy -= 2 * dot * ny;
}
const outDot = vx * nx + vy * ny;
const minOut = speed * minNormalRatio;
if (outDot < minOut) {
vx += (minOut - outDot) * nx;
vy += (minOut - outDot) * ny;
}
car.travelAngle = Math.atan2(vy, vx);
car.headingAngle = car.travelAngle;
car.angularVelocity = 0;
car.trailCutGraceTimer = Math.max(car.trailCutGraceTimer, CONFIG.COLLISION.trailCutGraceDuration);
car.pushTrailPoint(true);
}
bounceCarOffDangerZone(car) {
const bounds = this.arena.bounds;
const { length: L } = Car.getDimensions(bounds.minDim);
const margin = L * 0.5;
const shape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
const info = pointToDangerShapeDistance(car.x, car.y, shape, bounds.centerX, bounds.centerY, this.dangerBox.size);
let nx = info.inside ? info.closestX - car.x : car.x - info.closestX;
let ny = info.inside ? info.closestY - car.y : car.y - info.closestY;
let len = Math.hypot(nx, ny);
if (len < 1e-4) {
nx = car.x - bounds.centerX;
ny = car.y - bounds.centerY;
len = Math.hypot(nx, ny);
}
if (len < 1e-4) {
nx = -Math.cos(car.travelAngle);
ny = -Math.sin(car.travelAngle);
} else {
nx /= len;
ny /= len;
}
const clearDist = L * 0.54 + 14;
car.x = clamp(info.closestX + nx * clearDist, bounds.left + margin, bounds.right - margin);
car.y = clamp(info.closestY + ny * clearDist, bounds.top + margin, bounds.bottom - margin);
this.applyOutwardImpulse(car, nx, ny, 0.58);
}
applyMinorBombKnockback(car, sourceX, sourceY, nudgeDist) {
const bounds = this.arena.bounds;
const { length: L } = Car.getDimensions(bounds.minDim);
const margin = L * 0.5;
let nx = car.x - sourceX;
let ny = car.y - sourceY;
let len = Math.hypot(nx, ny);
if (len < 1e-4) {
nx = -Math.cos(car.travelAngle);
ny = -Math.sin(car.travelAngle);
} else {
nx /= len;
ny /= len;
}
car.x = clamp(car.x + nx * nudgeDist, bounds.left + margin, bounds.right - margin);
car.y = clamp(car.y + ny * nudgeDist, bounds.top + margin, bounds.bottom - margin);
const shape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
if (isPointInDangerReserveZone(car.x, car.y, L * 0.38 + 8, shape, bounds.centerX, bounds.centerY, this.dangerBox.size)
) {
const info = pointToDangerShapeDistance(car.x, car.y, shape, bounds.centerX, bounds.centerY, this.dangerBox.size);
let dnx = info.inside ? info.closestX - car.x : car.x - info.closestX;
let dny = info.inside ? info.closestY - car.y : car.y - info.closestY;
let dLen = Math.hypot(dnx, dny);
if (dLen < 1e-4) {
dnx = car.x - bounds.centerX;
dny = car.y - bounds.centerY;
dLen = Math.hypot(dnx, dny) || 1;
}
car.x = clamp(info.closestX + (dnx / dLen) * (L * 0.44 + 10), bounds.left + margin, bounds.right - margin);
car.y = clamp(info.closestY + (dny / dLen) * (L * 0.44 + 10), bounds.top + margin, bounds.bottom - margin);
}
this.applyOutwardImpulse(car, nx, ny, 0.34);
}
getAmbientLobbySteer(car, phaseOffset = 0) {
const bounds = this.arena.bounds;
const { length: carLen } = Car.getDimensions(bounds.minDim);
const maxRange = clamp(bounds.minDim * 0.34, 115, 240);
const dangerShape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
const dangerPad = carLen * 0.65 + 18;
const wallPad = carLen * 0.5 + 16;
const obsPad = carLen * 0.45 + 10;
const sampleRay = (offsetAngle) => {
const a = car.headingAngle + offsetAngle;
const dx = Math.cos(a);
const dy = Math.sin(a);
let best = maxRange;
const tx = dx > 1e-8
? (bounds.right - wallPad - car.x) / dx
: dx < -1e-8
? (bounds.left + wallPad - car.x) / dx
: maxRange;
const ty = dy > 1e-8
? (bounds.bottom - wallPad - car.y) / dy
: dy < -1e-8
? (bounds.top + wallPad - car.y) / dy
: maxRange;
best = Math.min(best, clamp(Math.min(tx, ty), 0, maxRange));
const dHit = rayDangerShapeIntersection(car.x, car.y, dx, dy, dangerShape, bounds.centerX, bounds.centerY, this.dangerBox.size, best, dangerPad);
if (dHit !== null && dHit < best) best = dHit;
for (const b of this.arena.barriers) {
const bHit = rayAABBIntersection(car.x, car.y, dx, dy, b.x - obsPad, b.y - obsPad, b.x + b.w + obsPad, b.y + b.h + obsPad, best);
if (bHit !== null && bHit < best) best = bHit;
}
for (const p of this.arena.pillars) {
const pHit = rayCircleIntersection(car.x, car.y, dx, dy, p.x, p.y, p.radius + obsPad, best);
if (pHit !== null && pHit < best) best = pHit;
}
for (const ap of this.arena.angledPillars) {
const rSq = (ap.radius + obsPad) ** 2;
for (let sd = 20; sd <= best; sd += 24) {
if (pointToSegmentDistSq(car.x + dx * sd, car.y + dy * sd, ap.ax, ap.ay, ap.bx, ap.by) <= rSq) {
best = sd;
break;
}
}
}
return best;
};
const distC = sampleRay(0);
const distL = sampleRay(-0.62);
const distR = sampleRay(0.62);
if (distC < maxRange * 0.72 || distL < maxRange * 0.55 || distR < maxRange * 0.55) { return distL >= distR ? -0.88 : 0.88; }
const cruiseBias = Math.sin(this.arena.sceneryTime * 0.75 + phaseOffset) * 0.24;
return cruiseBias;
}
handleArenaInteractions(isCelebration = false, isLobbyIdle = false) {
const bounds = this.arena.bounds;
const { width: W, length: L } = Car.getDimensions(bounds.minDim);
const carRadius = W * 0.42;
const wallMargin = L * 0.5;
const quietMode = isCelebration || isLobbyIdle;
const applySurfaceBounce = (car, nx, ny, pushX, pushY, padRadius = 1.5) => {
car.x = clamp(pushX + nx * padRadius, bounds.left + wallMargin, bounds.right - wallMargin);
car.y = clamp(pushY + ny * padRadius, bounds.top + wallMargin, bounds.bottom - wallMargin);
const vx = Math.cos(car.travelAngle);
const vy = Math.sin(car.travelAngle);
const dot = vx * nx + vy * ny;
if (dot < 0) {
const rx = vx - 2 * dot * nx;
const ry = vy - 2 * dot * ny;
car.travelAngle = Math.atan2(ry, rx);
car.headingAngle = normalizeAngle(car.travelAngle);
}
car.wallFlash = 1.0;
car.trailCutGraceTimer = Math.max(car.trailCutGraceTimer, CONFIG.COLLISION.trailCutGraceDuration);
car.pushTrailPoint(true);
};
for (const car of [this.blueCar, this.redCar]) {
if (!car || !car.alive) continue;
if (isLobbyIdle) {
const dangerShape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
const hit = checkCircleVsDangerShape(car.x, car.y, carRadius + 8, dangerShape, bounds.centerX, bounds.centerY, this.dangerBox.size);
if (hit) {
let nx = car.x - hit.x;
let ny = car.y - hit.y;
const d = Math.hypot(nx, ny);
if (d < 1e-4) {
nx = car.x - bounds.centerX;
ny = car.y - bounds.centerY;
const cLen = Math.hypot(nx, ny) || 1;
nx /= cLen;
ny /= cLen;
} else {
nx /= d;
ny /= d;
}
applySurfaceBounce(car, nx, ny, hit.x + nx * carRadius, hit.y + ny * carRadius);
}
}
for (const p of this.arena.pillars) {
const dx = car.x - p.x;
const dy = car.y - p.y;
const minDist = p.radius + carRadius;
const dist = Math.hypot(dx, dy);
if (dist >= minDist) continue;
const nx = dist > 1e-4 ? dx / dist : -Math.cos(car.travelAngle);
const ny = dist > 1e-4 ? dy / dist : -Math.sin(car.travelAngle);
applySurfaceBounce(car, nx, ny, p.x + nx * minDist, p.y + ny * minDist);
if (p.flash <= 0.35) {
p.flash = 1.0;
if (!isLobbyIdle) {
this.effects.spawnGridRipple(p.x, p.y, p.color || '#00e5ff', p.radius * 3.8);
this.effects.spawnWallSparks(p.x + nx * p.radius, p.y + ny * p.radius, nx, ny, car.palette.neon);
this.sound.playPillarBounce();
}
}
}
for (const ap of this.arena.angledPillars) {
const abx = ap.bx - ap.ax;
const aby = ap.by - ap.ay;
const lenSq = abx * abx + aby * aby;
const tSeg = lenSq > 1e-6 ? clamp(((car.x - ap.ax) * abx + (car.y - ap.ay) * aby) / lenSq, 0, 1) : 0;
const cx = ap.ax + tSeg * abx;
const cy = ap.ay + tSeg * aby;
const dx = car.x - cx;
const dy = car.y - cy;
const minDist = ap.radius + carRadius;
const dist = Math.hypot(dx, dy);
if (dist >= minDist) continue;
const perpLen = Math.hypot(-aby, abx) || 1;
const nx = dist > 1e-4 ? dx / dist : -aby / perpLen;
const ny = dist > 1e-4 ? dy / dist : abx / perpLen;
applySurfaceBounce(car, nx, ny, cx + nx * minDist, cy + ny * minDist);
if (ap.flash <= 0.35) {
ap.flash = 1.0;
if (!isLobbyIdle) {
this.effects.spawnGridRipple(cx, cy, ap.color || '#ff4ecd', ap.radius * 4.5);
this.effects.spawnWallSparks(cx + nx * ap.radius, cy + ny * ap.radius, nx, ny, car.palette.neon);
this.sound.playPillarBounce();
}
}
}
for (const b of this.arena.barriers) {
const hit = checkCircleAABB(car.x, car.y, carRadius, b.x, b.y, b.x + b.w, b.y + b.h);
if (!hit) continue;
let nx = car.x - hit.x;
let ny = car.y - hit.y;
const dist = Math.hypot(nx, ny);
let surfaceX = hit.x;
let surfaceY = hit.y;
if (dist < 1e-4) {
const dLeft = Math.abs(car.x - b.x);
const dRight = Math.abs(b.x + b.w - car.x);
const dTop = Math.abs(car.y - b.y);
const dBottom = Math.abs(b.y + b.h - car.y);
const m = Math.min(dLeft, dRight, dTop, dBottom);
if (m === dTop) {
nx = 0;
ny = -1;
surfaceY = b.y;
} else if (m === dBottom) {
nx = 0;
ny = 1;
surfaceY = b.y + b.h;
} else if (m === dLeft) {
nx = -1;
ny = 0;
surfaceX = b.x;
} else {
nx = 1;
ny = 0;
surfaceX = b.x + b.w;
}
} else {
nx /= dist;
ny /= dist;
}
applySurfaceBounce(car, nx, ny, surfaceX + nx * carRadius, surfaceY + ny * carRadius);
if (b.flash <= 0.35) {
b.flash = 1.0;
if (!isLobbyIdle) {
this.effects.spawnGridRipple(surfaceX, surfaceY, b.color || '#7dd3fc', 72);
this.effects.spawnWallSparks(surfaceX, surfaceY, nx, ny, car.palette.neon);
this.sound.playPillarBounce();
}
}
}
for (const pad of this.arena.boostPads) {
if (car.boostPadCooldown > 0) continue;
const dx = car.x - pad.x;
const dy = car.y - pad.y;
const hitDist = pad.radius + carRadius * 0.65;
if (dx * dx + dy * dy > hitDist * hitDist) continue;
car.boostPadTimer = CONFIG.ARENA.boostPadDuration;
car.boostPadCooldown = CONFIG.ARENA.boostPadCooldown;
pad.flash = 1.0;
if (!isLobbyIdle) {
this.effects.spawnGridRipple(pad.x, pad.y, '#38f8b0', pad.radius * 4.4);
this.effects.spawnPickupBurst(pad.x, pad.y, '#38f8b0');
this.effects.spawnFloatingBadge(car.x, car.y, 'BOOST PAD!', '#38f8b0');
this.sound.playBoostPad();
this.sound.playShortCheerBurst(0.52);
}
if (!quietMode) {
            this.effects.pushActionFeed(`${car.palette.label} HIT BOOST PAD`, '#38f8b0');
}
break;
}
for (const puddle of this.arena.puddles) {
if (car.puddleSplashCooldown > 0) break;
const dx = car.x - puddle.x;
const dy = car.y - puddle.y;
const cosA = Math.cos(-puddle.angle);
const sinA = Math.sin(-puddle.angle);
const lx = dx * cosA - dy * sinA;
const ly = dx * sinA + dy * cosA;
const normDistSq = (lx * lx) / Math.max(1, puddle.rx * puddle.rx) + (ly * ly) / Math.max(1, puddle.ry * puddle.ry);
if (normDistSq <= 1.15) {
car.puddleSplashCooldown = 0.24;
if (!isLobbyIdle) {
this.effects.spawnWaterRipple(car.x, car.y, puddle.rx * 0.95);
this.effects.spawnWaterSplash(car.x, car.y);
}
break;
}
}
}
}
checkRocketVsCar(rocket, targetCar) {
if (!targetCar.alive || rocket.owner === targetCar.palette.id) return false;
const circles = targetCar.getHullCircles(this.arena.bounds.minDim);
const rRad = CONFIG.WEAPONS.rocketRadius;
for (const c of circles) {
const hitSeg = pointToSegmentDistSq(c.cx, c.cy, rocket.prevX, rocket.prevY, rocket.x, rocket.y);
const radSum = c.r + rRad;
if (hitSeg <= radSum * radSum) { return true; }
}
return false;
}
resolveRoundElimination({
winner, outcome, impactX, impactY, eliminatedCars = [], onCommit = null, }) {
if (this.state !== 'active' || this.roundResolved) { return false; }
this.roundResolved = true;
for (const car of eliminatedCars) {
if (car) { car.alive = false; }
}
if (onCommit) { onCommit(); }
this.awardRoundPoint(winner);
this.triggerSlowMoFinish(outcome, impactX, impactY);
return true;
}
evaluateWeaponHits() {
if (this.state !== 'active' || this.roundResolved) return true;
const { length: L, width: W } = Car.getDimensions(this.arena.bounds.minDim);
const forgivingMineCarRad = W * (0.44 * CONFIG.COLLISION.hitboxScale);
for (let i = this.weapons.rockets.length - 1; i >= 0; i--) {
const r = this.weapons.rockets[i];
const target = r.owner === 'blue' ? this.redCar : this.blueCar;
if (!this.checkRocketVsCar(r, target)) continue;
this.weapons.rockets.splice(i, 1);
if (target.hasShield) {
this.matchStats[r.owner].rocketsHit += 1;
this.effects.spawnScorchMark(r.x, r.y, 26, '#ffb703');
this.effects.spawnRocketImpact(r.x, r.y, r.palette);
this.shatterCarShield(target, r.x, r.y, {
invulnDuration: CONFIG.POWERUPS.shieldInvulnDuration, });
continue;
}
if (target.shieldInvulnTimer > 0) {
this.effects.spawnShieldDeflect(r.x, r.y, target.palette);
this.sound.playShieldDeflect();
continue;
}
const impactX = target.x;
const impactY = target.y;
const winner = r.owner;
return this.resolveRoundElimination({
winner, outcome: {
winner,
            badge: `ROCKET IMPACT (${r.variant.toUpperCase()})`,
title: winner === 'blue'
? 'BLUE WINS — ROCKET DESTROYED RED!'
: 'RED WINS — ROCKET DESTROYED BLUE!',
            subtitle: `${winner.toUpperCase()} +1 POINT`,
}, impactX, impactY, eliminatedCars: [target], onCommit: () => {
this.matchStats[r.owner].rocketsHit += 1;
this.effects.spawnScorchMark(impactX, impactY, 30, '#ffb703');
this.effects.spawnDangerBlast(impactX, impactY, target.palette);
this.sound.playDangerExplosion(); }, });
}
for (let i = this.weapons.mines.length - 1; i >= 0; i--) {
const m = this.weapons.mines[i];
const hitDist = m.radius + forgivingMineCarRad;
const triggeredCars = [];
for (const car of [this.blueCar, this.redCar]) {
if (!car.alive || this.roundResolved) continue;
const isOwner = car.palette.id === m.owner;
if (isOwner && m.age < m.grace) continue;
if (!isOwner && m.age < 0.08) continue;
const dx = car.x - m.x;
const dy = car.y - m.y;
if (dx * dx + dy * dy <= hitDist * hitDist) { triggeredCars.push(car); }
}
if (triggeredCars.length === 0) continue;
this.weapons.mines.splice(i, 1);
const vulnerableVictims = [];
const bombNudge = clamp(L * 0.28, 12, 20);
for (const car of triggeredCars) {
const isOwner = car.palette.id === m.owner;
if (car.hasShield) {
if (!isOwner) { this.matchStats[m.owner].bombsLanded += 1; }
this.applyMinorBombKnockback(car, m.x, m.y, bombNudge);
this.shatterCarShield(car, car.x, car.y, {
invulnDuration: CONFIG.POWERUPS.shieldInvulnDuration, });
} else if (car.shieldInvulnTimer > 0) {
this.effects.spawnShieldDeflect(m.x, m.y, car.palette);
this.sound.playShieldDeflect();
} else {
if (!isOwner) { this.matchStats[m.owner].bombsLanded += 1; }
vulnerableVictims.push(car);
}
}
if (vulnerableVictims.length === 0) {
this.effects.spawnBombBlast(m.x, m.y, m.radius, m.palette, false);
continue;
}
if (vulnerableVictims.length >= 2) {
return this.resolveRoundElimination({
winner: 'draw', outcome: {
winner: 'draw', badge: 'DOUBLE MINE BLAST', title: 'BOTH CAUGHT IN MINE BLAST — DRAW!', subtitle: '0 POINTS AWARDED', }, impactX: m.x, impactY: m.y, eliminatedCars: vulnerableVictims, onCommit: () => {
this.effects.spawnBombBlast(m.x, m.y, m.radius, m.palette, true);
this.sound.playDangerExplosion(); }, });
}
const victim = vulnerableVictims[0];
const winner = victim.palette.id === 'blue' ? 'red' : 'blue';
return this.resolveRoundElimination({
winner, outcome: {
winner, badge: 'MINE DETONATION',
            title: `${victim.palette.label} HIT MINE — ${winner.toUpperCase()} WINS!`,
            subtitle: `${winner.toUpperCase()} +1 POINT`,
}, impactX: m.x, impactY: m.y, eliminatedCars: [victim], onCommit: () => {
this.effects.spawnBombBlast(m.x, m.y, m.radius, victim.palette, true);
this.sound.playDangerExplosion(); }, });
}
return false;
}
evaluateNearMisses() {
if (this.roundElapsed < CONFIG.COLLISION.gracePeriod) return;
const bounds = this.arena.bounds;
const band = clamp(bounds.minDim * CONFIG.NEAR_MISS.bandRatio, CONFIG.NEAR_MISS.minBand, CONFIG.NEAR_MISS.maxBand);
const { width: W } = Car.getDimensions(bounds.minDim);
const carRadius = W * 0.42;
const dangerShape = this.dangerBox.shape || this.arena.mapConfig.dangerShape;
for (const car of [this.blueCar, this.redCar]) {
if (!car.alive || car.nearMissCooldown > 0) continue;
let closeShave = false;
const hullCircles = car.getHullCircles(bounds.minDim);
for (const c of hullCircles) {
const info = pointToDangerShapeDistance(c.cx, c.cy, dangerShape, bounds.centerX, bounds.centerY, this.dangerBox.size);
const clearance = info.inside ? -1 : info.dist - c.r;
if (clearance > 0 && clearance <= band) {
closeShave = true;
break;
}
}
if (!closeShave) {
for (const r of this.weapons.rockets) {
if (r.owner === car.palette.id) continue;
const clearance = Math.hypot(car.x - r.x, car.y - r.y) - (carRadius + CONFIG.WEAPONS.rocketRadius);
if (clearance > 0 && clearance <= band) {
closeShave = true;
break;
}
}
}
if (!closeShave) {
for (const m of this.weapons.mines) {
const isOwner = m.owner === car.palette.id;
if (isOwner && m.age < m.grace) continue;
if (!isOwner && m.age < 0.08) continue;
const clearance = Math.hypot(car.x - m.x, car.y - m.y) - (carRadius + m.radius);
if (clearance > 0 && clearance <= band) {
closeShave = true;
break;
}
}
}
if (closeShave) {
car.nearMissCooldown = CONFIG.NEAR_MISS.cooldown;
car.nearMissBoostTimer = CONFIG.NEAR_MISS.boostDuration;
this.matchStats[car.palette.id].closeCalls += 1;
this.effects.spawnFloatingBadge(car.x, car.y, 'CLOSE!', '#fff3b0');
this.effects.spawnNearMissSparks(car.x, car.y, car.palette);
          this.effects.pushActionFeed(`${car.palette.label} CLOSE CALL!`, '#fff3b0');
this.sound.playNearMiss();
this.sound.playShortCheerBurst(0.45);
}
}
}
resolveCarToCarCollision(isQuiet = false) {
const bCar = this.blueCar;
const rCar = this.redCar;
if (!bCar.alive || !rCar.alive) return false;
const bounds = this.arena.bounds;
const { length: L } = Car.getDimensions(bounds.minDim);
const bCircles = bCar.getHullCircles(bounds.minDim);
const rCircles = rCar.getHullCircles(bounds.minDim);
let maxOverlap = 0;
let hitB = null;
let hitR = null;
let hitDist = 0;
for (const cb of bCircles) {
for (const cr of rCircles) {
const dx = cr.cx - cb.cx;
const dy = cr.cy - cb.cy;
const minSum = cb.r + cr.r;
const dist = Math.hypot(dx, dy);
if (dist < minSum && minSum - dist > maxOverlap) {
maxOverlap = minSum - dist;
hitB = cb;
hitR = cr;
hitDist = dist;
}
}
}
if (!hitB || !hitR) return false;
let nx = hitR.cx - hitB.cx;
let ny = hitR.cy - hitB.cy;
let len = hitDist;
if (len < 1e-4) {
nx = rCar.x - bCar.x;
ny = rCar.y - bCar.y;
len = Math.hypot(nx, ny);
}
if (len < 1e-4) {
nx = Math.cos(bCar.travelAngle);
ny = Math.sin(bCar.travelAngle);
} else {
nx /= len;
ny /= len;
}
const wallMargin = L * 0.5;
const pushEach = maxOverlap * 0.5 + 1.8;
bCar.x = clamp(bCar.x - nx * pushEach, bounds.left + wallMargin, bounds.right - wallMargin);
bCar.y = clamp(bCar.y - ny * pushEach, bounds.top + wallMargin, bounds.bottom - wallMargin);
rCar.x = clamp(rCar.x + nx * pushEach, bounds.left + wallMargin, bounds.right - wallMargin);
rCar.y = clamp(rCar.y + ny * pushEach, bounds.top + wallMargin, bounds.bottom - wallMargin);
const isOverdrive = this.activeEvent && this.activeEvent.type === 'overdrive';
const sB = bCar.getEffectiveSpeed(bounds.minDim, isOverdrive);
const sR = rCar.getEffectiveSpeed(bounds.minDim, isOverdrive);
let vBx = Math.cos(bCar.travelAngle) * sB;
let vBy = Math.sin(bCar.travelAngle) * sB;
let vRx = Math.cos(rCar.travelAngle) * sR;
let vRy = Math.sin(rCar.travelAngle) * sR;
const relVn = (vBx - vRx) * nx + (vBy - vRy) * ny;
const minSeparate = (sB + sR) * 0.28;
const impulse = Math.max(relVn > 0 ? relVn * 0.92 : 0, minSeparate);
vBx -= impulse * nx;
vBy -= impulse * ny;
vRx += impulse * nx;
vRy += impulse * ny;
bCar.travelAngle = Math.hypot(vBx, vBy) > 1e-3 ? Math.atan2(vBy, vBx) : Math.atan2(-ny, -nx);
bCar.headingAngle = normalizeAngle(bCar.headingAngle + normalizeAngle(bCar.travelAngle - bCar.headingAngle) * 0.72);
bCar.angularVelocity *= 0.25;
rCar.travelAngle = Math.hypot(vRx, vRy) > 1e-3 ? Math.atan2(vRy, vRx) : Math.atan2(ny, nx);
rCar.headingAngle = normalizeAngle(rCar.headingAngle + normalizeAngle(rCar.travelAngle - rCar.headingAngle) * 0.72);
rCar.angularVelocity *= 0.25;
const bumpGrace = 0.16;
bCar.trailCutGraceTimer = Math.max(bCar.trailCutGraceTimer, bumpGrace);
rCar.trailCutGraceTimer = Math.max(rCar.trailCutGraceTimer, bumpGrace);
bCar.pushTrailPoint(true);
rCar.pushTrailPoint(true);
if (!isQuiet && bCar.carBumpCooldown <= 0 && rCar.carBumpCooldown <= 0) {
bCar.carBumpCooldown = 0.22;
rCar.carBumpCooldown = 0.22;
const midX = (hitB.cx + hitR.cx) * 0.5;
const midY = (hitB.cy + hitR.cy) * 0.5;
const hasShieldBump = bCar.hasShield || rCar.hasShield;
this.effects.spawnCarBumpSparks(midX, midY, nx, ny, hasShieldBump ? '#00e5ff' : '#ffe066');
this.sound.playCarBump(hasShieldBump);
}
return true;
}
evaluateCollisions() {
if (this.state !== 'active' || this.roundResolved) { return true; }
if (this.roundElapsed < CONFIG.COLLISION.gracePeriod) { return false; }
const blueCross = this.findFirstTrailCrossing(this.blueCar, this.redCar);
const redCross = this.findFirstTrailCrossing(this.redCar, this.blueCar);
let effectiveBlueCross = null;
if (blueCross) {
if (this.redCar.hasShield) {
if (this.redCar.trailDeflectCooldown <= 0) {
this.redCar.trailDeflectCooldown = CONFIG.POWERUPS.deflectFxCooldown;
this.effects.spawnShieldDeflect(blueCross.x, blueCross.y, CAR_PALETTES.red);
this.sound.playShieldDeflect();
}
} else if (this.redCar.shieldInvulnTimer <= 0 && this.redCar.trailCutGraceTimer <= 0 && this.blueCar.trailCutGraceTimer <= 0
) {
effectiveBlueCross = blueCross;
}
}
let effectiveRedCross = null;
if (redCross) {
if (this.blueCar.hasShield) {
if (this.blueCar.trailDeflectCooldown <= 0) {
this.blueCar.trailDeflectCooldown = CONFIG.POWERUPS.deflectFxCooldown;
this.effects.spawnShieldDeflect(redCross.x, redCross.y, CAR_PALETTES.blue);
this.sound.playShieldDeflect();
}
} else if (this.blueCar.shieldInvulnTimer <= 0 && this.blueCar.trailCutGraceTimer <= 0 && this.redCar.trailCutGraceTimer <= 0
) {
effectiveRedCross = redCross;
}
}
if (effectiveBlueCross || effectiveRedCross) {
let winner = 'draw';
let hitPoint = null;
let outcome = null;
if (effectiveBlueCross && effectiveRedCross && Math.abs(effectiveBlueCross.t - effectiveRedCross.t) < 1e-4
) {
hitPoint = effectiveBlueCross;
outcome = {
winner: 'draw', badge: 'SIMULTANEOUS CROSS', title: 'HEAD-ON CROSS — ROUND DRAW!', subtitle: '0 POINTS AWARDED', };
return this.resolveRoundElimination({
winner, outcome, impactX: hitPoint.x, impactY: hitPoint.y, eliminatedCars: [this.blueCar, this.redCar], onCommit: () => {
this.blueCar.x = effectiveBlueCross.x;
this.blueCar.y = effectiveBlueCross.y;
this.redCar.x = effectiveRedCross.x;
this.redCar.y = effectiveRedCross.y;
this.effects.spawnLineCrossFlash(hitPoint.x, hitPoint.y, CAR_PALETTES.blue, CAR_PALETTES.red);
this.sound.playLineCross(); }, });
}
if (effectiveBlueCross && (!effectiveRedCross || effectiveBlueCross.t < effectiveRedCross.t)
) {
winner = 'blue';
hitPoint = effectiveBlueCross;
outcome = {
winner: 'blue', badge: 'LINE INTERCEPT', title: 'BLUE WINS — CROSSED RED LINE!', subtitle: 'BLUE +1 POINT', };
return this.resolveRoundElimination({
winner, outcome, impactX: hitPoint.x, impactY: hitPoint.y, onCommit: () => {
this.blueCar.x = hitPoint.x;
this.blueCar.y = hitPoint.y;
this.effects.spawnLineCrossFlash(hitPoint.x, hitPoint.y, CAR_PALETTES.blue, CAR_PALETTES.red);
this.sound.playLineCross(); }, });
}
winner = 'red';
hitPoint = effectiveRedCross;
outcome = {
winner: 'red', badge: 'LINE INTERCEPT', title: 'RED WINS — CROSSED BLUE LINE!', subtitle: 'RED +1 POINT', };
return this.resolveRoundElimination({
winner, outcome, impactX: hitPoint.x, impactY: hitPoint.y, onCommit: () => {
this.redCar.x = hitPoint.x;
this.redCar.y = hitPoint.y;
this.effects.spawnLineCrossFlash(hitPoint.x, hitPoint.y, CAR_PALETTES.red, CAR_PALETTES.blue);
this.sound.playLineCross(); }, });
}
if (this.evaluateWeaponHits()) { return true; }
let blueDangerHit = this.checkDangerBoxHit(this.blueCar);
let redDangerHit = this.checkDangerBoxHit(this.redCar);
if (blueDangerHit && this.blueCar.hasShield) {
this.bounceCarOffDangerZone(this.blueCar);
this.shatterCarShield(this.blueCar, blueDangerHit.x, blueDangerHit.y, {
hazardImmunity: CONFIG.POWERUPS.dangerHazardImmunityDuration, invulnDuration: 0, });
blueDangerHit = null;
}
if (redDangerHit && this.redCar.hasShield) {
this.bounceCarOffDangerZone(this.redCar);
this.shatterCarShield(this.redCar, redDangerHit.x, redDangerHit.y, {
hazardImmunity: CONFIG.POWERUPS.dangerHazardImmunityDuration, invulnDuration: 0, });
redDangerHit = null;
}
if (blueDangerHit || redDangerHit) {
let winner = 'draw';
let outcome = null;
let impact = blueDangerHit || redDangerHit;
let eliminatedCars = [];
if (blueDangerHit && redDangerHit) {
winner = 'draw';
eliminatedCars = [this.blueCar, this.redCar];
impact = { x: (blueDangerHit.x + redDangerHit.x) * 0.5, y: (blueDangerHit.y + redDangerHit.y) * 0.5 };
outcome = { winner: 'draw', badge: 'HAZARD DETONATION', title: 'BOTH EXPLODED — HIT DANGER BOX!', subtitle: '0 POINTS AWARDED' };
} else if (blueDangerHit) {
winner = 'red';
eliminatedCars = [this.blueCar];
impact = blueDangerHit;
outcome = { winner: 'red', badge: 'HAZARD DETONATION', title: 'BLUE EXPLODED — HIT DANGER BOX!', subtitle: 'RED WINS  •  +1 POINT' };
} else {
winner = 'blue';
eliminatedCars = [this.redCar];
impact = redDangerHit;
outcome = { winner: 'blue', badge: 'HAZARD DETONATION', title: 'RED EXPLODED — HIT DANGER BOX!', subtitle: 'BLUE WINS  •  +1 POINT' };
}
return this.resolveRoundElimination({
winner, outcome, impactX: impact.x, impactY: impact.y, eliminatedCars, onCommit: () => {
if (blueDangerHit) { this.effects.spawnDangerBlast(blueDangerHit.x, blueDangerHit.y, CAR_PALETTES.blue); }
if (redDangerHit) { this.effects.spawnDangerBlast(redDangerHit.x, redDangerHit.y, CAR_PALETTES.red); }
this.sound.playDangerExplosion();
this.sound.playCrowdOohGasp(); }, });
}
return false;
}
update(dt) {
if (this.isSplashActive) {
this.splashRemaining = Math.max(0, this.splashRemaining - dt);
if (this.splashScreenEl && this.splashRemaining <= CONFIG.LOBBY.splashFadeDuration
) {
this.splashScreenEl.classList.add('is-exiting');
}
if (this.splashRemaining <= 0) { this.finishSplash(); }
return;
}
if (this.isMatchPaused) { return; }
if (this.state === 'cutscene') {
this.cutsceneElapsed += dt;
const coldDur = this.cutsceneIsQuick ? 0 : (this.cutsceneColdDur || 0);
const bounds = this.arena.bounds;
const ss = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
const dangerTop = bounds.centerY - (this.dangerBox ? this.dangerBox.size * 0.5 : 80);
const refY = Math.min(bounds.top + bounds.height * 0.28, Math.max(bounds.top + 48, dangerTop - 32));
const hsFocusY = refY - 3;
const vw = this.arena.viewportWidth || bounds.width, vh = this.arena.viewportHeight || bounds.height;
const hsZoom = clamp(Math.min(1.6, (vh * 0.38) / 48, (vw * 0.44) / 62), 1.32, 1.62);
if (coldDur > 0 && this.cutsceneElapsed < coldDur) {
// Focused Trio Walk-In Zoom setup (0-2.0s) — no opening drone sweep
this.cutsceneSplitBlend = 0;
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
const u = ss(this.cutsceneElapsed / coldDur);
const trioZoom = clamp(Math.min(1.52, (vh * 0.36) / 48, (vw * 0.42) / 68), 1.26, 1.52);
this.cameraZoom = lerp(1.12, trioZoom, u);
this.cameraTilt = lerp(0.96, 0.94, u);
this.cameraCenterBlend = lerp(0.72, 0.88, u);
this.cameraFocusX = bounds.centerX;
this.cameraFocusY = lerp(bounds.top + 42, refY - 2, u);
this.arena.update(dt, false, this.dangerBox.growthProgress);
this.dangerBox.update(dt, false, bounds.minDim, false);
this.blueCar.thrusterPhase = (this.blueCar.thrusterPhase || 0) + dt * 9;
this.redCar.thrusterPhase = (this.redCar.thrusterPhase || 0) + dt * 9;
this.effects.update(dt, dt, dt);
return;
}
const crowdCutDur = this.cutsceneIsQuick ? 0 : (this.cutsceneCrowdCutDur || 0);
const ritualElapsed = this.cutsceneElapsed - coldDur;
const crowdCutStart = 8.8 * 0.375;
if (crowdCutDur > 0 && ritualElapsed >= crowdCutStart && ritualElapsed < crowdCutStart + crowdCutDur) {
// Post-handshake broadcast crowd cut-away & running pan (~2.8s)
this.cutsceneSplitBlend = 0;
this.cutsceneInCrowdCut = true;
this.cutsceneCrowdCutU = clamp((ritualElapsed - crowdCutStart) / crowdCutDur, 0, 1);
if (!this.cutsceneCrowdCutPlayed) {
this.cutsceneCrowdCutPlayed = true;
this.sound.playCrowdCutawaySurge();
this.sound.setStadiumAmbienceActive(true, 0.72);
}
this.arena.update(dt, false, this.dangerBox.growthProgress);
this.dangerBox.update(dt, false, bounds.minDim, false);
this.effects.update(dt, dt, dt);
return;
}
if (this.cutsceneInCrowdCut) {
this.cutsceneInCrowdCut = false;
this.cutsceneCrowdCutU = 0;
this.sound.setStadiumAmbienceActive(true, 0.45);
}
const adjRitual = (crowdCutDur > 0 && ritualElapsed >= crowdCutStart + crowdCutDur) ? ritualElapsed - crowdCutDur : ritualElapsed;
const p = clamp(adjRitual / Math.max(0.1, this.cutsceneDuration - coldDur - crowdCutDur), 0, 1);
if (this.cutsceneIsQuick) {
this.cutsceneSplitBlend = p < 0.091 ? ss(p / 0.091) : p < 0.545 ? 1 : p < 0.649 ? 1 - ss((p - 0.545) / 0.104) : 0;
this.cameraZoom = lerp(1.0, 1.06, this.cutsceneSplitBlend);
this.cameraTilt = 1.0;
this.cameraCenterBlend = this.cutsceneSplitBlend;
this.cameraFocusX = bounds.centerX;
this.cameraFocusY = bounds.centerY;
} else {
this.cutsceneSplitBlend = p < 0.368 ? 0 : p < 0.412 ? ss((p - 0.368) / 0.044) : p < 0.798 ? 1 : p < 0.886 ? 1 - ss((p - 0.798) / 0.088) : 0;
if (p < 0.17) {
const u = ss(p / 0.17);
this.cameraZoom = lerp(1.0, 1.18, u);
this.cameraTilt = lerp(1.0, 0.97, u);
this.cameraCenterBlend = lerp(0.0, 0.55, u);
this.cameraFocusY = lerp(bounds.centerY, hsFocusY, u);
} else if (p < 0.222) {
const u = ss((p - 0.17) / 0.052);
this.cameraZoom = lerp(1.18, hsZoom, u);
this.cameraTilt = lerp(0.97, 0.95, u);
this.cameraCenterBlend = lerp(0.55, 0.9, u);
this.cameraFocusY = hsFocusY;
} else if (p < 0.412) {
this.cameraZoom = hsZoom;
this.cameraTilt = 0.95;
this.cameraCenterBlend = 0.9;
this.cameraFocusY = hsFocusY;
} else {
this.cameraZoom = 1.0;
this.cameraTilt = 1.0;
this.cameraCenterBlend = 0.0;
this.cameraFocusY = bounds.centerY;
}
this.cameraFocusX = bounds.centerX;
}
if (!this.cutsceneIsQuick && p >= 0.205 && !this.cutsceneHandshakeCheerPlayed) {
this.cutsceneHandshakeCheerPlayed = true;
this.sound.playCrowdCheer(0.95, 2.4, true);
}
if (!this.cutsceneLatchPlayed && (this.cutsceneIsQuick ? p >= 0.506 : p >= 0.766)) {
this.cutsceneLatchPlayed = true;
this.sound.playLatchClick();
}
const revStart = this.cutsceneIsQuick ? 0.558 : 0.788;
if (p >= revStart && !this.cutsceneRevPlayed) {
this.cutsceneRevPlayed = true;
this.sound.playRevIgnition();
if (!this.cutsceneIsQuick) { this.sound.playCrowdCheer(0.92, 2.0); }
}
if (!this.cutsceneWhistlePlayed && (this.cutsceneIsQuick ? p >= 0.78 : p >= 0.928)) {
this.cutsceneWhistlePlayed = true;
this.sound.playRefereeWhistle(this.cutsceneIsQuick ? 0.32 : 0.38);
}
if (this.cutsceneElapsed >= this.cutsceneDuration) { this.enterCountdownPhase(); }
this.arena.update(dt, false, this.dangerBox.growthProgress);
this.dangerBox.update(dt, false, bounds.minDim, false);
this.blueCar.thrusterPhase = (this.blueCar.thrusterPhase || 0) + dt * (p >= revStart ? 28 : 10);
this.redCar.thrusterPhase = (this.redCar.thrusterPhase || 0) + dt * (p >= revStart ? 28 : 10);
this.effects.update(dt, dt, dt);
return;
}
if (this.state === 'intro') {
this.introRemaining -= dt;
const totalIntro = this.getTotalIntroDuration();
const elapsed = clamp(totalIntro - this.introRemaining, 0, totalIntro);
if (elapsed >= CONFIG.INTRO.bannerDuration && this.introRemaining > 0) {
const countElapsed = elapsed - CONFIG.INTRO.bannerDuration;
const idx = clamp(Math.floor(countElapsed / CONFIG.INTRO.stepDuration), 0, CONFIG.INTRO.countdownSteps.length - 1);
const stepLabel = CONFIG.INTRO.countdownSteps[idx];
if (stepLabel !== this.lastCountdownStep) {
this.lastCountdownStep = stepLabel;
this.sound.playCountdownBeep(stepLabel);
}
}
if (this.introRemaining <= 0) {
this.introRemaining = 0;
this.activateRound();
}
this.arena.update(dt, false, this.dangerBox.growthProgress);
this.dangerBox.update(dt, false, this.arena.bounds.minDim, false);
this.blueCar.update(dt, 0, this.arena.bounds, false, null, false);
this.redCar.update(dt, 0, this.arena.bounds, false, null, false);
this.effects.update(dt, dt, dt);
return;
}
if (this.state === 'slow_mo') {
this.slowMoTimer -= dt;
if (this.slowMoShouldZoom) {
const progress = clamp(1 - this.slowMoTimer / CONFIG.FINISH.slowMoDuration, 0, 1);
const easeOut = 1 - Math.pow(1 - progress, 2.5);
this.cameraZoom = lerp(1, CONFIG.FINISH.slowMoZoom, easeOut);
} else { this.cameraZoom = 1; }
this.cameraCenterBlend = 0;
const scaledDt = dt * CONFIG.FINISH.slowMoTimeScale;
this.arena.update(scaledDt, false, this.dangerBox.growthProgress);
this.dangerBox.update(scaledDt, false, this.arena.bounds.minDim, this.isOvertime);
this.weapons.update(scaledDt, this.arena.bounds, this.dangerBox, this.blueCar, this.redCar, this.effects, this.arena.pillars, this.arena.barriers, this.arena.angledPillars);
this.effects.update(scaledDt, dt * 0.75, dt);
if (this.slowMoTimer <= 0) {
if (this.isMatchOver || this.isMatchTied) {
this.enterCelebration(this.pendingOutcome);
} else { this.enterRoundOver(this.pendingOutcome); }
}
return;
}
if (this.state === 'celebration') {
this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
this.celebrationElapsed += dt;
this.updateCelebrationCountdownLabel();
const bounds = this.arena.bounds;
const vw = this.arena.viewportWidth || window.innerWidth;
const vh = this.arena.viewportHeight || window.innerHeight;
const inExitAct = this.celebrationElapsed < 7.6;
let targetFocusX = bounds.centerX;
let targetFocusY = bounds.centerY;
let targetZoom = CONFIG.FINISH.matchCelebrationZoom;
if (this.celebrationElapsed >= 1.5 && !this.celebExitCheerPlayed) {
this.celebExitCheerPlayed = true;
this.sound.playCrowdCheer(1.0, 2.8, true);
}
if (this.celebrationElapsed >= 4.15 && !this.celebPopperPlayed) {
this.celebPopperPlayed = true;
this.sound.playPartyPopper();
this.sound.playShortCheerBurst(0.75);
}
if (this.celebrationElapsed >= 5.65 && !this.celebShutterPlayed) {
this.celebShutterPlayed = true;
this.sound.playCameraShutter();
}
if (this.isMatchTied) {
if (!inExitAct) {
this.blueCar.update(dt, this.getBlueSteerInput(), bounds, true, this.effects, false);
this.redCar.update(dt, this.getCelebrationRedSteer(), bounds, true, this.effects, false);
this.handleArenaInteractions(true);
} else {
this.blueCar.thrusterPhase = (this.blueCar.thrusterPhase || 0) + dt * 22;
this.redCar.thrusterPhase = (this.redCar.thrusterPhase || 0) + dt * 22;
}
targetFocusX = (this.blueCar.x + this.redCar.x) * 0.5;
targetFocusY = (this.blueCar.y + this.redCar.y) * 0.5;
targetZoom = inExitAct ? Math.max(1.28, CONFIG.FINISH.tieCelebrationZoom) : CONFIG.FINISH.tieCelebrationZoom;
} else {
const isBlueWinner = this.pendingOutcome && (this.pendingOutcome.winner === 'blue' || this.pendingOutcome.winner === 'red')
? this.pendingOutcome.winner === 'blue'
: this.blueScore >= this.redScore;
const winnerCar = isBlueWinner ? this.blueCar : this.redCar;
if (!inExitAct) {
const steer = isBlueWinner ? this.getBlueSteerInput() : this.getCelebrationRedSteer();
winnerCar.update(dt, steer, bounds, true, this.effects, false);
this.handleArenaInteractions(true);
} else {
winnerCar.thrusterPhase = (winnerCar.thrusterPhase || 0) + dt * (this.celebrationElapsed < 1.5 ? 28 : 12);
}
targetFocusX = winnerCar.x;
targetFocusY = winnerCar.y;
targetZoom = inExitAct ? Math.max(1.48, CONFIG.FINISH.matchCelebrationZoom) : CONFIG.FINISH.matchCelebrationZoom;
}
const followBlend = 1 - Math.exp(-5.5 * dt);
const zoomBlend = 1 - Math.exp(-3.4 * dt);
this.cameraZoom = lerp(this.cameraZoom, targetZoom, zoomBlend);
this.cameraFocusX = lerp(this.cameraFocusX, targetFocusX, followBlend);
this.cameraFocusY = lerp(this.cameraFocusY, targetFocusY, followBlend);
this.cameraCenterBlend = lerp(this.cameraCenterBlend, 0.85, followBlend);
this.confettiBurstTimer -= dt;
if (this.confettiBurstTimer <= 0 && this.celebrationTimer > 0.35) {
this.confettiBurstTimer = 0.45;
if (this.blueCar.alive) { this.effects.spawnVictoryConfetti(this.blueCar.x, this.blueCar.y, CAR_PALETTES.blue, 14); }
if (this.redCar.alive) { this.effects.spawnVictoryConfetti(this.redCar.x, this.redCar.y, CAR_PALETTES.red, 14); }
}
this.effects.updateCelebrationStrips(dt, vw, vh, this.celebrationColors, true);
this.arena.update(dt * 0.5, false, 0, this.blueCar, this.redCar, this.effects);
this.dangerBox.update(dt * 0.3, false, bounds.minDim, false);
this.effects.update(dt, dt * 0.7, dt);
if (this.celebrationTimer <= 0) { this.enterRoundOver(this.pendingOutcome); }
return;
}
if (this.state === 'active') {
this.goBannerTimer = Math.max(0, this.goBannerTimer - dt);
this.roundElapsed += dt;
this.roundTimeRemaining = Math.max(0, this.roundTimeRemaining - dt);
// Rhythmic fluctuating crowd pulses during active match play (never a flat drone)
this._matchCrowdPulseCd = (this._matchCrowdPulseCd === undefined ? 6.5 : this._matchCrowdPulseCd) - dt;
if (this._matchCrowdPulseCd <= 0 && this.roundElapsed > 3.0) {
this._matchCrowdPulseCd = 6.5 + Math.random() * 3.0;
this.sound.playShortCheerBurst(0.28 + Math.random() * 0.14);
}
// Subtle overtake/lead-swap crowd swell during active play (rate-limited, non-intrusive)
this._overtakeCheerCd = Math.max(0, (this._overtakeCheerCd || 0) - dt);
if (this.blueCar.alive && this.redCar.alive && this.roundElapsed > 2.0) {
const dB = Math.hypot(this.blueCar.x - this.arena.bounds.centerX, this.blueCar.y - this.arena.bounds.centerY);
const dR = Math.hypot(this.redCar.x - this.arena.bounds.centerX, this.redCar.y - this.arena.bounds.centerY);
const lead = dB + 18 < dR ? 'blue' : dR + 18 < dB ? 'red' : this._lastLeadTeam;
if (lead && this._lastLeadTeam && lead !== this._lastLeadTeam && this._overtakeCheerCd <= 0) {
this._overtakeCheerCd = 4.0;
this.sound.playShortCheerBurst(0.42);
}
this._lastLeadTeam = lead;
}
if (!this.isOvertime && this.roundTimeRemaining <= CONFIG.MATCH.overtimeWindow) {
this.isOvertime = true;
this.effects.pushActionFeed('OVERTIME! BOX PRESSURE UP!', '#ff5400');
this.sound.playEventTrigger('overdrive');
}
this.syncTimerHud();
if (this.isOvertime || this.dangerBox.growthProgress > 0.75) {
this.tensionTimer -= dt;
if (this.tensionTimer <= 0) {
const intensity = this.isOvertime ? 0.9 : 0.55;
this.tensionTimer = this.isOvertime ? 0.44 : 0.62;
this.sound.playTensionBeat(intensity);
}
}
this.updateEvents(dt);
const isOverdrive = this.activeEvent && this.activeEvent.type === 'overdrive';
const isSurge = this.activeEvent && this.activeEvent.type === 'surge';
this.arena.update(dt, true, this.dangerBox.growthProgress, this.blueCar, this.redCar, this.effects);
this.dangerBox.update(dt, true, this.arena.bounds.minDim, this.isOvertime);
this.powerUps.update(dt, true, this.arena.bounds, this.dangerBox, this.blueCar, this.redCar, isSurge, this.arena);
const blueSteer = this.getBlueSteerInput();
const redDecision = this.getRedDecision(dt);
this.blueCar.update(dt, blueSteer, this.arena.bounds, true, this.effects, isOverdrive);
this.redCar.update(dt, redDecision.steer, this.arena.bounds, true, this.effects, isOverdrive);
this.resolveCarToCarCollision(false);
this.handleArenaInteractions(false);
if (redDecision.fireRocket) { this.tryFireRocketFor(this.redCar); }
if (redDecision.dropBomb) { this.tryDropBombFor(this.redCar); }
this.weapons.update(dt, this.arena.bounds, this.dangerBox, this.blueCar, this.redCar, this.effects, this.arena.pillars, this.arena.barriers, this.arena.angledPillars);
this.handlePowerUpPickups();
this.syncArsenalHud();
const ended = this.evaluateCollisions();
if (!ended) { this.evaluateNearMisses(); }
this.effects.update(dt, dt, dt);
return;
}
if (this.state === 'idle' && !this.isSplashActive) {
this.lobbyShowcaseTime += dt;
if (this.kart3dViewer && this.kart3dModalEl && !this.kart3dModalEl.hidden) { this.kart3dViewer.update(dt); }
return;
}
this.arena.update(dt, false, this.dangerBox.growthProgress);
this.dangerBox.update(dt, false, this.arena.bounds.minDim, false);
this.powerUps.update(false, this.arena.bounds, this.dangerBox, this.blueCar, this.redCar, false, this.arena);
this.blueCar.update(dt, 0, this.arena.bounds, false, null, false);
this.redCar.update(dt, 0, this.arena.bounds, false, null, false);
this.effects.update(dt, dt, dt);
}
render() {
if (this.isSplashActive || this.state === 'idle') {
if (!this.isSplashActive && this.lobbyVsCanvasEl && this.startOverlayEl && !this.startOverlayEl.hidden
) {
try {
renderLobbyVsShowcaseCanvas(this.lobbyVsCanvasEl, this.lobbyShowcaseTime, this.equippedKartId, 'default');
} catch (_) {} }
if (!this.isSplashActive && this.kart3dViewer && this.kart3dModalEl && !this.kart3dModalEl.hidden
) {
try {
this.kart3dViewer.render(this.lobbyShowcaseTime);
} catch (_) {}
} else if (!this.isSplashActive && this.garageModalEl && !this.garageModalEl.hidden
) {
try {
this.renderGaragePreviews(this.lobbyShowcaseTime);
} catch (_) {} }
return;
}
const ctx = this.ctx;
if (!ctx) return;
const isActive = this.state === 'active';
const isCutscene = this.state === 'cutscene';
const isCelebration = this.state === 'celebration';
const is2P = this.redControlMode === RED_CONTROLLER.LOCAL_2P;
const bounds = this.arena.bounds;
const shake = this.effects.getShakeOffset();
const vw = this.arena.viewportWidth || window.innerWidth;
const vh = this.arena.viewportHeight || window.innerHeight;
const coldDur = isCutscene && !this.cutsceneIsQuick ? (this.cutsceneColdDur || 0) : 0;
const crowdCutDur = isCutscene && !this.cutsceneIsQuick ? (this.cutsceneCrowdCutDur || 0) : 0;
const inColdOpen = isCutscene && coldDur > 0 && this.cutsceneElapsed < coldDur;
const inCrowdCut = isCutscene && Boolean(this.cutsceneInCrowdCut);
const rawRitual = this.cutsceneElapsed - coldDur;
const crowdCutStart = 8.8 * 0.375;
const adjRitual = (crowdCutDur > 0 && rawRitual >= crowdCutStart + crowdCutDur) ? rawRitual - crowdCutDur : Math.min(rawRitual, crowdCutStart);
const cutP = isCutscene ? (inColdOpen ? 0 : clamp(adjRitual / Math.max(0.1, this.cutsceneDuration - coldDur - crowdCutDur), 0, 1)) : 0;
const splitB = isCutscene ? (this.cutsceneSplitBlend || 0) : 0;
const stadiumIntensity = isCelebration ? 1.0 : inCrowdCut ? 1.0 : (isCutscene && cutP >= 0.85) ? 1.0 : (isActive && this.isOvertime) ? 0.88 : isCutscene ? 0.72 : 0.45;
const isCrowdSurge = inCrowdCut || (isCutscene && !this.cutsceneIsQuick && cutP >= 0.18 && cutP <= 0.4) || (isCutscene && (this.cutsceneIsQuick ? cutP >= 0.74 : cutP >= 0.9)) || (isActive && this.isOvertime);
const winnerSide = this.isMatchTied ? 'tie' : ((this.pendingOutcome && (this.pendingOutcome.winner === 'blue' || this.pendingOutcome.winner === 'red')) ? this.pendingOutcome.winner : (this.blueScore >= this.redScore ? 'blue' : 'red'));
const crowdState = isCelebration ? { mode: 'victory', winner: winnerSide } : isCrowdSurge ? { mode: 'surge', winner: null } : { mode: 'match', winner: null };
const drawWorld = () => {
this.arena.drawBackdrop(ctx, this.dangerBox, stadiumIntensity, crowdState);
this.effects.drawGridAndWaterRipples(ctx);
this.arena.drawGroundFeatures(ctx, this.dangerBox);
this.effects.drawScorchMarks(ctx);
this.arena.drawBoundaryWalls(ctx, isActive, this.dangerBox.growthProgress);
if (isActive) { this.arena.drawWallProximityGlow(ctx, this.blueCar, this.redCar); }
if (isCelebration) {
ctx.save(); ctx.globalAlpha = 0.26;
this.dangerBox.draw(ctx, bounds.centerX, bounds.centerY, false, this.arena.mapConfig.dangerShape);
ctx.restore();
} else { this.dangerBox.draw(ctx, bounds.centerX, bounds.centerY, isActive, this.arena.mapConfig.dangerShape); }
this.powerUps.draw(ctx, bounds.minDim);
this.weapons.draw(ctx);
this.effects.drawDriftMarks(ctx);
this.blueCar.drawTrail(ctx);
this.redCar.drawTrail(ctx);
if (isCelebration) {
const { length: L } = Car.getDimensions(bounds.minDim);
const ringPulse = 0.5 + 0.5 * Math.sin(this.celebrationElapsed * 6.5);
for (const car of [this.blueCar, this.redCar]) {
if (!car.alive) continue;
ctx.save(); ctx.strokeStyle = car.palette.neon; ctx.shadowColor = car.palette.neon; ctx.shadowBlur = 20; ctx.lineWidth = 3.0;
ctx.beginPath(); ctx.arc(car.x, car.y, L * (0.9 + 0.16 * ringPulse), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
}
const revStart = this.cutsceneIsQuick ? 0.558 : 0.788;
const revEnd = this.cutsceneIsQuick ? 0.67 : 0.895;
if (isCutscene && cutP >= revStart && cutP <= revEnd) {
const rev = Math.sin(this.cutsceneElapsed * 70) * 2.4;
const rT = clamp((cutP - revStart) / (revEnd - revStart), 0, 1);
for (const car of [this.blueCar, this.redCar]) {
const bx = -Math.cos(car.headingAngle), by = -Math.sin(car.headingAngle);
ctx.save(); ctx.translate(car.x + rev * (car === this.blueCar ? 1 : -1), car.y);
ctx.strokeStyle = car.palette.neon; ctx.globalAlpha = (1 - rT) * 0.85; ctx.lineWidth = 2.6;
ctx.beginPath(); ctx.arc(0, 0, 18 + rT * 54, 0, Math.PI * 2); ctx.stroke();
// Brief thruster recoil exhaust puff
const pfX = bx * (22 + rT * 26), pfY = by * (22 + rT * 26), pfR = (10 + rT * 22);
const pg = ctx.createRadialGradient(pfX, pfY, 2, pfX, pfY, pfR);
pg.addColorStop(0, `rgba(255,255,255,${((1 - rT) * 0.72).toFixed(2)})`);
pg.addColorStop(0.45, car.palette.neon);
pg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.globalAlpha = (1 - rT) * 0.8; ctx.fillStyle = pg;
ctx.beginPath(); ctx.arc(pfX, pfY, pfR, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
}
if (isCelebration && this.celebrationElapsed < 1.5) {
const rT = (this.celebrationElapsed * 1.4) % 1;
const rev = Math.sin(this.celebrationElapsed * 62) * 2.0;
for (const car of [this.blueCar, this.redCar]) {
if (!car.alive) continue;
ctx.save(); ctx.translate(car.x + rev, car.y);
ctx.strokeStyle = car.palette.neon; ctx.globalAlpha = (1 - rT) * 0.72; ctx.lineWidth = 2.4;
ctx.beginPath(); ctx.arc(0, 0, 18 + rT * 48, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
}
this.blueCar.draw(ctx, bounds, isActive, this.dangerBox, is2P, this.arena);
this.redCar.draw(ctx, bounds, isActive, this.dangerBox, is2P, this.arena);
if (isCutscene) { this.drawCutsceneActors(ctx, bounds, cutP, splitB, inColdOpen ? this.cutsceneElapsed : -1); }
if (isCelebration && this.celebrationElapsed >= 1.5 && this.celebrationElapsed < 7.6) { this.drawCelebrationExitActors(ctx, bounds); }
this.effects.draw(ctx);
this.arena.drawStadiumSpotlights(ctx, stadiumIntensity, (!inColdOpen && isCutscene && cutP >= revStart - 0.02) || (isCelebration && this.celebrationElapsed < 7.4));
this.arena.drawCanopyAndAmbient(ctx);
if (isCelebration) { this.effects.drawVictoryConfetti(ctx); }
};
if (isCutscene && splitB > 0.01) {
const halfW = vw * 0.5;
const poses = this.getCutsceneRig(bounds, cutP);
const opening = !this.cutsceneIsQuick && cutP < 0.49;
const baseFX = opening ? this.cameraFocusX : bounds.centerX;
const baseFY = opening ? this.cameraFocusY : bounds.centerY;
const baseZ = opening ? this.cameraZoom : 1.0;
const baseTilt = opening ? this.cameraTilt : 1.0;
const baseAX = opening ? lerp(this.cameraFocusX, vw * 0.5, this.cameraCenterBlend) : vw * 0.5;
const baseAY = opening ? lerp(this.cameraFocusY, vh * 0.5, this.cameraCenterBlend) : vh * 0.5;
const splitZoom = this.cutsceneIsQuick ? 1.68 : (cutP < 0.545 ? 1.62 : lerp(1.62, 1.72, clamp((cutP - 0.545) / 0.071, 0, 1)));
const padX = Math.max(24, (vw - bounds.width) * 0.5), padY = Math.max(24, (vh - bounds.height) * 0.5);
const clampCam = (rx, ry, z) => {
const hvw = (halfW * 0.5) / z, hvh = (vh * 0.5) / z;
const minX = bounds.left - padX + hvw, maxX = bounds.right + padX - hvw;
const minY = bounds.top - padY + hvh, maxY = bounds.bottom + padY - hvh;
return { x: minX <= maxX ? clamp(rx, minX, maxX) : bounds.centerX, y: minY <= maxY ? clamp(ry, minY, maxY) : bounds.centerY };
};
const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
bgGrad.addColorStop(0, '#050814'); bgGrad.addColorStop(0.5, '#081022'); bgGrad.addColorStop(1, '#040610');
for (let i = 0; i < 2; i++) {
const d = poses.sides[i], x0 = i === 0 ? 0 : halfW;
const rawX = this.cutsceneIsQuick ? lerp(d.board.x, d.car.x, 0.58) : (cutP < 0.545 ? lerp(d.camX, d.car.x, 0.42) : lerp(d.board.x, d.car.x, 0.58));
const rawY = this.cutsceneIsQuick ? lerp(d.board.y, d.car.y, 0.58) : (cutP < 0.545 ? lerp(d.camY, d.car.y, 0.42) : lerp(d.board.y, d.car.y, 0.58));
const target = clampCam(rawX, rawY, splitZoom);
const ax = lerp(baseAX, x0 + halfW * 0.5, splitB);
const ay = lerp(baseAY, vh * 0.5, splitB);
const fx = lerp(baseFX, target.x, splitB);
const fy = lerp(baseFY, target.y, splitB);
const z = lerp(baseZ, splitZoom, splitB);
const t = lerp(baseTilt, 1.0, splitB);
ctx.save();
ctx.beginPath(); ctx.rect(x0, 0, halfW, vh); ctx.clip();
ctx.fillStyle = bgGrad; ctx.fillRect(x0, 0, halfW, vh);
ctx.translate(ax, ay); ctx.scale(z, z * t); ctx.translate(-fx, -fy);
ctx.translate(shake.x, shake.y);
drawWorld();
ctx.restore();
}
// Sleek glowing cyan-to-crimson center divider + minimal BLUE/RED broadcast tags
const divH = vh * splitB, divY = (vh - divH) * 0.5;
ctx.save();
const dg = ctx.createLinearGradient(halfW, divY, halfW, divY + divH);
dg.addColorStop(0, 'rgba(0,229,255,0.92)');
dg.addColorStop(0.5, 'rgba(255,255,255,0.95)');
dg.addColorStop(1, 'rgba(255,42,85,0.92)');
ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 14 * splitB;
ctx.strokeStyle = dg; ctx.lineWidth = 2.6;
ctx.beginPath(); ctx.moveTo(halfW, divY); ctx.lineTo(halfW, divY + divH); ctx.stroke();
ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(255,255,255,${(0.65 * splitB).toFixed(2)})`; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.moveTo(halfW, divY); ctx.lineTo(halfW, divY + divH); ctx.stroke();
const tagY = Math.max(bounds.top + 18, 66);
for (const [label, col, xPos, align] of [['BLUE', '#00e5ff', 18, 'left'], ['RED', '#ff2a55', vw - 18, 'right']]) {
ctx.save(); ctx.globalAlpha = splitB;
ctx.font = '900 10.5px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
const tw = ctx.measureText(label).width + 28, th = 22;
const rx = align === 'left' ? xPos : xPos - tw;
traceRoundedRect(ctx, rx, tagY - th * 0.5, tw, th, 11);
ctx.fillStyle = 'rgba(6,11,24,0.78)'; ctx.fill();
ctx.strokeStyle = col; ctx.lineWidth = 1.25; ctx.stroke();
ctx.fillStyle = col; ctx.beginPath(); ctx.arc(rx + 11, tagY, 3, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#edf6ff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
ctx.fillText(label, rx + 19, tagY + 0.5);
ctx.restore();
}
ctx.restore();
} else {
ctx.save();
ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
ctx.fillRect(0, 0, vw, vh);
if (Math.abs(this.cameraZoom - 1) > 0.0005 || (isCutscene && this.cameraTilt < 0.999)) {
const anchorX = lerp(this.cameraFocusX, vw * 0.5, this.cameraCenterBlend);
const anchorY = lerp(this.cameraFocusY, vh * 0.5, this.cameraCenterBlend);
ctx.translate(anchorX, anchorY);
ctx.scale(this.cameraZoom, this.cameraZoom * (isCutscene ? this.cameraTilt : 1));
ctx.translate(-this.cameraFocusX, -this.cameraFocusY);
}
ctx.translate(shake.x, shake.y);
drawWorld();
ctx.restore();
}
if (isCelebration) {
this.effects.drawCelebrationStrips(ctx);
const camT = this.celebrationElapsed - 1.5;
if (camT >= 4.15 && camT <= 4.7) {
const u = clamp((camT - 4.15) / 0.55, 0, 1), fl = Math.pow(1 - u, 1.9);
ctx.save();
// Crisp warm-white camera flash bloom + subtle outer flash vignette
const fg = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.08, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.72);
fg.addColorStop(0, `rgba(255,253,242,${(0.56 * fl).toFixed(3)})`);
fg.addColorStop(0.55, `rgba(255,246,220,${(0.32 * fl).toFixed(3)})`);
fg.addColorStop(1, `rgba(20,16,8,${(0.28 * fl).toFixed(3)})`);
ctx.fillStyle = fg; ctx.fillRect(0, 0, vw, vh); ctx.restore();
}
this.drawVictoryLapPill(ctx, bounds);
}
if (isCutscene && inCrowdCut) {
try { this.drawCrowdCutawayBroadcast(ctx, vw, vh, this.cutsceneCrowdCutU || 0); } catch (err) { console.warn('[DANGER] Crowd cutaway warning:', err); }
}
if (isCutscene) { this.drawCutsceneSkipHint(ctx); }
if (this.state === 'intro' || (isActive && this.goBannerTimer > 0)) { this.drawIntroOverlay(ctx); }
if (isActive && this.isOvertime) {
this.drawOvertimeBadge(ctx);
} else if (isActive && this.activeEvent) {
this.drawEventBanner(ctx);
}
if (this.state === 'active' || this.state === 'slow_mo') { this.effects.drawActionFeed(ctx, bounds); }
}
drawOvertimeBadge(ctx) {
const bounds = this.arena.bounds;
const pulse = 0.5 + 0.5 * Math.sin(this.roundElapsed * 8);
const y = bounds.top + 26;
const w = clamp(bounds.width * 0.36, 200, 290);
const h = 34;
ctx.save();
ctx.translate(bounds.centerX, y);
traceRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 8);
ctx.fillStyle = 'rgba(34, 8, 14, 0.88)';
ctx.fill();
ctx.strokeStyle = pulse > 0.5 ? '#ff5400' : '#ff2a55';
ctx.shadowColor = '#ff3b30';
ctx.shadowBlur = 16;
ctx.lineWidth = 1.8;
ctx.stroke();
ctx.shadowBlur = 0;
ctx.font = '900 11.5px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#fff3ea';
ctx.fillText('OVERTIME! — BOX EXPANDING', 0, 0.5);
ctx.restore();
}
drawCelebrationBanner(ctx, outcome) {
const bounds = this.arena.bounds;
const progress = clamp(1 - this.celebrationTimer / CONFIG.FINISH.celebrationDuration, 0, 1);
const scale = lerp(0.86, 1.0, Math.min(1, progress * 3.5));
const wName = outcome.winner === 'blue' ? 'BLUE' : 'RED';
const color = outcome.winner === 'blue' ? '#00e5ff' : '#ff2a55';
let headline = '';
let subline = '';
if (this.isMatchOver) {
        headline = `${wName} WINS!`;
        subline = `BEST OF 5 FINAL SCORE  ${this.blueScore} – ${this.redScore}`;
} else {
headline = this.isSuddenDeath
          ? `${wName} WINS SUDDEN DEATH!`
          : `${wName} WINS ROUND ${this.currentRound}!`;
subline = outcome.title;
}
const fontSize = clamp(bounds.minDim * 0.068, 24, 48);
const anchorY = bounds.top + clamp(bounds.height * 0.19, 64, 118);
ctx.save();
ctx.translate(bounds.centerX, anchorY);
ctx.scale(scale, scale);
      ctx.font = `900 ${fontSize.toFixed(1)}px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.shadowColor = color;
ctx.shadowBlur = 24;
ctx.fillStyle = color;
ctx.fillText(headline, 0, 0);
ctx.shadowBlur = 0;
ctx.fillStyle = '#ffffff';
ctx.fillText(headline, 0, 0);
ctx.font = '700 13px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.fillStyle = '#ffd166';
ctx.fillText(subline, 0, fontSize * 0.72);
ctx.restore();
}
drawEventBanner(ctx) {
const ev = this.activeEvent;
const bounds = this.arena.bounds;
const frac = clamp(ev.remaining / ev.duration, 0, 1);
const y = bounds.top + 26;
const w = clamp(bounds.width * 0.34, 190, 270);
const h = 34;
ctx.save();
ctx.translate(bounds.centerX, y);
traceRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 8);
ctx.fillStyle = 'rgba(7, 11, 22, 0.86)';
ctx.fill();
ctx.strokeStyle = ev.color;
ctx.shadowColor = ev.color;
ctx.shadowBlur = 14;
ctx.lineWidth = 1.6;
ctx.stroke();
ctx.shadowBlur = 0;
ctx.font = '900 11px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#ffffff';
      ctx.fillText(`${ev.label} ${ev.detail}`, 0, -2);
const barW = w - 22;
ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
ctx.fillRect(-barW * 0.5, 9, barW, 3);
ctx.fillStyle = ev.color;
ctx.fillRect(-barW * 0.5, 9, barW * frac, 3);
ctx.restore();
}
getCutsceneRig(bounds, p) {
const gateX = bounds.centerX, gateY = bounds.top + 18;
const dangerTop = bounds.centerY - (this.dangerBox ? this.dangerBox.size * 0.5 : 80);
const refX = bounds.centerX, refY = Math.min(bounds.top + bounds.height * 0.28, Math.max(bounds.top + 48, dangerTop - 32));
const yMeet = refY + 13;
const { width: carW, length: carL } = Car.getDimensions(bounds.minDim);
const boardOffset = carW * 0.5 + 16;
const ss = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
const getBoard = (car) => {
const perpA = car.headingAngle + Math.PI * 0.5;
return { x: car.x + Math.cos(perpA) * boardOffset, y: car.y + Math.sin(perpA) * boardOffset };
};
const sides = [
{ team: 'blue', car: this.blueCar, xMeet: refX - 18.5, yMeet, gateOff: -24, facing: 1, rimSide: -1, board: getBoard(this.blueCar), camX: refX - 18.5, camY: yMeet },
{ team: 'red', car: this.redCar, xMeet: refX + 18.5, yMeet, gateOff: 24, facing: -1, rimSide: 1, board: getBoard(this.redCar), camX: refX + 18.5, camY: yMeet },
];
if (!this.cutsceneIsQuick && p >= 0.375 && p < 0.545) {
const e = ss((p - 0.375) / 0.17);
for (const d of sides) { d.camX = lerp(d.xMeet, d.board.x, e); d.camY = lerp(d.yMeet, d.board.y, e); }
} else if (this.cutsceneIsQuick || p >= 0.545) {
for (const d of sides) { d.camX = d.board.x; d.camY = d.board.y; }
}
return { gateX, gateY, refX, refY, yMeet, carW, carL, sides, ss };
}
drawMechanicalCanopy(ctx, car, col, carL, carW, openAmt, latchState, flashAmt) {
const cockX = carL * 0.04, cockLen = carL * 0.44, cockW = carW * 0.46;
const hingeY = -cockW * 0.5, latchY = cockW * 0.54;
ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.headingAngle);
// Latch indicator on boarding edge (local +Y faces inner boarding side for both BLUE & RED)
if (latchState > 0) {
const pulse = latchState === 1 ? (0.45 + 0.55 * Math.sin(this.cutsceneElapsed * 22)) : 1;
const lCol = latchState === 1 ? '#ffd166' : latchState === 2 ? col : '#ffffff';
ctx.fillStyle = lCol; ctx.globalAlpha = 0.9 * pulse;
ctx.beginPath(); ctx.arc(cockX, latchY, latchState === 3 ? 3.2 : 2.3, 0, Math.PI * 2); ctx.fill();
ctx.globalAlpha = 1;
}
if (openAmt > 0.015) {
// Recessed dark cockpit interior + seat silhouette + team HUD glow
ctx.save();
traceRoundedRect(ctx, cockX - cockLen * 0.5, -cockW * 0.5, cockLen, cockW, cockW * 0.34);
const tubG = ctx.createLinearGradient(cockX - cockLen * 0.5, 0, cockX + cockLen * 0.5, 0);
tubG.addColorStop(0, '#040812'); tubG.addColorStop(0.65, '#091326'); tubG.addColorStop(1, '#060c1a');
ctx.fillStyle = tubG; ctx.fill();
ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.45 + 0.4 * openAmt; ctx.stroke();
ctx.clip(); ctx.globalAlpha = 1;
// Racing seat silhouette (headrest, bolsters, harness straps)
ctx.fillStyle = '#182438';
traceRoundedRect(ctx, cockX - cockLen * 0.42, -cockW * 0.31, cockLen * 0.54, cockW * 0.62, 4); ctx.fill();
ctx.fillStyle = '#0d1524';
traceRoundedRect(ctx, cockX - cockLen * 0.36, -cockW * 0.2, cockLen * 0.38, cockW * 0.4, 3); ctx.fill();
ctx.strokeStyle = col; ctx.globalAlpha = 0.72; ctx.lineWidth = 1.25;
ctx.beginPath();
ctx.moveTo(cockX - cockLen * 0.32, -cockW * 0.14); ctx.lineTo(cockX + cockLen * 0.04, -cockW * 0.08);
ctx.moveTo(cockX - cockLen * 0.32, cockW * 0.14); ctx.lineTo(cockX + cockLen * 0.04, cockW * 0.08);
ctx.stroke();
// Soft team-colored dashboard HUD glow inside nose
const hudG = ctx.createRadialGradient(cockX + cockLen * 0.36, 0, 1, cockX + cockLen * 0.36, 0, cockW * 0.55);
hudG.addColorStop(0, col); hudG.addColorStop(0.45, 'rgba(255,255,255,0.22)'); hudG.addColorStop(1, 'rgba(0,0,0,0)');
ctx.globalAlpha = 0.7 * openAmt; ctx.fillStyle = hudG;
ctx.beginPath(); ctx.arc(cockX + cockLen * 0.36, 0, cockW * 0.55, 0, Math.PI * 2); ctx.fill();
ctx.globalAlpha = 0.95 * openAmt; ctx.fillStyle = col;
ctx.fillRect(cockX + cockLen * 0.3, -cockW * 0.24, 2.2, cockW * 0.48);
ctx.restore();
// Explicit outer hinge knuckles fixed at local -Y edge
for (const hxOff of [-cockLen * 0.24, cockLen * 0.24]) {
ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 0.9;
traceRoundedRect(ctx, cockX + hxOff - 2.6, hingeY - 2.1, 5.2, 4.2, 1.2); ctx.fill(); ctx.stroke();
}
// Hinged canopy swinging smoothly outward around outer hinge anchor (never clips chassis)
const ang = openAmt * 2.55;
const cosA = Math.cos(ang);
const span = Math.max(cockW * 0.14, Math.abs(cosA) * cockW);
const y0 = cosA >= 0 ? 0 : -span;
const yOff = -openAmt * 2.2;
ctx.save(); ctx.translate(cockX, hingeY);
// Cast shadow beneath lifted canopy
ctx.fillStyle = `rgba(0,0,0,${(0.42 * openAmt).toFixed(2)})`;
traceRoundedRect(ctx, -cockLen * 0.46, y0 + 2.5, cockLen * 0.92, span, 4); ctx.fill();
// Twin lift struts pinned from hinge knuckles to canopy rim
ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.4;
for (const sx of [-cockLen * 0.22, cockLen * 0.22]) {
ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, y0 + yOff + (cosA >= 0 ? span * 0.65 : span * 0.35)); ctx.stroke();
}
// Sculpted tinted canopy glass hatch
traceRoundedRect(ctx, -cockLen * 0.48, y0 + yOff, cockLen * 0.96, span, Math.min(5, span * 0.45));
const cg = ctx.createLinearGradient(-cockLen * 0.48, y0 + yOff, cockLen * 0.48, y0 + yOff + span);
cg.addColorStop(0, 'rgba(8,18,38,0.92)'); cg.addColorStop(0.5, 'rgba(22,44,78,0.86)'); cg.addColorStop(1, 'rgba(6,12,26,0.94)');
ctx.fillStyle = cg; ctx.fill();
ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
// Subtle inner rim glare
ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.moveTo(-cockLen * 0.36, y0 + yOff + 2); ctx.lineTo(cockLen * 0.34, y0 + yOff + 2); ctx.stroke();
ctx.restore();
}
// Crisp diagonal specular flash sweeping across the glass when latched shut
if (flashAmt > 0.02) {
ctx.save();
traceRoundedRect(ctx, cockX - cockLen * 0.48, -cockW * 0.48, cockLen * 0.96, cockW * 0.96, cockW * 0.36);
ctx.clip();
const fx = lerp(-cockLen * 0.65, cockLen * 0.65, 1 - flashAmt);
ctx.strokeStyle = `rgba(255,255,255,${(0.95 * Math.sin(flashAmt * Math.PI)).toFixed(2)})`;
ctx.lineWidth = 5.5;
ctx.beginPath(); ctx.moveTo(fx - 10, -cockW * 0.65); ctx.lineTo(fx + 10, cockW * 0.65); ctx.stroke();
ctx.strokeStyle = col; ctx.globalAlpha = 0.6 * Math.sin(flashAmt * Math.PI); ctx.lineWidth = 2.0;
ctx.beginPath(); ctx.moveTo(fx - 16, -cockW * 0.65); ctx.lineTo(fx + 4, cockW * 0.65); ctx.stroke();
ctx.restore();
}
ctx.restore();
}
drawCrowdCutawayBroadcast(ctx, vw, vh, u) {
// Cricket-TV style close-up running pan across packed screaming BLUE -> neutral -> RED stands
const env = u < 0.09 ? u / 0.09 : u > 0.89 ? (1 - u) / 0.11 : 1;
const alpha = clamp(env * env * (3 - 2 * env), 0, 1);
if (alpha <= 0.01) return;
const t = this.cutsceneElapsed;
const panSpan = vw * 0.95;
const panX = lerp(0, -panSpan, u);
const camBob = Math.sin(t * 9.5) * 3.2;
const camZoom = lerp(1.05, 1.0, Math.sin(u * Math.PI) * 0.7);
const skins = ['#f2d0b6', '#e0b08a', '#be845b', '#8d5b3e'];
const hairs = ['#0f172a', '#2b1b12', '#3f2c1f', '#1e293b'];
const seed = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
ctx.save(); ctx.globalAlpha = alpha;
// Deep stadium backdrop + overhead floodlight haze
const bg = ctx.createLinearGradient(0, 0, 0, vh);
bg.addColorStop(0, '#040814'); bg.addColorStop(0.45, '#0b1428'); bg.addColorStop(1, '#060a14');
ctx.fillStyle = bg; ctx.fillRect(0, 0, vw, vh);
// Sweeping volumetric stadium beams crossing behind the stands
for (let b = 0; b < 3; b++) {
const bx = vw * (0.2 + b * 0.3) + Math.sin(t * (1.6 + b * 0.4) + b) * 90;
const beam = ctx.createLinearGradient(bx, 0, bx + 40, vh);
const col = b === 0 ? '0,229,255' : b === 2 ? '255,42,85' : '255,209,102';
beam.addColorStop(0, `rgba(${col},0.22)`); beam.addColorStop(0.65, `rgba(${col},0.06)`); beam.addColorStop(1, `rgba(${col},0)`);
ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(bx - 36, 0); ctx.lineTo(bx + 36, 0); ctx.lineTo(bx + 150, vh); ctx.lineTo(bx - 90, vh); ctx.closePath(); ctx.fill();
}
// Running camera pan transform
ctx.save();
ctx.translate(vw * 0.5, vh * 0.5 + camBob); ctx.scale(camZoom, camZoom); ctx.translate(-vw * 0.5 + panX, -vh * 0.5);
const totalW = vw + panSpan;
const rows = 4;
for (let r = 0; r < rows; r++) {
const depth = r / (rows - 1); // 0 = back upper tier, 1 = front close-up row
const sc = lerp(1.05, 1.95, depth);
const baseY = lerp(vh * 0.3, vh * 0.88, depth);
const step = lerp(64, 108, depth);
// Concrete step riser & guardrail behind each row
ctx.fillStyle = r % 2 === 0 ? '#0d1527' : '#101a30';
ctx.fillRect(-120, baseY - 10 * sc, totalW + 240, vh - baseY + 120);
ctx.fillStyle = 'rgba(255,255,255,0.08)';
ctx.fillRect(-120, baseY - 10 * sc, totalW + 240, 2);
if (r === 2) {
ctx.fillStyle = 'rgba(0,229,255,0.34)'; ctx.fillRect(-120, baseY + 14 * sc, totalW + 240, 3);
}
const nFans = Math.ceil((totalW + 180) / step);
for (let i = 0; i < nFans; i++) {
const id = r * 500 + i + 1;
const r1 = seed(id * 3.1), r2 = seed(id * 5.7), r3 = seed(id * 7.3), r4 = seed(id * 11.9);
const fx = -90 + i * step + (r1 - 0.5) * step * 0.35;
const frac = clamp(fx / totalW, 0, 1);
const team = frac < 0.38 ? (r4 < 0.82 ? 'blue' : 'neutral') : frac > 0.62 ? (r4 < 0.82 ? 'red' : 'neutral') : (r4 < 0.4 ? 'blue' : r4 < 0.8 ? 'red' : 'neutral');
const jCol = team === 'blue' ? '#1363a8' : team === 'red' ? '#b02042' : '#2f3a54';
const jDark = team === 'blue' ? '#092e54' : team === 'red' ? '#520d1f' : '#181f2e';
const ac = team === 'blue' ? '#00e5ff' : team === 'red' ? '#ff2a55' : '#ffd166';
const jump = Math.abs(Math.sin(t * (5.2 + r2 * 2.8) + r1 * 6.28)) * (9 + 8 * depth);
const fy = baseY - jump;
const skin = skins[i % skins.length], hair = hairs[(i + r) % hairs.length];
ctx.save(); ctx.translate(fx, fy); ctx.scale(sc, sc);
// Cheering raised arms + fists / waving flag / glowing neon glowsticks
const pose = r3 > 0.72 ? 'flag' : r3 > 0.44 ? 'glow' : 'arms';
const sway = Math.sin(t * 7.5 + r1 * 6.28) * 0.22;
ctx.lineCap = 'round';
if (pose === 'arms') {
ctx.strokeStyle = jCol; ctx.lineWidth = 6.2;
ctx.beginPath(); ctx.moveTo(-13, 4); ctx.lineTo(-19, -15 + sway * 16); ctx.moveTo(13, 4); ctx.lineTo(19, -15 - sway * 16); ctx.stroke();
ctx.fillStyle = skin;
ctx.beginPath(); ctx.arc(-19, -16 + sway * 16, 3.6, 0, Math.PI * 2); ctx.arc(19, -16 - sway * 16, 3.6, 0, Math.PI * 2); ctx.fill();
} else if (pose === 'glow') {
ctx.strokeStyle = jCol; ctx.lineWidth = 5.6;
ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-18, -12); ctx.moveTo(12, 4); ctx.lineTo(18, -12); ctx.stroke();
ctx.strokeStyle = ac; ctx.lineWidth = 4.6;
ctx.beginPath(); ctx.moveTo(-18, -13); ctx.lineTo(-23 + sway * 24, -27); ctx.moveTo(18, -13); ctx.lineTo(23 + sway * 24, -27); ctx.stroke();
ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
ctx.beginPath(); ctx.moveTo(-18, -13); ctx.lineTo(-23 + sway * 24, -27); ctx.moveTo(18, -13); ctx.lineTo(23 + sway * 24, -27); ctx.stroke();
} else {
ctx.strokeStyle = jCol; ctx.lineWidth = 5.6;
ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(18, -14); ctx.stroke();
ctx.save(); ctx.translate(18, -14); ctx.rotate(sway * 1.4 - 0.12);
ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -34); ctx.stroke();
ctx.fillStyle = ac; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(24, -28 + sway * 12); ctx.lineTo(0, -18); ctx.closePath(); ctx.fill();
ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.72 * alpha; ctx.fillRect(2, -28, 12, 3.2);
ctx.restore();
}
// Sculpted team jersey torso + collar & stripes
const jg = ctx.createLinearGradient(-15, -2, 15, 22);
jg.addColorStop(0, jCol); jg.addColorStop(1, jDark);
ctx.fillStyle = jg;
ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(0, -4, 16, 4); ctx.lineTo(18, 28); ctx.lineTo(-18, 28); ctx.closePath(); ctx.fill();
ctx.fillStyle = ac; ctx.fillRect(-13, 3, 5, 3.2); ctx.fillRect(8, 3, 5, 3.2);
ctx.beginPath(); ctx.moveTo(-4.5, 0.5); ctx.lineTo(0, 7.5); ctx.lineTo(4.5, 0.5); ctx.closePath(); ctx.fill();
// Expressive face (eyes, open cheering mouth, varied cap/hair)
ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -10, 9.2, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#141824';
ctx.beginPath(); ctx.arc(-3.2, -11.5, 1.3, 0, Math.PI * 2); ctx.arc(3.2, -11.5, 1.3, 0, Math.PI * 2); ctx.fill();
// Open cheering mouth
ctx.fillStyle = '#3b0a14';
ctx.beginPath(); ctx.ellipse(0, -5.8, 3.8, 2.5 + Math.abs(Math.sin(t * 7 + r1)) * 1.1, 0, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#ffffff'; ctx.fillRect(-2.4, -7.6, 4.8, 1.3);
if (r2 > 0.45) {
ctx.fillStyle = jDark; ctx.beginPath(); ctx.arc(0, -12.6, 9.6, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
ctx.fillStyle = ac; ctx.beginPath(); ctx.ellipse(2.6, -12.2, 10.6, 2.5, 0.08, 0, Math.PI * 2); ctx.fill();
} else {
ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -12.8, 9.5, Math.PI * 0.9, Math.PI * 2.1); ctx.closePath(); ctx.fill();
}
ctx.restore();
// Dense camera flash pops across the front stands
if (Math.sin(t * 8.5 + r4 * 90) > 0.93) {
const fp = 0.72 + 0.28 * Math.sin(t * 24 + r1 * 12);
ctx.save(); ctx.translate(fx + (r2 - 0.5) * 20, fy - 12 * sc);
const fg = ctx.createRadialGradient(0, 0, 1, 0, 0, 26 * sc);
fg.addColorStop(0, `rgba(255,255,255,${(0.95 * fp).toFixed(2)})`);
fg.addColorStop(0.4, `rgba(255,244,200,${(0.45 * fp).toFixed(2)})`);
fg.addColorStop(1, 'rgba(255,244,200,0)');
ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 26 * sc, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
}
}
ctx.restore();
// Subtle cinematic framing vignette + minimal broadcast live tag
const vig = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.32, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.72);
vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,5,12,0.58)');
ctx.fillStyle = vig; ctx.fillRect(0, 0, vw, vh);
const tagX = 24, tagY = Math.max(72, this.arena.bounds.top + 18);
traceRoundedRect(ctx, tagX, tagY, 152, 26, 13);
ctx.fillStyle = 'rgba(6,11,24,0.82)'; ctx.fill();
ctx.strokeStyle = 'rgba(0,229,255,0.55)'; ctx.lineWidth = 1.25; ctx.stroke();
ctx.fillStyle = Math.sin(t * 10) > -0.2 ? '#ff2a55' : 'rgba(255,42,85,0.35)';
ctx.beginPath(); ctx.arc(tagX + 14, tagY + 13, 4, 0, Math.PI * 2); ctx.fill();
ctx.font = '800 10.5px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.fillStyle = '#edf6ff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
ctx.fillText('STADIUM CAM · LIVE', tagX + 25, tagY + 13.5);
ctx.restore();
}
drawCutsceneActors(ctx, bounds, p, splitB = 0, coldT = -1) {
const rig = this.getCutsceneRig(bounds, p);
const { gateX, gateY, refX, refY, yMeet, carW, carL, sides, ss } = rig;
if (coldT >= 0) {
// Focused cold-open: calm trio walk-in zoom (0-2.0s) leading directly into handshake setup
const gw = 104, gOpen = coldT < 1.8 ? 1 : clamp(1 - (coldT - 1.8) / 0.5, 0, 1);
ctx.save();
ctx.fillStyle = '#090f1e'; ctx.strokeStyle = `rgba(0,229,255,${0.38 + gOpen * 0.44})`; ctx.lineWidth = 2;
ctx.fillRect(gateX - gw * 0.5, gateY - 8, gw, 16); ctx.strokeRect(gateX - gw * 0.5, gateY - 8, gw, 16);
if (gOpen > 0.04) {
const gg = ctx.createRadialGradient(gateX, gateY + 12, 4, gateX, gateY + 12, 82 * gOpen);
gg.addColorStop(0, 'rgba(255,255,255,.34)'); gg.addColorStop(0.45, 'rgba(0,229,255,.16)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gateX, gateY + 12, 82 * gOpen, 0, Math.PI * 2); ctx.fill();
}
ctx.restore();
const e = 1 - Math.pow(1 - clamp(coldT / 2.0, 0, 1), 1.85);
const spotA = ss(coldT / 0.55);
if (spotA > 0.01) {
ctx.save();
const vg = ctx.createRadialGradient(refX, refY + 4, 72, refX, refY + 4, 420);
vg.addColorStop(0, 'rgba(3,6,14,0)'); vg.addColorStop(0.36, `rgba(3,6,14,${(0.32 * spotA).toFixed(3)})`); vg.addColorStop(1, `rgba(3,6,14,${(0.56 * spotA).toFixed(3)})`);
ctx.fillStyle = vg; ctx.fillRect(bounds.left - 300, bounds.top - 220, bounds.width + 600, bounds.height + 440);
const pool = ctx.createRadialGradient(refX, refY + 22, 8, refX, refY + 22, 74);
pool.addColorStop(0, `rgba(225,246,255,${(0.22 * spotA).toFixed(3)})`); pool.addColorStop(0.58, `rgba(0,229,255,${(0.08 * spotA).toFixed(3)})`); pool.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(refX, refY + 22, 74, 30, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
const ry = lerp(gateY + 8, refY, e);
drawReferee3D(ctx, { x: refX, y: ry, phase: coldT * 4.2, scale: 1.05, signal: 0 });
for (const d of sides) {
const dx = lerp(gateX + (d.team === 'blue' ? -28 : 28), refX + (d.team === 'blue' ? -22 : 22), e);
const dy = lerp(gateY + 18, yMeet, e);
drawDriver3D(ctx, { x: dx, y: dy, z: 0, team: d.team, pose: 'walk', phase: coldT * 4.2, scale: 1.02, facing: d.facing, rimSide: d.rimSide });
}
return;
}
const gw = 104, gOpen = p < 0.69 ? 1 : clamp(1 - (p - 0.69) / 0.14, 0, 1);
ctx.save();
ctx.fillStyle = '#090f1e'; ctx.strokeStyle = `rgba(0,229,255,${0.36 + gOpen * 0.44})`; ctx.lineWidth = 2;
ctx.fillRect(gateX - gw * 0.5, gateY - 8, gw, 16); ctx.strokeRect(gateX - gw * 0.5, gateY - 8, gw, 16);
if (gOpen > 0.05) {
const gg = ctx.createRadialGradient(gateX, gateY + 12, 4, gateX, gateY + 12, 82 * gOpen);
gg.addColorStop(0, 'rgba(255,255,255,.34)'); gg.addColorStop(0.45, 'rgba(0,229,255,.16)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gateX, gateY + 12, 82 * gOpen, 0, Math.PI * 2); ctx.fill();
}
ctx.restore();
// Subtle handshake vignette / spotlight lock (fades out cleanly as split-screen opens)
const hsRaw = this.cutsceneIsQuick ? 0 : (p < 0.135 ? 0 : p < 0.195 ? (p - 0.135) / 0.06 : p < 0.365 ? 1 : p < 0.4 ? 1 - (p - 0.365) / 0.035 : 0);
const hsFocus = hsRaw * hsRaw * (3 - 2 * hsRaw) * (1 - splitB);
if (hsFocus > 0.01) {
ctx.save();
const vg = ctx.createRadialGradient(refX, refY + 4, 68, refX, refY + 4, 420);
vg.addColorStop(0, 'rgba(3,6,14,0)'); vg.addColorStop(0.32, `rgba(3,6,14,${(0.36 * hsFocus).toFixed(3)})`); vg.addColorStop(1, `rgba(3,6,14,${(0.64 * hsFocus).toFixed(3)})`);
ctx.fillStyle = vg; ctx.fillRect(bounds.left - 300, bounds.top - 220, bounds.width + 600, bounds.height + 440);
const pool = ctx.createRadialGradient(refX, refY + 24, 6, refX, refY + 24, 68);
pool.addColorStop(0, `rgba(210,242,255,${(0.18 * hsFocus).toFixed(3)})`); pool.addColorStop(0.55, `rgba(0,229,255,${(0.08 * hsFocus).toFixed(3)})`); pool.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(refX, refY + 24, 68, 28, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
// Visible post-boarding Referee start-signal beat (shared by Round 1 after split merge & Round 2+ quick rematches)
const drawRefereeSignalBeat = (visAlpha, refScale, sig, waveP, refPhase = null) => {
if (visAlpha <= 0.01) return;
if (sig > 0.05) {
ctx.save();
const sp = ctx.createRadialGradient(refX, refY + 18, 4, refX, refY + 18, 56);
sp.addColorStop(0, `rgba(255,214,102,${(0.26 * sig * visAlpha).toFixed(3)})`);
sp.addColorStop(0.55, `rgba(255,183,3,${(0.1 * sig * visAlpha).toFixed(3)})`);
sp.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = sp; ctx.beginPath(); ctx.ellipse(refX, refY + 18, 56, 24, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
ctx.save(); ctx.globalAlpha = visAlpha;
drawReferee3D(ctx, { x: refX, y: refY, phase: refPhase !== null ? refPhase : this.cutsceneElapsed * 2.2, scale: refScale, signal: sig });
ctx.restore();
if (waveP > 0 && waveP < 1) {
// Subtle glowing sound-wave pulse rings next to the Referee's whistle
const wx = refX + 7 * refScale, wy = refY - 12 * refScale;
ctx.save(); ctx.translate(wx, wy);
const fade = Math.sin(waveP * Math.PI);
ctx.fillStyle = `rgba(255,244,196,${(0.85 * fade).toFixed(2)})`;
ctx.beginPath(); ctx.arc(0, 0, 2.2 + 2.4 * fade, 0, Math.PI * 2); ctx.fill();
for (let k = 0; k < 3; k++) {
const t = clamp(waveP * 1.45 - k * 0.22, 0, 1);
if (t <= 0 || t >= 1) continue;
const r = 6 + t * 24, a = (1 - t) * 0.85;
ctx.strokeStyle = k === 0 ? `rgba(255,248,220,${a.toFixed(2)})` : `rgba(255,209,102,${a.toFixed(2)})`;
ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 8; ctx.lineWidth = 1.9 - t * 0.7;
ctx.beginPath(); ctx.arc(0, 0, r, -0.78, 0.78); ctx.stroke();
ctx.beginPath(); ctx.arc(0, 0, r * 0.86, Math.PI - 0.62, Math.PI + 0.62); ctx.stroke();
}
ctx.restore();
}
};
const drawStepBoarding = (d, col, startP, reachP, openP, stepP, closeP, revEndP) => {
const inFace = d.car.x >= d.board.x ? 1 : -1;
const seatX = d.car.x, seatY = d.car.y - 2;
if (p < reachP) {
const u = ss(clamp((p - startP) / Math.max(0.01, reachP - startP), 0, 1));
this.drawMechanicalCanopy(ctx, d.car, col, carL, carW, 0, 1, 0);
drawDriver3D(ctx, { x: d.board.x, y: d.board.y, z: 0, team: d.team, pose: 'handshake', reach: u, phase: this.cutsceneElapsed * 2.6, scale: 1.0, facing: inFace, rimSide: d.rimSide });
} else if (p < openP) {
const u = ss(clamp((p - reachP) / Math.max(0.01, openP - reachP), 0, 1));
this.drawMechanicalCanopy(ctx, d.car, col, carL, carW, u, 2, 0);
drawDriver3D(ctx, { x: d.board.x, y: d.board.y, z: 0, team: d.team, pose: 'idle', phase: this.cutsceneElapsed * 2.4, scale: 1.0, facing: inFace, rimSide: d.rimSide });
} else if (p < stepP) {
const u = clamp((p - openP) / Math.max(0.01, stepP - openP), 0, 1);
this.drawMechanicalCanopy(ctx, d.car, col, carL, carW, 1, 2, 0);
if (u < 0.7) {
const m = ss(u / 0.7);
drawDriver3D(ctx, { x: lerp(d.board.x, seatX, m), y: lerp(d.board.y, seatY, m), z: Math.sin(m * Math.PI) * 10, team: d.team, pose: 'crouch', phase: this.cutsceneElapsed * 4.5, scale: lerp(0.98, 0.66, m), facing: inFace, rimSide: d.rimSide });
} else {
drawDriver3D(ctx, { x: seatX, y: seatY, z: 0, team: d.team, pose: 'idle', phase: this.cutsceneElapsed * 2.0, scale: 0.62, facing: inFace, rimSide: d.rimSide });
}
} else if (p < closeP) {
const u = ss(clamp((p - stepP) / Math.max(0.01, closeP - stepP), 0, 1));
ctx.save(); ctx.globalAlpha = clamp(1 - u * 1.15, 0, 1);
drawDriver3D(ctx, { x: seatX, y: seatY, z: 0, team: d.team, pose: 'idle', phase: this.cutsceneElapsed * 2.0, scale: 0.62, facing: inFace, rimSide: d.rimSide });
ctx.restore();
const flash = u >= 0.7 ? clamp((u - 0.7) / 0.3, 0, 1) : 0;
this.drawMechanicalCanopy(ctx, d.car, col, carL, carW, 1 - u, u > 0.8 ? 3 : 2, flash);
} else if (p < revEndP) {
const rU = clamp((p - closeP) / Math.max(0.01, revEndP - closeP), 0, 1);
if (rU < 0.42) { this.drawMechanicalCanopy(ctx, d.car, col, carL, carW, 0, 3, 1 - rU / 0.42); }
}
};
if (this.cutsceneIsQuick) {
for (const d of sides) { drawStepBoarding(d, d.team === 'blue' ? '#00e5ff' : '#ff2a55', 0, 0.156, 0.286, 0.429, 0.519, 0.649); }
if (p >= 0.649) {
const vis = ss((p - 0.649) / 0.056);
const sig = ss((p - 0.68) / 0.1);
const waveP = p >= 0.78 ? clamp((p - 0.78) / 0.18, 0, 1) : 0;
drawRefereeSignalBeat(vis, lerp(0.9, 1.1, vis), sig, waveP);
}
return;
}
// Full 8.8s broadcast ACT 1 (walk-in -> handshake close-up -> split walk-to-kart -> boarding -> rev+merge -> visible Referee whistle)
const refSig = p < 0.892 ? 0 : ss((p - 0.892) / 0.036);
const refScale = p < 0.886 ? 1.05 : lerp(1.05, 1.12, ss((p - 0.886) / 0.04));
const waveP = p >= 0.928 ? clamp((p - 0.928) / 0.068, 0, 1) : 0;
const hsLocked = p >= 0.125 && p < 0.375;
drawRefereeSignalBeat(1, refScale, refSig, waveP, hsLocked ? 0 : null);
const hsPh = 0; // Zero walk/arm-swing flail during handshake lock!
const hsU = (p >= 0.17 && p < 0.375) ? clamp((p - 0.17) / 0.205, 0, 1) : -1;
const inClasp = hsU >= 0.22 && hsU <= 0.74;
const holdT = inClasp ? (hsU - 0.22) / 0.52 : 0;
const shakeY = inClasp ? Math.sin(holdT * Math.PI * 6) * 1.25 * Math.sin(holdT * Math.PI) : 0;
for (const d of sides) {
const col = d.team === 'blue' ? '#00e5ff' : '#ff2a55';
if (p < 0.17) {
const fromCold = (this.cutsceneColdDur || 0) > 0;
const sx = fromCold ? refX + (d.team === 'blue' ? -22 : 22) : gateX + d.gateOff;
const sy = fromCold ? d.yMeet : gateY + 14;
if (p < 0.125) {
const e = ss(clamp(p / 0.125, 0, 1));
const damp = 1 - ss(clamp((p - 0.08) / 0.045, 0, 1));
drawDriver3D(ctx, { x: lerp(sx, d.xMeet, e), y: lerp(sy, d.yMeet, e), z: 0, team: d.team, pose: damp > 0.15 ? 'walk' : 'idle', phase: this.cutsceneElapsed * 4.4 * damp, scale: 1.0, facing: d.facing, rimSide: d.rimSide });
} else {
// Smoothly locked onto center handshake mark with zero residual arm-swing/flail
drawDriver3D(ctx, { x: d.xMeet, y: d.yMeet, z: 0, team: d.team, pose: 'idle', phase: 0, scale: 1.02, facing: d.facing, rimSide: d.rimSide });
}
} else if (p < 0.375) {
const reach = hsU < 0.22 ? ss(hsU / 0.22) : hsU <= 0.74 ? 1 : 1 - ss((hsU - 0.74) / 0.26);
drawDriver3D(ctx, { x: d.xMeet, y: d.yMeet + shakeY, z: 0, team: d.team, pose: 'handshake', reach, phase: hsPh, scale: 1.02, facing: d.facing, rimSide: d.rimSide });
} else if (p < 0.545) {
const e = ss((p - 0.375) / 0.17);
const fx = d.board.x >= d.xMeet ? 1 : -1;
drawDriver3D(ctx, { x: lerp(d.xMeet, d.board.x, e), y: lerp(d.yMeet, d.board.y, e), z: 0, team: d.team, pose: 'walk', phase: this.cutsceneElapsed * 5.8, scale: 1.0, facing: fx, rimSide: d.rimSide });
} else {
drawStepBoarding(d, col, 0.545, 0.585, 0.643, 0.718, 0.773, 0.886);
}
}
if (inClasp) {
const cx = refX, cy = yMeet + shakeY - (Math.sin(hsPh) * 0.8 + 2.5) * 1.02;
const sp = clamp(holdT < 0.3 ? Math.sin((holdT / 0.3) * Math.PI) : 0.25 + 0.2 * Math.sin(holdT * Math.PI * 6), 0, 1);
ctx.save(); ctx.translate(cx, cy);
const gg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 9 + sp * 6);
gg.addColorStop(0, `rgba(255,252,225,${(0.95 * sp).toFixed(2)})`); gg.addColorStop(0.45, `rgba(255,214,102,${(0.6 * sp).toFixed(2)})`); gg.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 9 + sp * 6, 0, Math.PI * 2); ctx.fill();
const ray = 3.5 + sp * 5.2;
ctx.strokeStyle = `rgba(255,255,255,${(0.88 * sp).toFixed(2)})`; ctx.lineWidth = 1.25; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(-ray, 0); ctx.lineTo(ray, 0); ctx.moveTo(0, -ray); ctx.lineTo(0, ray); ctx.stroke();
ctx.restore();
}
}
drawCameraman3D(ctx, opts = {}) {
const x = opts.x || 0, y = opts.y || 0, sc = opts.scale || 1, dir = opts.facing >= 0 ? 1 : -1;
const ph = opts.phase || 0, flash = clamp(opts.flash || 0, 0, 1), aiming = Boolean(opts.aiming);
const bob = opts.walking ? Math.abs(Math.sin(ph * 2)) * 1.8 : Math.sin(ph) * 0.55;
const stride = opts.walking ? Math.sin(ph * 2) : 0;
ctx.save(); ctx.translate(x, y);
ctx.save(); ctx.translate(0, 17 * sc);
ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(-dir * 4 * sc, 2 * sc, 12.5 * sc, 4.2 * sc, 0.1, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.ellipse(0, 0, 10.5 * sc, 3.8 * sc, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
ctx.translate(0, -bob * sc); ctx.scale(sc * dir, sc);
// Sturdy tripod / monopod grip legs behind/under DSLR
ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(11.5, -2.0); ctx.lineTo(7.5, 16.2);
ctx.moveTo(11.5, -2.0); ctx.lineTo(14.5, 16.5);
ctx.moveTo(11.5, -2.0); ctx.lineTo(19.2, 15.6);
ctx.stroke();
// Legs & dark boots
for (const [lx, sw] of [[-3.4, -stride], [3.0, stride]]) {
ctx.strokeStyle = '#1e2536'; ctx.lineWidth = 5.0; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(lx, 5.5); ctx.lineTo(lx + sw * 3.2, 16); ctx.stroke();
ctx.fillStyle = '#0c111b'; traceRoundedRect(ctx, lx + sw * 3.2 - 2.6, 14.5, 6, 3.1, 1.2); ctx.fill();
}
// Detailed crew jacket + amber PRESS vest stripe
const jg = ctx.createLinearGradient(-8, -6, 8, 8);
jg.addColorStop(0, '#334155'); jg.addColorStop(0.55, '#1e293b'); jg.addColorStop(1, '#0f172a');
ctx.fillStyle = jg; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.moveTo(-8.2, -4.5); ctx.lineTo(-5.8, -6.8); ctx.lineTo(5.8, -6.8); ctx.lineTo(8.2, -4.5); ctx.lineTo(6.4, 8.2); ctx.lineTo(-6.4, 8.2); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#f59e0b'; ctx.fillRect(-5.6, 1.4, 11.2, 1.9); ctx.fillRect(-1.2, -6.4, 2.4, 8.2);
// 3D Head & backward crew cap
const hy = -12.4;
const hg = ctx.createRadialGradient(-2, hy - 1, 1, 0, hy, 7);
hg.addColorStop(0, '#e8c4a6'); hg.addColorStop(1, '#94684d');
ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, hy, 6.0, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#111827'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.arc(0, hy - 2.2, 6.3, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#090e18'; ctx.beginPath(); ctx.ellipse(-4.6, hy - 2.2, 4.4, 1.5, -0.1, 0, Math.PI * 2); ctx.fill();
// Articulated arms holding sculpted DSLR + multi-ring lens barrel + viewfinder + hot-shoe flash
ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.0; ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(-5.8, -2.5); ctx.lineTo(2.4, -1.6); ctx.lineTo(7.4, -3.6); ctx.stroke();
ctx.beginPath(); ctx.moveTo(5.8, -2.5); ctx.lineTo(9.4, -1.4); ctx.lineTo(12.2, -3.8); ctx.stroke();
// Camera body + grip bump
ctx.fillStyle = '#0f141e'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.9;
traceRoundedRect(ctx, 6.4, -9.2, 11.2, 8.0, 1.6); ctx.fill(); ctx.stroke();
// Glowing viewfinder eyepiece
ctx.fillStyle = aiming ? '#4ade80' : '#38bdf8'; ctx.fillRect(5.2, -7.8, 1.8, 2.8);
// Hot-shoe flash strobe unit
ctx.fillStyle = '#e2e8f0'; ctx.fillRect(10.0, -12.0, 4.6, 3.0);
// Multi-ring telephoto lens barrel + glass element
ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.85;
traceRoundedRect(ctx, 16.8, -7.6, 7.8, 5.2, 1.2); ctx.fill(); ctx.stroke();
ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(19.6, -7.4); ctx.lineTo(19.6, -2.6); ctx.moveTo(22.2, -7.4); ctx.lineTo(22.2, -2.6); ctx.stroke();
ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(24.2, -5.0, 1.25, 2.2, 0, 0, Math.PI * 2); ctx.fill();
if (aiming && flash < 0.05) {
ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(24.8, -5.0, 1.2, 0, Math.PI * 2); ctx.fill();
}
if (flash > 0.02) {
// Unmistakable bright directional lens beam + strobe bloom
ctx.save(); ctx.translate(15.2, -10.5);
const fg = ctx.createRadialGradient(0, 0, 1.5, 0, 0, 20 + flash * 34);
fg.addColorStop(0, `rgba(255,255,255,${flash.toFixed(2)})`);
fg.addColorStop(0.32, `rgba(255,244,200,${(flash * 0.82).toFixed(2)})`);
fg.addColorStop(1, 'rgba(255,244,200,0)');
ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 20 + flash * 34, 0, Math.PI * 2); ctx.fill();
const bg = ctx.createLinearGradient(0, 0, 118, 0);
bg.addColorStop(0, `rgba(255,253,238,${(flash * 0.56).toFixed(3)})`);
bg.addColorStop(0.55, `rgba(255,244,200,${(flash * 0.24).toFixed(3)})`);
bg.addColorStop(1, 'rgba(255,244,200,0)');
ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(118, -52); ctx.lineTo(118, 48); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
ctx.restore();
}
ctx.restore();
}
drawCelebrationExitActors(ctx, bounds) {
const t = this.celebrationElapsed - 1.5;
if (t < 0 || t > 6.1) return;
const ss = (v) => { const c = clamp(v, 0, 1); return c * c * (3 - 2 * c); };
const cxClamp = (v) => clamp(v, bounds.left + 24, bounds.right - 24);
const cyClamp = (v) => clamp(v, bounds.top + 28, bounds.bottom - 26);
const cars = this.isMatchTied
? [{ team: 'blue', car: this.blueCar, side: 1 }, { team: 'red', car: this.redCar, side: -1 }]
: [((this.pendingOutcome && (this.pendingOutcome.winner === 'blue' || this.pendingOutcome.winner === 'red')) ? this.pendingOutcome.winner === 'blue' : this.blueScore >= this.redScore)
? { team: 'blue', car: this.blueCar, side: 1 }
: { team: 'red', car: this.redCar, side: -1 }];
const { width: carW } = Car.getDimensions(bounds.minDim);
const offD = carW * 0.5 + 18;
for (let idx = 0; idx < cars.length; idx++) {
const entry = cars[idx];
const { car, team, side } = entry;
const col = team === 'blue' ? '#00e5ff' : '#ff2a55';
const perpA = car.headingAngle + side * Math.PI * 0.5;
const bx = car.x + Math.cos(perpA) * offD, by = car.y + Math.sin(perpA) * offD;
const wx = cxClamp(bx + Math.cos(perpA) * 14), wy = cyClamp(by + Math.sin(perpA) * 14 - 8);
const drvX = t < 1.45 ? wx : wx + Math.sin((t - 1.45) * 1.4) * 6 * side;
// Pick generous non-overlapping standoff offsets (flip side automatically if near a wall)
const refDir = (wx + 60 * side > bounds.right - 28 || wx + 60 * side < bounds.left + 28) ? -side : side;
const camDir = -refDir;
// BEAT 2 — Referee walks to clean offset (~56px), pauses (0.35s), pops party popper (t = 2.65)
if (idx === 0 && t >= 1.4 && t <= 5.85) {
const rwU = ss(clamp((t - 1.4) / 0.9, 0, 1));
const refTX = cxClamp(wx + 56 * refDir), refTY = cyClamp(wy - 6);
const refSX = cxClamp(refTX + 34 * refDir), refSY = cyClamp(wy - 34);
const rx = lerp(refSX, refTX, rwU), ry = lerp(refSY, refTY, rwU);
drawReferee3D(ctx, { x: rx, y: ry, phase: t * (rwU < 1 ? 4.8 : 2.0), scale: 1.04, signal: t >= 2.3 && t <= 4.3 ? 1 : 0 });
const popDir = drvX >= rx ? 1 : -1;
const coneX = rx + popDir * 11, coneY = ry - 6;
ctx.save(); ctx.translate(coneX, coneY); ctx.rotate(popDir > 0 ? -0.72 : Math.PI + 0.72);
ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#ff2a55'; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.moveTo(-4.5, 0); ctx.lineTo(8, -4.5); ctx.lineTo(8, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.restore();
if (t >= 2.65 && t <= 5.25) {
const pt = t - 2.65;
if (pt < 0.36) {
const pu = 1 - pt / 0.36;
ctx.save(); ctx.fillStyle = `rgba(255,244,196,${(0.8 * pu).toFixed(2)})`;
ctx.beginPath(); ctx.arc(coneX + popDir * 9, coneY - 8, 5 + (1 - pu) * 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// Wider, slower confetti & curling ribbon streamer burst fanning out across the ground
const pCols = ['#00e5ff', '#ff2a55', '#ffd166', '#4ade80', '#ffffff', '#c084fc'];
for (let k = 0; k < 32; k++) {
const a = -1.35 + (k / 31) * 1.45 - (popDir < 0 ? 0.42 : 0);
const spd = 44 + (k % 6) * 14;
const vx = Math.cos(a) * spd * popDir, vy = Math.sin(a) * spd - 26;
const px = coneX + vx * (pt * 0.85) + Math.sin(pt * 3 + k) * 4;
const rawY = coneY + vy * (pt * 0.85) + 36 * pt * pt;
const py = Math.min(rawY, wy + 22 + (k % 5) * 4);
const alpha = clamp(1 - pt / 2.55, 0, 1);
if (alpha <= 0.02) continue;
ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = pCols[k % pCols.length]; ctx.strokeStyle = pCols[k % pCols.length];
ctx.translate(px, py); ctx.rotate(pt * (k % 2 ? 4.5 : -4.2) + k);
if (k % 4 === 0) {
ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-2, 3, 2, -2); ctx.quadraticCurveTo(5, -4, 8, 1); ctx.stroke();
} else {
ctx.fillRect(-2.8, -1.4, 5.6, 2.8);
}
ctx.restore();
}
}
}
// BEAT 1 — Winning driver steps out, celebrates, then returns smoothly after DSLR shot
if (t < 0.7) {
const u = t / 0.7;
ctx.save(); ctx.translate(car.x, car.y);
const openA = Math.sin(u * Math.PI);
const ig = ctx.createRadialGradient(0, 0, 2, 0, 0, 28); ig.addColorStop(0, `rgba(255,255,255,${(openA * 0.65).toFixed(2)})`); ig.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha = openA; ctx.beginPath(); ctx.ellipse(0, -12 * openA, 15, 8, 0, 0, Math.PI * 2); ctx.stroke();
ctx.restore();
drawDriver3D(ctx, { x: lerp(car.x, bx, u), y: lerp(car.y, by, u), z: Math.sin(u * Math.PI) * 16, team, pose: 'crouch', phase: t * 5, scale: lerp(0.75, 1.05, u), facing: side, rimSide: -side });
} else if (t < 1.45) {
const u = (t - 0.7) / 0.75;
drawDriver3D(ctx, { x: lerp(bx, wx, u), y: lerp(by, wy, u), z: 0, team, pose: 'walk', phase: t * 5.0, scale: 1.06, facing: side, rimSide: -side });
} else if (t < 5.65) {
drawDriver3D(ctx, { x: drvX, y: wy, z: 0, team, pose: 'celebrate', phase: t * 2.2, scale: 1.08, facing: side, rimSide: -side });
} else {
const u = clamp((t - 5.65) / 0.45, 0, 1);
drawDriver3D(ctx, { x: lerp(drvX, car.x, u), y: lerp(wy, car.y, u), z: Math.sin(u * Math.PI) * 14, team, pose: 'crouch', phase: t * 4.8, scale: lerp(1.06, 0.75, u), facing: side, rimSide: -side });
}
// BEAT 3 — Cameraman moves to distinct wide framing angle (~78px), pauses to aim (0.6s), fires DSLR flash (t = 4.15)
if (idx === 0 && t >= 2.15 && t <= 5.85) {
const cwU = ss(clamp((t - 2.15) / 1.4, 0, 1));
const camTX = cxClamp(wx + 76 * camDir), camTY = cyClamp(wy + 26);
const camSX = cxClamp(camTX + 36 * camDir), camSY = cyClamp(wy + 46);
const camX = lerp(camSX, camTX, cwU), camY = lerp(camSY, camTY, cwU);
const aiming = t >= 3.55 && t <= 4.15;
const flashAmt = (t >= 4.15 && t <= 4.68) ? Math.pow(1 - (t - 4.15) / 0.53, 1.7) : 0;
this.drawCameraman3D(ctx, { x: camX, y: camY, facing: drvX >= camX ? 1 : -1, scale: 1.0, phase: t * (cwU < 1 ? 4.6 : 1.5), walking: cwU < 1, aiming, flash: flashAmt });
if (t >= 4.15 && t <= 5.45) {
const ru = (t - 4.15) / 1.3;
ctx.save(); ctx.translate(drvX, wy - 4);
const a = (1 - ru) * 0.9;
ctx.strokeStyle = `rgba(255,250,225,${a.toFixed(2)})`; ctx.lineWidth = 1.8;
ctx.beginPath(); ctx.arc(0, 0, 16 + ru * 40, 0, Math.PI * 2); ctx.stroke();
const half = 26;
ctx.beginPath();
for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
ctx.moveTo(sx * half, sy * (half - 7)); ctx.lineTo(sx * half, sy * half); ctx.lineTo(sx * (half - 7), sy * half);
}
ctx.stroke(); ctx.restore();
}
}
}
}
drawVictoryLapPill(ctx, bounds) {
const secs = Math.max(0, Math.ceil(this.celebrationTimer));
const label = `VICTORY LAP · ${secs}s · SKIP`;
ctx.save();
ctx.font = '800 10px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
const w = ctx.measureText(label).width + 22, h = 23;
const x = bounds.right - w - 12, y = Math.max(bounds.top + 12, 62);
this._victoryPillRect = { x, y, w, h };
traceRoundedRect(ctx, x, y, w, h, 11.5);
ctx.fillStyle = 'rgba(6, 11, 24, 0.72)'; ctx.fill();
const strokeCol = this.isMatchTied ? '#ffd166' : (this.blueScore >= this.redScore ? '#00e5ff' : '#ff2a55');
ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.2; ctx.stroke();
ctx.fillStyle = '#eef6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(label, x + w * 0.5, y + h * 0.5 + 0.5);
ctx.restore();
}
drawCutsceneSkipHint(ctx) {
const bounds = this.arena.bounds;
const x = bounds.centerX, y = bounds.bottom - 22;
ctx.save();
ctx.font = '800 10px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
const txt = 'SKIP · SPACE / ENTER / CLICK';
const w = ctx.measureText(txt).width + 24;
traceRoundedRect(ctx, x - w * 0.5, y - 12, w, 24, 12);
ctx.fillStyle = 'rgba(7,12,26,.72)'; ctx.fill();
ctx.strokeStyle = 'rgba(0,229,255,.52)'; ctx.lineWidth = 1.15; ctx.stroke();
ctx.fillStyle = '#d8efff'; ctx.fillText(txt, x, y + 0.5);
ctx.restore();
}
drawIntroOverlay(ctx) {
const bounds = this.arena.bounds;
const dangerTop = bounds.centerY - this.dangerBox.size * 0.5;
const upperSpace = dangerTop - bounds.top;
const anchorY = upperSpace >= 100
? Math.max(bounds.top + 56, dangerTop - Math.min(72, upperSpace * 0.34))
: bounds.centerY;
let text = '';
let subText = '';
let scale = 1;
let alpha = 1;
let color = '#00e5ff';
let isDigit = false;
if (this.state === 'intro') {
const totalIntro = this.getTotalIntroDuration();
const elapsed = clamp(totalIntro - this.introRemaining, 0, totalIntro);
if (elapsed < CONFIG.INTRO.bannerDuration) {
const progress = clamp(elapsed / CONFIG.INTRO.bannerDuration, 0, 1);
text = this.getIntroBannerText();
          subText = `BLUE ${this.blueScore}  •  RED ${this.redScore}  (FIRST TO ${CONFIG.MATCH.targetScore})`;
color = text === 'SUDDEN DEATH'
? '#ff2a55'
: text === 'FINAL ROUND'
? '#ffd166'
: '#00e5ff';
scale = lerp(1.18, 0.98, Math.min(1, progress * 2.2));
alpha = progress > 0.84
? clamp(1 - (progress - 0.84) / 0.16, 0, 1)
: clamp(progress * 5, 0, 1);
} else {
isDigit = true;
const countElapsed = elapsed - CONFIG.INTRO.bannerDuration;
const idx = clamp(Math.floor(countElapsed / CONFIG.INTRO.stepDuration), 0, CONFIG.INTRO.countdownSteps.length - 1);
const stepProgress = (countElapsed % CONFIG.INTRO.stepDuration) / CONFIG.INTRO.stepDuration;
text = CONFIG.INTRO.countdownSteps[idx];
subText = 'GET READY';
color = idx === 0 ? '#00e5ff' : idx === 1 ? '#ff9f1c' : '#ff2a55';
scale = lerp(1.36, 0.96, Math.min(1, stepProgress * 1.4));
alpha = clamp(1 - Math.max(0, stepProgress - 0.72) / 0.28, 0, 1);
}
} else {
text = 'GO!';
const progress = clamp(1 - this.goBannerTimer / CONFIG.INTRO.goFlashDuration, 0, 1);
color = '#38f8b0';
scale = lerp(1.0, 1.38, progress);
alpha = clamp(1 - progress, 0, 1);
}
const baseFontSize = isDigit
? clamp(bounds.minDim * 0.115, 42, 82)
: clamp(bounds.minDim * 0.082, 30, 62);
ctx.save();
ctx.translate(bounds.centerX, anchorY);
ctx.scale(scale, scale);
ctx.globalAlpha = alpha;
      ctx.font = `900 ${baseFontSize.toFixed(1)}px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.shadowColor = color;
ctx.shadowBlur = 24;
ctx.fillStyle = color;
ctx.fillText(text, 0, 0);
ctx.shadowBlur = 0;
ctx.fillStyle = '#ffffff';
ctx.fillText(text, 0, 0);
if (subText) {
ctx.font = '700 11.5px Orbitron, Bahnschrift, "Segoe UI", system-ui, sans-serif';
ctx.fillStyle = '#cbe0f8';
ctx.fillText(subText, 0, baseFontSize * 0.7);
}
ctx.restore();
}
loop(timestamp) {
if (this.lastTimestamp === null) { this.lastTimestamp = timestamp; }
const rawDt = (timestamp - this.lastTimestamp) / 1000;
this.lastTimestamp = timestamp;
const dt = clamp(rawDt, 0, CONFIG.MAX_DT);
try {
this.update(dt);
this.render();
} catch (err) {
if (!this._loggedLoopError) {
this._loggedLoopError = true;
console.error('[DANGER] Frame loop error:', err);
}
if (this.isSplashActive) { this.finishSplash(); }
}
this.rafId = requestAnimationFrame(this.loop);
}
}
function forceRevealLobbyFallback() {
try {
const splash = document.getElementById('splash-screen');
const lobby = document.getElementById('start-overlay');
const hud = document.getElementById('hud');
const canvas = document.getElementById('arena-canvas');
if (splash) {
splash.classList.add('is-exiting');
splash.hidden = true;
}
if (hud) hud.hidden = true;
if (canvas) canvas.hidden = true;
if (lobby) lobby.hidden = false;
} catch (_) {} }
let activeGame = null;
let bootRecoveryScheduled = false;
const scheduleSplashRecovery = (delayMs) => {
if (bootRecoveryScheduled) return;
bootRecoveryScheduled = true;
setTimeout(() => {
const splash = document.getElementById('splash-screen');
if (splash && !splash.hidden) {
if (activeGame && typeof activeGame.finishSplash === 'function') {
try {
activeGame.finishSplash();
return;
} catch (_) {} }
forceRevealLobbyFallback();
}
}, Math.max(0, delayMs));
};
window.addEventListener('error', (ev) => {
if (!activeGame) {
console.warn('[DANGER] Uncaught boot error:', ev && (ev.error || ev.message || ev));
scheduleSplashRecovery(Math.min(Math.round(CONFIG.LOBBY.splashDuration * 1000), 7000));
} });
window.addEventListener('unhandledrejection', (ev) => {
if (!activeGame) {
console.warn('[DANGER] Unhandled boot promise rejection:', ev && ev.reason);
scheduleSplashRecovery(Math.min(Math.round(CONFIG.LOBBY.splashDuration * 1000), 7000));
} });
scheduleSplashRecovery(Math.min(Math.round((CONFIG.LOBBY.splashDuration + 0.75) * 1000), 7550));
window.__dangerSkipSplash = () => {
if (activeGame && typeof activeGame.finishSplash === 'function') {
try { activeGame.finishSplash(); return; } catch (err) { console.warn('[DANGER] Splash skip warning:', err); }
}
forceRevealLobbyFallback();
};
try {
activeGame = new DangerGame();
activeGame.init();
} catch (err) {
console.warn('[DANGER] Boot initialization failed:', err);
activeGame = null;
setTimeout(forceRevealLobbyFallback, 800);
}
})();
