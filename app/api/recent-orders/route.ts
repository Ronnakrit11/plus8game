import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get orders from last 2 days
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    const recentOrders = await prisma.purchaseHistory.findMany({
      where: {
        createdAt: {
          gte: twoDaysAgo,
        },
        status: "success",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20, // Limit to 20 most recent orders
      select: {
        id: true,
        productId: true,
        productName: true,
        createdAt: true,
        status: true,
      },
    });

    // Fetch product images
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    let productsMap = new Map();
    
    try {
      const productsResponse = await fetch(`${baseUrl}/api/products`);
      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        productsMap = new Map(
          (productsData.data || []).map((p: { id: number; img: string }) => [p.id.toString(), p.img])
        );
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }

    return NextResponse.json({
      orders: recentOrders.map(order => ({
        id: order.id,
        productName: order.productName,
        productImage: productsMap.get(order.productId) || "",
        date: order.createdAt.toISOString(),
        status: "ส่งสินค้าแล้ว",
      })),
    });
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch recent orders", orders: [] },
      { status: 500 }
    );
  }
}
