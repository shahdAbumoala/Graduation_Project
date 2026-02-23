export async function uploadToCloudinary(imageUri) {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  console.log("cloudName:", cloudName);
  console.log("uploadPreset:", uploadPreset);

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    type: "image/jpeg",
    name: `profile_${Date.now()}.jpg`,
  });
  formData.append("upload_preset", uploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  const text = await res.text(); // ✅ NOT res.json()
  console.log("Cloudinary status:", res.status);
  console.log("Cloudinary response first 200:", text.slice(0, 200));

  // Try parsing JSON safely
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(
      "Cloudinary returned HTML (not JSON). Your cloudName/preset/env is wrong OR request is not reaching Cloudinary."
    );
  }

  if (!res.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }

  return data.secure_url;
}
