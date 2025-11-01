import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query =
      "SELECT l.*, c.name_en, c.name_ar, u.name as owner_name, u.image as owner_image FROM listings l JOIN categories c ON l.category_id = c.id JOIN auth_users u ON l.user_id = u.id WHERE l.status = 'active'";
    const values = [];

    if (categoryId) {
      query += ` AND l.category_id = $${values.length + 1}`;
      values.push(parseInt(categoryId));
    }

    if (search) {
      query += ` AND (LOWER(l.title_en) LIKE LOWER($${values.length + 1}) OR LOWER(l.title_ar) LIKE LOWER($${values.length + 2}) OR LOWER(l.description_en) LIKE LOWER($${values.length + 3}))`;
      const searchTerm = `%${search}%`;
      values.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY l.created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
    values.push(limit, offset);

    const listings = await sql(query, values);
    return Response.json({ listings });
  } catch (error) {
    console.error("GET /api/listings error", error);
    return Response.json(
      { error: "Failed to fetch listings" },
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
    const {
      categoryId,
      titleEn,
      titleAr,
      descriptionEn,
      descriptionAr,
      pricePerDay,
      pricePerMonth,
      location,
      latitude,
      longitude,
      images,
      amenities,
      specifications,
    } = body;

    if (!categoryId || !titleEn || !titleAr || !pricePerDay) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await sql(
      `INSERT INTO listings (user_id, category_id, title_en, title_ar, description_en, description_ar, price_per_day, price_per_month, location, latitude, longitude, images, amenities, specifications)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        session.user.id,
        categoryId,
        titleEn,
        titleAr,
        descriptionEn,
        descriptionAr,
        pricePerDay,
        pricePerMonth,
        location,
        latitude,
        longitude,
        JSON.stringify(images || []),
        JSON.stringify(amenities || []),
        JSON.stringify(specifications || {}),
      ],
    );

    return Response.json({ listing: result[0] });
  } catch (error) {
    console.error("POST /api/listings error", error);
    return Response.json(
      { error: "Failed to create listing" },
      { status: 500 },
    );
  }
}
