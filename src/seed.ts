import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando Semente de Elite (19 Modelos)...');

  await prisma.lead.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.siteConfig.deleteMany();
  await prisma.user.deleteMany();
  await prisma.category.deleteMany();

  // 1. Categorias
  const cats = [
    { name: 'Street', slug: 'street' },
    { name: 'Scooter', slug: 'scooter' },
    { name: 'Trail', slug: 'trail' },
    { name: 'Esportiva', slug: 'sport' }
  ];
  for (const c of cats) await prisma.category.create({ data: c });

  // 2. Admin
  const hashed = await bcrypt.hash('admin123', 10);
  await prisma.user.create({ data: { username: 'admin@shineray.com.br', password: hashed } });

  // 3. Importação das 19 Motos
  const rawBikes = [
    {
      "id": "storm200", "title": "STORM 200 EFI", "price": "R$ 24.990,00", "oldPrice": "R$ 25.999,00",
      "yearManufacture": "2026", "yearModel": "2027", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "198,1cc",
      "category": "trail",
      "images": ["https://i.imgur.com/VuBE5KW.png", "https://i.imgur.com/jfRz65p.png", "https://i.imgur.com/IFSeATm.jpeg", "https://i.imgur.com/3pBy1xM.jpeg", "https://i.imgur.com/3iFXvzy.jpeg"],
      "specs": { "Câmbio": "6 marchas", "Embreagem": "Manual", "Motor": "Monocilíndrico, 4T, 4 Válvulas", "Potência": "20,4 CV" }
    },
    {
      "id": "shi200", "title": "SHINERAY SHI-200", "price": "R$ 26.490,00", "oldPrice": "R$ 28.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Amarelo", "cc": "200cc",
      "category": "street",
      "images": ["https://i.imgur.com/xbKGCeO.png", "https://i.imgur.com/SoEx8Ek.png", "https://i.imgur.com/h3HRk4g.png", "https://i.imgur.com/JpbyvGo.jpeg"],
      "specs": { "Motor": "200cc", "Câmbio": "5 marchas" }
    },
    {
      "id": "xy250", "title": "SHINERAY XY250-5A", "price": "R$ 26.990,00", "oldPrice": "R$ 28.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Preto", "cc": "250cc",
      "category": "sport",
      "images": ["https://i.imgur.com/IVPa77J.png", "https://i.imgur.com/4pEsZpE.png", "https://i.imgur.com/IMo08lO.jpeg"],
      "specs": { "Motor": "250cc" }
    },
    {
      "id": "xy150", "title": "SHINERAY XY150-GY", "price": "R$ 16.490,00", "oldPrice": "R$ 18.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Cinza", "cc": "150cc",
      "category": "trail",
      "images": ["https://i.imgur.com/LBXqglL.png", "https://i.imgur.com/Cto7sIs.png", "https://i.imgur.com/4r7NLmR.jpeg"],
      "specs": { "Motor": "150cc" }
    },
    {
      "id": "jet", "title": "SHINERAY JET 125", "price": "R$ 13.990,00", "oldPrice": "R$ 15.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "125cc",
      "category": "street",
      "images": ["https://i.imgur.com/PPre3BX.png", "https://i.imgur.com/b2zLD7N.png", "https://i.imgur.com/scPhbeV.jpeg"],
      "specs": { "Motor": "125cc" }
    },
    {
      "id": "xy250-flash", "title": "SHINERAY XY250-5A FLASH", "price": "R$ 25.990,00", "oldPrice": "R$ 26.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "250cc",
      "category": "sport",
      "images": ["https://i.imgur.com/AZck5fc.png", "https://i.imgur.com/6sw7woF.png"],
      "specs": { "Motor": "250cc" }
    },
    {
      "id": "xy250-iron", "title": "SHINERAY XY250-5A IRON", "price": "R$ 24.990,00", "oldPrice": "R$ 28.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Preto", "cc": "250cc",
      "category": "sport",
      "images": ["https://i.imgur.com/PhH0y0w.png", "https://i.imgur.com/AF23Oi0.png"],
      "specs": { "Motor": "250cc" }
    },
    {
      "id": "jef150", "title": "SHINERAY JEF 150 S", "price": "R$ 17.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Preto", "cc": "150cc",
      "category": "street",
      "images": ["https://i.imgur.com/id0DgMJ.png", "https://i.imgur.com/CooHQEx.jpeg"],
      "specs": { "Motor": "150cc" }
    },
    {
      "id": "scooter-pt4", "title": "SHINERAY Scooter PT4", "price": "R$ 17.990,00", "oldPrice": "R$ 19.990,00",
      "yearManufacture": "2025", "yearModel": "2025", "km": "0 km", "fuel": "Elétrico", "color": "Preto", "cc": "Elétrico",
      "category": "scooter",
      "images": ["https://i.imgur.com/CbNmlrh.png", "https://i.imgur.com/xXlJapI.jpeg"],
      "specs": { "Motor": "Elétrico" }
    },
    {
      "id": "scooter-pt3", "title": "SHINERAY Scooter PT3", "price": "R$ 14.990,00", "oldPrice": "R$ 15.999,00",
      "yearManufacture": "2025", "yearModel": "2025", "km": "0 km", "fuel": "Elétrico", "color": "Preto", "cc": "Elétrico",
      "category": "scooter",
      "images": ["https://i.imgur.com/DCQIIjo.png", "https://i.imgur.com/YerJVJa.jpeg"],
      "specs": { "Motor": "Elétrico" }
    },
    {
      "id": "urban150", "title": "SHINERAY URBAN 150", "price": "R$ 23.990,00", "oldPrice": "R$ 24.999,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Azul", "cc": "150cc",
      "category": "street",
      "images": ["https://i.imgur.com/Ff1FXn1.png", "https://i.imgur.com/vUdDlh9.png"],
      "specs": { "Motor": "150cc" }
    },
    {
      "id": "jef150-2", "title": "SHINERAY JEF 150 S BLUE", "price": "R$ 17.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Azul", "cc": "150cc",
      "category": "street",
      "images": ["https://i.imgur.com/IrxNMHz.png", "https://i.imgur.com/asE8VS8.jpeg"],
      "specs": { "Motor": "150cc" }
    },
    {
      "id": "shi175", "title": "SHINERAY SHI175", "price": "R$ 18.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "175cc",
      "category": "street",
      "images": ["https://i.imgur.com/Omfv7Cv.png", "https://i.imgur.com/jfRz65p.png"],
      "specs": { "Motor": "175cc" }
    },
    {
      "id": "jef150-3", "title": "SHINERAY JEF 150 S WHITE", "price": "R$ 17.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "150cc",
      "category": "street",
      "images": ["https://i.imgur.com/32vlDLx.png", "https://i.imgur.com/4IhTQFL.jpeg"],
      "specs": { "Motor": "150cc" }
    },
    {
      "id": "scooter-pt3-2", "title": "SHINERAY Scooter PT3 2024", "price": "R$ 14.990,00", "oldPrice": "R$ 15.999,00",
      "yearManufacture": "2024", "yearModel": "2025", "km": "0 km", "fuel": "Elétrico", "color": "Preto", "cc": "Elétrico",
      "category": "scooter",
      "images": ["https://i.imgur.com/gpSXEvJ.png", "https://i.imgur.com/0ghEbFr.jpeg"],
      "specs": { "Motor": "Elétrico" }
    },
    {
      "id": "shi175-2", "title": "SHINERAY SHI175 RED", "price": "R$ 18.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Vermelho", "cc": "175cc",
      "category": "street",
      "images": ["https://i.imgur.com/G4qpGn0.png", "https://i.imgur.com/N0PS0Ey.png"],
      "specs": { "Motor": "175cc" }
    },
    {
      "id": "shi175-3", "title": "SHINERAY SHI175 BLACK", "price": "R$ 18.490,00", "oldPrice": "R$ 20.490,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Preto", "cc": "175cc",
      "category": "street",
      "images": ["https://i.imgur.com/JKZcHqS.png", "https://i.imgur.com/fBpEUGD.jpeg"],
      "specs": { "Motor": "175cc" }
    },
    {
      "id": "phoenix-s", "title": "PHOENIX S", "price": "R$ 10.990,00", "oldPrice": "R$ 12.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Vermelho", "cc": "47,9 cc",
      "category": "street",
      "images": ["https://i.imgur.com/cDhAVfU.png", "https://i.imgur.com/HaJ97BU.png", "https://i.imgur.com/qMIYloK.png"],
      "specs": { "Câmbio": "4 marchas", "Motor": "OHC", "Potência": "5,6 CV" },
      "tag": "Lançamento em Oferta", "installmentPrice": "48 X R$ 545,00", "isFeatured": true
    },
    {
      "id": "atv200", "title": "SHINERAY ATV 200 EFI", "price": "R$ 29.490,00", "oldPrice": "R$ 30.990,00",
      "yearManufacture": "2025", "yearModel": "2026", "km": "0 km", "fuel": "Gasolina", "color": "Branco", "cc": "199cc",
      "category": "trail",
      "images": ["https://i.imgur.com/ll1BBer.png", "https://i.imgur.com/EslB5Mg.jpeg"],
      "specs": { "Motor": "199cc", "Potência": "10 cv" }
    }
  ];

  for (const b of rawBikes) {
    await prisma.vehicle.create({
      data: {
        ...b,
        images: JSON.stringify(b.images),
        specs: JSON.stringify(b.specs),
        isOffer: true
      }
    });
  }

  // 4. Configs
  const configs = [
    { key: 'hero_video_url', value: JSON.stringify('https://www.youtube.com/embed/pRl4BPGV-WA') },
    { key: 'hero_vehicle_id', value: JSON.stringify('phoenix-s') },
    { key: 'hero_tag_text', value: JSON.stringify('Lançamento em Oferta') },
    { key: 'hero_badge_entry', value: JSON.stringify('SEM ENTRADA') },
    { key: 'hero_badge_warranty', value: JSON.stringify('3 ANOS DE GARANTIA') },
    { key: 'top_banner_title', value: JSON.stringify('MEGA OFERTA SHINERAY TARUMA') },
    { key: 'top_banner_subtitle', value: JSON.stringify('Novos Modelos 2026/2027') }
  ];
  for (const cfg of configs) await prisma.siteConfig.create({ data: cfg });

  console.log('✅ 19 Modelos e Configs Mega Oferta Importados!');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
