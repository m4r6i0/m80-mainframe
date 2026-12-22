// Claude Code "working" indicator per look (approved on 2026-11-28, mockup .code/prototipos/2026-11-28-spinner-temas.html).
// verbos: written to ~/.claude/settings.json as spinnerVerbs { mode: 'replace' } when the look changes (extension.js).
// brilho: claudeShimmer of the look's Claude theme (the light end of the indicator's animated gradient).
// The five C64 looks (dicopy, machmon, sector, raster, drive1541) were approved on 2026-12-05.
const SPINNER = {
  clipper: { brilho: '#FFFFB3', verbos: ['Compiling', 'Linking', 'Indexing', 'Reindexing', 'Seeking', 'Replacing', 'Appending', 'Packing'] },
  turbo: { brilho: '#FFFFB3', verbos: ['Compiling', 'Linking', 'Stepping', 'Tracing', 'Evaluating', 'Building', 'Debugging', 'Making'] },
  norton: { brilho: '#B3FFFF', verbos: ['Copying', 'Moving', 'Viewing', 'Comparing', 'Splitting', 'Unpacking', 'Browsing', 'Syncing'] },
  fosforo: { brilho: '#A3FFA3', verbos: ['Booting', 'Spooling', 'Polling', 'Refreshing', 'Scanning', 'Echoing', 'Paging', 'Blinking'] },
  ambar: { brilho: '#FFDB8C', verbos: ['Querying', 'Indexing', 'Sorting', 'Locating', 'Filtering', 'Summing', 'Browsing', 'Packing'] },
  laplink: { brilho: '#00004C', verbos: ['Transferring', 'Syncing', 'Handshaking', 'Sending', 'Receiving', 'Cloning', 'Linking', 'Verifying'] },
  manifest: { brilho: '#FFD98C', verbos: ['Probing', 'Mapping', 'Optimizing', 'Inspecting', 'Benchmarking', 'Measuring', 'Tuning', 'Listing'] },
  sdsf: { brilho: '#A7FBA7', verbos: ['Submitting', 'Spooling', 'Dispatching', 'Allocating', 'Purging', 'Releasing', 'Holding', 'Routing'] },
  neon: { brilho: '#FFA0ED', verbos: ['Jacking in', 'Breaching', 'Overclocking', 'Netrunning', 'Glitching', 'Rerouting', 'Splicing', 'Ghosting'] },
  soc: { brilho: '#A8CBFF', verbos: ['Triaging', 'Correlating', 'Monitoring', 'Hunting', 'Escalating', 'Containing', 'Enriching', 'Alerting'] },
  red: { brilho: '#F19DA1', verbos: ['Enumerating', 'Pivoting', 'Exploiting', 'Escalating', 'Exfiltrating', 'Fuzzing', 'Spoofing', 'Tunneling'] },
  zero: { brilho: '#152C68', verbos: ['Verifying', 'Authenticating', 'Authorizing', 'Attesting', 'Rotating keys', 'Validating', 'Scoping', 'Signing'] },
  cipher: { brilho: '#F5DEAE', verbos: ['Hashing', 'Mining', 'Signing', 'Encrypting', 'Decrypting', 'Validating', 'Chaining', 'Salting'] },
  dicopy: { brilho: '#F5F7A8', verbos: ['Copying', 'Nibbling', 'Reading tracks', 'Writing sectors', 'Verifying', 'Backing up', 'Formatting', 'Loading'] },
  machmon: { brilho: '#E2E0FF', verbos: ['Peeking', 'Poking', 'Disassembling', 'Assembling', 'Jumping', 'Stepping', 'Dumping', 'Loading'] },
  sector: { brilho: '#C8F0EC', verbos: ['Seeking', 'Reading sectors', 'Editing bytes', 'Validating', 'Scanning tracks', 'Chaining', 'Writing', 'Checking BAM'] },
  raster: { brilho: '#F5F7A8', verbos: ['Rastering', 'Scrolling', 'Syncing', 'Cracking the beat', 'Demoing', 'Flashing', 'Timing', 'Playing SID'] },
  drive1541: { brilho: '#3A2A10', verbos: ['Spinning up', 'Stepping head', 'Reading', 'Writing', 'Formatting', 'Validating', 'Scratching', 'Loading'] },
  dvx: { brilho: '#A8FFFF', verbos: ['Rearranging', 'Iconifying', 'Zooming', 'Switching windows', 'Transferring', 'Learning', 'Opening window', 'Closing window'] },
  cockpit: { brilho: '#FFD4A8', verbos: ['Scanning for next disk', 'Reading track', 'Verifying', 'Formatting', 'Writing', 'Retrying', 'Analysing', 'Copying'] },
  'touch-a': { brilho: '#A8FFA7', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-b': { brilho: '#A7FFBF', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-c': { brilho: '#BCFADB', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-1': { brilho: '#FFFFFF', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-2': { brilho: '#FFFFFF', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-3': { brilho: '#BCFADB', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-4': { brilho: '#FFD000', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  'touch-5': { brilho: '#0B4FB3', verbos: ['Touching', 'Scanning the screen', 'Crossing beams', 'Rereading discs', 'Loading application', 'Printing', 'Selecting', 'Reading disc'] },
  graphite: { brilho: '#BCD7FF', verbos: ['Sketching', 'Drafting', 'Shading', 'Outlining', 'Refining', 'Inking'] },
  midnight: { brilho: '#A9EBE4', verbos: ['Stargazing', 'Drifting', 'Charting', 'Navigating', 'Glowing', 'Dreaming'] },
  daylight: { brilho: '#0D2B60', verbos: ['Brightening', 'Clarifying', 'Polishing', 'Sorting', 'Tidying', 'Shining'] },
  porcelain: { brilho: '#053734', verbos: ['Glazing', 'Firing', 'Shaping', 'Smoothing', 'Crafting', 'Finishing'] },
  forest: { brilho: '#BEEFD2', verbos: ['Growing', 'Rooting', 'Branching', 'Sprouting', 'Foraging', 'Weaving'] },
  dusk: { brilho: '#DFD2FF', verbos: ['Composing', 'Reflecting', 'Gathering', 'Settling', 'Fading in', 'Calming'] },
  ember: { brilho: '#FFCBAE', verbos: ['Kindling', 'Forging', 'Smelting', 'Tempering', 'Stoking', 'Welding'] },
  ocean: { brilho: '#B1E6FF', verbos: ['Diving', 'Charting', 'Sailing', 'Surfacing', 'Navigating', 'Sounding'] },
  contrast: { brilho: '#FFED91', verbos: ['Focusing', 'Sharpening', 'Highlighting', 'Outlining', 'Clarifying', 'Isolating'] },
  mist: { brilho: '#242061', verbos: ['Condensing', 'Drifting', 'Filtering', 'Clearing', 'Settling', 'Distilling'] },
};
// Claude theme file of each hand-written look (the generated ones use the look id)
const ARQUIVO_CLAUDE = { clipper: 'clipper87', turbo: 'turbo7', norton: 'norton5', sdsf: 'sdsf3270' };
module.exports = { SPINNER, ARQUIVO_CLAUDE };
