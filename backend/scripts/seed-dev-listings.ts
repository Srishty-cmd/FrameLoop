/**
 * DEVELOPMENT ONLY: seeds 24 clearly-labelled demo eyewear listings so the Marketplace has data to render.
 *
 *   npm run db:seed:dev
 *
 * - Refuses to run when NODE_ENV=production.
 * - Touches only the demo seller account (demo-seller@example.com) and that seller's listings; never other users' data.
 * - Idempotent: re-running replaces the demo seller's listings.
 * - All data is synthetic. Prescription values are seller-declared demo values, not real or certified.
 * - Images are the standalone studio files in users/public/images/marketplace (served by the customer app).
 */
import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { loadEnv } from '../src/config/env';
import { createPrisma } from '../src/db/prisma';
import { createServiceClient } from '../src/integrations/supabase';

type Category = 'RX_SPECTACLES' | 'RX_SUNGLASSES' | 'SUNGLASSES' | 'OPTICAL_FRAME' | 'FASHION';
type Mode = 'SALE' | 'EXCHANGE' | 'DONATION';
type Grade = 'A' | 'B' | 'C' | 'D';

const DEMO_EMAIL = 'demo-seller@example.com';
const img = (name: string) => `/images/marketplace/${name}.webp`;

// [title, brand, category, image, price ₹, original ₹, modes, condition, shape, material, colour]
const rows: [string, string, Category, string, number | null, number | null, Mode[], Grade, string, string, string][] = [
  ['Classic Wayfarer Eyeglasses', 'Ray-Ban', 'RX_SPECTACLES', 'classic-square', 1299, 1999, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Black'],
  ['Aviator Sunglasses', 'Ray-Ban', 'SUNGLASSES', 'aviator-sunglasses', 2499, 3599, ['SALE', 'EXCHANGE'], 'B', 'Aviator', 'Metal', 'Silver'],
  ['Edge Plus Spectacles', 'Titan', 'RX_SPECTACLES', 'transparent-frame', 899, 1499, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Clear'],
  ['Radar Square Sunglasses', 'Oakley', 'SUNGLASSES', 'polarized-sunglasses', 5999, 7999, ['SALE', 'EXCHANGE'], 'B', 'Square', 'Acetate', 'Black'],
  ['Vogue Round Spectacles', 'Vogue', 'RX_SPECTACLES', 'round-eyewear', 1099, 1799, ['SALE', 'EXCHANGE'], 'C', 'Round', 'Metal', 'Black'],
  ['Rectangular Tortoise Sunglasses', 'Carrera', 'SUNGLASSES', 'tortoiseshell', 2199, 3299, ['SALE', 'EXCHANGE'], 'C', 'Rectangular', 'Acetate', 'Tortoise'],
  ['Pilot Prescription Sunglasses', 'Fastrack', 'RX_SUNGLASSES', 'aviator-sunglasses', 1799, 2599, ['SALE'], 'B', 'Aviator', 'Metal', 'Silver'],
  ['Heritage Round Optical Frame', 'Lenskart', 'OPTICAL_FRAME', 'round-eyewear', 799, 1299, ['SALE', 'EXCHANGE'], 'B', 'Round', 'Metal', 'Black'],
  ['Studio Tortoise Frame', 'Vincent Chase', 'OPTICAL_FRAME', 'tortoiseshell', 699, 1199, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Tortoise'],
  ['Crystal Clear Fashion Frames', 'Zara', 'FASHION', 'transparent-frame', 999, 1699, ['SALE'], 'A', 'Square', 'Acetate', 'Clear'],
  ['Everyday Black Square Frame', 'Titan', 'OPTICAL_FRAME', 'classic-square', 849, 1399, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Black'],
  ['Tortoise Reading Spectacles', 'Fossil', 'RX_SPECTACLES', 'tortoiseshell', 1499, 2299, ['SALE', 'EXCHANGE'], 'B', 'Square', 'Acetate', 'Tortoise'],
  ['Polarised Drive Sunglasses', 'Vogue', 'SUNGLASSES', 'polarized-sunglasses', 1899, 2799, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Black'],
  ['Slim Round Prescription Sunglasses', 'Ray-Ban', 'RX_SUNGLASSES', 'round-eyewear', 2299, 3399, ['SALE', 'EXCHANGE'], 'B', 'Round', 'Metal', 'Black'],
  ['Classic Black Spectacles', 'Lenskart', 'RX_SPECTACLES', 'classic-square', 999, 1599, ['SALE', 'EXCHANGE'], 'D', 'Square', 'Acetate', 'Black'],
  ['Retro Aviator Fashion Eyewear', 'Zara', 'FASHION', 'aviator-sunglasses', 1199, 1899, ['SALE'], 'B', 'Aviator', 'Metal', 'Silver'],
  ['Transparent Optical Frame', 'Vincent Chase', 'OPTICAL_FRAME', 'transparent-frame', 749, 1249, ['SALE', 'EXCHANGE'], 'A', 'Square', 'Acetate', 'Clear'],
  ['Bold Square Prescription Sunglasses', 'Carrera', 'RX_SUNGLASSES', 'polarized-sunglasses', 2699, 3999, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Black'],
  ['Tortoise Fashion Eyewear', 'Fastrack', 'FASHION', 'tortoiseshell', 899, 1499, ['SALE', 'EXCHANGE'], 'C', 'Square', 'Acetate', 'Tortoise'],
  ['Round Wire Spectacles', 'Titan', 'RX_SPECTACLES', 'round-eyewear', 1199, 1899, ['SALE', 'EXCHANGE'], 'B', 'Round', 'Metal', 'Black'],
  ['Donation: Classic Frame', 'Vincent Chase', 'OPTICAL_FRAME', 'classic-square', null, null, ['DONATION'], 'C', 'Square', 'Acetate', 'Black'],
  ['Donation: Clear Spectacles', 'Lenskart', 'RX_SPECTACLES', 'transparent-frame', null, null, ['DONATION'], 'B', 'Square', 'Acetate', 'Clear'],
  ['Silver Aviator Sunglasses', 'Fossil', 'SUNGLASSES', 'aviator-sunglasses', 1599, 2399, ['SALE', 'EXCHANGE'], 'D', 'Aviator', 'Metal', 'Silver'],
  ['Tortoise Round Fashion Frames', 'Vogue', 'FASHION', 'tortoiseshell', 1049, 1699, ['SALE', 'EXCHANGE'], 'B', 'Round', 'Acetate', 'Tortoise'],
];

const notes: Record<Grade, string> = {
  A: 'Demo listing: looks unused, no visible marks.',
  B: 'Demo listing: very light surface wear on the temples.',
  C: 'Demo listing: light scratches on the frame, disclosed by the seller.',
  D: 'Demo listing: visible wear and small scratches, disclosed by the seller.',
};

async function main() {
  const env = loadEnv();
  if (env.NODE_ENV === 'production') throw new Error('Refusing to seed demo data when NODE_ENV=production.');
  const supabase = createServiceClient(env);
  const prisma = createPrisma(env);
  try {
    let sellerId: string | undefined;
    const created = await supabase.auth.admin.createUser({
      email: DEMO_EMAIL,
      password: randomBytes(24).toString('base64url') + 'aA1', // random and never printed: nobody logs in as the demo seller
      email_confirm: true,
      user_metadata: { full_name: 'FrameLoop Demo Seller' },
    });
    if (created.error && created.error.code !== 'email_exists') throw new Error(`Supabase: ${created.error.message}`);
    sellerId = created.data?.user?.id;
    if (!sellerId) {
      for (let page = 1; page <= 50 && !sellerId; page++) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
        if (error) throw new Error(`Supabase: ${error.message}`);
        sellerId = data.users.find((u) => u.email?.toLowerCase() === DEMO_EMAIL)?.id;
        if (data.users.length < 200) break;
      }
    }
    if (!sellerId) throw new Error('Could not resolve the demo seller account.');

    await prisma.profile.upsert({
      where: { id: sellerId },
      create: { id: sellerId, email: DEMO_EMAIL, fullName: 'FrameLoop Demo Seller', city: 'Pune', state: 'Maharashtra', role: 'CUSTOMER' },
      update: { fullName: 'FrameLoop Demo Seller', city: 'Pune' },
    });
    const removed = await prisma.listing.deleteMany({ where: { sellerId } });

    const now = Date.now();
    await prisma.listing.createMany({
      data: rows.map(([title, brand, category, image, price, original, modes, condition, shape, material, colour], i) => {
        const rx = category === 'RX_SPECTACLES' || category === 'RX_SUNGLASSES';
        return {
          sellerId: sellerId!,
          category,
          modes,
          status: 'PUBLISHED' as const,
          title,
          description: `[DEMO LISTING] Synthetic development data for interface testing. ${title} by ${brand}, ${shape.toLowerCase()} ${material.toLowerCase()} frame.`,
          brand,
          model: title.replace(/^Donation: /, ''),
          frameMaterial: material,
          frameShape: shape,
          frameSize: '52-20-145 mm',
          lensType: rx ? 'Single vision' : category === 'SUNGLASSES' ? 'Tinted' : 'Demo lenses',
          colour,
          condition,
          conditionNotes: notes[condition],
          accessories: 'Demo: protective case',
          deliveryOptions: 'Shipping or local pickup',
          pricePaise: price === null ? null : price * 100,
          originalPricePaise: original === null ? null : original * 100,
          imagePath: img(image),
          ...(rx
            ? { rightSph: -1.5 - (i % 4) * 0.25, rightCyl: -0.75, rightAxis: 180, leftSph: -1.75 - (i % 3) * 0.25, leftCyl: -0.5, leftAxis: 170, pupillaryDistance: 63 }
            : {}),
          publishedAt: new Date(now - i * 3_600_000),
        };
      }),
    });
    console.log(`OK: seeded ${rows.length} demo listings for ${DEMO_EMAIL} (replaced ${removed.count}).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(`ERROR: ${(e as Error).message}`);
  process.exit(1);
});
