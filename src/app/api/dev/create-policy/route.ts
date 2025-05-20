// import { env } from "@/env";
// import { s3 } from "@/server/s3";
// import { type PutBucketLifecycleConfigurationCommandInput } from "@aws-sdk/client-s3";
// import { NextResponse } from "next/server";

// // // TODO REMOVE FOR PRODUCTION
// export async function POST() {
//   const params: PutBucketLifecycleConfigurationCommandInput = {
//     Bucket: env.S3_BUCKET,
//     LifecycleConfiguration: {
//       Rules: [
//         {
//           ID: "Delete temp files after 1 day",
//           Prefix: "temp/", // Apply to all files in temp/
//           Status: "Enabled",
//           Expiration: { Days: 1 }, // Delete after 1 day
//         },
//       ],
//     },
//   };
//   try {
//     await s3.putBucketLifecycleConfiguration(params);
//     console.log("Lifecycle rule applied successfully!");
//   } catch (error) {
//     console.error("Error setting lifecycle rule:", error);
//   }
//   return new NextResponse(JSON.stringify({ success: true }));
// }
