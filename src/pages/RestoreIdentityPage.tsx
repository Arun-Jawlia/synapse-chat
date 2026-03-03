import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { savePrivateKey } from "@/lib/e2ee/keyStorage";
import { usersApi } from "@/api/users.api";
import { toast } from "sonner";
import { generateIdentityKeyPair, exportPublicKey } from "@/lib/e2ee/identity";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";
import { decryptPrivateKeyFromBackup } from "@/lib/e2ee/decrypt";

const RestoreIdentityPage = () => {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const user = useAuthStore((s) => s.user);

  const handleRestore = async () => {
    if (!password || password.length < 8) {
      toast.error("Backup password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const backup = await usersApi.getEncryptedKey();

      if (!backup?.encryptedPrivateKey) {
        toast.error("No backup found for this account.");
        setLoading(false);
        return;
      }

      const raw = await decryptPrivateKeyFromBackup(
        backup.encryptedPrivateKey,
        backup.iv,
        backup.salt,
        password
      );

      const privateKey = await window.crypto.subtle.importKey(
        "pkcs8",
        raw,
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveBits", "deriveKey"]
      );

      await savePrivateKey(privateKey);

      toast.success("Encryption identity restored successfully.");
      nav("/chat");
    } catch (err) {
      toast.error("Invalid backup password.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartFresh = async () => {
    setLoading(true);

    try {
      const keyPair = await generateIdentityKeyPair();

      await savePrivateKey(keyPair.privateKey);

      const publicKey = await exportPublicKey(keyPair.publicKey);

      await usersApi.updatePubicKey(publicKey);

      toast.success("New encryption identity created.");
      nav("/chat");
    } catch (err) {
      toast.error("Failed to generate new identity.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-card rounded-2xl shadow-lg p-8 border border-border">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-destructive/10 mb-4">
              <ShieldAlert className="h-6 w-6 text-destructive" />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              Restore Encryption Identity
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Your encryption key is missing on this device.
              Enter your backup password to restore your encrypted messages.
            </p>
          </div>

          <div className="space-y-4">
            <Input
              type="password"
              placeholder="Backup password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              className="w-full"
              onClick={handleRestore}
              disabled={loading}
            >
              {loading ? "Restoring..." : "Restore Identity"}
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              If you forgot your backup password, your previous encrypted
              messages cannot be recovered.
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleStartFresh}
              disabled={loading}
            >
              Start Fresh (Generate New Identity)
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RestoreIdentityPage;