import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";
import { toast } from "sonner";
import { exportPublicKey, generateIdentityKeyPair } from "@/lib/e2ee/identity";
import { loadPrivateKey, savePrivateKey } from "@/lib/e2ee/keyStorage";
import { usersApi } from "@/api/users.api";
import { encryptPrivateKeyForBackup } from "@/lib/e2ee/encrypt";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    backupPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);
  const { isAuthenticated, authChecked } = useAuthStore();
  const [error, setError] = useState("");
  const [showBackupPassword, setShowBackupPassword] = useState(false)
  const nav = useNavigate();
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    backupPassword: ""
  });

  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ---------- Validation ---------- */
  useEffect(() => {
    if (authChecked && isAuthenticated) {
      nav("/chat");
    }
  }, [isAuthenticated, authChecked, nav]);

  const validate = () => {
    const errors: any = {};

    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      errors.email = "Invalid email";

    if (!isLogin) {
      if (form.name.trim().length < 2)
        errors.name = "Name must be at least 2 characters";

      if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username))
        errors.username = "3–30 chars (letters, numbers, _)";

      if (
        form.password.length < 8 ||
        !/[A-Z]/.test(form.password) ||
        !/[a-z]/.test(form.password) ||
        !/[0-9]/.test(form.password)
      ) {
        errors.password =
          "Password must be 8+ chars with uppercase, lowercase & number";
      }
      if (
        form.backupPassword.length < 8 ||
        !/[A-Z]/.test(form.backupPassword) ||
        !/[a-z]/.test(form.backupPassword) ||
        !/[0-9]/.test(form.backupPassword)
      ) {
        errors.password =
          "backupPassword must be 8+ chars with uppercase, lowercase & number";
      }
    } else {
      if (!form.password) errors.password = "Password required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validate()) return;

    setLoading(true);

    try {
      const data = isLogin
        ? await handleLogin()
        : await handleRegister()

      setUser(data.user);
      toast.success(isLogin ? "Logged in successfully" : "Account created successfully");
      const existing = await loadPrivateKey();

      if (!existing) {
        nav("/restore-identity");
      } else {
        nav("/chat");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const data = await authApi.login({
      email: form.email,
      password: form.password,
    })

    return data
  }

  const handleRegister = async () => {

    const keyPair = await generateIdentityKeyPair();
    const public_Key = await exportPublicKey(keyPair.publicKey);
    const data = await authApi.register({
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      publicKey: public_Key
    });
    await savePrivateKey(keyPair.privateKey);
    const privateKeyRaw = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    const backup = await encryptPrivateKeyForBackup(
      privateKeyRaw,
      form.backupPassword
    );
    await usersApi.saveEncryptedKey(backup);
    return data
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 mb-4">
            <MessageCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Synapse Chat</h1>
          <p className="text-muted-foreground mt-1">Secure connect with anyone, anywhere</p>
        </div>

        <div className="bg-card rounded-2xl shadow-lg p-8 border border-border">
          <div className="flex bg-muted rounded-xl p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${!isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <Label htmlFor="name" className="text-foreground">Full Name</Label>
                <Input id="name" placeholder="John Doe" className="mt-1.5" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
                {fieldErrors.name && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.name}</p>
                )}
              </motion.div>
            )}
            {!isLogin && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <Label htmlFor="username" className="text-foreground">Username</Label>
                <Input id="username" placeholder="john_doe" className="mt-1.5" value={form.username} onChange={(e) => updateField("username", e.target.value)} />
                {fieldErrors.username && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.username}</p>
                )}
              </motion.div>
            )}
            <div>
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="mt-1.5" value={form.email} onChange={(e) => updateField("email", e.target.value)} />
              {fieldErrors.email && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <div className="relative mt-1.5">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={(e) => updateField("password", e.target.value)} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {fieldErrors.password && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.password}</p>
                )}
              </div>
            </div>
            {!isLogin && <div>
              <Label htmlFor="password" className="text-foreground">Encryption Password (Be Careful while entering)</Label>
              <div className="relative mt-1.5">
                <Input id="password" type={showBackupPassword ? "text" : "password"} placeholder="••••••••" value={form.backupPassword} onChange={(e) => updateField("backupPassword", e.target.value)} />
                <button
                  type="button"
                  onClick={() => setShowBackupPassword(!showBackupPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showBackupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {fieldErrors.backupPassword && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.backupPassword}</p>
                )}
              </div>
            </div>}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-sm font-semibold"
            >
              {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
