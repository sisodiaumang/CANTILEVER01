const cloudinary = require("cloudinary").v2;
const streamifier = require("streamifier");

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (fileBuffer, mimeType = "image/jpeg") => {
    try {
        if (!fileBuffer) return null;

        if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
            try {
                const res = await new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream(
                        { resource_type: "auto" },
                        (error, result) => {
                            if (error) {
                                console.log("CLOUDINARY ERROR:", error);
                                return reject(error);
                            }
                            console.log("UPLOAD SUCCESS:", result.secure_url);
                            resolve(result);
                        }
                    );
                    streamifier.createReadStream(fileBuffer).pipe(stream);
                });
                if (res && res.secure_url) return res;
            } catch (err) {
                console.warn("Cloudinary upload failed, falling back to data URI:", err.message);
            }
        }

        // Fallback to base64 Data URI (works in memory / serverless without external service)
        const base64Data = fileBuffer.toString("base64");
        const dataUrl = `data:${mimeType};base64,${base64Data}`;
        return {
            secure_url: dataUrl,
            public_id: null
        };
    } catch (error) {
        console.log("UPLOAD FAILED:", error);
        return null;
    }
};

const deleteCloudinary = async (publicId) => {
    try {
        if (!publicId) return null;
        const res = await cloudinary.uploader.destroy(publicId);
        return res;
    } catch (error) {
        return null;
    }
};

const getPublicId = (url) => {
    if (!url) return null;
    const afterUpload = url.split("/upload/")[1];
    if (!afterUpload) return null;
    const noVersion = afterUpload.replace(/^v\d+\//, "");
    return noVersion.split(".")[0];
};

module.exports = { uploadOnCloudinary, deleteCloudinary, getPublicId };