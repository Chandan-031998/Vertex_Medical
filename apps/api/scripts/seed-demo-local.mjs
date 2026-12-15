import { env } from "../src/config/env.js";
import { pool } from "../src/db/pool.js";
import { createPurchase } from "../src/modules/purchases/purchases.service.js";
import { createInvoice } from "../src/modules/billing/billing.service.js";

const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);
if (!localHosts.has(String(env.DB_HOST).toLowerCase())) {
  throw new Error("Demo seeding is blocked: DB_HOST must be localhost, 127.0.0.1, or ::1.");
}
if (process.env.SEED_DEMO_LOCAL !== "1") {
  throw new Error("Demo seeding is blocked. Re-run with SEED_DEMO_LOCAL=1.");
}

const [[context]] = await pool.execute(
  `SELECT u.org_id, u.branch_id, u.id AS user_id
   FROM users u WHERE u.is_active=1 ORDER BY u.id LIMIT 1`
);
if (!context) throw new Error("No active user found. Import FULL_INSTALL.sql before seeding demo data.");

const [[existing]] = await pool.execute(
  "SELECT id FROM purchase_invoices WHERE org_id=? AND invoice_no='DEMO-PUR-2026-001' LIMIT 1",
  [context.org_id]
);
if (existing) {
  console.log("Demo data is already present; no duplicate records were created.");
  await pool.end();
  process.exit(0);
}

async function getOrCreateSupplier() {
  const [[found]] = await pool.execute("SELECT id FROM suppliers WHERE org_id=? AND email=? AND deleted_at IS NULL LIMIT 1", [context.org_id, "demo-supplier@example.test"]);
  if (found) return found.id;
  const [result] = await pool.execute(
    "INSERT INTO suppliers (org_id, name, gstin, phone, email, address) VALUES (?, ?, ?, ?, ?, ?)",
    [context.org_id, "Demo Pharma Distributors", "29ABCDE1234F1Z5", "9876501000", "demo-supplier@example.test", "Industrial Area, Mysuru, Karnataka"]
  );
  return result.insertId;
}

async function getOrCreateCustomer(name, phone, email) {
  const [[found]] = await pool.execute("SELECT id FROM customers WHERE org_id=? AND email=? AND deleted_at IS NULL LIMIT 1", [context.org_id, email]);
  if (found) return found.id;
  const [result] = await pool.execute(
    "INSERT INTO customers (org_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)",
    [context.org_id, name, phone, email, "Mysuru, Karnataka"]
  );
  return result.insertId;
}

const products = [
  { name: "Paracetamol 500 mg", salt: "Paracetamol", manufacturer: "Vertex Labs", gst: 5, reorder: 30, barcode: "DEMO-PARA-500", batch: "DEMO-PARA-A1", buy: 12, sell: 22, mrp: 25, qty: 180 },
  { name: "Amoxicillin 500 mg", salt: "Amoxicillin", manufacturer: "Vertex Labs", gst: 12, reorder: 20, barcode: "DEMO-AMOX-500", batch: "DEMO-AMOX-B1", buy: 58, sell: 85, mrp: 95, qty: 90 },
  { name: "Cetirizine 10 mg", salt: "Cetirizine", manufacturer: "Carewell Pharma", gst: 5, reorder: 25, barcode: "DEMO-CET-10", batch: "DEMO-CET-C1", buy: 10, sell: 18, mrp: 20, qty: 140 },
  { name: "ORS Orange Sachet", salt: "Oral Rehydration Salts", manufacturer: "Health First", gst: 5, reorder: 15, barcode: "DEMO-ORS-21", batch: "DEMO-ORS-D1", buy: 9, sell: 15, mrp: 18, qty: 110 },
  { name: "Vitamin D3 60000 IU", salt: "Cholecalciferol", manufacturer: "Wellness Life", gst: 12, reorder: 20, barcode: "DEMO-D3-60K", batch: "DEMO-D3-E1", buy: 24, sell: 42, mrp: 50, qty: 80 },
];

for (const product of products) {
  const [[found]] = await pool.execute("SELECT id FROM medicines WHERE org_id=? AND barcode_primary=? LIMIT 1", [context.org_id, product.barcode]);
  product.medicine_id = found?.id;
  if (!product.medicine_id) {
    const [result] = await pool.execute(
      `INSERT INTO medicines (org_id, name, salt, manufacturer, schedule_type, gst_rate, reorder_level, barcode_primary)
       VALUES (?, ?, ?, ?, 'OTC', ?, ?, ?)`,
      [context.org_id, product.name, product.salt, product.manufacturer, product.gst, product.reorder, product.barcode]
    );
    product.medicine_id = result.insertId;
  }
}

const supplier_id = await getOrCreateSupplier();
const today = new Date().toISOString().slice(0, 10);
await createPurchase(context, {
  supplier_id,
  invoice_no: "DEMO-PUR-2026-001",
  invoice_date: today,
  items: products.map((p) => ({
    medicine_id: p.medicine_id, batch_no: p.batch, expiry_date: "2028-12-31", qty: p.qty,
    purchase_rate: p.buy, selling_rate: p.sell, mrp: p.mrp, gst_rate: p.gst,
  })),
});

for (const product of products) {
  const [[batch]] = await pool.execute("SELECT id FROM batches WHERE org_id=? AND medicine_id=? AND batch_no=? LIMIT 1", [context.org_id, product.medicine_id, product.batch]);
  product.batch_id = batch.id;
}

const customerOne = await getOrCreateCustomer("Ananya Rao", "9876502001", "ananya.rao@example.test");
const customerTwo = await getOrCreateCustomer("Rahul Kumar", "9876502002", "rahul.kumar@example.test");
const invoices = [
  { customer_id: customerOne, items: [{ batch_id: products[0].batch_id, qty: 2 }, { batch_id: products[2].batch_id, qty: 1 }], payments: [{ mode: "UPI", amount: 62, ref_no: "DEMO-UPI-001" }], daysAgo: 0 },
  { customer_id: customerTwo, items: [{ batch_id: products[1].batch_id, qty: 1 }, { batch_id: products[4].batch_id, qty: 1 }], payments: [{ mode: "CASH", amount: 100, ref_no: null }], daysAgo: 1 },
  { customer_id: customerOne, items: [{ batch_id: products[3].batch_id, qty: 3 }], payments: [], daysAgo: 3 },
];

for (const seedInvoice of invoices) {
  const invoice = await createInvoice(context, { ...seedInvoice, doctor_name: null, prescription_id: null });
  if (seedInvoice.daysAgo) {
    await pool.execute("UPDATE invoices SET invoice_date=DATE_SUB(CURDATE(), INTERVAL ? DAY) WHERE id=?", [seedInvoice.daysAgo, invoice.id]);
  }
}

console.log("Local demo data created: 5 medicines, stock batches, supplier, customers, purchase, and invoices.");
await pool.end();
