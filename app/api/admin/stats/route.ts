import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden - Admin only" },
        { status: 403 }
      );
    }

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Fetch statistics in parallel
    const [totalUsers, totalSales, todayOrders, totalOrders] = await Promise.all([
      // จำนวนผู้ใช้ทั้งหมด
      prisma.user.count(),
      
      // ยอดขายทั้งหมด (ยอดเงินที่ทุก user ซื้อแอพ)
      prisma.purchaseHistory.aggregate({
        where: { status: "success" },
        _sum: { price: true },
      }),
      
      // คำสั่งซื้อวันนี้
      prisma.purchaseHistory.count({
        where: {
          createdAt: {
            gte: today,
            lt: tomorrow,
          },
          status: "success",
        },
      }),
      
      // จำนวนการขายทั้งหมดในระบบ
      prisma.purchaseHistory.count({
        where: { status: "success" },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalSales: totalSales._sum.price || 0,
      todayOrders,
      totalOrders,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}
