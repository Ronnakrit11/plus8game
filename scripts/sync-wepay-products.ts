import { PrismaClient } from '../lib/generated/prisma';
import { getWepayAPI } from '../lib/wepay';


const prisma = new PrismaClient();

interface WepayDenomination {
  price: number;
  description: string | null;
}

interface WepayMTopup {
  company_id: string;
  company_name: string;
  fee: number;
  minimum_amount: number;
  maximum_amount: number;
  refundable: boolean;
  denomination?: WepayDenomination[];
}

interface WepayBillpay {
  company_id: string;
  company_name: string;
  fee: number;
  minimum_amount: number;
  maximum_amount: number;
  barcode_only: boolean;
  refs?: Array<{
    key: string;
    name: string | null;
  }>;
  additional_info?: string;
}

interface WepayCashCard {
  company_id: string;
  company_name: string;
  fee: number;
  minimum_amount: number;
  maximum_amount: number;
  refundable: boolean;
  denomination?: WepayDenomination[];
}

interface WepayGTopup {
  company_id: string;
  company_name: string;
  fee: number;
  minimum_amount: number;
  maximum_amount: number;
  refundable: boolean;
  denomination?: WepayDenomination[];
  gameservers?: Array<{ name: string; value: string }>;
}

interface WepayResponse {
  data: {
    mtopup?: WepayMTopup[];
    billpay?: WepayBillpay[];
    cashcard?: WepayCashCard[];
    gtopup?: WepayGTopup[];
  };
}

async function fetchWepayProducts(): Promise<WepayResponse | null> {
  try {
    const response = await fetch('https://wepay.in.th/comp_export.php?json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching WePay products:', error);
    return null;
  }
}

// ฟังก์ชันดึงข้อมูล discount จาก productDetail
async function getProductDiscount(companyId: string): Promise<number> {
  try {
    const wepay = getWepayAPI();
    const productDetail = await wepay.productDetail(companyId);

    console.log("productDetail [", companyId, "] : ", JSON.stringify(productDetail));
    
    // ตรวจสอบว่ามี discount หรือไม่
    if (productDetail && productDetail.discount !== undefined) {
      return Number(productDetail.discount) || 0;
    }
    return 0;
  } catch (error) {
    console.error(`Error fetching discount for ${companyId}:`, error);
    return 0; // ถ้าเกิด error ให้ใช้ discount 0%
  }
}

// ฟังก์ชันคำนวณ cost จากราคาและ discount
function calculateCost(price: number, discount: number): number {
  return price - (price * discount / 100);
}

async function syncCashCardToCards(cashcardList: WepayCashCard[]) {
  console.log('\n💰 Syncing CashCard to Cards...\n');
  
  let cardsCreated = 0;
  let cardsUpdated = 0;
  let optionsCreated = 0;
  let optionsUpdated = 0;

  for (const cashcard of cashcardList) {
    // ดึง discount จาก productDetail
    const discount = await getProductDiscount(cashcard.company_id);
    console.log(`   Discount for ${cashcard.company_name}: ${discount}%`);

    // หา Card ที่มี cardOption.gameCode ตรงกับ company_id
    let card = await prisma.card.findFirst({
      where: {
        cardOptions: {
          some: {
            gameCode: cashcard.company_id
          }
        }
      },
      include: {
        cardOptions: true
      }
    });

    if (!card) {
      // สร้าง Card ใหม่
      console.log(`➕ Creating new card for: ${cashcard.company_name}`);
      card = await prisma.card.create({
        data: {
          name: cashcard.company_name,
          icon: `https://cdn-icons-png.flaticon.com/512/5930/5930147.png`,
          description: `บัตรเติมเงิน ${cashcard.company_name}`,
          isActive: true,
          sort: 0
        },
        include: {
          cardOptions: true
        }
      });
      cardsCreated++;
      console.log(`   ✅ Card created: ${card.name}`);
    } else {
      console.log(`✅ Found card: ${card.name} for ${cashcard.company_name}`);
      cardsUpdated++;
    }

    // Sync denominations to card options
    if (cashcard.denomination && cashcard.denomination.length > 0) {
      for (const denom of cashcard.denomination) {
        // Clean description HTML tags
        const cleanDescription = denom.description 
          ? denom.description.replace(/<[^>]*>/g, '').trim()
          : `${denom.price} บาท`;

        // Check if option exists
        const existingOption = await prisma.cardOption.findFirst({
          where: {
            cardId: card.id,
            gameCode: cashcard.company_id,
            price: denom.price
          }
        });

        const calculatedCost = calculateCost(denom.price, discount);

        if (existingOption) {
          // Update existing option
          await prisma.cardOption.update({
            where: { id: existingOption.id },
            data: {
              name: cleanDescription,
              cost: calculatedCost,
              // Keep existing prices, only update cost from WePay
            }
          });
          optionsUpdated++;
          console.log(`   ↻ Updated option: ${cleanDescription} (cost: ${calculatedCost}฿, price: ${denom.price}฿)`);
        } else {
          // Create new option
          await prisma.cardOption.create({
            data: {
              cardId: card.id,
              name: cleanDescription,
              gameCode: cashcard.company_id,
              cost: calculatedCost,
              price: denom.price,
              priceVip: denom.price,
              priceAgent: denom.price,
              sort: 0,
              icon: "https://cdn-icons-png.flaticon.com/512/5930/5930147.png",
              isActive: true
            }
          });
          optionsCreated++;
          console.log(`   + Created option: ${cleanDescription} (cost: ${calculatedCost}฿, price: ${denom.price}฿)`);
        }
      }
    }
  }

  console.log(`\n📊 CashCard Summary:`);
  console.log(`   Cards created: ${cardsCreated}`);
  console.log(`   Cards updated: ${cardsUpdated}`);
  console.log(`   Options created: ${optionsCreated}`);
  console.log(`   Options updated: ${optionsUpdated}`);
}

async function syncGTopupToGames(gtopupList: WepayGTopup[]) {
  console.log('\n🎯 Syncing GTopup to Games...\n');
  
  let gamesCreated = 0;
  let gamesUpdated = 0;
  let packagesCreated = 0;
  let packagesUpdated = 0;

  for (const gtopup of gtopupList) {
    // ดึง discount จาก productDetail
    const discount = await getProductDiscount(gtopup.company_id);
    console.log(`   Discount for ${gtopup.company_name}: ${discount}%`);

    // หา Game ที่มี package.gameCode ตรงกับ company_id
    let game = await prisma.game.findFirst({
      where: {
        packages: {
          some: {
            gameCode: gtopup.company_id
          }
        }
      },
      include: {
        packages: true
      }
    });

    if (!game) {
      // สร้าง Game ใหม่
      console.log(`➕ Creating new game for: ${gtopup.company_name}`);
      game = await prisma.game.create({
        data: {
          name: gtopup.company_name,
          icon: `https://cdn-icons-png.flaticon.com/512/5930/5930147.png`,
          description: `เติมเกม ${gtopup.company_name}`,
          isPlayerId: true,
          playerFieldName: 'Player ID',
          isActive: true,
          sort: 0
        },
        include: {
          packages: true
        }
      });
      gamesCreated++;
      console.log(`   ✅ Game created: ${game.name}`);
    } else {
      console.log(`✅ Found game: ${game.name} for ${gtopup.company_name}`);
      gamesUpdated++;
    }

    // Sync game servers
    if (gtopup.gameservers && gtopup.gameservers.length > 0) {
      await prisma.game.update({
        where: { id: game.id },
        data: {
          isServer: true
        }
      });
      for (const serverData of gtopup.gameservers) {
        console.log(`   Syncing server: ${serverData.name} (${serverData.value})`);
        
        // Check if server exists
        let server = await prisma.server.findFirst({
          where: {
            gameId: game.id,
            serverCode: serverData.value
          }
        });

        if (!server) {
          // Create new server
          server = await prisma.server.create({
            data: {
              gameId: game.id,
              name: serverData.name,
              serverCode: serverData.value,
              isActive: true
            }
          });
          console.log(`     ✅ Server created: ${server.name}`);
        } else {
          // Update existing server
          server = await prisma.server.update({
            where: { id: server.id },
            data: {
              name: serverData.name,
              isActive: true
            }
          });
          console.log(`     ✅ Server updated: ${server.name}`);
        }
      }
    }

    // Sync denominations to packages
    if (gtopup.denomination && gtopup.denomination.length > 0) {
      for (const denom of gtopup.denomination) {
        // Clean description HTML tags
        const cleanDescription = denom.description 
          ? denom.description.replace(/<[^>]*>/g, '').trim()
          : `${denom.price} บาท`;

        // Check if package exists
        const existingPackage = await prisma.package.findFirst({
          where: {
            gameId: game.id,
            gameCode: gtopup.company_id,
            cost: denom.price
          }
        });

        const calculatedCost = calculateCost(denom.price, discount);

        if (existingPackage) {
          // Update existing package
          await prisma.package.update({
            where: { id: existingPackage.id },
            data: {
              name: cleanDescription,
              cost: calculatedCost,
              // Keep existing prices, only update cost from WePay
            }
          });
          packagesUpdated++;
          console.log(`   ↻ Updated package: ${cleanDescription} (cost: ${calculatedCost}฿, price: ${denom.price}฿)`);
        } else {
          // Create new package
          await prisma.package.create({
            data: {
              gameId: game.id,
              name: cleanDescription,
              gameCode: gtopup.company_id,
              packageCode: denom.price.toString(),
              cost: calculatedCost,
              price: denom.price,
              priceVip: denom.price,
              priceAgent: denom.price,
              sort: 0,
              icon: "https://cdn-icons-png.flaticon.com/512/5930/5930147.png",
              isActive: true
            }
          });
          packagesCreated++;
          console.log(`   + Created package: ${cleanDescription} (cost: ${calculatedCost}฿, price: ${denom.price}฿)`);
        }
      }
    }
  }

  console.log(`\n📊 GTopup Summary:`);
  console.log(`   Games created: ${gamesCreated}`);
  console.log(`   Games updated: ${gamesUpdated}`);
  console.log(`   Packages created: ${packagesCreated}`);
  console.log(`   Packages updated: ${packagesUpdated}`);
}

async function main() {
  console.log('🚀 Starting WePay Products Sync...\n');
  
  const wepayData = await fetchWepayProducts();
  
  if (!wepayData) {
    console.error('❌ Failed to fetch WePay data');
    process.exit(1);
  }

  console.log(`✅ Fetched WePay data successfully`);
  console.log(`   Mobile Topup products: ${wepayData.data.mtopup?.length || 0}`);
  console.log(`   GTopup products: ${wepayData.data.gtopup?.length || 0}`);
  console.log(`   Billpay products: ${wepayData.data.billpay?.length || 0}`);
  console.log(`   CashCard products: ${wepayData.data.cashcard?.length || 0}`);

  // ========== Sync to GAMES ==========
  
  // Sync GTopup to Games (เติมเกม: ROV, Free Fire, etc.)
  if (wepayData.data.gtopup && wepayData.data.gtopup.length > 0) {
    await syncGTopupToGames(wepayData.data.gtopup);
  }

  // Sync CashCard to Cards (บัตรเงินสด: Garena, Steam)
  if (wepayData.data.cashcard && wepayData.data.cashcard.length > 0) {
    await syncCashCardToCards(wepayData.data.cashcard);
  }

  console.log('\n✨ Sync completed!\n');
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
