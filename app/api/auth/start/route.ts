import { NextResponse } from "next/server";
import { postJson } from "../../_lib/incode";
import { getRequiredEnv } from "../../_lib/incode";

type StartAuthRequest = {
  identityId?: string;
};

type StartAuthResponse = {
  token: string;
  identityId?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as StartAuthRequest;
  const identityId = body.identityId?.trim();

  if (!identityId) {
    return NextResponse.json(
      { message: "identityId is required" },
      { status: 400 }
    );
  }

  const session = await postJson<{ token: string }>("start", {
    countryCode: "ALL",
    configurationId: getRequiredEnv(
      process.env.INCODE_AUTH_CONFIG_ID || process.env.INCODE_CONFIG_ID,
      "INCODE_AUTH_CONFIG_ID (or INCODE_CONFIG_ID)"
    ),
  });

  return NextResponse.json({
    token: session.token,
    identityId,
  } satisfies StartAuthResponse);
}
