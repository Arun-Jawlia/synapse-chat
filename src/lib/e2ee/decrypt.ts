import { deriveBackupKey } from "./backup";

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

export const decryptPrivateKeyFromBackup = async (
  encryptedBase64: string,
  ivBase64: string,
  saltBase64: string,
  password: string
) => {
  const encrypted = Uint8Array.from(atob(encryptedBase64), c =>
    c.charCodeAt(0)
  );
  const iv = Uint8Array.from(atob(ivBase64), c =>
    c.charCodeAt(0)
  );
  const salt = Uint8Array.from(atob(saltBase64), c =>
    c.charCodeAt(0)
  );

  const backupKey = await deriveBackupKey(password, salt);

  return window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    backupKey,
    encrypted
  );
};