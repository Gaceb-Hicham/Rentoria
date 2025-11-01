import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await sql(`SELECT * FROM auth_users WHERE id = $1`, [
      session.user.id,
    ]);

    if (result.length === 0) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ user: result[0] });
  } catch (error) {
    console.error("GET /api/user/profile error", error);
    return Response.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const setClauses = [];
    const values = [];

    const updateableFields = {
      name: "name",
      bio: "bio",
      phone: "phone",
      image: "image",
      user_type: "userType",
      is_agency: "isAgency",
      agency_name: "agencyName",
    };

    for (const [dbField, bodyField] of Object.entries(updateableFields)) {
      if (body[bodyField] !== undefined) {
        setClauses.push(`${dbField} = $${values.length + 1}`);
        values.push(body[bodyField]);
      }
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(session.user.id);

    const result = await sql(
      `UPDATE auth_users SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values,
    );

    return Response.json({ user: result[0] });
  } catch (error) {
    console.error("PUT /api/user/profile error", error);
    return Response.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
