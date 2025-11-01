import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "renter"; // renter or owner

    let query, values;

    if (type === "owner") {
      query = `SELECT b.*, l.title_en, l.title_ar, l.images, u.name as renter_name, u.image as renter_image, u.rating as renter_rating
               FROM bookings b
               JOIN listings l ON b.listing_id = l.id
               JOIN auth_users u ON b.renter_id = u.id
               WHERE b.owner_id = $1
               ORDER BY b.created_at DESC`;
      values = [session.user.id];
    } else {
      query = `SELECT b.*, l.title_en, l.title_ar, l.images, u.name as owner_name, u.image as owner_image, u.rating as owner_rating
               FROM bookings b
               JOIN listings l ON b.listing_id = l.id
               JOIN auth_users u ON b.owner_id = u.id
               WHERE b.renter_id = $1
               ORDER BY b.created_at DESC`;
      values = [session.user.id];
    }

    const bookings = await sql(query, values);
    return Response.json({ bookings });
  } catch (error) {
    console.error("GET /api/bookings error", error);
    return Response.json(
      { error: "Failed to fetch bookings" },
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
    const { listingId, startDate, endDate, notes } = body;

    if (!listingId || !startDate || !endDate) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get listing to verify it exists and get price
    const listing = await sql(
      `SELECT price_per_day, user_id FROM listings WHERE id = $1`,
      [listingId],
    );
    if (listing.length === 0) {
      return Response.json({ error: "Listing not found" }, { status: 404 });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = durationDays * listing[0].price_per_day;

    const result = await sql(
      `INSERT INTO bookings (listing_id, renter_id, owner_id, start_date, end_date, duration_days, total_price, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        listingId,
        session.user.id,
        listing[0].user_id,
        startDate,
        endDate,
        durationDays,
        totalPrice,
        notes || null,
      ],
    );

    return Response.json({ booking: result[0] });
  } catch (error) {
    console.error("POST /api/bookings error", error);
    return Response.json(
      { error: "Failed to create booking" },
      { status: 500 },
    );
  }
}
