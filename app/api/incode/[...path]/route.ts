import { NextRequest, NextResponse } from "next/server";

const upstreamBaseUrl = () => process.env.INCODE_API_URL;

const forward = async (
  request: NextRequest,
  params: { path: string[] }
) => {
  const baseUrl = upstreamBaseUrl();

  if (!baseUrl) {
    return NextResponse.json(
      { message: "INCODE_API_URL is not set" },
      { status: 500 }
    );
  }

  const upstreamUrl = new URL(params.path.join("/"), baseUrl);
  upstreamUrl.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");

  const response = await fetch(upstreamUrl, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    duplex: "half",
  } as RequestInit);

  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("transfer-encoding");
  responseHeaders.delete("connection");

  return new NextResponse(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
};

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
export const OPTIONS = forward;
