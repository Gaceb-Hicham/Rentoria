import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const result = await sql(
      `SELECT l.*, c.name_en, c.name_ar, u.id as owner_id, u.name as owner_name, u.image as owner_image, u.rating as owner_rating, u.total_reviews as owner_reviews
       FROM listings l 
       JOIN categories c ON l.category_id = c.id 
       JOIN auth_users u ON l.user_id = u.id 
       WHERE l.id = $1`,
      [parseInt(id)],
    );

    if (result.length === 0) {
      return Response.json({ error: "Listing not found" }, { status: 404 });
    }

    // Increment view count
    await sql(`UPDATE listings SET views = views + 1 WHERE id = $1`, [
      parseInt(id),
    ]);

    return Response.json({ listing: result[0] });
  } catch (error) {
    console.error("GET /api/listings/[id] error", error);
    return Response.json({ error: "Failed to fetch listing" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const listing = await sql(`SELECT user_id FROM listings WHERE id = $1`, [
      parseInt(id),
    ]);

    if (listing.length === 0) {
      return Response.json({ error: "Listing not found" }, { status: 404 });
    }

    if (listing[0].user_id !== session.user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const setClauses = [];
    const values = [];

    const updateableFields = {
      title_en: "titleEn",
      title_ar: "titleAr",
      description_en: "descriptionEn",
      description_ar: "descriptionAr",
      price_per_day: "pricePerDay",
      price_per_month: "pricePerMonth",
      location: "location",
      status: "status",
      images: "images",
      amenities: "amenities",
      specifications: "specifications",
    };

    for (const [dbField, bodyField] of Object.entries(updateableFields)) {
      if (body[bodyField] !== undefined) {
        setClauses.push(`${dbField} = $${values.length + 1}`);
        const value =
          dbField === "images" ||
          dbField === "amenities" ||
          dbField === "specifications"
            ? JSON.stringify(body[bodyField])
            : body[bodyField];
        values.push(value);
      }
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(parseInt(id));

    const result = await sql(
      `UPDATE listings SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values,
    );

    return Response.json({ listing: result[0] });
  } catch (error) {
    console.error("PUT /api/listings/[id] error", error);
    return Response.json(
      { error: "Failed to update listing" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const listing = await sql(`SELECT user_id FROM listings WHERE id = $1`, [
      parseInt(id),
    ]);

    if (listing.length === 0) {
      return Response.json({ error: "Listing not found" }, { status: 404 });
    }

    if (listing[0].user_id !== session.user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    await sql(`DELETE FROM listings WHERE id = $1`, [parseInt(id)]);
    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/listings/[id] error", error);
    return Response.json(
      { error: "Failed to delete listing" },
      { status: 500 },
    );
  }
}
