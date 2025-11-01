import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await sql(
      `SELECT l.*, c.name_en, c.name_ar, u.name as owner_name, u.image as owner_image, u.rating as owner_rating
       FROM listings l
       JOIN categories c ON l.category_id = c.id
       JOIN auth_users u ON l.user_id = u.id
       JOIN saved_listings sl ON l.id = sl.listing_id
       WHERE sl.user_id = $1
       ORDER BY sl.created_at DESC`,
      [session.user.id],
    );

    return Response.json({ listings: result });
  } catch (error) {
    console.error("GET /api/saved-listings error", error);
    return Response.json(
      { error: "Failed to fetch saved listings" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { listingId } = body;

    if (!listingId) {
      return Response.json({ error: "Missing listingId" }, { status: 400 });
    }

    const result = await sql(
      `INSERT INTO saved_listings (user_id, listing_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, listing_id) DO NOTHING
       RETURNING *`,
      [session.user.id, listingId],
    );

    return Response.json({ saved: result[0] || null });
  } catch (error) {
    console.error("POST /api/saved-listings error", error);
    return Response.json({ error: "Failed to save listing" }, { status: 500 });
  }
}
