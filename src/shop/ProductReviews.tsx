import { useMemo, useState, type FormEvent } from "react";
import { Check, ExternalLink, ImagePlus, Star } from "lucide-react";
import type { Review } from "../types";
import { downloadJson } from "../utils/storage";

type ProductReviewsProps = {
  productId: string;
  reviews: Review[];
  repository: string;
};

export default function ProductReviews({
  productId,
  reviews,
  repository,
}: ProductReviewsProps) {
  const [sort, setSort] = useState("newest");
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [imageName, setImageName] = useState("");
  const [prepared, setPrepared] = useState(false);
  const approved = useMemo(
    () =>
      reviews
        .filter(
          (review) =>
            review.productId === productId && review.approved && !review.sample,
        )
        .sort((a, b) =>
          sort === "highest"
            ? b.rating - a.rating
            : sort === "lowest"
              ? a.rating - b.rating
              : b.date.localeCompare(a.date),
        ),
    [reviews, productId, sort],
  );
  const issueLink = repository.includes("/")
    ? `https://github.com/${repository}/issues/new?template=review-submission.yml&title=${encodeURIComponent(`Review suggestion: ${title || "product review"}`)}&body=${encodeURIComponent(`Product ID: ${productId}\nRating: ${rating || "not selected"} / 5\nReview title: ${title}\nReview: ${body}\nImage filename: ${imageName || "none"}\n\nThis is a public suggestion. A maintainer must verify and approve it before it can appear on the storefront.`)}`
    : "";

  function prepareReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating || !title.trim() || !body.trim()) return;
    const draft = {
      productId,
      customerName: name.trim() || "Customer",
      rating,
      title: title.trim(),
      body: body.trim(),
      imageFilename: imageName,
      status: "pending-admin-review",
      submittedAt: new Date().toISOString(),
    };
    downloadJson(`${productId}-review-suggestion.json`, draft);
    setPrepared(true);
  }

  return (
    <section className="product-reviews">
      <div className="reviews-heading">
        <div>
          <span className="eyebrow">Customer notes</span>
          <h2>
            Reviews {approved.length > 0 && <small>({approved.length})</small>}
          </h2>
        </div>
        <label>
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="highest">Highest rating</option>
            <option value="lowest">Lowest rating</option>
          </select>
        </label>
      </div>
      {!approved.length ? (
        <div className="review-empty">
          <span aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={14} />
            ))}
          </span>
          <strong>No approved reviews yet</strong>
          <small>Suggestions are reviewed before they can appear here.</small>
        </div>
      ) : (
        <div className="review-list">
          {approved.map((review) => (
            <article key={review.id}>
              <div
                className="review-stars"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={13}
                    fill={index < review.rating ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <h3>{review.title}</h3>
              <p>{review.body}</p>
              <small>
                {review.customerName} |{" "}
                {new Date(review.date).toLocaleDateString()}
              </small>
              {review.images?.length ? (
                <div className="review-images">
                  {review.images.map((image) => (
                    <img key={image.src} src={image.src} alt={image.alt} />
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
      <details className="review-suggestion">
        <summary>Suggest a review</summary>
        <p>
          Review drafts are not published directly. They require admin review;
          the selected image remains on your device.
        </p>
        <form onSubmit={prepareReview}>
          <label>
            Your name (optional)
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            Rating
            <div
              className="rating-picker"
              role="radiogroup"
              aria-label="Choose a rating"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  onClick={() => setRating(value)}
                  aria-label={`${value} stars`}
                >
                  <Star
                    size={20}
                    fill={rating >= value ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
          </label>
          <label>
            Review title
            <input
              required
              maxLength={100}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Your review
            <textarea
              required
              rows={4}
              maxLength={1500}
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
          <label className="review-image-picker">
            <ImagePlus size={15} />
            {imageName || "Choose review image (optional)"}
            <input
              type="file"
              accept="image/*"
              onChange={(event) =>
                setImageName(event.target.files?.[0]?.name ?? "")
              }
            />
          </label>
          {prepared && (
            <small className="review-prepared">
              <Check size={14} />
              Review metadata downloaded locally. Nothing was published.
            </small>
          )}
          <div className="review-actions">
            <button
              className="button button--outline button--small"
              type="submit"
            >
              Prepare review
            </button>
            {prepared && issueLink && (
              <a
                className="button button--primary button--small"
                href={issueLink}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={13} />
                Request admin review
              </a>
            )}
          </div>
        </form>
      </details>
    </section>
  );
}
