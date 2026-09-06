import { useChatStore } from "@/store/chat.store";

// export const deriveSessionKey = async (
//   myPrivateKey: CryptoKey,
//   theirPublicKey: CryptoKey,
// ) => {
//   return window.crypto.subtle.deriveKey(
//     {
//       name: "ECDH",
//       public: theirPublicKey,
//     },
//     myPrivateKey,
//     {
//       name: "AES-GCM",
//       length: 256,
//     },
//     false,
//     ["encrypt", "decrypt"],
//   );
// };

export const deriveSessionKey = async (
  myPrivateKey: CryptoKey,
  theirPublicKey: CryptoKey
) => {
  const sharedSecret = await crypto.subtle.deriveBits(
    {
      name: "ECDH",
      public: theirPublicKey,
    },
    myPrivateKey,
    256
  );

  return crypto.subtle.importKey(
    "raw",
    sharedSecret,
    {
      name: "AES-GCM",
    },
    false,
    ["encrypt", "decrypt"]
  );
};

export async function regenerateSessionKey(chatId, myPrivateKey, otherPublicKey) {
  const shared = await window.crypto.subtle.deriveBits(
    {
      name: "ECDH",
      public: otherPublicKey,
    },
    myPrivateKey,
    256,
  );

  const aesKey = await window.crypto.subtle.importKey(
    "raw",
    shared,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );

  useChatStore.getState().setSessionKey(chatId, aesKey);
}
