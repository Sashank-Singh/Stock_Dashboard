import { sql } from "@vercel/postgres";

const SEED_DATA = [
  { name: "Widget A", current_stock: 5, safety_stock: 20 },
  { name: "Widget B", current_stock: 150, safety_stock: 50 },
  { name: "Gadget X", current_stock: 3, safety_stock: 30 },
  { name: "Gadget Y", current_stock: 80, safety_stock: 25 },
  { name: "Component Z", current_stock: 0, safety_stock: 10 },
  { name: "Part Alpha", current_stock: 200, safety_stock: 100 },
  { name: "Part Beta", current_stock: 7, safety_stock: 15 },
  { name: "Module Q", current_stock: 45, safety_stock: 50 },
];

export async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      current_stock INTEGER NOT NULL DEFAULT 0,
      safety_stock INTEGER NOT NULL DEFAULT 0
    )
  `;

  // Seed if empty
  const { rows } = await sql`SELECT COUNT(*) as count FROM products`;
  if (Number(rows[0].count) === 0) {
    for (const p of SEED_DATA) {
      await sql`
        INSERT INTO products (name, current_stock, safety_stock)
        VALUES (${p.name}, ${p.current_stock}, ${p.safety_stock})
      `;
    }
  }
}
