import { NextResponse } from "next/server";
import { getJson, postJson } from "../../_lib/incode";

type ResultsRequest = {
  token?: string;
  identityId?: string;
};

type ScoreResponse = {
  authentication?: {
    identityId?: string;
  };
  overall?: {
    status?: string;
  };
};

const finishStatus = (token: string) =>
  postJson<{ redirectionUrl?: string; action?: string }>(
    "finish-status",
    {},
    token
  );

const closeSession = (token: string) =>
  postJson<{ sessionStatus?: string }>(
    "session/status/set?action=Closed",
    {},
    token
  );

export async function POST(request: Request) {
  const body = (await request.json()) as ResultsRequest;
  const token = body.token?.trim();
  const identityId = body.identityId?.trim();

  if (!token || !identityId) {
    return NextResponse.json(
      { message: "token and identityId are required" },
      { status: 400 }
    );
  }

  await finishStatus(token);
  await closeSession(token);

  const score = await getJson<ScoreResponse>("get/score", token);
  const scoreIdentityId = score.authentication?.identityId;
  const scoreStatus = score.overall?.status;

  if (scoreIdentityId !== identityId) {
    return NextResponse.json(
      {
        message: "candidate does not match score identityId",
        isValid: false,
        identityId: scoreIdentityId,
      },
      { status: 200 }
    );
  }

  if (scoreStatus !== "OK") {
    return NextResponse.json(
      {
        message: "Score for this session is not OK",
        isValid: false,
        identityId: scoreIdentityId,
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    message: "Successful validation",
    isValid: true,
    identityId: scoreIdentityId,
  });
}
