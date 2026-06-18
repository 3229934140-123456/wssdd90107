import { create } from 'zustand';
import type { Artist, HotSearch, Note, NoteStatus, RoleType, TrajectoryPoint } from '../types';
import { mockArtist, mockNotes } from '../data/mockData';

const STORAGE_KEYS = {
  artist: 'hotsearch_monitor_artist',
  notes: 'hotsearch_monitor_notes',
};

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const saveToStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
};

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickN = <T,>(arr: T[], n: number): T[] => {
  const copy = [...arr];
  const result: T[] = [];
  while (result.length < n && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
};

const pickOne = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const generateTrajectory = (
  startRank: number,
  endRank: number,
  hours: number,
  isControversial: boolean
): TrajectoryPoint[] => {
  const points: TrajectoryPoint[] = [];
  const now = new Date();
  const totalSteps = hours * 2;
  const eventIndices = new Set<number>([
    0,
    Math.floor(totalSteps * 0.3),
    Math.floor(totalSteps * 0.6),
    totalSteps - 1,
  ]);

  for (let i = 0; i <= totalSteps; i++) {
    const time = new Date(now.getTime() - (totalSteps - i) * 30 * 60 * 1000);
    const progress = i / totalSteps;
    const randomJitter = randInt(-3, 3);
    const rank = Math.max(
      1,
      Math.round(startRank + (endRank - startRank) * progress + randomJitter)
    );
    const heat = Math.round(
      120000 + (900000 - 120000) * progress + Math.random() * 80000
    );

    let event: string | undefined;
    if (eventIndices.has(i)) {
      if (i === 0) event = '首次进入热搜榜';
      else if (i === totalSteps - 1) event = '当前热度峰值';
      else if (progress < 0.5) event = '排名快速上升，进入前30';
      else event = isControversial ? '争议话题开始发酵' : '话题讨论量激增';
    }

    points.push({
      time: time.toISOString(),
      rank,
      heat,
      event,
      marketingBurst: i >= Math.floor(totalSteps * 0.2) && i <= Math.floor(totalSteps * 0.5),
      controlDeformation: i >= Math.floor(totalSteps * 0.4) && Math.random() > 0.4,
      negativeBinding: isControversial && i >= Math.floor(totalSteps * 0.5),
    });
  }
  return points;
};

const generateHotSearchesForArtist = (artist: Artist): HotSearch[] => {
  const result: HotSearch[] = [];
  const primaryName = artist.name;
  const alias = artist.aliases[0] || primaryName;
  const show = artist.currentShow || '新节目';
  const competitors = artist.competitors.length > 0 ? artist.competitors : ['竞品A', '竞品B', '竞品C'];

  const positiveTemplates = [
    () => [`${primaryName} ${show.replace(/[《》]/g, '')}舞台造型`, `${alias}绝美造型`],
    () => [`${primaryName} 二公第一名`, '实至名归'],
    () => [`${primaryName} 三公路透`, `${alias}古装造型惊艳`],
    () => [`${primaryName} 直拍`, `${alias}舞台表现力`],
    () => [`${primaryName} 反差感`, `${alias}性格圈粉`],
    () => [`${primaryName} 暖心细节`, `${alias}人品获赞`],
  ];
  const controversialTemplates = [
    () => [`${primaryName} 耍大牌`, `${alias}态度傲慢`],
    () => [`${primaryName} 过往言论`, `${alias}黑历史被扒`],
    () => [`${primaryName} 划水`, `${alias}舞台不认真`],
    () => [`${primaryName} 整容传闻`, `${alias}脸僵`],
  ];
  const competitorTemplates = [
    (comp: string) => [`${comp} 人气断层第一`, 'C位预定'],
    (comp: string) => [`${comp} rap炸场`, '实力派认证'],
    (comp: string) => [`${comp} 时尚资源`, '高奢代言官宣'],
    (comp: string) => [`${comp} 新剧路透`, '古装造型出圈'],
  ];

  const positiveSearches = pickN(positiveTemplates, 3).map((tpl, idx) => {
    const [keyword, tag] = tpl();
    const rank = randInt(2, 25);
    const trajectory = generateTrajectory(randInt(35, 50), rank, randInt(1, 3), false);
    const peakRank = Math.min(...trajectory.map((p) => p.rank));
    const stableKey = `pos-${idx}`;
    return {
      id: `hs-pos-${primaryName}-${idx}`,
      stableKey,
      keyword,
      rank,
      heat: trajectory[trajectory.length - 1].heat,
      trend: pickOne(['up', 'up', 'stable']) as 'up' | 'stable',
      category: 'positive' as const,
      artistId: artist.id,
      isMarketing: Math.random() > 0.4,
      riskLevel: 'low' as const,
      peakRank,
      firstSeen: trajectory[0].time,
      trajectory,
      marketingInfo: {
        totalAccounts: randInt(5, 30),
        peakTime: new Date(Date.now() - randInt(15, 120) * 60 * 1000).toISOString(),
        concentrationLevel: pickOne(['low', 'medium', 'high'] as const),
        samplePosts: pickN(
          ['娱乐圈爆姐', '星探阿K', '综艺扒姐', '娱乐八卦社长', '瓜田小队长', '路透小能手', '追星现场'],
          randInt(2, 4)
        ),
      },
      controlCommentInfo: {
        mainTags: [
          `#${primaryName}${show.replace(/[《》]/g, '')}#`,
          `#${tag}#`,
          ...(artist.fanAbbr.length > 0 ? [`#${artist.fanAbbr[0]}永远的神#`] : []),
        ].slice(0, 3),
        deformedTags: [
          `#${primaryName.split('').map((c, i) => i === 1 ? pickOne(['李', '林', '王', '张']) : c).join('')}舞台#`,
          `#${alias.split('').reverse().join('')}#`,
        ].slice(0, 2),
        deformationRate: +(Math.random() * 10 + 1).toFixed(1),
      },
      negativeWordInfo: {
        words: [],
        bindingTrend: 'stable' as const,
        bindingScore: randInt(0, 5),
        peakTime: new Date().toISOString(),
      },
    };
  });
  result.push(...positiveSearches);

  const controversialCount = randInt(1, 2);
  const controversialSearches = pickN(controversialTemplates, controversialCount).map((tpl, idx) => {
    const [keyword, tag] = tpl();
    const rank = randInt(8, 30);
    const trajectory = generateTrajectory(randInt(40, 50), rank, randInt(2, 4), true);
    const peakRank = Math.min(...trajectory.map((p) => p.rank));
    const stableKey = `con-${idx}`;
    return {
      id: `hs-con-${primaryName}-${idx}`,
      stableKey,
      keyword,
      rank,
      heat: trajectory[trajectory.length - 1].heat,
      trend: pickOne(['up', 'stable']) as 'up' | 'stable',
      category: 'controversial' as const,
      artistId: artist.id,
      isMarketing: Math.random() > 0.7,
      riskLevel: pickOne(['medium', 'high'] as const),
      peakRank,
      firstSeen: trajectory[0].time,
      trajectory,
      marketingInfo: {
        totalAccounts: randInt(2, 12),
        peakTime: new Date(Date.now() - randInt(30, 180) * 60 * 1000).toISOString(),
        concentrationLevel: pickOne(['low', 'medium'] as const),
        samplePosts: pickN(
          ['瓜田老李', '娱乐揭秘者', '八卦搬运工', '颜值分析室', '吃瓜群众'],
          randInt(1, 3)
        ),
      },
      controlCommentInfo: {
        mainTags: [`#${keyword}#`, '#拒绝洗白#'],
        deformedTags: [
          `#${primaryName.split('').map((c, i) => i === 0 ? pickOne(['李', '王', '赵']) : c).join('')}#`,
        ],
        deformationRate: +(Math.random() * 15 + 5).toFixed(1),
      },
      negativeWordInfo: {
        words: pickN(
          ['耍大牌', '傲慢', '不尊重人', '黑脸', '难伺候', '划水', '脸僵', '硅胶感', '医美', '动刀', '黑料', '撒谎'],
          randInt(3, 5)
        ),
        bindingTrend: pickOne(['rising', 'stable'] as const),
        bindingScore: randInt(35, 85),
        peakTime: new Date(Date.now() - randInt(10, 90) * 60 * 1000).toISOString(),
      },
    };
  });
  result.push(...controversialSearches);

  const competitorSearches = pickN(competitors, Math.min(3, competitors.length)).map(
    (comp, idx) => {
      const tplFn = pickOne(competitorTemplates);
      const [keyword] = tplFn(comp);
      const rank = randInt(3, 28);
      const trajectory = generateTrajectory(randInt(30, 48), rank, randInt(2, 4), false);
      const peakRank = Math.min(...trajectory.map((p) => p.rank));
      const stableKey = `comp-${idx}`;
      return {
        id: `hs-comp-${comp}-${idx}`,
        stableKey,
        keyword,
        rank,
        heat: trajectory[trajectory.length - 1].heat,
        trend: pickOne(['up', 'down', 'stable'] as const),
        category: 'competitor' as const,
        artistId: artist.id,
        isMarketing: Math.random() > 0.35,
        riskLevel: 'low' as const,
        peakRank,
        firstSeen: trajectory[0].time,
        trajectory,
        marketingInfo: {
          totalAccounts: randInt(10, 40),
          peakTime: new Date(Date.now() - randInt(20, 150) * 60 * 1000).toISOString(),
          concentrationLevel: pickOne(['low', 'medium', 'high'] as const),
          samplePosts: pickN(
            ['娱乐头条', '星闻速递', '综艺大爆炸', '饭圈日常', '偶像图鉴', '音乐现场', '时尚芭莎'],
            randInt(2, 5)
          ),
        },
        controlCommentInfo: {
          mainTags: [`#${keyword}#`, `#${comp}C位预定#`],
          deformedTags: [`#${comp.split('').map((c, i) => i === 1 ? pickOne(['慕', '晓', '若']) : c).join('')}#`],
          deformationRate: +(Math.random() * 6 + 1).toFixed(1),
        },
        negativeWordInfo: {
          words: [],
          bindingTrend: 'stable' as const,
          bindingScore: 0,
          peakTime: new Date().toISOString(),
        },
        competitorName: comp,
      };
    }
  );
  result.push(...competitorSearches);

  return result.sort((a, b) => a.rank - b.rank);
};

interface AppState {
  artist: Artist;
  hotSearches: HotSearch[];
  selectedTopicId: string | null;
  notes: Note[];
  activeRole: RoleType;
  showLedger: boolean;
  showHandover: boolean;
  ledgerStatusFilter: NoteStatus | 'all';
  ledgerRoleFilter: RoleType | 'all';
  setArtist: (artist: Artist) => void;
  setSelectedTopicId: (id: string | null) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'status' | 'topicKeyword' | 'topicStableKey'>) => void;
  updateNoteStatus: (noteId: string, status: NoteStatus) => void;
  setActiveRole: (role: RoleType) => void;
  toggleLedger: () => void;
  setShowLedger: (v: boolean) => void;
  setShowHandover: (v: boolean) => void;
  setLedgerStatusFilter: (s: NoteStatus | 'all') => void;
  setLedgerRoleFilter: (r: RoleType | 'all') => void;
  getSelectedTopic: () => HotSearch | undefined;
  findTopicByKeyword: (keyword: string) => HotSearch | undefined;
  getNotesByTopic: (topicId: string) => Note[];
  getNotesByRole: (topicId: string, role: RoleType) => Note[];
  updateArtistInfo: (updates: Partial<Artist>) => void;
}

const normalizeNotes = (notes: Note[]): Note[] =>
  notes.map((n) => ({
    status: 'pending' as NoteStatus,
    topicKeyword: n.topicKeyword || '',
    topicStableKey: n.topicStableKey || '',
    ...n,
  }));

const initialArtist: Artist = loadFromStorage(STORAGE_KEYS.artist, mockArtist);
const initialNotes: Note[] = normalizeNotes(loadFromStorage(STORAGE_KEYS.notes, mockNotes));
const initialHotSearches = generateHotSearchesForArtist(initialArtist);

const pickFirstTopic = (hotSearches: HotSearch[], notes: Note[]): string | null => {
  if (notes.length > 0) {
    const latestNote = [...notes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
    // 三重匹配：优先 stableKey，其次 keyword
    const match =
      hotSearches.find((hs) => hs.stableKey === latestNote.topicStableKey) ||
      hotSearches.find((hs) => hs.keyword === latestNote.topicKeyword);
    if (match) return match.id;
  }
  return hotSearches[0]?.id || null;
};

export const useAppStore = create<AppState>((set, get) => ({
  artist: initialArtist,
  hotSearches: initialHotSearches,
  selectedTopicId: pickFirstTopic(initialHotSearches, initialNotes),
  notes: initialNotes,
  activeRole: 'promotion',
  showLedger: false,
  showHandover: false,
  ledgerStatusFilter: 'all',
  ledgerRoleFilter: 'all',

  setArtist: (artist) => {
    saveToStorage(STORAGE_KEYS.artist, artist);
    const newHotSearches = generateHotSearchesForArtist(artist);
    set({
      artist,
      hotSearches: newHotSearches,
      selectedTopicId: pickFirstTopic(newHotSearches, get().notes),
    });
  },

  setSelectedTopicId: (id) => set({ selectedTopicId: id }),

  addNote: (note) => {
    const selected = get().getSelectedTopic();
    const topicKeyword = selected?.keyword || '';
    const topicStableKey = selected?.stableKey || '';
    const newNotes = [
      {
        ...note,
        topicKeyword,
        topicStableKey,
        status: 'pending' as NoteStatus,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      },
      ...get().notes,
    ];
    saveToStorage(STORAGE_KEYS.notes, newNotes);
    set({ notes: newNotes });
  },

  updateNoteStatus: (noteId, status) => {
    const newNotes = get().notes.map((n) =>
      n.id === noteId ? { ...n, status } : n
    );
    saveToStorage(STORAGE_KEYS.notes, newNotes);
    set({ notes: newNotes });
  },

  setActiveRole: (role) => set({ activeRole: role }),

  toggleLedger: () => set((state) => ({ showLedger: !state.showLedger })),

  setShowLedger: (v) => set({ showLedger: v, showHandover: v ? false : get().showHandover }),

  setShowHandover: (v) => set({ showHandover: v, showLedger: v ? false : get().showLedger }),

  setLedgerStatusFilter: (s) => set({ ledgerStatusFilter: s }),

  setLedgerRoleFilter: (r) => set({ ledgerRoleFilter: r }),

  getSelectedTopic: () => {
    const state = get();
    return state.hotSearches.find((hs) => hs.id === state.selectedTopicId);
  },

  findTopicByKeyword: (keyword) => {
    return get().hotSearches.find((hs) => hs.keyword === keyword);
  },

  getNotesByTopic: (topicId) => {
    const state = get();
    const topic = state.hotSearches.find((hs) => hs.id === topicId);
    return state.notes
      .filter(
        (n) =>
          n.topicId === topicId ||
          (topic && n.topicKeyword === topic.keyword) ||
          (topic && n.topicStableKey === topic.stableKey)
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  getNotesByRole: (topicId, role) => {
    const state = get();
    const topic = state.hotSearches.find((hs) => hs.id === topicId);
    return state.notes
      .filter(
        (n) =>
          (n.topicId === topicId ||
            (topic && n.topicKeyword === topic.keyword) ||
            (topic && n.topicStableKey === topic.stableKey)) &&
          n.role === role
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  updateArtistInfo: (updates) => {
    const newArtist = { ...get().artist, ...updates };
    saveToStorage(STORAGE_KEYS.artist, newArtist);
    const newHotSearches = generateHotSearchesForArtist(newArtist);
    set({
      artist: newArtist,
      hotSearches: newHotSearches,
      selectedTopicId: pickFirstTopic(newHotSearches, get().notes),
    });
  },
}));
