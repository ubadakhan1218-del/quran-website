export function originOf(req: Request) {
  // In the Base44 preview proxy, requests arrive with the internal sandbox host,
  // so build the public preview origin from the platform-provided suffix.
  if (process.env.BASE44_PREVIEW_MODE === "1" && process.env.BASE44_PUBLIC_HOST_SUFFIX) {
    return `https://3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`;
  }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
  const proto =
    req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function googleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
}
