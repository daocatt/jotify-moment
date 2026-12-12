"use client";

import { useState, useEffect, useCallback } from "react";
import { Turnstile } from "@/components/ui/turnstile";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { loginAction, registerAction, sendVerificationCodeAction, sendResetPasswordLinkAction } from "@/app/actions/auth";
import { getPublicSettingsAction } from "@/app/actions/admin";

// Vite 在构建时把 import.meta.env 内联进客户端产物；process.env 只在 Node 端有效，
// 浏览器里永远是 undefined，会导致 Turnstile 静默不渲染。envPrefix 见 vite.config.ts。
const TURNSTILE_SITE_KEY =
  (import.meta.env?.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string | undefined) || "";
const TURNSTILE_ENABLED = !!TURNSTILE_SITE_KEY;

// Unified refined form styling
const formInputClass =
  "h-9 rounded-md border-input bg-background shadow-xs dark:bg-input/20 dark:border-border  focus-visible:bg-background dark:focus-visible:bg-input/30 focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:border-ring transition-all duration-150";

interface AuthModalsProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "register" | "forgot";
  onSuccess: () => void;
  allowRegistration?: boolean;
}

export function AuthModals({ isOpen, onClose, initialMode = "login", onSuccess, allowRegistration }: AuthModalsProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [resetKey, setResetKey] = useState(0);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const [allowRegState, setAllowRegState] = useState<boolean | undefined>(
    allowRegistration
  );

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    getPublicSettingsAction().then((res) => {
      if (cancelled) return;
      if (res.success && res.settings) {
        if (allowRegistration === undefined) {
          setAllowRegState(res.settings.allow_registration !== "false");
        } else {
          setAllowRegState(allowRegistration);
        }
      } else {
        if (allowRegistration === undefined) setAllowRegState(true);
      }
    });
    return () => { cancelled = true; };
  }, [isOpen, allowRegistration]);

  const enforceRegRestriction = useCallback(() => {
    if (allowRegState === false && mode === "register") {
      setMode("login");
      toast.error("管理员已关闭注册通道");
    }
  }, [allowRegState, mode]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch in effect is standard pattern
    enforceRegRestriction();
  }, [enforceRegRestriction]);

  const resetCaptcha = () => {
    setTurnstileToken("");
    setResetKey((prev) => prev + 1);
  };

  const switchMode = (newMode: "login" | "register" | "forgot") => {
    if (newMode === "register" && !allowRegState) {
      toast.error("注册通道已关闭，暂时无法注册");
      return;
    }
    setMode(newMode);
    resetCaptcha();
  };

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (!email) {
      toast.error("请输入电子邮箱");
      return;
    }
    if (TURNSTILE_ENABLED && !turnstileToken) {
      toast.error("请完成人机验证");
      return;
    }
    setLoading(true);
    const type = mode === "register" ? "register" : "forgot_password";
    const res = await sendVerificationCodeAction(email, type, turnstileToken || undefined);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
      resetCaptcha();
    } else {
      const msg = "验证码已发送，请检查收件箱" + (res.emailConfigured === false ? "（尚未配置发信API）" : "");
      toast.success(msg);
      startCountdown();
      resetCaptcha();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (TURNSTILE_ENABLED && !turnstileToken) {
      toast.error("请完成人机验证");
      return;
    }
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await loginAction({ email, password, turnstileToken: turnstileToken || undefined });
        if (res.error) {
          toast.error(res.error);
          resetCaptcha();
        } else {
          toast.success("登录成功");
          onSuccess();
          onClose();
        }
      } else if (mode === "register") {
        const res = await registerAction({ email, name, code, password, turnstileToken: turnstileToken || undefined });
        if (res.error) {
          toast.error(res.error);
          resetCaptcha();
        } else {
          toast.success("注册成功，请登录");
          switchMode("login");
          setCode("");
          setPassword("");
        }
      } else {
        const res = await sendResetPasswordLinkAction(email, window.location.origin, turnstileToken || undefined);
        if (res.error) {
          toast.error(res.error);
          resetCaptcha();
        } else {
          toast.success("重置密码邮件已发送，请检查您的邮箱收件箱！");
          onClose();
        }
      }
    } catch {
      toast.error("操作失败，请重试");
      resetCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "login" && "登录账号"}
            {mode === "register" && "注册新账号"}
            {mode === "forgot" && "重置密码"}
          </DialogTitle>
          <DialogDescription>
            {mode === "login" && "登录以发布日志或进行互动"}
            {mode === "register" && "创建一个新账户加入 Moment"}
            {mode === "forgot" && "通过邮箱重置链接找回您的密码"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {mode === "register" && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">昵称</label>
                <Input
                  type="text"
                  placeholder="例如：张三"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={formInputClass}
                />
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">电子邮箱</label>
            <Input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={formInputClass}
            />
          </div>

          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">验证码</label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="6位验证码"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={6}
                  required
                  className={formInputClass}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendCode}
                  disabled={loading || countdown > 0}
                  className="whitespace-nowrap min-w-[104px] h-9 rounded-md shadow-2xs font-medium text-xs active:scale-[0.98] transition-all"
                >
                  {countdown > 0 ? `${countdown}s` : "获取验证码"}
                </Button>
              </div>
            </div>
          )}

          {(mode === "login" || mode === "register") && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">密码</label>
              <Input
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={formInputClass}
              />
            </div>
          )}

          {TURNSTILE_ENABLED && TURNSTILE_SITE_KEY && (
            <div className="flex justify-center">
              <Turnstile
                key={`${mode}-${resetKey}`}
                sitekey={TURNSTILE_SITE_KEY}
                onVerify={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken("")}
                onError={() => {
                  setTurnstileToken("");
                  toast.error("人机验证加载失败，请刷新页面重试");
                }}
                languageOverride="zh"
              />
            </div>
          )}

          <Button type="submit" className="w-full mt-2 h-9 rounded-md font-medium text-sm shadow-2xs active:scale-[0.98] transition-all" disabled={loading}>
            {loading ? "正在处理..." : mode === "login" ? "登录" : mode === "register" ? "注册" : "发送重置邮件"}
          </Button>



          <div className="flex justify-between text-xs mt-4 text-muted-foreground">
            {mode === "login" ? (
              <>
                {allowRegState !== false && (
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="hover:underline hover:text-primary"
                  >
                    注册新账号
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className={`hover:underline hover:text-primary ${allowRegState === false ? "mx-auto" : ""}`}
                >
                  忘记密码？
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="hover:underline hover:text-primary mx-auto"
              >
                返回登录
              </button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
