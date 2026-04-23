import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, productName } = body;

    // Input validation — price is NOT accepted from client
    if (!productId || typeof productId !== "string") {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Fetch server-side price from DB — never trust client-supplied price
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, price: true, active: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    if (!product.active) {
      return NextResponse.json(
        { error: "Product is not available" },
        { status: 400 }
      );
    }

    const serverPrice = product.price;

    // Atomic balance check + deduct in a single SQL statement (prevents race condition)
    // UPDATE user SET balance = balance - price WHERE id = ? AND balance >= price
    const deductResult = await prisma.user.updateMany({
      where: {
        id: session.user.id,
        balance: { gte: serverPrice },
      },
      data: { balance: { decrement: serverPrice } },
    });

    if (deductResult.count === 0) {
      // Either user not found or insufficient balance
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { balance: true },
      });

      if (!user) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          error: "ยอดเงินของคุณไม่เพียงพอ",
          message: "ยอดเงินของคุณไม่เพียงพอ",
          balance: user.balance,
          required: serverPrice,
        },
        { status: 400 }
      );
    }

    // Generate reference ID
    const reference = `ORDER-${Date.now()}-${session.user.id.slice(0, 8)}`;

    // Call purchase API
    const apiKey = process.env.PEAMSUB_API_KEY;
    if (!apiKey) {
      // Rollback balance deduction
      await prisma.user.update({
        where: { id: session.user.id },
        data: { balance: { increment: serverPrice } },
      });
      return NextResponse.json(
        { error: "API Key not configured" },
        { status: 500 }
      );
    }

    const encodedKey = Buffer.from(apiKey).toString("base64");

    const purchaseResponse = await fetch(
      "https://peamsub.gateway-wp.xyz/v2/app-premium",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${encodedKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: productId,
          reference: reference,
        }),
      }
    );

    const purchaseData = await purchaseResponse.json();

    if (!purchaseResponse.ok || purchaseData.statusCode !== 200) {
      // Rollback balance deduction if external API fails
      await prisma.user.update({
        where: { id: session.user.id },
        data: { balance: { increment: serverPrice } },
      });

      return NextResponse.json(
        {
          error: "Purchase failed",
          message: purchaseData.message || "เกิดข้อผิดพลาดในการซื้อสินค้า",
        },
        { status: purchaseResponse.status }
      );
    }

    // Fetch updated balance after deduction
    const updatedUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { balance: true },
    });

    // Save purchase history
    await prisma.purchaseHistory.create({
      data: {
        userId: session.user.id,
        productId: productId,
        productName: productName || product.name,
        price: serverPrice,
        prize: purchaseData.data, // ข้อมูลสินค้าที่ได้รับ
        reference: reference,
        status: "success",
      },
    });

    // Return success
    return NextResponse.json({
      success: true,
      message: "ซื้อสินค้าสำเร็จ!",
      data: {
        product: purchaseData.data,
        reference: reference,
        price: serverPrice,
        newBalance: updatedUser?.balance ?? 0,
      },
    });

  } catch (error) {
    console.error("Error processing purchase:", error);
    return NextResponse.json(
      { error: "Failed to process purchase" },
      { status: 500 }
    );
  }
}
