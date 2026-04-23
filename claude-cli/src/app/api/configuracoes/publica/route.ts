import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ApiResponse } from "@/types";

export async function GET() {
  try {
    const config = await prisma.carWashConfig.findFirst({
      select: {
        businessName: true,
        logoUrl: true,
      },
    });

    return NextResponse.json<ApiResponse<{ businessName: string; logoUrl: string | null }>>({
      success: true,
      data: {
        businessName: config?.businessName || "AquaWash",
        logoUrl: config?.logoUrl || null,
      },
    });
  } catch (error) {
    console.error("GET /api/configuracoes/publica error:", error);
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Erro ao buscar configuracoes publicas" } },
      { status: 500 }
    );
  }
}
