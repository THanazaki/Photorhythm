// 画面で扱うドメインモデルの型定義
// DB 接続後は database.types.ts（自動生成）から変換して使う想定

/** 公開範囲 */
export type Visibility = "public" | "department" | "private";

/** 利用区分 */
export type UsageType = "internal" | "pr";

/** 役割 */
export type Role = "member" | "admin";

/** リアクションに使える絵文字（固定セット） */
export const REACTION_EMOJIS = ["❤️", "👍", "👏", "😂", "🔥"] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];

export type Department = {
  id: string;
  name: string;
};

export type Profile = {
  id: string;
  name: string;
  department: Department;
  bio: string;
  role: Role;
  /** アイコン未設定時のプレースホルダー色に使う色相 */
  avatarHue: number;
};

export type Photo = {
  id: string;
  ownerId: string;
  postId: string | null;
  caption: string;
  /** 撮影日（YYYY-MM-DD） */
  takenOn: string | null;
  visibility: Visibility;
  usage: UsageType;
  albumIds: string[];
  tags: string[];
  views: number;
  /** 画像が無い段階のプレースホルダー色に使う色相 */
  hue: number;
  /** 画像の URL（未設定の場合はプレースホルダーを表示する） */
  src?: string | null;
};

export type Post = {
  id: string;
  authorId: string;
  body: string;
  photoIds: string[];
  tags: string[];
  createdAt: string;
  reactions: Partial<Record<ReactionEmoji, number>>;
  /** 閲覧者自身が付けたリアクション */
  myReactions: ReactionEmoji[];
  commentCount: number;
};

export type Comment = {
  id: string;
  postId: string;
  authorId: string;
  body: string;
  createdAt: string;
};

export type Album = {
  id: string;
  ownerId: string;
  name: string;
};

export type NotificationType =
  | "reaction"
  | "comment"
  | "mention"
  | "follow"
  | "contest";

export type AppNotification = {
  id: string;
  type: NotificationType;
  actorId: string | null;
  message: string;
  href: string;
  createdAt: string;
  read: boolean;
};

/** コンペのステータス（日時から自動判定） */
export type ContestStatus =
  | "upcoming"
  | "entry"
  | "voting"
  | "tallying"
  | "result";

export type Contest = {
  id: string;
  /** 主催者（部署名・チーム名など） */
  organizer: string;
  title: string;
  description: string;
  /** 受賞者の特典など */
  prize: string;
  entryStartAt: string;
  entryEndAt: string;
  votingStartAt: string;
  votingEndAt: string;
  resultsPublishedAt: string | null;
  maxVotesPerUser: number;
};

/** コンペ作品の写真（投稿者が特定できる項目は含めない） */
export type ContestPhoto = Pick<Photo, "id" | "caption" | "hue" | "src">;

/** コンペ作品（投票期間中は投稿者情報を含めない） */
export type ContestEntry = {
  id: string;
  contestId: string;
  photo: ContestPhoto;
  /** 結果発表後のみ値が入る */
  author: Profile | null;
  /** 結果発表後のみ値が入る */
  votes: number | null;
  /** 結果発表後のみ値が入る */
  rank: number | null;
  /** 閲覧者自身の作品か（サーバー側で判定し、投稿者は明かさない） */
  isMine: boolean;
  /** 閲覧者が投票済みか */
  votedByMe: boolean;
};
