import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const result = await sql(
      `SELECT b.*, l.title_en, l.title_ar, l.images, u.name as other_user_name, u.image as other_user_image, u.rating as other_user_rating
       FROM bookings b
       JOIN listings l ON b.listing_id = l.id
       JOIN auth_users u ON CASE WHEN b.renter_id = $1 THEN b.owner_id ELSE b.renter_id END = u.id
       WHERE b.id = $2 AND (b.renter_id = $1 OR b.owner_id = $1)`,
      [session.user.id, parseInt(id)],
    );

    if (result.length === 0) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }

    return Response.json({ booking: result[0] });
  } catch (error) {
    console.error("GET /api/bookings/[id] error", error);
    return Response.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const booking = await sql(`SELECT * FROM bookings WHERE id = $1`, [
      parseInt(id),
    ]);

    if (booking.length === 0) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }

    const b = booking[0];
    if (b.renter_id !== session.user.id && b.owner_id !== session.user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const setClauses = [];
    const values = [];

    if (body.status !== undefined) {
      setClauses.push(`status = $${values.length + 1}`);
      values.push(body.status);
    }

    if (body.paymentStatus !== undefined) {
      setClauses.push(`payment_status = $${values.length + 1}`);
      values.push(body.paymentStatus);
    }

    if (body.notes !== undefined) {
      setClauses.push(`notes = $${values.length + 1}`);
      values.push(body.notes);
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(parseInt(id));

    const result = await sql(
      `UPDATE bookings SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values,
    );

    return Response.json({ booking: result[0] });
  } catch (error) {
    console.error("PUT /api/bookings/[id] error", error);
    return Response.json(
      { error: "Failed to update booking" },
      { status: 500 },
    );
  }
}
