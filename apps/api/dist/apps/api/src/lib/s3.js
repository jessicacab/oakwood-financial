"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var s3_exports = {};
__export(s3_exports, {
  s3: () => s3,
  uploadToS3: () => uploadToS3
});
module.exports = __toCommonJS(s3_exports);
var import_client_s3 = require("@aws-sdk/client-s3");
var import_lib_storage = require("@aws-sdk/lib-storage");
var import_env = require("../config/env");
var import_crypto = __toESM(require("crypto"));
var import_path = __toESM(require("path"));
const s3 = new import_client_s3.S3Client({
  region: import_env.env.AWS_REGION,
  credentials: import_env.env.AWS_ACCESS_KEY_ID && import_env.env.AWS_SECRET_ACCESS_KEY ? {
    accessKeyId: import_env.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: import_env.env.AWS_SECRET_ACCESS_KEY
  } : void 0
  // falls back to the default credential chain (instance role, etc.)
});
async function uploadToS3(input) {
  if (!import_env.env.AWS_S3_BUCKET) {
    throw new Error("S3 upload is not configured: AWS_S3_BUCKET is missing.");
  }
  const ext = import_path.default.extname(input.originalName);
  const checksum = import_crypto.default.createHash("md5").update(input.buffer).digest("hex");
  const uniqueId = import_crypto.default.randomUUID();
  const folder = input.folder ? `${input.folder}/` : "";
  const storageKey = `${folder}${uniqueId}${ext}`;
  const upload = new import_lib_storage.Upload({
    client: s3,
    params: {
      Bucket: import_env.env.AWS_S3_BUCKET,
      // guarded above
      Key: storageKey,
      Body: input.buffer,
      ContentType: input.mimeType,
      Metadata: {
        originalName: input.originalName,
        checksum
      }
    }
  });
  await upload.done();
  const base = import_env.env.AWS_S3_BASE_URL ? import_env.env.AWS_S3_BASE_URL.replace(/\/$/, "") : `https://${import_env.env.AWS_S3_BUCKET}.s3.${import_env.env.AWS_REGION}.amazonaws.com`;
  return {
    storageKey,
    storageUrl: `${base}/${storageKey}`,
    fileName: input.originalName,
    mimeType: input.mimeType,
    sizeBytes: input.buffer.byteLength,
    checksum
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  s3,
  uploadToS3
});
//# sourceMappingURL=s3.js.map
