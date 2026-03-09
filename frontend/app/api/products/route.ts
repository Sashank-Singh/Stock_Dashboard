import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { ensureTable } from "@/app/lib/db";

export async function GET() {
  try {
    await ensureTable();
    const { rows } = await sql`SELECT * FROM products ORDER BY id`;
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureTable();
    const body = await request.json();
    const { name, current_stock, safety_stock } = body;

    if (!name || typeof current_stock !== "number" || typeof safety_stock !== "number") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { rows } = await sql`
      INSERT INTO products (name, current_stock, safety_stock)
      VALUES (${name}, ${current_stock}, ${safety_stock})
      RETURNING *
    `;

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
