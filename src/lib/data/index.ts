// データ取得の窓口
// 画面・コンポーネントはこのモジュールの関数だけを使い、データソース（現在はモック）を直接参照しない。
// Supabase 接続時は各関数の中身を DB 問い合わせに置き換える（RLS で同じ権限判定を行う）。

import { getContestStatus } from "@/lib/contest";
import type {
  Album,
  AppNotification,
  Comment,
  Contest,
  ContestEntry,
  Photo,
  Post,
  Profile,
  UsageType,
  Visibility,
} from "@/types/models";
import * as mock from "./mock";
import { saveImage } from "./mock-image-store";

// ---------- ユーザー ----------

export async function getCurrentUser(): Promise<Profile> {
  return findProfile(mock.CURRENT_USER_ID)!;
}

export async function getProfile(id: string): Promise<Profile | null> {
  return findProfile(id) ?? null;
}

export async function getProfilesByIds(ids: string[]): Promise<Map<string, Profile>> {
  return new Map(
    mock.profiles.filter((p) => ids.includes(p.id)).map((p) => [p.id, p]),
  );
}

/** プロフィールページ用の集計値 */
export async function getUserStats(userId: string) {
  const userPosts = mock.posts.filter((p) => p.authorId === userId);
  const reactionTotal = userPosts.reduce((sum, p) => sum + countReactions(p), 0);
  return {
    postCount: userPosts.length,
    reactionTotal,
    followingCount: mock.follows.filter((f) => f.followerId === userId).length,
    followerCount: mock.follows.filter((f) => f.followeeId === userId).length,
    isFollowedByMe: mock.follows.some(
      (f) => f.followerId === mock.CURRENT_USER_ID && f.followeeId === userId,
    ),
  };
}

// ---------- タイムライン・投稿 ----------

export type TimelineTab = "latest" | "following" | "popular";

export async function getTimeline(tab: TimelineTab): Promise<Post[]> {
  const me = mock.CURRENT_USER_ID;
  let list = mock.posts.filter((p) => p.photoIds.some((id) => canView(findPhoto(id)!)));

  if (tab === "following") {
    const followees = mock.follows
      .filter((f) => f.followerId === me)
      .map((f) => f.followeeId);
    list = list.filter((p) => followees.includes(p.authorId));
  }

  if (tab === "popular") {
    // 人気スコア = リアクション数 × 3 + コメント数 × 2 + 閲覧数（spec.md 参照）
    // TODO: DB 接続時に「直近7日間」の絞り込みを追加する
    return [...list].sort((a, b) => popularity(b) - popularity(a));
  }

  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPost(id: string): Promise<Post | null> {
  return mock.posts.find((p) => p.id === id) ?? null;
}

export async function getPostsByUser(userId: string): Promise<Post[]> {
  return mock.posts
    .filter((p) => p.authorId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getComments(postId: string): Promise<Comment[]> {
  return mock.comments.filter((c) => c.postId === postId);
}

// ---------- 写真・ライブラリ ----------

export type PhotoFilters = {
  q?: string;
  visibility?: Visibility;
  usage?: UsageType;
  album?: string;
  tag?: string;
  from?: string;
  to?: string;
};

/**
 * ライブラリ用の写真検索
 * 閲覧権限があり、かつ結果発表前のコンペ応募作ではない写真だけを返す
 */
export async function searchPhotos(filters: PhotoFilters, now: number): Promise<Photo[]> {
  const q = filters.q?.trim().toLowerCase();
  return mock.photos.filter((photo) => {
    if (!canView(photo) || isHiddenContestPhoto(photo.id, now)) return false;
    if (filters.visibility && photo.visibility !== filters.visibility) return false;
    if (filters.usage && photo.usage !== filters.usage) return false;
    if (filters.album && !photo.albumIds.includes(filters.album)) return false;
    if (filters.tag && !photo.tags.includes(filters.tag)) return false;
    if (filters.from && (!photo.takenOn || photo.takenOn < filters.from)) return false;
    if (filters.to && (!photo.takenOn || photo.takenOn > filters.to)) return false;
    if (q) {
      const post = photo.postId ? mock.posts.find((p) => p.id === photo.postId) : null;
      const text = `${photo.caption} ${post?.body ?? ""}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });
}

/** 写真詳細（結果発表前のコンペ応募作は投稿者が分かってしまうため返さない） */
export async function getPhoto(id: string, now: number): Promise<Photo | null> {
  const photo = findPhoto(id);
  if (!photo || !canView(photo) || isHiddenContestPhoto(photo.id, now)) return null;
  return photo;
}

export async function getPhotosByIds(ids: string[]): Promise<Photo[]> {
  return ids.map(findPhoto).filter((p): p is Photo => !!p && canView(p));
}

export async function getAlbums(): Promise<Album[]> {
  return mock.albums;
}

/** 写真に付いているハッシュタグの一覧（検索候補用） */
export async function getAllTags(): Promise<string[]> {
  return [...new Set(mock.posts.flatMap((p) => p.tags))].sort();
}

// ---------- 通知 ----------

export async function getNotifications(): Promise<AppNotification[]> {
  return [...mock.notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getUnreadNotificationCount(): Promise<number> {
  return mock.notifications.filter((n) => !n.read).length;
}

// ---------- コンペ ----------

export async function getContests(now: number): Promise<Contest[]> {
  return allContests(now);
}

export async function getContest(id: string, now: number): Promise<Contest | null> {
  return allContests(now).find((c) => c.id === id) ?? null;
}

/** コンペ作成時の入力値 */
export type NewContestInput = Omit<Contest, "id" | "resultsPublishedAt">;

/** コンペを作成し、作成したコンペの ID を返す */
export async function createContest(input: NewContestInput): Promise<string> {
  const id = `c-${crypto.randomUUID().slice(0, 8)}`;
  mock.createdContests.push({ ...input, id, resultsPublishedAt: null });
  return id;
}

/**
 * コンペ作品一覧
 * 結果発表前は投稿者・得票数を返さない（DB 接続後は匿名ビュー / RPC で同じ制御を行う）
 */
export async function getContestEntries(contest: Contest, now: number): Promise<ContestEntry[]> {
  const isResult = getContestStatus(contest, now) === "result";
  const rows = mock.contestEntries.filter((e) => e.contestId === contest.id);

  const entries = rows.map((row): ContestEntry => {
    const photo = findPhoto(row.photoId)!;
    return {
      id: row.id,
      contestId: row.contestId,
      // 投稿者が分かる項目を除いて返す
      photo: { id: photo.id, caption: photo.caption, hue: photo.hue, src: photo.src ?? null },
      author: isResult ? findProfile(photo.ownerId) ?? null : null,
      votes: isResult ? row.votes : null,
      rank: isResult ? 1 + rows.filter((r) => r.votes > row.votes).length : null,
      isMine: photo.ownerId === mock.CURRENT_USER_ID,
      votedByMe: mock.myVotes.includes(row.id),
    };
  });

  return isResult ? entries.sort((a, b) => a.rank! - b.rank!) : entries;
}

// ---------- コンペ応募 ----------

/**
 * 応募に使える自分の写真
 * 匿名性を守るため、投稿（タイムライン）に使った写真と、他のコンペに応募済みの写真は除く
 */
export async function getEntryCandidatePhotos(): Promise<Photo[]> {
  const entered = new Set(mock.contestEntries.map((e) => e.photoId));
  return mock.photos.filter(
    (p) => p.ownerId === mock.CURRENT_USER_ID && p.postId === null && !entered.has(p.id),
  );
}

/** 応募作品として新しい写真を登録する（撮影日は DB 接続後に EXIF から取得する） */
export async function createEntryPhoto(input: {
  caption: string;
  bytes: Uint8Array;
  contentType: string;
}): Promise<string> {
  const id = `p-${crypto.randomUUID().slice(0, 8)}`;
  saveImage(id, { bytes: input.bytes, contentType: input.contentType });
  mock.photos.push({
    id,
    ownerId: mock.CURRENT_USER_ID,
    postId: null,
    caption: input.caption,
    takenOn: null,
    visibility: "public",
    usage: "internal",
    albumIds: [],
    tags: [],
    views: 0,
    hue: Math.floor(Math.random() * 360),
    src: `/api/mock-images/${id}`,
  });
  return id;
}

export type EntryResult = { ok: true } | { ok: false; error: string };

/**
 * コンペに応募する
 * 応募受付中であること・自分の写真であること・他で使っていない写真であることを検証する
 * （DB 接続後は同じ検証をトリガー / RLS でも行う）
 */
export async function submitContestEntry(contestId: string, photoId: string, now: number): Promise<EntryResult> {
  const contest = allContests(now).find((c) => c.id === contestId);
  if (!contest || getContestStatus(contest, now) !== "entry") {
    return { ok: false, error: "このコンペは現在応募を受け付けていません" };
  }
  const candidates = await getEntryCandidatePhotos();
  if (!candidates.some((p) => p.id === photoId)) {
    return { ok: false, error: "この写真は応募に使えません" };
  }
  mock.contestEntries.push({ id: `e-${crypto.randomUUID().slice(0, 8)}`, contestId, photoId, votes: 0 });
  return { ok: true };
}

/** 応募を取り下げる（応募受付中・自分の作品のみ） */
export async function withdrawContestEntry(entryId: string, now: number): Promise<EntryResult> {
  const index = mock.contestEntries.findIndex((e) => e.id === entryId);
  const entry = mock.contestEntries[index];
  const contest = entry && allContests(now).find((c) => c.id === entry.contestId);
  if (!entry || !contest || getContestStatus(contest, now) !== "entry") {
    return { ok: false, error: "この応募は取り下げできません" };
  }
  if (findPhoto(entry.photoId)?.ownerId !== mock.CURRENT_USER_ID) {
    return { ok: false, error: "自分の作品のみ取り下げできます" };
  }
  mock.contestEntries.splice(index, 1);
  return { ok: true };
}

// ---------- 内部ヘルパー ----------

function allContests(now: number): Contest[] {
  return [...mock.createdContests, ...mock.buildContests(now)];
}

function findProfile(id: string) {
  return mock.profiles.find((p) => p.id === id);
}

function findPhoto(id: string) {
  return mock.photos.find((p) => p.id === id);
}

/** 公開範囲による閲覧可否（DB 接続後は RLS が担う） */
function canView(photo: Photo): boolean {
  const me = findProfile(mock.CURRENT_USER_ID)!;
  if (photo.ownerId === me.id || me.role === "admin") return true;
  if (photo.visibility === "public") return true;
  if (photo.visibility === "department") {
    return findProfile(photo.ownerId)?.department.id === me.department.id;
  }
  return false;
}

/** 結果発表前のコンペに応募中の写真か（匿名性を守るためライブラリに出さない） */
function isHiddenContestPhoto(photoId: string, now: number): boolean {
  const contests = allContests(now);
  return mock.contestEntries.some((e) => {
    if (e.photoId !== photoId) return false;
    const contest = contests.find((c) => c.id === e.contestId)!;
    return getContestStatus(contest, now) !== "result";
  });
}

function countReactions(post: Post): number {
  return Object.values(post.reactions).reduce((sum, n) => sum + (n ?? 0), 0);
}

function popularity(post: Post): number {
  const views = post.photoIds.reduce((sum, id) => sum + (findPhoto(id)?.views ?? 0), 0);
  return countReactions(post) * 3 + post.commentCount * 2 + views;
}
