const {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand
} = require("@aws-sdk/client-s3");

const s3 = require("../config/s3");

// Get the bucket name from environment variables.
const bucketName = process.env.S3_BUCKET;

//============================================================================

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { GetObjectCommand } = require("@aws-sdk/client-s3");

const generateDownloadUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key
  });

  const url = await getSignedUrl(s3, command, {
    expiresIn: 300
  });

  return url;
};

// ===========================================================================


// Upload a file to S3.
const uploadFile = async (file) => {
  const key = `uploads/${Date.now()}-${file.originalname}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype
  });

  await s3.send(command);

  return {
    bucket: bucketName,
    key: key
  };
};

// Retrieve a file from S3.
const getFile = async (key) => {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key
  });

  return await s3.send(command);
};

// Delete a file from S3.
const deleteFile = async (key) => {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key
  });

  await s3.send(command);
};

// Export the file operations.
module.exports = {
  uploadFile,
  getFile,
  deleteFile
};
