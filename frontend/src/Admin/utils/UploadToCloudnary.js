/* Unsigned Cloudinary upload.
 *
 * NOTE: the cloud name and upload preset are hardcoded here, as they were
 * before. That is how unsigned presets are meant to work (they are public by
 * design), but it does mean anyone can upload to this preset. Moving the
 * upload behind the Spring backend would be the stricter fix and is a backend
 * change, so it is out of scope here.
 *
 * The previous version had no try/catch and no response-status check, so a
 * failed upload rejected inside the caller's await — before its
 * `setUploadingImage(false)` could run — and the spinner span forever.
 */
const CLOUD_NAME = "dcpesbd8q";
const UPLOAD_PRESET = "zosh-social";

export const uploadToCloudinary = async (pics) => {
  if (!pics) return null;

  const data = new FormData();
  data.append("file", pics);
  data.append("upload_preset", UPLOAD_PRESET);
  data.append("cloud_name", CLOUD_NAME);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: data }
    );

    if (!res.ok) {
      throw new Error(`Cloudinary responded ${res.status}`);
    }

    const fileData = await res.json();
    /* Prefer the https URL; `url` is http, which browsers block as mixed
       content when the app itself is served over https. */
    return fileData.secure_url || fileData.url || null;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    /* Returning null lets the caller surface a message and clear its
       spinner, rather than having the rejection escape mid-handler. */
    return null;
  }
};
