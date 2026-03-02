export const decryptMessage = async (
  key: CryptoKey,
  ciphertext: string,
  iv: string
) => {
  const decoded = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
  const ivDecoded = Uint8Array.from(atob(iv), c => c.charCodeAt(0));

  const decrypted = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: ivDecoded,
    },
    key,
    decoded
  );

  return new TextDecoder().decode(decrypted);
};