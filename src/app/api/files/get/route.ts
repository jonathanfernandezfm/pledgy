import { auth } from "@/server/auth";
import { s3 } from "@/server/s3";
import { type NextRequest, NextResponse } from "next/server";
import type Stream from "stream";

export async function GET(request: NextRequest) {
  const session = await auth();
  const searchParams = request.nextUrl.searchParams;
  const fileName = searchParams.get("fileName");

  if (!fileName) {
    return NextResponse.json(
      { message: "No file name provided." },
      { status: 400 },
    );
  }

  if (!session?.user.id) {
    return NextResponse.json(
      { message: "You must be logged in to download a file." },
      { status: 401 },
    );
  }

  try {
    const response = await s3.getObject(
      "patreon-delivery",
      `${session?.user.id}/${fileName}`,
    );
    console.log(response);
    const buffer = await streamToBuffer(response);

    // return file to download
    return new NextResponse(buffer, {
      headers: {
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Type": "application/zip",
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error fetching file:", error);
    return NextResponse.json({ message: "File not found." }, { status: 404 });
  }
}

async function streamToBuffer(stream: Stream.Readable) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
