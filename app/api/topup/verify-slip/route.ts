import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import crypto from "crypto";
import sharp from "sharp";

const SLIP2GO_API_URL =
    "https://connect.slip2go.com/api/verify-slip/qr-image/info";
const SLIP2GO_API_KEY = process.env.SLIP2GO_API_KEY;
const SLIP2GO_ACCOUNT_NUMBER = process.env.SLIP2GO_ACCOUNT_NUMBER;
const SLIP2GO_ACCOUNT_TYPE = process.env.SLIP2GO_ACCOUNT_TYPE ?? "03000";

// Slip2Go response types
type Slip2GoResponse = {
    code: string;
    message: string;
    data: {
        transRef: string;
        dateTime: string;
        amount: number;
        ref1: string | null;
        ref2: string | null;
        ref3: string | null;
        receiver: {
            account: {
                name: string;
                bank: { account: string };
                proxy?: { type: string; account: string };
            };
            bank: { id: string; name: string };
        };
        sender: {
            account: {
                name: string;
                bank: { account: string };
                proxy?: { type: string; account: string };
            };
            bank: { id: string; name: string };
        };
        decode: string;
        referenceId: string;
    };
};

function createPayloadHash(imageBuffer: Buffer): string {
    return crypto.createHash("sha256").update(imageBuffer).digest("hex");
}

async function checkSlipAlreadyUsedByPayload(
    payloadHash: string,
): Promise<boolean> {
    const existingSlip = await prisma.verifiedSlip.findUnique({
        where: { payloadHash },
    });
    return !!existingSlip;
}

async function checkSlipAlreadyUsedByTransRef(
    transRef: string,
): Promise<boolean> {
    const existingSlip = await prisma.verifiedSlip.findUnique({
        where: { transRef },
    });
    return !!existingSlip;
}

export async function POST(request: NextRequest) {
    try {
        // Check authentication
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: "Unauthorized", message: "กรุณาเข้าสู่ระบบ" },
                { status: 401 },
            );
        }

        // Check API key
        if (!SLIP2GO_API_KEY) {
            console.error("SLIP2GO_API_KEY not configured");
            return NextResponse.json(
                {
                    error: "API configuration error",
                    message: "ระบบไม่พร้อมใช้งาน",
                },
                { status: 500 },
            );
        }

        const formData = await request.formData();
        const file = formData.get("slip") as File;

        if (!file) {
            return NextResponse.json(
                { error: "invalid_payload", message: "กรุณาแนบสลิปโอนเงิน" },
                { status: 400 },
            );
        }

        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json(
                {
                    error: "image_size_too_large",
                    message: "ไฟล์มีขนาดใหญ่เกินไป (สูงสุด 10MB)",
                },
                { status: 400 },
            );
        }

        // Check file type
        if (!file.type.startsWith("image/")) {
            return NextResponse.json(
                {
                    error: "invalid_image",
                    message: "ไฟล์ต้องเป็นรูปภาพเท่านั้น",
                },
                { status: 400 },
            );
        }

        // Convert file to Buffer
        const bytes = await file.arrayBuffer();
        const rawBuffer = Buffer.from(bytes);

        // Convert to JPEG so we can support more input formats consistently.
        let buffer: Buffer;
        try {
            buffer = await sharp(rawBuffer)
                .rotate()
                .jpeg({ quality: 90 })
                .toBuffer();
        } catch {
            return NextResponse.json(
                {
                    error: "invalid_image",
                    message:
                        "ไม่สามารถประมวลผลไฟล์รูปได้ กรุณาใช้ไฟล์ .jpg, .jpeg, .png",
                },
                { status: 400 },
            );
        }

        // Create payload hash for duplicate detection (ประหยัดโควต้า)
        const payloadHash = createPayloadHash(buffer);

        // ตรวจสอบว่าเคยใช้สลิปนี้แล้วหรือไม่ (ก่อนเรียก Slip2Go API)
        const isPayloadUsed = await checkSlipAlreadyUsedByPayload(payloadHash);
        if (isPayloadUsed) {
            console.log("Slip already used (detected by payload hash)");
            return NextResponse.json(
                {
                    error: "slip_already_used",
                    message: "สลิปนี้เคยถูกใช้ไปแล้ว",
                    details: "This transfer slip has already been used",
                },
                { status: 400 },
            );
        }

        // สร้าง multipart/form-data สำหรับ Slip2Go API
        console.log("Calling Slip2Go API...");
        const slip2goFormData = new FormData();
        slip2goFormData.append(
            "file",
            new Blob([new Uint8Array(buffer)], { type: "image/jpeg" }),
            "slip.jpg",
        );

        // สร้าง payload สำหรับ checkCondition
        const checkConditionPayload: Record<string, unknown> = {
            checkDuplicate: true,
        };

        if (SLIP2GO_ACCOUNT_NUMBER) {
            checkConditionPayload.checkReceiver = [
                {
                    accountType: SLIP2GO_ACCOUNT_TYPE,
                    accountNumber: SLIP2GO_ACCOUNT_NUMBER,
                },
            ];
        }

        slip2goFormData.append(
            "payload",
            JSON.stringify(checkConditionPayload),
        );

        const response = await fetch(SLIP2GO_API_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${SLIP2GO_API_KEY}`,
            },
            body: slip2goFormData,
            cache: "no-store",
        });

        const data: Slip2GoResponse = await response.json();
        console.log("Slip2Go response:", JSON.stringify(data));

        // Handle Slip2Go error codes
        if (data.code === "200404") {
            return NextResponse.json(
                {
                    error: "verification_failed",
                    message: "สลิปไม่ถูกต้อง กรุณาตรวจสอบแล้วส่งใหม่",
                },
                { status: 400 },
            );
        }

        if (data.code === "200401") {
            return NextResponse.json(
                {
                    error: "invalid_receiver",
                    message: "บัญชีผู้รับเงินไม่ตรงกับร้านค้า",
                },
                { status: 400 },
            );
        }

        if (data.code === "200402") {
            return NextResponse.json(
                { error: "amount_mismatch", message: "ยอดเงินในสลิปไม่ตรง" },
                { status: 400 },
            );
        }

        if (data.code === "200501") {
            return NextResponse.json(
                { error: "slip_already_used", message: "สลิปนี้ถูกใช้งานแล้ว" },
                { status: 400 },
            );
        }

        // Handle non-200 HTTP status or unrecognized Slip2Go code
        if (!response.ok || data.code !== "200200") {
            console.error("Slip2Go API error:", data);
            const rawMsg = (data.message || "").toLowerCase();
            let thaiMessage = "ไม่สามารถตรวจสอบสลิปได้";
            if (
                rawMsg.includes("file is incorrect") ||
                rawMsg.includes("incorrect")
            ) {
                thaiMessage =
                    "ไม่สามารถอ่านไฟล์สลิปได้ กรุณาส่งรูปสลิปที่มี QR Code ชัดเจน (.jpg, .jpeg, .png)";
            } else if (rawMsg.includes("file")) {
                thaiMessage =
                    "ไฟล์ไม่ถูกต้อง กรุณาตรวจสอบฟอร์แมตรูปแล้วส่งใหม่";
            }
            return NextResponse.json(
                { error: "verification_failed", message: thaiMessage },
                { status: response.ok ? 400 : response.status },
            );
        }

        // Slip2Go returned success (code 200200)
        const transRef = data.data.transRef;
        const amount = data.data.amount;

        // Check if slip has already been used (by transRef — local DB check)
        const isTransRefUsed = await checkSlipAlreadyUsedByTransRef(transRef);
        if (isTransRefUsed) {
            return NextResponse.json(
                {
                    error: "slip_already_used",
                    message: "สลิปนี้เคยถูกใช้ไปแล้ว",
                    details: "This transfer slip has already been used",
                },
                { status: 400 },
            );
        }

        // Record verified slip and update balance
        await prisma.$transaction(async (tx) => {
            // Record the verified slip
            await tx.verifiedSlip.create({
                data: {
                    payloadHash,
                    transRef,
                    amount,
                    userId: session.user.id,
                },
            });

            // Update user balance
            await tx.user.update({
                where: { id: session.user.id },
                data: {
                    balance: {
                        increment: amount,
                    },
                },
            });
        });

        // Get updated balance
        const updatedUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { balance: true },
        });

        return NextResponse.json({
            success: true,
            message: "เติมเงินสำเร็จ!",
            data: {
                amount,
                transRef,
                date: data.data.dateTime,
                newBalance: updatedUser?.balance || 0,
            },
        });
    } catch (error) {
        console.error("Error verifying slip:", error);
        return NextResponse.json(
            { error: "internal_error", message: "เกิดข้อผิดพลาดในระบบ" },
            { status: 500 },
        );
    }
}
