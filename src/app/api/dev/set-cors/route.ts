// // // TODO REMOVE FOR PRODUCTION

// import { env } from "@/env";
// import { s3 } from "@/server/s3";
// import { PutBucketCorsCommand } from "@aws-sdk/client-s3";
// import { NextResponse } from "next/server";

// export async function POST() {
//   const command = new PutBucketCorsCommand({
//     Bucket: env.S3_BUCKET_IMAGES,
//     CORSConfiguration: {
//       CORSRules: [
//         {
//           AllowedHeaders: ["*"],
//           AllowedMethods: ["PUT", "GET", "POST"],
//           AllowedOrigins: ["*"], // or "*" while developing
//           ExposeHeaders: ["ETag"],
//           MaxAgeSeconds: 3000,
//         },
//       ],
//     },
//   });
//   try {
//     const response = await s3.send(command);
//     console.log("✅ CORS updated successfully!", response);
//   } catch (error) {
//     console.error("❌ Failed to update CORS:", error);
//   }
//   return new NextResponse(JSON.stringify({ success: true }));
// }
