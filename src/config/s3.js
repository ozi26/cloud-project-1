// Import the S3 client and upload command.
const {
  S3Client,
  PutObjectCommand,
} = require("@aws-sdk/client-s3");

// Create an S3 client.
const s3 = new S3Client({
  // AWS region where our bucket will be created.
  region: process.env.AWS_REGION,
});

// Function for uploading a file to S3.
async function uploadToS3(file, key) {

  // Create the upload command.
  const command = new PutObjectCommand({
    // Name of our S3 bucket.
    Bucket: process.env.S3_BUCKET,

    // Unique name of the uploaded file.
    Key: key,

    // Actual file content.
    Body: file.buffer,

    // File content type.
    ContentType: file.mimetype,
  });

  // Send the upload request to Amazon S3.
  await s3.send(command);

  // Return the uploaded file's S3 key.
  return key;
}

// Export the upload function.
module.exports = { uploadToS3 };
