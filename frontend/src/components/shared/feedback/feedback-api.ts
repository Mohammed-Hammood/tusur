import { request } from "@/shared/api/request";
import { Endpoints } from "@/shared/constants";
import type { AppsNames } from "@/shared/types";

export type FeedbackItemT = {
  id: number;
  user_id: number;
  score: number;
  /** id of the rated object */
  object: number;
};

type MyRatingT = { rating: number | null; comment: string; article_rating: number | null; article_ratings_count: number };

/** Only the articles can be rated (new API: /articles/<id>/rating). */
const ratingUrl = (appName: AppsNames, objectId: number): string | null =>
  appName === "articles" ? Endpoints.articleRating(objectId) : null;

const asItems = (rating: number | null, objectId: number): FeedbackItemT[] =>
  rating ? [{ id: objectId, user_id: 0, score: rating, object: objectId }] : [];

/** The rating the logged in user gave to the object, if any. */
export const fetchFeedback = async (appName: AppsNames, objectId: number, token: string | null) => {
  const url = ratingUrl(appName, objectId);
  if (!url) return [];
  return asItems((await request<MyRatingT>(url, { token })).rating, objectId);
};

/** Rates the object (1-5); rating again replaces the previous rating. */
export const sendFeedback = async (
  { appName, object, rating }: { appName: AppsNames; object: { id: number }; rating: number },
  token: string | null,
) => {
  const url = ratingUrl(appName, object.id);
  if (!url) return [];
  return asItems((await request<MyRatingT>(url, { method: "PUT", body: { rating }, token })).rating, object.id);
};
