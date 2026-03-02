export const deriveSessionKey = async (
  myPrivateKey: CryptoKey,
  theirPublicKey: CryptoKey
) => {
  return window.crypto.subtle.deriveKey(
    {
      name: "ECDH",
      public: theirPublicKey,
    },
    myPrivateKey,
    {
      name: "AES-GCM",
      length: 256,
    },
    false,
    ["encrypt", "decrypt"]
  );
};
// export const deriveSessionKey = async (
//   myPrivateKey: CryptoKey,
//   myUserId: string,
//   theirPublicKey: CryptoKey,
//   theirUserId: string
// ) => {

//   const isInitiator = myUserId < theirUserId;

//   const privateKey = isInitiator ? myPrivateKey : myPrivateKey;
//   const publicKey = theirPublicKey;

//   return window.crypto.subtle.deriveKey(
//     {
//       name: "ECDH",
//       public: publicKey,
//     },
//     privateKey,
//     {
//       name: "AES-GCM",
//       length: 256,
//     },
//     false,
//     ["encrypt", "decrypt"]
//   );
// };