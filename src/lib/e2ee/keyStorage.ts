
export const savePrivateKey = async (key: CryptoKey) => {
  const exported = await window.crypto.subtle.exportKey("pkcs8", key);

  localStorage.setItem(
    "e2ee_private_key",
    btoa(String.fromCharCode(...new Uint8Array(exported))),
  );
};

export const loadPrivateKey = async () => {
  const stored = localStorage.getItem("e2ee_private_key");
  if (!stored) return null;

  const binary = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0));

  return window.crypto.subtle.importKey(
    "pkcs8",
    binary,
    {
      name: "ECDH",
      namedCurve: "P-256",
    },
    true,
    ["deriveKey"],
  );
};
