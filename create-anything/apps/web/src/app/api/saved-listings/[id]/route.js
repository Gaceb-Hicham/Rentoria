import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const saved = await sql(
      `SELECT * FROM saved_listings WHERE listing_id = $1 AND user_id = $2`,
      [parseInt(id), session.user.id],
    );

    if (saved.length === 0) {
      return Response.json(
        { error: "Saved listing not found" },
        { status: 404 },
      );
    }

    await sql(
      `DELETE FROM saved_listings WHERE listing_id = $1 AND user_id = $2`,
      [parseInt(id), session.user.id],
    );

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/saved-listings/[id] error", error);
    return Response.json(
      { error: "Failed to delete saved listing" },
      { status: 500 },
    );
  }
}

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const result = await sql(
      `SELECT * FROM saved_listings WHERE listing_id = $1 AND user_id = $2`,
      [parseInt(id), session.user.id],
    );

    return Response.json({ isSaved: result.length > 0 });
  } catch (error) {
    console.error("GET /api/saved-listings/[id] error", error);
    return Response.json(
      { error: "Failed to check saved listing" },
      { status: 500 },
    );
  }
}
