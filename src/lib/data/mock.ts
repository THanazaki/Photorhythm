// 開発用のモックデータ
// Supabase 接続後はこのファイルを使わず、src/lib/data/ の各関数の中身を DB 問い合わせに差し替える

import type {
  Album,
  AppNotification,
  Comment,
  Contest,
  Department,
  Photo,
  Post,
  Profile,
} from "@/types/models";

/** ログイン中ユーザーとして扱うモックユーザーの ID */
export const CURRENT_USER_ID = "u1";

export const departments: Department[] = [
  { id: "d1", name: "広報部" },
  { id: "d2", name: "開発部" },
  { id: "d3", name: "営業部" },
];

export const profiles: Profile[] = [
  {
    id: "u1",
    name: "佐藤 美咲",
    department: departments[0],
    bio: "週末は街歩きスナップ。広報で社内報を担当しています。",
    role: "admin",
    avatarHue: 340,
  },
  {
    id: "u2",
    name: "田中 健太",
    department: departments[1],
    bio: "フィルムカメラ好きのエンジニア。",
    role: "member",
    avatarHue: 200,
  },
  {
    id: "u3",
    name: "鈴木 彩",
    department: departments[2],
    bio: "出張先の風景を撮っています。",
    role: "member",
    avatarHue: 40,
  },
  {
    id: "u4",
    name: "高橋 翔",
    department: departments[1],
    bio: "空と雲が好きです。",
    role: "member",
    avatarHue: 140,
  },
  {
    id: "u5",
    name: "伊藤 さくら",
    department: departments[0],
    bio: "社内イベントの撮影係。",
    role: "member",
    avatarHue: 280,
  },
];

/** フォロー関係（follower → followee） */
export const follows: { followerId: string; followeeId: string }[] = [
  { followerId: "u1", followeeId: "u2" },
  { followerId: "u1", followeeId: "u4" },
  { followerId: "u2", followeeId: "u1" },
  { followerId: "u3", followeeId: "u1" },
  { followerId: "u5", followeeId: "u1" },
];

export const albums: Album[] = [
  { id: "a1", ownerId: "u1", name: "社内イベント2026" },
  { id: "a2", ownerId: "u2", name: "フィルム日記" },
  { id: "a3", ownerId: "u3", name: "出張の記録" },
];

export const photos: Photo[] = [
  { id: "p1", ownerId: "u1", postId: "post1", caption: "秋の社員旅行・集合前の一枚", takenOn: "2026-11-20", visibility: "public", usage: "pr", albumIds: ["a1"], tags: ["社員旅行", "紅葉"], views: 128, hue: 20 },
  { id: "p2", ownerId: "u1", postId: "post1", caption: "宿の窓から見た紅葉", takenOn: "2026-11-20", visibility: "public", usage: "internal", albumIds: ["a1"], tags: ["社員旅行", "紅葉"], views: 96, hue: 8 },
  { id: "p3", ownerId: "u1", postId: "post1", caption: "夕食会場", takenOn: "2026-11-20", visibility: "department", usage: "internal", albumIds: ["a1"], tags: ["社員旅行"], views: 41, hue: 35 },
  { id: "p4", ownerId: "u2", postId: "post2", caption: "朝の通勤路", takenOn: "2026-11-24", visibility: "public", usage: "internal", albumIds: ["a2"], tags: ["フィルム", "朝"], views: 73, hue: 210 },
  { id: "p5", ownerId: "u3", postId: "post3", caption: "札幌出張の帰りに", takenOn: "2026-11-18", visibility: "public", usage: "pr", albumIds: ["a3"], tags: ["出張", "雪"], views: 152, hue: 195 },
  { id: "p6", ownerId: "u3", postId: "post3", caption: "大通公園", takenOn: "2026-11-18", visibility: "public", usage: "pr", albumIds: ["a3"], tags: ["出張", "雪"], views: 88, hue: 220 },
  { id: "p7", ownerId: "u4", postId: "post4", caption: "オフィス屋上からの夕焼け", takenOn: "2026-11-26", visibility: "public", usage: "internal", albumIds: [], tags: ["夕焼け", "空"], views: 204, hue: 15 },
  { id: "p8", ownerId: "u5", postId: "post5", caption: "新オフィスの受付", takenOn: "2026-11-27", visibility: "public", usage: "pr", albumIds: [], tags: ["オフィス"], views: 61, hue: 170 },
  { id: "p9", ownerId: "u5", postId: "post5", caption: "ラウンジの植栽", takenOn: "2026-11-27", visibility: "public", usage: "internal", albumIds: [], tags: ["オフィス", "グリーン"], views: 37, hue: 120 },
  { id: "p10", ownerId: "u1", postId: null, caption: "未投稿の下書き写真", takenOn: "2026-11-10", visibility: "private", usage: "internal", albumIds: [], tags: [], views: 0, hue: 260 },
  { id: "p11", ownerId: "u2", postId: null, caption: "コンペ応募作「ひかり」", takenOn: "2026-11-05", visibility: "public", usage: "internal", albumIds: [], tags: ["コンペ"], views: 0, hue: 50 },
  { id: "p12", ownerId: "u4", postId: null, caption: "コンペ応募作「雲の上」", takenOn: "2026-10-30", visibility: "public", usage: "internal", albumIds: [], tags: ["コンペ"], views: 0, hue: 190 },
  { id: "p13", ownerId: "u1", postId: null, caption: "コンペ応募作「街角」", takenOn: "2026-11-02", visibility: "public", usage: "internal", albumIds: [], tags: ["コンペ"], views: 0, hue: 300 },
  { id: "p14", ownerId: "u3", postId: null, caption: "コンペ応募作「港」", takenOn: "2026-11-01", visibility: "public", usage: "internal", albumIds: [], tags: ["コンペ"], views: 0, hue: 230 },
  { id: "p15", ownerId: "u4", postId: null, caption: "雪の朝", takenOn: "2026-11-22", visibility: "public", usage: "internal", albumIds: [], tags: [], views: 0, hue: 205 },
  { id: "p16", ownerId: "u5", postId: null, caption: "湯気", takenOn: "2026-11-23", visibility: "public", usage: "internal", albumIds: [], tags: [], views: 0, hue: 30 },
  { id: "p17", ownerId: "u2", postId: null, caption: "窓際のデスク", takenOn: "2026-11-08", visibility: "public", usage: "internal", albumIds: [], tags: [], views: 0, hue: 45 },
  { id: "p18", ownerId: "u1", postId: null, caption: "会議室の午後", takenOn: "2026-11-09", visibility: "public", usage: "internal", albumIds: [], tags: [], views: 0, hue: 180 },
  { id: "p19", ownerId: "u3", postId: null, caption: "給湯室", takenOn: "2026-11-11", visibility: "public", usage: "internal", albumIds: [], tags: [], views: 0, hue: 100 },
];

export const posts: Post[] = [
  {
    id: "post1",
    authorId: "u1",
    body: "社員旅行で箱根に行ってきました！紅葉が見頃でした🍁 #社員旅行 #紅葉",
    photoIds: ["p1", "p2", "p3"],
    tags: ["社員旅行", "紅葉"],
    createdAt: "2026-11-21T10:30:00+09:00",
    reactions: { "❤️": 12, "👏": 5, "🔥": 2 },
    myReactions: [],
    commentCount: 3,
  },
  {
    id: "post2",
    authorId: "u2",
    body: "久しぶりにフィルムを現像しました。朝の光がいい感じ。 #フィルム #朝",
    photoIds: ["p4"],
    tags: ["フィルム", "朝"],
    createdAt: "2026-11-25T08:15:00+09:00",
    reactions: { "❤️": 6, "👍": 3 },
    myReactions: ["❤️"],
    commentCount: 1,
  },
  {
    id: "post3",
    authorId: "u3",
    body: "札幌はもう雪でした⛄ @佐藤 美咲 さんにお土産買いました！ #出張 #雪",
    photoIds: ["p5", "p6"],
    tags: ["出張", "雪"],
    createdAt: "2026-11-19T19:02:00+09:00",
    reactions: { "❤️": 9, "😂": 1, "👍": 4 },
    myReactions: ["👍"],
    commentCount: 2,
  },
  {
    id: "post4",
    authorId: "u4",
    body: "今日の夕焼けすごかった。 #夕焼け #空",
    photoIds: ["p7"],
    tags: ["夕焼け", "空"],
    createdAt: "2026-11-26T17:20:00+09:00",
    reactions: { "❤️": 18, "🔥": 7, "👏": 3 },
    myReactions: [],
    commentCount: 4,
  },
  {
    id: "post5",
    authorId: "u5",
    body: "新オフィスの写真を撮ってきました。広報資料にも使えそうです。 #オフィス",
    photoIds: ["p8", "p9"],
    tags: ["オフィス", "グリーン"],
    createdAt: "2026-11-27T14:45:00+09:00",
    reactions: { "👍": 5, "👏": 2 },
    myReactions: [],
    commentCount: 0,
  },
];

export const comments: Comment[] = [
  { id: "c1", postId: "post1", authorId: "u2", body: "きれいですね！", createdAt: "2026-11-21T11:00:00+09:00" },
  { id: "c2", postId: "post1", authorId: "u5", body: "集合写真、社内報に使わせてください🙏", createdAt: "2026-11-21T12:10:00+09:00" },
  { id: "c3", postId: "post1", authorId: "u1", body: "@伊藤 さくら ぜひどうぞ！", createdAt: "2026-11-21T12:30:00+09:00" },
  { id: "c4", postId: "post2", authorId: "u4", body: "色味が最高です", createdAt: "2026-11-25T09:00:00+09:00" },
  { id: "c5", postId: "post3", authorId: "u1", body: "ありがとうございます！", createdAt: "2026-11-19T20:00:00+09:00" },
  { id: "c6", postId: "post3", authorId: "u2", body: "寒そう…", createdAt: "2026-11-19T21:00:00+09:00" },
  { id: "c7", postId: "post4", authorId: "u1", body: "すごい色！", createdAt: "2026-11-26T17:40:00+09:00" },
  { id: "c8", postId: "post4", authorId: "u3", body: "コンペに出しましょう", createdAt: "2026-11-26T18:00:00+09:00" },
  { id: "c9", postId: "post4", authorId: "u5", body: "🔥🔥", createdAt: "2026-11-26T18:30:00+09:00" },
  { id: "c10", postId: "post4", authorId: "u2", body: "屋上どこから行けるんですか？", createdAt: "2026-11-26T19:00:00+09:00" },
];

export const notifications: AppNotification[] = [
  { id: "n1", type: "reaction", actorId: "u4", message: "高橋 翔さんがあなたの投稿に❤️しました", href: "/posts/post1", createdAt: "2026-11-28T09:12:00+09:00", read: false },
  { id: "n2", type: "comment", actorId: "u5", message: "伊藤 さくらさんがあなたの投稿にコメントしました", href: "/posts/post1", createdAt: "2026-11-27T12:10:00+09:00", read: false },
  { id: "n3", type: "contest", actorId: null, message: "「冬のフォトコンテスト」の応募締切まであと3日です", href: "/contests/c-winter", createdAt: "2026-11-27T09:00:00+09:00", read: false },
  { id: "n4", type: "mention", actorId: "u3", message: "鈴木 彩さんがあなたをメンションしました", href: "/posts/post3", createdAt: "2026-11-19T19:02:00+09:00", read: true },
  { id: "n5", type: "follow", actorId: "u5", message: "伊藤 さくらさんがあなたをフォローしました", href: "/users/u5", createdAt: "2026-11-15T10:00:00+09:00", read: true },
];

/** コンペの応募（コンペ ID・写真 ID・得票数） */
export const contestEntries: {
  id: string;
  contestId: string;
  photoId: string;
  votes: number;
}[] = [
  { id: "e1", contestId: "c-autumn", photoId: "p11", votes: 8 },
  { id: "e2", contestId: "c-autumn", photoId: "p12", votes: 12 },
  { id: "e3", contestId: "c-autumn", photoId: "p13", votes: 8 },
  { id: "e4", contestId: "c-autumn", photoId: "p14", votes: 5 },
  { id: "e5", contestId: "c-winter", photoId: "p15", votes: 0 },
  { id: "e6", contestId: "c-winter", photoId: "p16", votes: 0 },
  { id: "e7", contestId: "c-voting", photoId: "p17", votes: 3 },
  { id: "e8", contestId: "c-voting", photoId: "p18", votes: 4 },
  { id: "e9", contestId: "c-voting", photoId: "p19", votes: 2 },
];

/** 閲覧者が投票済みの応募 ID */
export const myVotes: string[] = ["e7"];

const DAY = 24 * 60 * 60 * 1000;

/** 画面から開催されたコンペ（サーバー再起動で消える。DB 接続後は contests テーブルに保存する） */
export const createdContests: Contest[] = [];

/**
 * コンペ定義を生成する
 * 画面上で各ステータスを確認できるよう、現在時刻を基準に日時を決める
 */
export function buildContests(now: number): Contest[] {
  const at = (days: number) => new Date(now + days * DAY).toISOString();
  return [
    {
      id: "c-winter",
      organizer: "広報部",
      prize: "最優秀賞：社内報の表紙に掲載＋カタログギフト",
      title: "冬のフォトコンテスト",
      description: "テーマは「冬のぬくもり」。身近な冬の風景をお寄せください。",
      entryStartAt: at(-10),
      entryEndAt: at(3),
      votingStartAt: at(3),
      votingEndAt: at(10),
      resultsPublishedAt: null,
      maxEntriesPerUser: 2,
      maxVotesPerUser: 3,
    },
    {
      id: "c-voting",
      organizer: "総務部",
      prize: "上位3作品を新オフィスに展示",
      title: "オフィスの一枚",
      description: "働く場所のお気に入りの瞬間を。",
      entryStartAt: at(-20),
      entryEndAt: at(-5),
      votingStartAt: at(-5),
      votingEndAt: at(2),
      resultsPublishedAt: null,
      maxEntriesPerUser: 1,
      maxVotesPerUser: 2,
    },
    {
      id: "c-autumn",
      organizer: "広報部",
      prize: "最優秀賞：Amazon ギフト券 5,000円",
      title: "秋のフォトコンテスト",
      description: "テーマは「実りの秋」。",
      entryStartAt: at(-60),
      entryEndAt: at(-40),
      votingStartAt: at(-40),
      votingEndAt: at(-30),
      resultsPublishedAt: at(-28),
      maxEntriesPerUser: 2,
      maxVotesPerUser: 3,
    },
    {
      id: "c-spring",
      organizer: "広報部",
      prize: "未定",
      title: "春のフォトコンテスト",
      description: "テーマは「はじまり」。2027年春に開催予定です。",
      entryStartAt: at(90),
      entryEndAt: at(110),
      votingStartAt: at(110),
      votingEndAt: at(120),
      resultsPublishedAt: null,
      maxEntriesPerUser: 2,
      maxVotesPerUser: 3,
    },
  ];
}
