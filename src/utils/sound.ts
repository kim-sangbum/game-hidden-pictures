// Web Audio API Sound Synthesizer (Works 100% offline with zero external audio assets)
// 효과음(SoundFX)과 배경음악(BgmPlayer)이 소리 장치(AudioContext) 하나를 함께 쓴다.

let sharedCtx: AudioContext | null = null;
function getAudioContext(): AudioContext {
  if (!sharedCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

class SoundFX {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    this.ctx = getAudioContext();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Cheerful rising chime when finding a correct difference
  playCorrect() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Do-Mi-Sol-Do)

      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.28);
      });
    } catch {
      // AudioContext fallback
    }
  }

  // Cartoon boing/wrong buzzer for miss penalty
  playWrong() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // ignore
    }
  }

  // Fanfare when clearing round/stage
  playFanfare() {
    if (!this.enabled) return;
    bgm.duck(1.2);
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chords = [
        [523.25, 659.25], // C - E
        [659.25, 783.99], // E - G
        [783.99, 1046.50],// G - C
        [1046.50, 1318.51] // C - E
      ];

      chords.forEach((chord, i) => {
        chord.forEach(freq => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.12);

          gain.gain.setValueAtTime(0.2, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.4);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.45);
        });
      });
    } catch {
      // ignore
    }
  }

  // Sad sound when hearts depleted
  playGameOver() {
    if (!this.enabled) return;
    bgm.duck(1.6);
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [440, 415.3, 392, 349.2]; // A4, Ab4, G4, F4

      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.2);

        gain.gain.setValueAtTime(0.2, now + i * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.2 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.2);
        osc.stop(now + i * 0.2 + 0.38);
      });
    } catch {
      // ignore
    }
  }

  // Gentle pop for button click
  playPop() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // ignore
    }
  }
}

export const sound = new SoundFX();

// ==========================================
// 배경음악 (BGM)
// ==========================================
// 곡 이름:
// - color: 틀린색찾기(밝은 오르골풍, BPM 108)
// - picture: 틀린그림찾기(차분한 왈츠, BPM 84)
// - bounce: 통통 튀는 피크닉 행진곡(BPM 128)
// - hero: 씩씩하고 신나는 모험 테마(BPM 132)
// - picnic: 상쾌하고 경쾌한 스윙/팝(BPM 120)
export type BgmTrack = 'color' | 'picture' | 'bounce' | 'hero' | 'picnic';

// 음 하나: 시작 박(beat), 길이(박), MIDI 음 번호, 소리 종류
interface Note { at: number; len: number; midi: number; voice: 'bell' | 'bass' | 'soft' | 'pad'; }
interface TrackDef { bpm: number; beats: number; notes: Note[]; }

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// [음, 길이(박)] 목록을 이어 붙여 Note 배열로 만든다. 음이 null이면 쉼표
function line(parts: [number | null, number][], voice: Note['voice'], start = 0): Note[] {
  const out: Note[] = [];
  let at = start;
  for (const [midi, len] of parts) {
    if (midi !== null) out.push({ at, len, midi, voice });
    at += len;
  }
  return out;
}

// 틀린색찾기: 다장조, C - Am - F - G 반복. 8분음표 중심의 오르골 멜로디 (4/4, 4마디 = 16박)
const COLOR_TRACK: TrackDef = {
  bpm: 108,
  beats: 16,
  notes: [
    ...line([[76, .5], [79, .5], [84, 1], [83, .5], [79, .5], [76, 1],
             [76, .5], [72, .5], [69, 1], [72, 1], [76, 1],
             [77, .5], [81, .5], [84, 1], [81, .5], [77, .5], [72, 1],
             [74, .5], [79, .5], [83, 1], [79, 1], [74, 1]], 'bell'),
    // 베이스: 마디마다 1·3박에 근음
    ...[48, 45, 41, 43].flatMap((root, bar) => [
      { at: bar * 4, len: 1.5, midi: root, voice: 'bass' as const },
      { at: bar * 4 + 2, len: 1.5, midi: root + 7, voice: 'bass' as const },
    ]),
  ],
};

// 틀린그림찾기: 바장조 3/4 왈츠. F - Dm - Bb - C - F - Am - Bb - C (8마디 = 24박)
const WALTZ_CHORDS: [number, number, number][] = [
  [41, 65, 69], [38, 62, 65], [46, 62, 65], [48, 64, 67],
  [41, 65, 69], [45, 64, 67], [46, 62, 65], [48, 64, 67],
];
const PICTURE_TRACK: TrackDef = {
  bpm: 84,
  beats: 24,
  notes: [
    ...line([[72, 2], [69, 1], [74, 3], [77, 2], [74, 1], [72, 3],
             [69, 1], [72, 1], [77, 1], [76, 3], [74, 2], [70, 1], [72, 2], [67, 1]], 'soft'),
    // 쿵-짝-짝: 1박에 낮은 근음, 2·3박에 화음 두 음
    ...WALTZ_CHORDS.flatMap(([root, a, b], bar) => [
      { at: bar * 3, len: 2.5, midi: root, voice: 'bass' as const },
      { at: bar * 3 + 1, len: .8, midi: a, voice: 'pad' as const },
      { at: bar * 3 + 1, len: .8, midi: b, voice: 'pad' as const },
      { at: bar * 3 + 2, len: .8, midi: a, voice: 'pad' as const },
      { at: bar * 3 + 2, len: .8, midi: b, voice: 'pad' as const },
    ]),
  ],
};

// 신나는 피크닉 행진곡: 다장조 4/4, C - G - Am - F - C - G - C - G (8마디 = 32박, BPM 128)
const BOUNCE_CHORDS: number[] = [48, 43, 45, 41, 48, 43, 48, 43];
const BOUNCE_TRACK: TrackDef = {
  bpm: 128,
  beats: 32,
  notes: [
    ...line([
      // 1~2마디: C - G (도미솔~ 라솔미~ 레미파미레도)
      [72, .5], [76, .5], [79, .5], [84, .5], [81, .5], [79, .5], [76, 1],
      [74, .5], [76, .5], [77, .5], [76, .5], [74, 1], [79, 1],
      // 3~4마디: Am - F (라도시라 솔~ 파미레도 레미파~)
      [81, .5], [72, .5], [83, .5], [81, .5], [79, 1], [76, 1],
      [77, .5], [76, .5], [74, .5], [72, .5], [74, .5], [76, .5], [77, 1],
      // 5~6마디: C - G (솔도미솔 라솔미도 레미파미레~)
      [79, .5], [72, .5], [76, .5], [79, .5], [81, .5], [79, .5], [76, .5], [72, .5],
      [74, .5], [76, .5], [77, .5], [76, .5], [74, 1.5], [79, .5],
      // 7~8마디: C - G (도레미솔 도~ 라솔파미 레~ 도)
      [72, .5], [74, .5], [76, .5], [79, .5], [84, 1], [81, .5], [79, .5],
      [77, .5], [76, .5], [74, 1], [72, 1.5], [null, .5],
    ], 'bell'),
    // 통통 튀는 스타카토 베이스 (1·2·3·4박 워킹)
    ...BOUNCE_CHORDS.flatMap((root, bar) => [
      { at: bar * 4, len: .6, midi: root, voice: 'bass' as const },
      { at: bar * 4 + 1, len: .4, midi: root + 12, voice: 'pad' as const },
      { at: bar * 4 + 2, len: .6, midi: root + 7, voice: 'bass' as const },
      { at: bar * 4 + 3, len: .4, midi: root + 12, voice: 'pad' as const },
    ]),
  ],
};

// 씩씩하고 신나는 모험 테마: 사장조 4/4, G - D - Em - C - G - D - G - D (8마디 = 32박, BPM 132)
const HERO_CHORDS: number[] = [43, 50, 40, 48, 43, 50, 43, 50];
const HERO_TRACK: TrackDef = {
  bpm: 132,
  beats: 32,
  notes: [
    ...line([
      // 1~2마디: G - D (레솔시레 시솔 레~ 파#라레~)
      [74, .5], [79, .5], [83, .5], [86, .5], [83, .5], [79, .5], [74, 1],
      [78, .5], [81, .5], [86, 1], [81, 1], [78, 1],
      // 3~4마디: Em - C (미솔시레 시솔 미~ 도미솔도 솔미)
      [76, .5], [79, .5], [83, .5], [86, .5], [83, .5], [79, .5], [76, 1],
      [72, .5], [76, .5], [79, .5], [84, .5], [79, 1], [76, 1],
      // 5~6마디: G - D (솔라시도 레~ 시솔 라시도라 솔파#레)
      [79, .5], [81, .5], [83, .5], [84, .5], [86, 1], [83, .5], [79, .5],
      [81, .5], [83, .5], [84, .5], [81, .5], [79, .5], [78, .5], [74, 1],
      // 7~8마디: G - D (솔시레솔~ 미레시 솔~ 레~)
      [79, .5], [83, .5], [86, .5], [91, 1], [88, .5], [86, .5], [83, .5],
      [79, 1.5], [null, .5], [74, 1.5], [null, .5],
    ], 'bell'),
    // 8비트 느낌의 경쾌한 베이스
    ...HERO_CHORDS.flatMap((root, bar) => [
      { at: bar * 4, len: .7, midi: root, voice: 'bass' as const },
      { at: bar * 4 + 1, len: .5, midi: root + 7, voice: 'bass' as const },
      { at: bar * 4 + 2, len: .7, midi: root + 12, voice: 'bass' as const },
      { at: bar * 4 + 3, len: .5, midi: root + 7, voice: 'bass' as const },
    ]),
  ],
};

// 상쾌한 스윙/팝: 바장조 4/4, F - C - Dm - Bb - F - C - F - C (8마디 = 32박, BPM 120)
const PICNIC_CHORDS: number[] = [41, 48, 50, 46, 41, 48, 41, 48];
const PICNIC_TRACK: TrackDef = {
  bpm: 120,
  beats: 32,
  notes: [
    ...line([
      // 1~2마디: F - C
      [77, .5], [81, .5], [84, 1], [81, .5], [77, .5], [72, 1],
      [79, .5], [76, .5], [72, .5], [76, .5], [79, 1.5], [null, .5],
      // 3~4마디: Dm - Bb
      [74, .5], [77, .5], [81, 1], [77, .5], [74, .5], [69, 1],
      [70, .5], [74, .5], [77, .5], [82, .5], [81, 1], [79, 1],
      // 5~6마디: F - C
      [77, .5], [79, .5], [81, .5], [84, .5], [86, 1], [84, .5], [81, .5],
      [79, .5], [76, .5], [72, .5], [76, .5], [79, 1], [84, 1],
      // 7~8마디: F - C
      [81, .5], [77, .5], [74, .5], [72, .5], [77, 1], [81, .5], [77, .5],
      [79, .5], [76, .5], [72, 1], [77, 1.5], [null, .5],
    ], 'bell'),
    ...PICNIC_CHORDS.flatMap((root, bar) => [
      { at: bar * 4, len: .8, midi: root, voice: 'bass' as const },
      { at: bar * 4 + 1.5, len: .5, midi: root + 7, voice: 'pad' as const },
      { at: bar * 4 + 2, len: .8, midi: root + 12, voice: 'bass' as const },
      { at: bar * 4 + 3, len: .5, midi: root + 7, voice: 'pad' as const },
    ]),
  ],
};

const TRACKS: Record<BgmTrack, TrackDef> = {
  color: COLOR_TRACK,
  picture: PICTURE_TRACK,
  bounce: BOUNCE_TRACK,
  hero: HERO_TRACK,
  picnic: PICNIC_TRACK,
};

// 배경음악 전체 크기. 효과음(0.15~0.25)을 가리지 않게 낮게 둔다
const BGM_VOLUME = 0.06;
const LOOKAHEAD_SEC = 0.25; // 이만큼 앞의 음을 미리 예약한다
const TICK_MS = 60;         // 예약 확인 간격
const FADE_SEC = 0.5;       // 곡 바꿀 때 소리를 줄이고 키우는 시간

class BgmPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;      // 지금 곡의 소리 통로 (곡을 바꾸면 새로 만든다)
  private timer: ReturnType<typeof setInterval> | null = null;
  private playing: BgmTrack | null = null;  // 실제로 나오는 곡
  private wanted: BgmTrack = 'color';       // 나와야 하는 곡
  private loopStart = 0;
  private nextIndex = 0;
  private unlocked = false;
  private voices: Record<BgmTrack, number> = { color: 0, picture: 0, bounce: 0, hero: 0, picnic: 0 };
  private live = new Set<OscillatorNode>(); // 지금 곡에서 아직 울리는 음 (곡을 바꿀 때 끝낸다)
  public enabled = true;

  constructor() {
    if (typeof document !== 'undefined') {
      // 다른 탭으로 가면 멈추고, 돌아오면 다시 튼다
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stopPlayback();
        else this.refresh();
      });
    }
  }

  // 브라우저는 사용자가 한 번 누르기 전에는 소리를 못 내게 한다. 첫 클릭·터치 때 부른다
  unlock() {
    if (this.unlocked) return;
    try {
      this.ctx = getAudioContext();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.unlocked = true;
      this.refresh();
    } catch {
      // 소리 장치를 못 쓰는 환경
    }
  }

  setTrack(track: BgmTrack) {
    this.wanted = track;
    this.refresh();
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.refresh();
  }

  // 효과음이 잘 들리게 배경음악을 잠깐 줄였다가 되돌린다
  duck(seconds: number) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const g = this.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(BGM_VOLUME * 0.3, now + 0.1);
    g.setValueAtTime(BGM_VOLUME * 0.3, now + seconds);
    g.linearRampToValueAtTime(BGM_VOLUME, now + seconds + 0.6);
  }

  // 시험용으로 지금 상태를 읽는다 (바꾸지 않음)
  state() {
    return { playing: this.playing, wanted: this.wanted, enabled: this.enabled, unlocked: this.unlocked, voices: { ...this.voices } };
  }

  // 켜짐·곡·탭 상태에 맞춰 틀거나 바꾸거나 멈춘다
  private refresh() {
    const shouldPlay = this.enabled && this.unlocked && !(typeof document !== 'undefined' && document.hidden);
    if (!shouldPlay) { this.stopPlayback(); return; }
    if (this.playing === this.wanted) return;
    this.stopPlayback();
    this.startPlayback(this.wanted);
  }

  private startPlayback(track: BgmTrack) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.master) {
      this.master = ctx.createGain();
      this.master.gain.value = BGM_VOLUME;
      this.master.connect(ctx.destination);
    }
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE_SEC);
    bus.connect(this.master);
    this.bus = bus;
    this.playing = track;
    this.loopStart = ctx.currentTime + 0.1;
    this.nextIndex = 0;
    const sorted = [...TRACKS[track].notes].sort((a, b) => a.at - b.at);
    this.timer = setInterval(() => this.schedule(track, sorted, bus), TICK_MS);
    this.schedule(track, sorted, bus);
  }

  // 지금 곡을 부드럽게 줄이고 예약을 멈춘다. 이미 예약된 음은 줄어든 통로에서 조용히 끝난다
  private stopPlayback() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const bus = this.bus;
    if (bus && this.ctx) {
      const now = this.ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + FADE_SEC);
      setTimeout(() => bus.disconnect(), (FADE_SEC + 0.2) * 1000);
      // 길게 울리는 음도 소리가 다 줄어드는 때에 맞춰 끝낸다
      for (const o of this.live) {
        try {
          o.stop(now + FADE_SEC + 0.05);
        } catch {
          // 이미 끝난 음
        }
      }
    }
    this.live = new Set();
    this.bus = null;
    this.playing = null;
  }

  private schedule(track: BgmTrack, notes: Note[], bus: GainNode) {
    const ctx = this.ctx;
    if (!ctx || this.bus !== bus) return;
    const def = TRACKS[track];
    const beat = 60 / def.bpm;
    const loopLen = def.beats * beat;
    const until = ctx.currentTime + LOOKAHEAD_SEC;
    // 너무 늦어졌으면(탭이 잠깐 멈춘 경우 등) 지금부터 다시 시작한다
    if (this.loopStart + notes[this.nextIndex].at * beat < ctx.currentTime - 0.5) {
      this.loopStart = ctx.currentTime + 0.05;
      this.nextIndex = 0;
    }
    for (;;) {
      const n = notes[this.nextIndex];
      const when = this.loopStart + n.at * beat;
      if (when > until) break;
      this.playNote(track, n, when, beat, bus);
      this.nextIndex++;
      if (this.nextIndex >= notes.length) {
        this.nextIndex = 0;
        this.loopStart += loopLen;
      }
    }
  }

  private playNote(track: BgmTrack, n: Note, when: number, beat: number, bus: GainNode) {
    const ctx = this.ctx!;
    const freq = midiToFreq(n.midi);
    const dur = n.len * beat;
    const out = ctx.createGain();
    out.connect(bus);
    const oscs: OscillatorNode[] = [];
    const add = (type: OscillatorType, f: number, level: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, when);
      g.gain.value = level;
      o.connect(g);
      g.connect(out);
      oscs.push(o);
    };
    let attack = 0.01, peak = 1, release = 0.6;
    if (n.voice === 'bell') { add('sine', freq, 1); add('triangle', freq * 2, 0.18); release = Math.max(0.5, dur * 1.4); }
    else if (n.voice === 'bass') { add('triangle', freq, 1); peak = 0.8; release = dur; }
    else if (n.voice === 'soft') { add('sine', freq, 1); add('sine', freq * 2, 0.08); attack = 0.05; peak = 0.9; release = dur * 1.1; }
    else { add('sine', freq, 1); attack = 0.03; peak = 0.28; release = dur; }
    out.gain.setValueAtTime(0, when);
    out.gain.linearRampToValueAtTime(peak, when + attack);
    out.gain.exponentialRampToValueAtTime(0.001, when + attack + release);
    const end = when + attack + release + 0.05;
    this.voices[track] += oscs.length;
    const live = this.live;
    for (const o of oscs) {
      live.add(o);
      o.start(when);
      o.stop(end);
      o.onended = () => {
        this.voices[track]--;
        live.delete(o);
        o.disconnect();
      };
    }
    setTimeout(() => out.disconnect(), (end - ctx.currentTime + 0.1) * 1000);
  }
}

export const bgm = new BgmPlayer();

// 브라우저 시험에서 배경음악 상태를 읽을 수 있게 한다 (읽기 전용)
if (typeof window !== 'undefined') {
  (window as unknown as { __bgmState: () => ReturnType<BgmPlayer['state']> }).__bgmState = () => bgm.state();
}
